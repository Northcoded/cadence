const {test}=require('node:test');
const assert=require('node:assert/strict');
const {EventEmitter}=require('node:events');
const live=require('../server/lib/live');
const {readBody}=require('../server/lib/http');
function client(){const req=new EventEmitter(),res=new EventEmitter();res.writeHead=()=>{};res.write=()=>true;res.destroy=()=>{res.destroyed=true;res.emit('close')};live.subscribe(req,res);return {req,res};}
test('live stream tracks response lifetime, not completed request',()=>{const {req,res}=client();req.emit('close');assert.equal(live.count(),1);res.emit('close');assert.equal(live.count(),0);});
test('slow stream is disconnected instead of buffering indefinitely',()=>{const {res}=client();res.write=()=>false;live.broadcast({kind:'sync'});assert.equal(res.destroyed,true);assert.equal(live.count(),0);});
test('aborted request body rejects',async()=>{const req=new EventEmitter();const pending=readBody(req);req.emit('aborted');await assert.rejects(pending,/aborted/);});
