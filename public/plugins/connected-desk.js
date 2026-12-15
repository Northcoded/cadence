/* Connected Desk: existing records, no external AI or automatic writes. */
Cadence.registerPlugin({
  id: 'connected-desk', name: 'Connected Desk', category: 'Productivity', version: '1.0.0',
  description: 'Daily planning, client briefings and shared context.',
  setup(api) {
    const E = api.ui.esc;
    const rows = ts => ts.slice(0,12).map(t => api.ui.taskRow(t)).join('') || '<p class="muted">Nothing here yet.</p>';
    const sources = c => Object.entries(c.sources).map(([key,value]) => {
      if (key === 'calendar:events' && Array.isArray(value)) return '<h3>Calendar</h3>'+value.slice(0,8).map(e=>'<p>'+E(e.title || 'Meeting')+' · '+E(new Date(e.start).toLocaleString())+'</p>').join('');
      if (key === 'desk:tickets' && Array.isArray(value)) return '<h3>Support tickets</h3>'+rows(value);
      if (key === 'household:household' && value) return '<h3>Household</h3><p>'+E(value.bills)+' recurring bills</p>'+value.renewals.map(d=>'<p>'+E(d.kind || 'Renewal')+' · '+E(d.date)+'</p>').join('');
      if (key === 'connected-apps:apps' && value) return '<h3>Connected apps</h3>'+Object.entries(value).map(([name,x])=>'<p>'+E(name)+' · '+E(!x.configured?'Not configured':x.available?'Connected':'Unavailable')+(x.open!=null?' · '+E(x.open)+' open items':'')+'</p>'+ (x.upcoming||[]).map(t=>'<p>'+E(t.title)+' '+E(t.date)+'</p>').join('')+Object.entries(x.counts||{}).map(([k,n])=>'<p>'+E(k.replace(/_/g,' '))+' · '+E(n)+'</p>').join('')).join('');
      if (key === 'music-link:playback' && value?.playing) return '<h3>Music</h3><p>'+E(value.title)+' · '+E(value.artist)+'</p>';
      if (key === 'intern:personality' && value) return '<h3>The intern</h3><p>'+E(value.name)+'</p>';
      if (key === 'momentum:momentum' && value) return '<h3>Momentum</h3><p>'+E(value.xp)+' XP · '+E(value.streak)+' day streak</p>';
      return '';
    }).join('');
    function brief(clientId) {
      const c = api.context.snapshot(clientId);
      api.ui.modal(E(c.clients[0]?.name || 'Client') + ' briefing', '<h3>Ready to work on</h3>'+rows(c.due)+'<h3>Other open commitments</h3>'+rows(c.next)+'<h3>Recent meetings</h3>'+c.meetings.map(m=>'<p>'+E(m.title || m.name || (m.start ? new Date(m.start).toLocaleDateString() : 'Meeting'))+'</p>').join('')+sources(c), '');
    }
    api.commands.add({title:'Connected Desk: daily plan',run:()=>api.ui.navigate('view-connected-desk')});
    api.commands.add({title:'Connected Desk: client briefing',run:()=>{ const c=api.context.snapshot(); api.ui.modal('Choose a client',c.clients.map(x=>'<button class="btn" data-connected-client="'+E(x.id)+'">'+E(x.name)+'</button>').join(''),''); document.querySelectorAll('[data-connected-client]').forEach(el=>el.addEventListener('click',()=>brief(el.getAttribute('data-connected-client')))); }});
    api.views.add({id:'connected-desk',title:'Connected Desk',icon:'list-todo',render(el){const c=api.context.snapshot();el.innerHTML='<h2>Daily plan</h2><h3>Suggested focus</h3>'+rows(c.focus)+'<h3>Ready to work on</h3>'+rows(c.due)+'<h3>Other commitments</h3>'+rows(c.next)+'<p class="muted">'+E(c.completed)+' completed tasks</p>'+sources(c); }});
    api.context.add('progress',()=>({completed:api.tasks.list(t=>t.done).length}));
  }
});
