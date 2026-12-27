import {DatabaseSync} from 'node:sqlite'
export function database(name=':memory:'){
 const db=new DatabaseSync(name)
 return {prepare(sql){
   const s=db.prepare(sql)
   let args=[]
   return {bind(...a){args=a;return this},run:()=>s.run(...args),all:()=>({results:s.all(...args)}),first:()=>s.get(...args)}
 }}
}
