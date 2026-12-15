/* Read-only operator-configured app connections. */
Cadence.registerPlugin({
 id:'connected-apps',name:'Connected apps',category:'Productivity',version:'1.0.0',spaces:['life'],
 description:'Read-only Mailbox commitments and Request queue status.',
 setup(api){
   let state=null,busy=false;
   async function refresh(){
     if(busy || !api.lifecycle.active() || document.hidden || api.system().mode!=='nas')return;
     busy=true;
     try{const r=await api.lifecycle.fetch('api/connected/apps',{cache:'no-store',signal:AbortSignal.timeout(12000)});if(!r.ok)return;const next=await r.json();if(api.lifecycle.active())state=next;}catch{}finally{busy=false;}
   }
   api.context.add('apps',(day,clientId)=>clientId?undefined:state);
   api.lifecycle.timeout(refresh,3000);api.lifecycle.interval(refresh,120000);
   api.commands.add({title:'Connected apps: status',run:async()=>{await refresh();if(!api.lifecycle.active())return;const E=api.ui.esc;api.ui.modal('Connected apps',Object.entries(state||{}).map(([k,x])=>'<p>'+E(k)+': '+E(!x.configured?'Not configured':x.available?'Connected':'Unavailable')+(x.open!=null?' · '+E(x.open)+' open items':'')+'</p>').join('')||'<p>No connection data yet.</p>','');}});
 }
});
