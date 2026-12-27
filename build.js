import {readFileSync as read,writeFileSync as write,mkdirSync,copyFileSync} from 'node:fs'
mkdirSync('dist/server',{recursive:true})
mkdirSync('dist/.openai',{recursive:true})
copyFileSync('.openai/hosting.json','dist/.openai/hosting.json')
const page=read('index.html','utf8').replace(/@(\w+)\.png/g,(_,id)=>'data:image/png;base64,'+read('public/'+id+'.png').toString('base64'))
write('dist/server/index.js','const PAGE='+JSON.stringify(page)+';\n'+read('worker.js','utf8'))

// Include a snapshot of the reviewed public source files on release builds only.
if (process.env.RELEASE === '1') {
  const {execFileSync}=await import('node:child_process')
  const zip=execFileSync('git',['archive','--format=zip','HEAD','--',
    '.gitignore','.openai/hosting.json','README.md','art.py','build.js','db.js',
    'dev.js','index.html','package.json','public','vote.test.js','worker.js'])
  const path='dist/server/index.js'
  write(path,'const SOURCE="'+zip.toString('base64')+'";\n'+read(path,'utf8'))
}
