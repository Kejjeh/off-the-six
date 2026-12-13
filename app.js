'use strict';
const $=id=>document.getElementById(id);
const box=$('box'), body=$('body');
const types=['All','Games','Food','Walks','Culture','Sports','Dance','Volunteer'];
const paths={
 Games:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2 M7 7h.6M16 7h.6M12 12h.6M7 17h.6M16 17h.6',
 Food:'M4 3v6q3 4 6 0V3M7 3v18M19 21V3q-5 2-5 10h5',
 Walks:'M13 4a1.5 1.5 0 1 1 .01 0M5 12l2-4 5-1 4 5h4m-8-5-2 7 5 2 2 5m-7-7-2 4-5 3',
 Culture:'M2 9l10-6 10 6ZM3 21h18M5 12v6m5-6v6m4-6v6m5-6v6',
 Sports:'M12 2a10 10 0 1 0 .01 0M3 8q10 0 13 13M8 3q3 11 13 13',
 Dance:'M9 17V6l11-3v12M9 10l11-3M9 17a3 2.5 0 1 0 .01 .1M20 15a3 2.5 0 1 0 .01 .1',
 Volunteer:'M12 21 4 13C-3 5 8 0 12 7c4-7 15-2 8 6Z',
 All:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'
};
const icon=t=>'<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[t]+'"/></svg>';
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const route=e=>'<span class="train l'+(e.line||6)+'">'+(e.line||6)+'</span> '+e.stop+' <span class="walk">· ~'+e.walk+' min walk</span>';
const fmt=s=>display(s.d)+' · '+hour(s.t)+(s.e.end?' – '+hour(s.e.end):'');
const actions=s=>'<div class="links"><a target="_blank" rel="noopener noreferrer" href="'+esc(source(s))+'">Organizer ↗</a><a target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/dir/?api=1&amp;travelmode=transit&amp;destination='+encodeURIComponent(address(s.e))+'">Directions ↗</a><button data-ics="'+s.key+'">Calendar ↓</button></div>';
const keyName='off-six.plan.1';
let picks=[],received=[],reply=[],topic='All',visible=[],timer,mode='',selected;
try{picks=readKeys(localStorage.getItem(keyName)||'').filter(s=>s.start>clock())}catch{}
function toast(msg){
 $('notice').textContent=msg;
 clearTimeout(timer);
 timer=setTimeout(()=>$('notice').textContent='',3000);
}
function storePlan(){
 try{localStorage.setItem(keyName,picks.map(s=>s.key).join(','))}catch{toast('Storage unavailable. Copy a link to keep these picks.')}
 render();
}
function render(){
 const now=clock(),today=now.slice(0,10),cost=$('cost').value,area=$('area').value,when=$('when').value;
 $('day').min=today;
 $('day').hidden=when!=='pick';
 $('count').textContent=picks.filter(s=>s.start>now).length;
 $('review').textContent='Listings reviewed '+stamp(reviewed).toLocaleDateString('en-US',{timeZone:'UTC',month:'long',day:'numeric',year:'numeric'})+'. Dates roll forward from published schedules. Flexible plans are suggestions.';
 for(const b of $('topics').children)b.setAttribute('aria-pressed',b.dataset.topic===topic);
 visible=[];
 for(const e of events){
  if(topic!=='All'&&e.type!==topic)continue;
  if(area&&area!==e.stop&&area!==String(e.line||6)&&!(area==='ues'&&ues(e)))continue;
  if(cost&&!(cost==='free'?e.price===0:cost==='cheap'?e.price<=25:e.price>25))continue;
  if($('kind').value&&$('kind').value!==(e.own?'On your own':'Hosted'))continue;
  if(![e.title,e.place,e.type,e.address,e.stop,e.note].join(' ').toLowerCase().includes($('search').value.trim().toLowerCase()))continue;
  const slots=options(e,now,when,$('day').value);
  if(slots.length)visible.push({e,slots});
 }
 visible.sort((a,b)=>Number(!!a.e.line)-Number(!!b.e.line)||a.slots[0].start.localeCompare(b.slots[0].start)||Number(ues(b.e))-Number(ues(a.e)));
 $('stats').textContent=visible.length+' outing'+(visible.length===1?'':'s')+'  ·  New York time';
 const groups=[
 ['Coming up','Listed dates and regular schedules. Check each organizer for changes.',v=>!flex(v.e)&&!v.e.line],
 ['Choose a time','Suggested meetups. Confirm hours or book a slot before you go.',v=>flex(v.e)&&!v.e.line],
 ['Along the 2','Another option across the park.',v=>v.e.line]];
 $('results').innerHTML=groups.map(([title,hint,test])=>{
  const rows=visible.filter(test);
  return !rows.length?'':'<section><h3>'+title+'</h3><p class="hint">'+hint+'</p><div class="grid">'+rows.map(card).join('')+'</div></section>';
 }).join('')||'<div class="empty"><h3>No outings match.</h3><p>Try another day or expand your search.</p><button data-reset>Show everything</button></div>';
}
function card({e,slots}){
 const s=slots[0],saved=picks.some(x=>x.e===e&&x.start>clock());
 return '<article class="'+e.type+'"><div class="row"><span class="tag">'+icon(e.type)+e.type+'</span><span class="fee">'+e.fee+'</span></div>'+
 '<h4>'+e.title+'</h4><p class="place">'+e.place+'</p><div class="route">'+route(e)+'</div>'+
 '<div class="bottom"><div class="row small"><span>'+(flex(e)?'Choose a time':s.label)+'</span><span>'+(e.own?'On your own':'Hosted')+'</span></div>'+
 '<div class="row"><strong>'+(flex(e)&&!['pick','today','weekend','week','eve'].includes($('when').value)?(e.from&&e.from>clock().slice(0,10)?'From '+display(e.from):e.id==='pantry'?'Mon – Sat':'Flexible') :fmt(s))+'</strong>'+
 '<button class="open" data-open="'+e.id+'" aria-label="View '+e.title+'">'+(saved?'✓ Saved':flex(e)?'Plan':'View')+' →</button></div></div></article>';
}
function modal(title,html,name){
 mode=name;
 $('modalTitle').textContent=title;
 body.innerHTML=html;
 if(!box.open)box.showModal();
 box.scrollTop=0;
}
function detail(id){
 const v=visible.find(v=>v.e.id===id);
 if(!v)return;
 const {e,slots}=v;
 const flexible=flex(e);
 selected=slots[0];
 const dateOptions=slots.map(s=>'<option value="'+s.key+'">'+fmt(s)+' · '+s.d.slice(0,4)+'</option>').join('');
 modal(e.title,'<strong>'+e.place+' · '+e.fee+'</strong><p>'+e.address+'</p><div class="route">'+route(e)+'</div><p class="detail">'+e.note+'</p>'+
 (flexible?'<div class="pair"><label>Propose a date<input id="date" type="date" min="'+[clock().slice(0,10),e.from||''].sort().pop()+'" '+(e.until?'max="'+e.until+'"':'')+' value="'+selected.d+'"></label><label>Time in NYC'+(e.times?'<select id="time"></select>':'<input type="time" id="time" min="06:00" max="23:00" value="'+selected.t+'">')+'</label></div>':
 '<label>Matching times in NYC<select id="slot">'+dateOptions+'</select></label>')+
 '<div id="decision"></div><p class="hint">Adding a pick or a calendar entry does not reserve a spot.</p>','details');
 function change(){
  if(flexible){
   const d=$('date').value;
   if(e.times){
    const t=$('time').value||selected.t;
    const times=ranges(e,d);
    $('time').innerHTML=times.map(x=>'<option value="'+x+'">'+hour(x)+'</option>').join('');
    if(times.includes(t))$('time').value=t;
   }
   selected=slot(e,d,$('time').value);
  }else selected=slots.find(s=>s.key===$('slot').value);
  const ok=selected.d&&valid(selected)&&selected.start>clock();
  const saved=picks.some(s=>s.key===selected.key);
  $('decision').innerHTML=ok?'<p class="hint">'+selected.label+' · '+(flexible?'Verify this slot with the venue.':selected.label==='Usual schedule'?'Projected from a repeating schedule. Confirm before leaving.':'Check availability.')+(e.end?'':' Calendar holds one hour.')+'</p>'+actions(selected)+'<button class="primary full" data-add>'+(saved?'Remove this pick':'+ Add to my picks')+'</button>':'<p role="alert">Choose an available future date and time. Check the organizer for exceptions.</p>';
 }
 for(const control of body.querySelectorAll('input,select'))control.onchange=change;
 change();
}

function list(incoming=false){
 const now=clock();
 const rows=(incoming?received:picks).filter(s=>s.start>now).sort((a,b)=>a.start.localeCompare(b.start));
 const stale=incoming&&received.length!==rows.length;
 const isReply=location.hash.startsWith('#reply=');
 if(!incoming)picks=rows;
 const intro=incoming?(isReply?'These are the times your friend chose. Save a pick or add it to your calendar.':'Mark the times that work and send a reply link to your friend.'):'Add a few options, then share a link so your friend can choose.';
 modal(incoming?(isReply?'Friend’s choices':'Shared plan'):'My picks',
 '<p>'+intro+'</p>'+(stale?'<p>Past times have been hidden.</p>':'')+
 (rows.length?rows.map(s=>'<div class="pick"><div class="row"><strong>'+s.e.title+'</strong><span class="fee">'+s.e.fee+'</span></div><p>'+fmt(s)+' · '+s.d.slice(0,4)+'</p><p>'+s.e.place+' · '+s.e.address+'</p><div class="route">'+route(s.e)+'</div><p class="hint">'+s.label+(s.e.end?'':' · Calendar holds one hour')+'</p><details><summary>What to expect</summary><p>'+s.e.note+'</p></details>'+actions(s)+
 (incoming&&!isReply?'<button data-vote="'+s.key+'" aria-pressed="'+reply.includes(s.key)+'">'+(reply.includes(s.key)?'✓ Works for me':'Works for me')+'</button> ':'')+
 '<button data-toggle="'+s.key+'">'+(picks.some(x=>x.key===s.key)?'Remove from my picks':'Save to my picks')+'</button></div>').join('')+
 (incoming&&isReply?'':'<div id="send"></div>'):'<p class="empty">'+(incoming?'No upcoming times in this link. Ask for a fresh list.':'Open an outing and choose a time to start.')+'</p>')+
 '<button class="full" data-dismiss>Explore outings</button>',incoming?'received':'mine');
 updateShare();
}
function updateShare(){
 if(!$('send'))return;
 const incoming=mode==='received';
 const keys=incoming?reply:picks.map(s=>s.key);
 const url=location.origin+location.pathname+(incoming?'#reply=':'#plan=')+keys.join(',');
 $('send').innerHTML='<p class="hint">Anyone with this link can see the selected outings and times. Edits need a new link. Nothing is booked.</p>'+
 (keys.length?'<label>'+(incoming?'Reply':'Plan')+' link<input readonly id="url" value="'+esc(url)+'"></label><div class="row share"><button class="primary" data-copy>Copy '+(incoming?'reply':'plan')+' link</button>'+(navigator.share?'<button data-share>Share…</button>':'')+'</div><p id="feedback" role="status"></p>':'<p>Mark a time to create a reply.</p>');
}
function toggle(s){
 if(!s||s.start<=clock())return;
 if(picks.some(x=>x.key===s.key))picks=picks.filter(x=>x.key!==s.key);
 else if(picks.length<30)picks.push(s);
 else {alert('This plan has 30 picks. Remove one to make space.');return}
 storePlan();
}
function incoming(){
 if(!/^#(plan|reply)=/.test(location.hash))return;
 received=readKeys(location.hash.split('=')[1]);
 reply=[];
 list(true);
}
function reset(){
 for(const id of ['area','cost','when','kind','search','day'])$(id).value='';
 topic='All';render();
}
$('topics').innerHTML=types.map(t=>'<button data-topic="'+t+'">'+icon(t)+t+'</button>').join('');
for(const stop of [...new Set(events.map(e=>e.stop))]){
 const e=events.find(x=>x.stop===stop);
 $('area').add(new Option((e.line||6)+' · '+stop,stop));
}
$('plan').onclick=()=>list();
$('clear').onclick=reset;
$('close').onclick=()=>box.close();
box.onclose=()=>{
 if(mode==='received'&&location.hash)history.replaceState(null,'',location.pathname+location.search);
 mode='';
};
for(const id of ['day','when','area','kind','cost'])$(id).onchange=()=>{
 if($('when').value==='pick'&&!$('day').value)$('day').value=clock().slice(0,10);
 render();
 if(id==='when'&&$('when').value==='pick')try{$('day').showPicker()}catch{}
};
$('search').oninput=render;
document.addEventListener('click',async event=>{
 const b=event.target.closest('button');
 if(!b)return;
 const a=b.dataset;
 if(a.topic){topic=a.topic;render()}
 if(a.open)detail(a.open);
 if('reset' in a)reset();
 if('dismiss' in a)box.close();
 if('add' in a){
  toggle(selected);box.close();
  toast(picks.some(s=>s.key===selected.key)?'Saved to My picks':'Pick removed');
 }
 if(a.toggle){
  const pos=box.scrollTop;
  toggle(readKeys(a.toggle)[0]);list(mode==='received');box.scrollTop=pos;
 }
 if(a.vote){
  reply=reply.includes(a.vote)?reply.filter(k=>k!==a.vote):[...reply,a.vote];
  b.setAttribute('aria-pressed',reply.includes(a.vote));
  b.textContent=reply.includes(a.vote)?'✓ Works for me':'Works for me';
  updateShare();
 }
 if('copy' in a||'share' in a){
  const input=$('url'),feedback=$('feedback');
  try{
   if('share' in a)await navigator.share({title:'Off the 6',url:input.value});
   else{await navigator.clipboard.writeText(input.value);feedback.textContent='Link copied. Paste it into your chat.'}
  }catch(error){if(error.name!=='AbortError'){input.select();feedback.textContent='Select and copy the link above.'}}
 }
 if(a.ics){
  const s=readKeys(a.ics)[0];
  if(!s)return;
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([calendar(s)],{type:'text/calendar;charset=utf-8'}));
  link.download=s.key+'.ics';document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
 }
});
window.addEventListener('hashchange',incoming);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!box.open)render()});
setInterval(()=>{if(!box.open)render()},60000);
render();incoming();
