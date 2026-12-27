import test from 'node:test'
import assert from 'node:assert/strict'
import {database} from './db.js'
import {ballot} from './worker.js'
test('one vote, shared totals, tie, rollover and winner',async()=>{
 const db=database()
 const vote=(id,day,person)=>ballot(db,id,person==null?null:{person,day},day*86400000)
 assert.equal((await vote('a',1,0)).mine,0)
 assert.equal((await vote('a',1,2)).mine,0)
 assert.equal((await vote('b',1)).results.length,0)
 assert.equal((await vote('b',1,2)).total,2)
 assert.equal((await vote('a',2)).history[0].person,0)
 assert.equal((await vote('a',2,0)).error,'closed')
 assert.equal((await ballot(db,'a',{day:1,person:2},172800000)).error,'closed')
 for(let d=2;d<=23;d++) await vote('a',d,d-1)
 assert.deepEqual((await vote('b',25)).active,[23])
 assert.equal((await vote('b',25,23)).error,'closed')
})
