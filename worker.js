import people from './people.json' with {type:'json'}
const eligible=people.map(p=>p.id)
const dayLength = 86400000
export async function ballot(db, voter, body, now = Date.now()) {
  const day = Math.floor(now / dayLength)
  await db.prepare('CREATE TABLE IF NOT EXISTS votes(day INTEGER,voter TEXT,person INTEGER,PRIMARY KEY(day,voter))').run()
  // Earlier rounds are immutable. Break ties by first vote received.
  const past = await db.prepare(`SELECT day, person, count(*) AS votes FROM votes WHERE day < ?
    GROUP BY day, person ORDER BY day, votes DESC, min(rowid)`).bind(day).all()
  const active = [...eligible]
  const history = []
  for(const row of past.results){
    if(history.at(-1)?.day===row.day || !active.includes(row.person)) continue
    active.splice(active.indexOf(row.person),1)
    history.push(row)
  }
  if(body){
    if(body.day!==day || !active.includes(body.person) || active.length<2) return {error:'closed'}
    // A retired pick can be replaced once. A valid vote stays locked.
    await db.prepare(`INSERT INTO votes VALUES(?,?,?) ON CONFLICT(day,voter)
      DO UPDATE SET person=excluded.person WHERE votes.person NOT IN (${eligible.join(',')})`)
      .bind(day,voter,body.person).run()
  }
  const {results:rows} = await db.prepare('SELECT person,count(*) AS votes FROM votes WHERE day=? GROUP BY person ORDER BY votes DESC,min(rowid)').bind(day).all()
  const results=rows.filter(row=>active.includes(row.person))
  const pick = await db.prepare('SELECT person FROM votes WHERE day=? AND voter=?').bind(day,voter).first()
  const mine=active.includes(pick?.person)?pick:null
  return {day,now,active,history,mine:mine?.person??null,total:results.reduce((n,r)=>n+r.votes,0),results}
}
export default {async fetch(req,env){
  const path=new URL(req.url).pathname
  const portrait=path.match(/^\/portrait\/(\d+)\.webp$/)
  if(portrait && PHOTOS[portrait[1]])return new Response(Uint8Array.from(atob(PHOTOS[portrait[1]]),c=>c.charCodeAt(0)),{headers:{'content-type':'image/webp','cache-control':'public,max-age=86400'}})
  if(path==='/source.zip' && SOURCE)return new Response(Uint8Array.from(atob(SOURCE),c=>c.charCodeAt(0)),{headers:{'content-type':'application/zip','content-disposition':'attachment; filename=last-person.zip'}})
  if(path==='/api'){
    if(!['GET','POST'].includes(req.method))return new Response(null,{status:405})
    let body
    if(req.method==='POST'){
      if(req.headers.get('content-type')!=='application/json')return new Response(null,{status:415})
      try {body=await req.json()} catch {return new Response(null,{status:400})}
    }
    let id=req.headers.get('cookie')?.match(/(?:^|; *)lp=([0-9a-f-]{36})(?:;|$)/)?.[1]
    const headers={'cache-control':'private, no-store'}
    if(!id){
      if(body)return Response.json({error:'cookies'},{status:403})
      id=crypto.randomUUID()
      headers['set-cookie']='lp='+id+'; HttpOnly; Path=/; SameSite=Lax; Max-Age=31536000'+(req.url.startsWith('https')?'; Secure':'')
    }
    const state=await ballot(env.DB,id,body)
    return Response.json(state,{headers,status:state.error?409:200})
  }
  return new Response(path==='/'?PAGE:'Not found',{status:path==='/'?200:404,headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-cache'}})
}}
