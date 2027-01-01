import people from './people.json' with {type:'json'}
import test from 'node:test'
import assert from 'node:assert/strict'
import {database} from './db.js'
import {ballot} from './worker.js'
test('one vote, shared totals, tie, rollover and winner',async()=>{
 const db=database()
 const vote=(id,day,person)=>ballot(db,id,person==null?null:{person,day},day*86400000)
 assert.equal((await vote('a',1,60)).mine,60)
 assert.equal((await vote('a',1,2)).mine,60)
 const visitor=await vote('b',1)
 assert.equal(visitor.mine,null)
 assert.equal(visitor.results[0].person,60)
 assert.equal(visitor.results[0].votes,1)
 assert.equal((await vote('b',1,2)).total,2)
 assert.equal((await vote('a',2)).history[0].person,60)
 assert.equal((await vote('a',2,60)).error,'closed')
 assert.equal((await ballot(db,'a',{day:1,person:2},172800000)).error,'closed')
 for(let d=2;d<people.length;d++) await vote('a',d,people[d-1].id)
 assert.deepEqual((await vote('b',people.length+1)).active,[people.at(-1).id])
 assert.equal((await vote('b',people.length+1,people.at(-1).id)).error,'closed')
})
test('empty days skip elimination and votes stay in their own round',async()=>{
 const db=database()
 const [first,leader,next]=people.map(p=>p.id)
 const vote=(voter,day,person)=>ballot(db,voter,{day,person},day*86400000)
 await vote('a',1,first)
 await vote('b',1,leader)
 await vote('c',1,leader)

 // Days 2 and 3 have no ballots. Only the day 1 leader should be out.
 const resumed=await ballot(db,'a',null,4*86400000)
 assert.deepEqual(resumed.history.map(r=>[r.day,r.person,r.votes]),[[1,leader,2]])
 assert.deepEqual(resumed.active,people.map(p=>p.id).filter(id=>id!==leader))
 assert.equal(resumed.total,0)
 assert.equal(resumed.mine,null)

 // A fresh tie goes to the first vote of day 4, regardless of day 1 votes.
 await vote('a',4,next)
 await vote('b',4,first)
 const closed=await ballot(db,'a',null,5*86400000)
 assert.deepEqual(closed.history.map(r=>[r.day,r.person,r.votes]),[[1,leader,2],[4,next,1]])
 assert.ok(closed.active.includes(first))
})

test('a stale ballot at UTC midnight does not consume the new day’s vote',async()=>{
 const db=database()
 const midnight=Date.UTC(2026,0,1)
 const day=midnight/86400000
 const [out,late,fresh]=people.map(p=>p.id)
 const before=await ballot(db,'voter',{day:day-1,person:out},midnight-1)
 assert.equal(before.mine,out)

 // The late choice is still eligible, but its ballot belongs to yesterday.
 const stale=await ballot(db,'voter',{day:day-1,person:late},midnight)
 assert.equal(stale.error,'closed')
 const next=await ballot(db,'voter',null,midnight)
 assert.equal(next.mine,null)
 assert.equal(next.total,0)
 assert.deepEqual(next.history.map(r=>r.person),[out])
 assert.ok(next.active.includes(late))

 const accepted=await ballot(db,'voter',{day,person:fresh},midnight+1)
 assert.equal(accepted.mine,fresh)
 assert.equal(accepted.total,1)
 assert.equal(accepted.results[0].person,fresh)
})

test('retired profile links and ballots do not transfer to new candidates',async()=>{
 const db=database()
 await ballot(db,'existing',{person:2,day:0},0)
 await db.prepare('INSERT INTO votes VALUES(?,?,?)').bind(0,'retired',0).run()
 const before=await ballot(db,'retired',null,0)
 assert.equal(before.mine,null)
 assert.equal(before.total,1)
 assert.equal(before.active.includes(0),false)
 assert.equal((await ballot(db,'retired',{person:0,day:0},0)).error,'closed')
 assert.equal((await ballot(db,'retired',{person:82,day:0},0)).mine,82)
 assert.equal((await ballot(db,'retired',{person:3,day:0},0)).mine,82)
 assert.equal((await ballot(db,'existing',{person:60,day:0},0)).mine,2)
 assert.equal((await ballot(db,'existing',null,0)).total,2)
})

test('profiles have stable IDs, bilingual facts, portrait credits and distinct biographies', async()=>{
 const {readFileSync}=await import('node:fs')
 const credits=JSON.parse(readFileSync('credits.json'))
 assert.equal(people.length,58)
 assert.equal(new Set(people.map(p=>p.wiki)).size,people.length)
 assert.equal(new Set(people.map(p=>p.country)).size,35)
 assert.equal(people.filter(p=>p.category===7).length,23)
 const retired=[0, 1, 6, 7, 11, 12, 14, 15, 18, 20, 21, 23, 24, 27, 33, 36, 37, 38, 39, 40, 41, 44, 45, 46, 59]
 assert.equal(new Set(people.map(p=>p.id)).size,people.length)
 for(const p of people){
  const i=p.id
  assert.ok(!retired.includes(i))
  assert.match(p.livingChecked,/^\d{4}-\d{2}-\d{2}$/)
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

test('removed candidates are absent from voting and results',async()=>{
 const db=database()
 for(const person of [6,27]){
  assert.equal((await ballot(db,'voter',{person,day:1},86400000)).error,'closed')
  await db.prepare('INSERT INTO votes VALUES(?,?,?)').bind(1,String(person),person).run()
 }
 const state=await ballot(db,'voter',{person:2,day:1},86400000)
 assert.equal(state.total,1)
 assert.deepEqual(state.results.map(r=>r.person),[2])
 assert.deepEqual((await ballot(db,'voter',null,172800000)).history.map(h=>h.person),[2])
})

test('API rejects missing or malformed voting cookies without changing totals',async t=>{
 t.mock.method(Date,'now',()=>Date.UTC(2026,0,1))
 const {default:app}=await import('./worker.js')
 const DB=database()
 const url='https://test.local/api'
 const first=await app.fetch(new Request(url),{DB})
 const {day}=await first.json()
 const cookie=first.headers.get('set-cookie').split(';')[0]
 const cast=headers=>app.fetch(new Request(url,{
  method:'POST',headers:{'content-type':'application/json',...headers},
  body:JSON.stringify({day,person:13})
 }),{DB})
 for(const headers of [{},{cookie:'lp=invalid'},{cookie:'other_'+cookie}]){
  const rejected=await cast(headers)
  assert.equal(rejected.status,403)
  assert.deepEqual(await rejected.json(),{error:'cookies'})
 }
 const state=await app.fetch(new Request(url,{headers:{cookie}}),{DB})
 assert.equal((await state.json()).total,0)
 const accepted=await cast({cookie:'lang=en; '+cookie})
 assert.equal(accepted.status,200)
 const result=await accepted.json()
 assert.equal(result.mine,13)
 assert.equal(result.total,1)
})

test('API exposes aggregate results on return even without the original cookie',async()=>{
 const {default:app}=await import('./worker.js')
 const DB=database()
 const request=(cookie,body)=>app.fetch(new Request('https://test.local/api',{
  method:body?'POST':'GET',headers:{cookie,'content-type':'application/json'},
  body:body?JSON.stringify(body):undefined
 }),{DB})
 const first=await request('')
 const cookie=first.headers.get('set-cookie').split(';')[0]
 const {day}=await first.json()
 const cast=await (await request(cookie,{day,person:13})).json()
 assert.equal(cast.mine,13)
 const returning=await (await request(cookie)).json()
 assert.equal(returning.mine,13)
 const fresh=await (await request('')).json()
 assert.equal(fresh.mine,null)
 assert.equal(fresh.total,1)
 assert.deepEqual(fresh.results,[{person:13,votes:1}])
 assert.equal((await (await request(cookie,{day,person:4})).json()).mine,13)
})
