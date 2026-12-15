const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('public/core.js','utf8');
const start=source.indexOf('  function createPluginScope()');
const end=source.indexOf('  function makeApi(pid)',start);
const create=vm.runInNewContext(source.slice(start,end)+'\ncreatePluginScope',{AbortController,AbortSignal,setTimeout,clearTimeout,setInterval,clearInterval,console,fetch});
test('scope cancels timers and listeners and guards stale callbacks',async()=>{const s=create(), target=new EventTarget();let n=0;s.api.listen(target,'tick',()=>n++);s.api.timeout(()=>n++,5);s.api.interval(()=>n++,5);const stale=s.api.guard(()=>n++);target.dispatchEvent(new Event('tick'));s.dispose();s.dispose();target.dispatchEvent(new Event('tick'));stale();await new Promise(r=>setTimeout(r,20));assert.equal(n,1);assert.equal(s.api.signal.aborted,true);});
test('cleanup runs once in reverse order and late resources dispose immediately',()=>{const s=create(),a=[];s.api.cleanup(()=>a.push(1));s.api.own(2,n=>a.push(n));s.dispose();s.api.cleanup(()=>a.push(3));assert.deepEqual(a,[2,1,3]);});

test('diagnostics count live resources and return to zero after disposal',()=>{const s=create();const cancel=s.api.interval(()=>{},1000);s.api.timeout(()=>{},1000);assert.equal(s.api.stats().resources,2);cancel();assert.equal(s.api.stats().resources,1);s.dispose();assert.equal(s.api.stats().resources,0);});
