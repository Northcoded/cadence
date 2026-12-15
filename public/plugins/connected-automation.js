/* Explicit opt-in, local daily briefing; no external writes. */
Cadence.registerPlugin({
 id:'connected-automation',name:'Connected automations',category:'Productivity',version:'1.0.0',
 description:'Optional daily planning reminder while Desk is open.',
 setup(api){
   const check=()=>{
     if(!api.storage.get('daily') || document.hidden || api.system().demo) return;
     const day=api.util.todayKey();
     if(api.storage.get('last')===day) return;
     const c=api.context.snapshot();
     if(!c.due.length) return;
     api.storage.set('last',day);
     api.notify({title:'Your daily plan is ready',body:c.due.length+' commitments to review',route:'view-connected-desk'});
   };
   api.commands.add({title:'Toggle daily planning reminder',run:()=>{const on=!api.storage.get('daily');api.storage.set('daily',on);api.ui.toast(on?'Daily planning reminder enabled':'Daily planning reminder disabled');if(on)check();}});
   api.commands.add({title:'Toggle server daily planning push',run:async()=>{
     if(api.system().mode!=='nas'){api.ui.toast('Server connection required');return;}
     try{const r=await api.lifecycle.fetch('api/push/daily-plan');if(!r.ok)throw Error();const current=await r.json();if(!api.lifecycle.active())return;
       const next=await api.lifecycle.fetch('api/push/daily-plan',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({enabled:!current.enabled})});if(!next.ok)throw Error();
       if(api.lifecycle.active()){if(!current.enabled)api.storage.set('daily',false);api.ui.toast(current.enabled?'Server daily planning disabled':'Server daily planning enabled for subscribed devices');}
     }catch{if(api.lifecycle.active())api.ui.toast('Could not update server reminder');}
   }});
   api.commands.add({title:'Daily planning: server status',run:async()=>{try{const r=await api.lifecycle.fetch('api/push/daily-plan');if(!r.ok)throw Error();const d=await r.json();if(!api.lifecycle.active())return;api.ui.modal('Daily planning','<p>'+ (d.enabled?'Enabled':'Disabled')+'</p><p>Hour: '+api.ui.esc(d.hour)+'</p><p>Last delivery: '+api.ui.esc(d.lastDelivery||'None')+'</p>','');}catch{api.ui.toast('Server unavailable');}}});
   api.commands.add({title:'Daily planning: configure delivery',run:async()=>{
     try{const r=await api.lifecycle.fetch('api/push/daily-plan');if(!r.ok)throw Error();const d=await r.json();if(!api.lifecycle.active())return;
       api.ui.modal('Daily planning','<label>Server time <select id="connected-plan-hour" class="inp">'+Array.from({length:24},(_,h)=>'<option value="'+h+'" '+(h===d.hour?'selected':'')+'>'+String(h).padStart(2,'0')+':00</option>').join('')+'</select></label>','<button class="btn primary" id="connected-plan-save">Save</button>');
       document.getElementById('connected-plan-save').onclick=async()=>{if(!api.lifecycle.active())return;try{const x=await api.lifecycle.fetch('api/push/daily-plan',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({hour:Number(document.getElementById('connected-plan-hour').value)})});if(!x.ok)throw Error();if(api.lifecycle.active()){api.ui.close();api.ui.toast('Delivery time saved');}}catch{if(api.lifecycle.active())api.ui.toast('Could not save delivery time');}};
     }catch{if(api.lifecycle.active())api.ui.toast('Server unavailable');}
   }});
   api.lifecycle.timeout(check,5000);
   api.lifecycle.interval(check,60000);
   api.lifecycle.listen(document,'visibilitychange',check);
 }
});
