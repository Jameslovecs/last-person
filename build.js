import {readFileSync as read,writeFileSync as write,mkdirSync,copyFileSync} from 'node:fs'
mkdirSync('dist/server',{recursive:true})
mkdirSync('dist/.openai',{recursive:true})
copyFileSync('.openai/hosting.json','dist/.openai/hosting.json')
const page=read('index.html','utf8').replace(/@(\w+)\.png/g,(_,id)=>'data:image/png;base64,'+read('public/'+id+'.png').toString('base64'))
write('dist/server/index.js','const PAGE='+JSON.stringify(page)+';\n'+read('worker.js','utf8'))
