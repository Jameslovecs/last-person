import people from './people.json' with {type:'json'}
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
 for(let d=2;d<people.length;d++) await vote('a',d,d-1)
 assert.deepEqual((await vote('b',people.length+1)).active,[people.length-1])
 assert.equal((await vote('b',people.length+1,people.length-1)).error,'closed')
})
test('old and new IDs coexist without changing the tally',async()=>{
 const db=database()
 await ballot(db,'first',{person:0,day:0},0)
 const next=await ballot(db,'second',{person:59,day:0},0)
 assert.equal(next.total,2)
 assert.equal(next.mine,59)
 assert.equal((await ballot(db,'third',{person:60,day:0},0)).error,'closed')
 assert.equal((await ballot(db,'first',null,0)).mine,0)
 assert.equal((await ballot(db,'third',null,86400000)).active.includes(59),true)
})

test('profiles have stable IDs, bilingual facts, portrait credits and distinct biographies', async()=>{
 const {readFileSync}=await import('node:fs')
 const credits=JSON.parse(readFileSync('credits.json'))
 assert.equal(people.length,60)
 assert.equal(new Set(people.map(p=>p.wiki)).size,people.length)
 assert.equal(new Set(people.map(p=>p.country)).size,36)
 assert.equal(people.filter(p=>p.category===7).length,24)
 assert.equal(people[0].name[0],'Albert Einstein')
 assert.equal(people[23].wiki,'Leonardo_da_Vinci')
 for(const [i,p] of people.entries()){
  assert.equal(i,p.id)
  for(const field of [p.bio,p.name,p.role]){
   assert.equal(field.length,2)
   assert.ok(field.every(Boolean))
  }
  assert.match(p.country,/^[A-Z]{2}$/)
  assert.ok(credits[i].author&&credits[i].license)
  assert.equal(new URL(credits[i].source).hostname,'commons.wikimedia.org')
  assert.equal(readFileSync('public/'+i+'.webp').toString('ascii',8,12),'WEBP')
 }
})
