const assert = require('node:assert/strict')
const { ethers } = require('hardhat')

describe('LoR', function(){
  let c, student, faculty, other
  const fields = ['Maya','B.Tech','maya@example.org']
  beforeEach(async function(){
    const [owner,s,f,o] = await ethers.getSigners()
    student=s; faculty=f; other=o
    c = await ethers.deployContract('LoR')
    await c.waitForDeployment()
    assert.equal(await c.owner(),owner.address)
    await c.connect(student).addStudent(...fields)
  })
  it('assigns IDs and saves details',async function(){
    assert.equal(await c.studentIds(student.address),1n)
    assert.deepEqual(Array.from(await c.getStudent(1)),[...fields,student.address,0n,ethers.ZeroAddress])
    await c.connect(other).addStudent('Jo','CS','jo@example.org')
    assert.equal(await c.studentIds(other.address),2n)
  })
  it('rejects bad records',async function(){
    await assert.rejects(c.getStudent(0),/Unknown student/)
    await assert.rejects(c.getStudent(2),/Unknown student/)
    await assert.rejects(c.connect(other).addStudent('','CS','a'),/Missing details/)
    await assert.rejects(c.connect(student).addStudent(...fields),/Already registered/)
  })
  it('restricts changes to faculty access',async function(){
    await assert.rejects(c.connect(other).authorizeApprover(faculty.address),/Owner only/)
    await assert.rejects(c.connect(other).deauthorizeApprover(faculty.address),/Owner only/)
    await assert.rejects(c.authorizeApprover(ethers.ZeroAddress),/Invalid address/)
  })
  it('enforces order and saves the signer',async function(){
    await c.authorizeApprover(faculty.address)
    await assert.rejects(c.connect(faculty).approveRecommendation(1),/No pending request/)
    await assert.rejects(c.connect(other).requestRecommendation(1),/Student only/)
    await c.connect(student).requestRecommendation(1)
    assert.equal((await c.getStudent(1)).status,1n)
    await assert.rejects(c.connect(student).requestRecommendation(1),/Already requested/)
    await c.connect(faculty).approveRecommendation(1)
    const r = await c.getStudent(1)
    assert.equal(r.status,2n)
    assert.equal(r.approvedBy,faculty.address)
    await assert.rejects(c.connect(faculty).approveRecommendation(1),/No pending request/)
  })
  it('blocks unauthorized, revoked and self approvals',async function(){
    await c.connect(student).requestRecommendation(1)
    await assert.rejects(c.connect(other).approveRecommendation(1),/Faculty only/)
    await c.authorizeApprover(faculty.address)
    await c.deauthorizeApprover(faculty.address)
    await assert.rejects(c.connect(faculty).approveRecommendation(1),/Faculty only/)
    await c.authorizeApprover(student.address)
    await assert.rejects(c.connect(student).approveRecommendation(1),/No self approval/)
  })
})
