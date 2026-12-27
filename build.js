import {readFileSync as read,writeFileSync as write,mkdirSync,copyFileSync} from 'node:fs'
import people from './people.json' with {type:'json'}
import credits from './credits.json' with {type:'json'}
mkdirSync('dist/server',{recursive:true})
mkdirSync('dist/.openai',{recursive:true})
copyFileSync('.openai/hosting.json','dist/.openai/hosting.json')
const photos={}
for(const {id,livingChecked} of people){
  if(!livingChecked||photos[id]||!credits[id]?.author)throw Error('Check profile '+id)
  photos[id]=read('public/'+id+'.webp').toString('base64')
}
const page=read('index.html','utf8')
  .replace('/*ROSTER*/',()=>JSON.stringify(people).replaceAll('<','\\u003c'))
  .replace('/*CREDITS*/',()=>JSON.stringify(credits).replaceAll('<','\\u003c'))
  .replace(/@(\w+)\.png/g,(_,id)=>'data:image/png;base64,'+read('public/'+id+'.png').toString('base64'))
const worker=read('worker.js','utf8').replace(/^import people .*$/m,'const people='+JSON.stringify(people.map(({id})=>({id}))))
const path='dist/server/index.js'
let source=''
if (process.env.RELEASE === '1') {
  const {execFileSync}=await import('node:child_process')
  const zip=execFileSync('git',['archive','--format=zip','HEAD','--',
    '.gitignore','.openai/hosting.json','README.md','art.py','build.js','db.js',
    'dev.js','index.html','package.json','public','people.json','credits.json','vote.test.js','worker.js'],{maxBuffer:8*1024*1024})
  source=zip.toString('base64')
}
write(path,`const SOURCE="${source}", PAGE=${JSON.stringify(page)}, PHOTOS=${JSON.stringify(photos)};\n${worker}`)
