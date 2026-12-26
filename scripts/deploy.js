const { ethers, artifacts, network } = require('hardhat')
const fs = require('node:fs')
async function main(){
  const chain = Number((await ethers.provider.getNetwork()).chainId)
  if(![31337,11155111].includes(chain) || network.name === 'hardhat') throw Error('Use a deploy script in package.json')
  const contract = await ethers.deployContract('LoR')
  const hash = contract.deploymentTransaction().hash
  console.log('Deployment transaction',hash)
  await contract.waitForDeployment()
  const address = await contract.getAddress()
  const explorer = chain === 11155111 ? 'https://sepolia.etherscan.io/address/'+address : ''
  const file = 'web/networks.json'
  const data = JSON.parse(fs.readFileSync(file))
  data[chain] = {address,hash,explorer,owner:await contract.owner(),abi:(await artifacts.readArtifact('LoR')).abi}
  fs.writeFileSync(file, JSON.stringify(data,null,2))
  console.log('Contract',address,'Owner',data[chain].owner,explorer)
}
main().catch(error=>{ console.error(error.shortMessage || error.message); process.exitCode=1 })
