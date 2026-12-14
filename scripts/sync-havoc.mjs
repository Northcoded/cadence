import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const lock=JSON.parse(await readFile('havoc.lock.json','utf8'));
const hash=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const revision=process.argv.slice(2).find(x=>x!=='--verify')||lock.revision;
if(!/^[a-f0-9]{40}$/.test(revision))throw Error('Expected full commit SHA');
const verify=process.argv.includes('--verify');
const files=Object.keys(lock.files);
const downloaded=await Promise.all(files.map(async name=>{
 const path='public/vendor/'+name;
 const b=verify?await readFile(path):Buffer.from(await (async()=>{const r=await fetch('https://raw.githubusercontent.com/'+lock.repository+'/'+revision+'/'+path,{signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error(path+': '+r.status);return r.arrayBuffer()})());
 const sha=hash(b);
 if((verify||revision===lock.revision)&&sha!==lock.files[name])throw Error('Havoc hash mismatch: '+name);
 return {path,b,name,sha};
}));
if(!verify){await mkdir('public/vendor',{recursive:true});for(const f of downloaded){await writeFile(f.path,f.b);lock.files[f.name]=f.sha;}lock.revision=revision;await writeFile('havoc.lock.json',JSON.stringify(lock,null,2)+'\n');}
console.log('Havoc '+revision+' verified');
