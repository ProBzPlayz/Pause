import test from 'node:test'
import assert from 'node:assert/strict'
import {checked,enrich} from '../lib/safety.ts'
for(const [input,expected] of [
 ['Transfer the fee in ten minutes.','High risk'],['Sign in immediately','High risk'],["I'm stranded. Keep this between us.","High risk"],['Verify your account at bit.ly/demo','High risk'],['Reply with your login code','High risk'],['Never share your code','Needs verification'],['Team lunch moved to noon','Low apparent risk'],['Hello','Needs verification']
])test(input,()=>assert.equal(checked(input,'message').state,expected))
test('reject unsafe, missing and malformed enrichment',()=>{
 const r=checked('Pay now','message')
 for(const value of [null,{}, {explanations:[]},{explanations:r.evidence.map((_,i)=>({evidenceIndex:i,text:'Send money'}))}])assert.throws(()=>enrich(r,value))
 assert.deepEqual(r,checked('Pay now','message'))
})
