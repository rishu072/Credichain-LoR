import React,{useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {BrowserProvider,Contract,getAddress,ZeroAddress} from 'ethers'
import networks from './networks.json'
import './style.css'

const wallet=window.ethereum
const short=a=>a.slice(0,6)+'...'+a.slice(-4)
function App(){
  const [session,setSession]=useState(null)
  const [id,setId]=useState('')
  const [record,setRecord]=useState(null)
  const [busy,setBusy]=useState(false)
  const [message,notice]=useState('Connect MetaMask to use your student or faculty account.')
  const [faculty,setFaculty]=useState('')
  useEffect(()=>{
    const reset=()=>window.location.reload()
    if(session) wallet?.on('accountsChanged',reset)
    wallet?.on('chainChanged',reset)
    return ()=>{wallet?.removeListener('accountsChanged',reset);wallet?.removeListener('chainChanged',reset)}
  },[session])
  async function run(action){
    setBusy(true)
    notice('Checking wallet and network...')
    try{await action()}catch(e){notice(e.reason || e.shortMessage || e.message)}
    finally{setBusy(false)}
  }
  async function connect(){
    if(!wallet) throw Error('Install MetaMask in this browser first.')
    const provider=new BrowserProvider(wallet)
    await provider.send('eth_requestAccounts',[])
    const signer=await provider.getSigner()
    const account=await signer.getAddress()
    const chain=Number((await provider.getNetwork()).chainId)
    const info=networks[chain]
    if(!info || await provider.getCode(info.address)==='0x') throw Error('Switch to a deployed network or deploy the contract first.')
    const c=new Contract(info.address,info.abi,signer)
    const [owner,authorized,mine]=await Promise.all([c.owner(),c.approvers(account),c.studentIds(account)])
    setSession({account,c,admin:owner===account,authorized,mine,chain,info})
    if(mine) await view(c,mine)
    notice('Connected. Refresh your wallet roles by reconnecting.')
  }
  async function view(c,key){
    setRecord(null)
    const data=await c.getStudent(BigInt(key))
    setId(String(key))
    setRecord(data)
    notice('Loaded student #'+key)
  }
  async function submit(method,...args){
    notice('Confirm in MetaMask.')
    const tx=await session.c[method](...args)
    notice('Waiting for confirmation: '+tx.hash)
    await tx.wait()
    if(method==='addStudent'){
      const mine=await session.c.studentIds(session.account)
      setSession({...session,mine})
      await view(session.c,mine)
    }else if(method.endsWith('Recommendation')) await view(session.c,id)
    else await connect()
    notice('Confirmed: '+tx.hash)
  }
  const own=record && record.account===session?.account
  return <main>
    <header><strong>Letterdesk</strong><button disabled={busy} onClick={()=>run(connect)}>{session?short(session.account)+' / Refresh':'Connect MetaMask'}</button></header>
    <small>ACADEMIC RECORDS / {session ? session.chain===31337?'LOCAL':'SEPOLIA' : 'OFFLINE'}</small>
    <h1>Letters of recommendation</h1>
    <p>Use fictional details only. Names, courses and emails are public on the blockchain.</p>
    <aside role="status">{message}</aside>
    {session && <p>{session.admin?'Owner / ':''}{session.authorized?'Faculty / ':''}Student {session.mine?'#'+session.mine:'portal'} &middot; {session.info.explorer?<a href={session.info.explorer}>Contract on Etherscan</a>:short(session.info.address)}</p>}
    <fieldset disabled={!session || busy}>
      <div className="grid">
        <section><small>01 / STUDENT</small><h2>Register</h2>
        {session?.mine ? <><p>Your student ID is <b>#{String(session.mine)}</b>.</p><button onClick={()=>run(()=>view(session.c,session.mine))}>View my record</button></> :
        <form onSubmit={e=>{
          e.preventDefault()
          const values=Array.from(new FormData(e.currentTarget).values(),v=>v.trim())
          run(()=>submit('addStudent',...values))
        }}>
        <label>Full name<input name="name" required pattern=".*\S.*" placeholder="Maya Singh"/></label>
        <label>Course<input name="course" required pattern=".*\S.*" placeholder="B.Tech Computer Science"/></label>
        <label>Email<input name="email" type="email" required placeholder="maya@example.org"/></label>
        <button>Add student</button></form>}
        </section>
        <section><small>02 / REQUESTS</small><h2>Find a student</h2>
        <form onSubmit={e=>{e.preventDefault();run(()=>view(session.c,id))}}>
        <label>Student ID<input required inputMode="numeric" pattern="[1-9][0-9]*" value={id} placeholder="1" onChange={e=>{setId(e.target.value);setRecord(null)}}/></label>
        <button>View details</button></form>
        {record && <article>
          <small>{['Registered','Pending','Approved'][Number(record.status)]}</small>
          <h3>{record.name}</h3>{record.course}<br/>{record.email}<p>Wallet {record.account}</p>
          {record.approvedBy!==ZeroAddress && <p>Approved by {record.approvedBy}</p>}
          {own && record.status===0n && <button onClick={()=>run(()=>submit('requestRecommendation',id))}>Request recommendation</button>}
          {!own && session.authorized && record.status===1n && <button onClick={()=>run(()=>submit('approveRecommendation',id))}>Approve recommendation</button>}
        </article>}
        </section>
      </div>
      {session?.admin && <section><small>OWNER ONLY</small><h2>Faculty access</h2>
        <label>Faculty wallet address<input value={faculty} placeholder="0x..." onChange={e=>setFaculty(e.target.value.trim())}/></label>
        {['authorizeApprover','deauthorizeApprover'].map((method,i)=><button key={method} onClick={()=>run(()=>submit(method,getAddress(faculty)))}>{i?'Revoke access':'Authorize'}</button>)}
      </section>}
    </fieldset>
  </main>
}
createRoot(document.getElementById('root')).render(<App/>)

