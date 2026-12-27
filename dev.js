import './build.js'
import handler from './dist/server/index.js'
import {database} from './db.js'
import {createServer} from 'node:http'
const DB=database('local.sqlite')
createServer(async(req,res)=>{
 try{
 const url='http://localhost'+req.url
 const response=await handler.fetch(new Request(url,{headers:req.headers,method:req.method,body:req.method==='POST'?req:undefined,duplex:'half'}),{DB})
 res.writeHead(response.status,Object.fromEntries(response.headers))
 res.end(Buffer.from(await response.arrayBuffer()))
 }catch(e){console.error(e);res.writeHead(500).end()}
}).listen(Number(process.argv.includes('--port')?process.argv[process.argv.indexOf('--port')+1]:process.env.PORT||3000),'127.0.0.1')
