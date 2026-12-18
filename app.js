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
const fmt=s=>display(s.d)+' · '+hour(s.t)+(s.finish?' – '+hour(s.finish):'');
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
const flags=new Set(),starKey='off-six.stars.1',stars=new Set();
let modalHash='',missingNight=false;
const startParams=new URLSearchParams(location.search);
let view=['week','route','duos','night','browse'].includes(startParams.get('view'))?startParams.get('view'):
 (document.documentElement.hasAttribute('data-portable')&&nightOptions(clock()).length?'night':'browse'),weekOffset=0,agendaDate='',incomingMode='',maybe=[],declined=[],pairRows=[],pairChoices=[],shareRows=[];
const offline=location.protocol==='file:'||document.documentElement.hasAttribute('data-portable');
try{for(const id of (localStorage.getItem(starKey)||'').split(','))if(events.some(e=>e.id===id))stars.add(id)}catch{}
function star(e){
 return '<button class="star" data-star="'+e.id+'" aria-label="Favorite '+e.title+'" aria-pressed="'+stars.has(e.id)+'">'+(stars.has(e.id)?'★':'☆')+'</button>';
}
function weekStrip(today,week){
 const days=Array.from({length:7},(_,i)=>shift(week,i));
 if(!days.includes(agendaDate))agendaDate='';
 const numbers=days.map(d=>visible.filter(v=>v.slots.some(s=>s.d===d)).length);
 $('weekbar').innerHTML='<div class="row weekhead"><button data-move="-1" aria-label="Previous week" '+(weekOffset===0?'disabled':'')+'>←</button><button data-move="0">Today</button><b>'+display(week).slice(5)+' – '+display(days[6]).slice(5)+'</b><button data-move="1" aria-label="Next week">→</button></div><div class="strip">'+days.map((d,i)=>'<button data-day="'+d+'" aria-pressed="'+(d===agendaDate)+'"><small>'+display(d).slice(0,3)+'</small><b>'+Number(d.slice(-2))+'</b><small>'+numbers[i]+'<span> ideas</span></small></button>').join('')+'</div>';
}
function render(){
 const now=clock(),today=now.slice(0,10),cost=$('cost').value,area=$('area').value;
 const weekly=view==='week',duos=view==='duos',week=shift(today,weekOffset*7),when=weekly?'agenda':$('when').value;
 $('when').hidden=weekly;
 $('day').min=today;
 $('day').hidden=when!=='pick';
 $('weekbar').hidden=!weekly;
 $('duobar').hidden=!duos;
 const night=view==='night';
 $('nightBar').hidden=!night;
 $('quick').hidden=duos||night;
 $('browseFilters').hidden=duos||night;
 $('heading').textContent=weekly?'Seven days':view==='route'?'Explore by stop':'Explore outings';
 $('count').textContent=picks.filter(s=>s.start>now).length;
 $('review').textContent='Regular activities reviewed '+stamp(reviewed).toLocaleDateString('en-US',{timeZone:'UTC',month:'long',day:'numeric',year:'numeric'})+
  '. Future repeats are projected from regular schedules. '+(night?'Night out menus checked December 15, 2026. Ticket listings captured December 17, 2026 (NYC). ':'')+
  'Confirm holiday changes and ticket availability.'
 for(const b of $('views').children)b.setAttribute('aria-pressed',b.dataset.view===view);
 for(const b of $('quick').children)b.setAttribute('aria-pressed',flags.has(b.dataset.filter));
 for(const b of $('topics').children)b.setAttribute('aria-pressed',b.dataset.topic===topic);
 visible=[];
 $('stats').hidden=duos||night;
 if(night){drawNights(now);return}
 if(duos){drawCombos(now);return}
 for(const e of events){
  if(topic!=='All'&&e.type!==topic)continue;
  if(area&&area!==e.stop&&area!==String(e.line||6)&&!(area==='ues'&&ues(e)))continue;
  if(cost&&!(cost==='free'?e.price===0:cost==='cheap'?e.price<=25:e.price>25))continue;
  if($('kind').value&&$('kind').value!==(e.own?'On your own':'Hosted'))continue;
  if(flags.has('star')&&!stars.has(e.id)||flags.has('indoors')&&!indoor.includes(e.id)||flags.has('social')&&!social.includes(e.id)||flags.has('near')&&e.walk>10)continue;
  if(![e.title,e.place,e.type,e.address,e.stop,e.note,activity(e)].join(' ').toLowerCase().includes($('search').value.trim().toLowerCase()))continue;
  let slots=options(e,now,when,weekly?week:$('day').value);
  if(flags.has('listed'))slots=slots.filter(s=>s.label==='Listed date');
  if(slots.length)visible.push({e,slots});
 }
 if(weekly){
  weekStrip(today,week);
  if(agendaDate)visible=visible.map(v=>({...v,slots:v.slots.filter(s=>s.d===agendaDate)})).filter(v=>v.slots.length);
 }
 visible.sort((a,b)=>Number(!!a.e.line)-Number(!!b.e.line)||a.slots[0].start.localeCompare(b.slots[0].start)||Number(ues(b.e))-Number(ues(a.e)));
 $('lucky').disabled=!visible.length;
 $('stats').textContent=visible.length+' outing'+(visible.length===1?'':'s')+'  ·  New York time'+(weekly&&agendaDate?'  ·  '+display(agendaDate)+'  ·  Tap the day again for the week':'');
 const groups=[
 ['Coming up','Listed dates and regular schedules. Check each organizer for changes.',v=>!flex(v.e)&&!v.e.line],
 ['Choose a time','Suggested meetups. Confirm hours or book a slot before you go.',v=>flex(v.e)&&!v.e.line],
 ['Along the 2','Another option across the park.',v=>v.e.line]];
 const empty='<div class="empty"><h3>'+(flags.has('star')&&!stars.size?'No favorites yet':'No outings match')+'</h3><p>'+(flags.has('star')&&!stars.size?'Tap the star on an outing to keep it here on this device.':'Try another day or expand your search.')+'</p><button data-reset>Reset filters</button></div>';
 const result=weekly?weekView(week):view==='route'?routeView():groups.map(([title,hint,test])=>{
  const rows=visible.filter(test);
  return !rows.length?'':'<section><h3>'+title+'</h3><p class="hint">'+hint+'</p><div class="grid">'+rows.map(card).join('')+'</div></section>';
 }).join('');
 $('results').innerHTML=result||empty;
}
function rowSlot(s,byStop=false){
 const e=s.e;
 return '<div class="entry '+e.type+'"><button class="entryOpen" data-open="'+e.id+'" data-key="'+s.key+'"><span class="tag">'+icon(e.type)+'</span><span class="start">'+(byStop?'<small>'+display(s.d)+'</small>':'')+hour(s.t)+'</span><span class="entryName"><b>'+e.title+'</b><small>'+e.place+' · '+(!byStop?(e.line||6)+' / '+e.stop+' · ':'')+'~'+e.walk+' min walk</small><small>'+s.label+' · '+e.fee+'</small></span><span class="arrow">→</span></button>'+star(e)+'</div>';
}
function weekView(week){
 return Array.from({length:7},(_,i)=>{
  const d=shift(week,i);
  if(agendaDate&&agendaDate!==d)return '';
  const entries=visible.map(v=>v.slots.find(s=>s.d===d)).filter(Boolean).sort((a,b)=>a.t.localeCompare(b.t));
  if(!entries.length)return '';
  return '<section class="agenda"><h3>'+display(d)+'</h3>'+entries.map(s=>rowSlot(s)).join('')+'</section>';
 }).join('');
}
function routeView(){
 return southbound.map(stop=>{
  const rows=visible.filter(v=>v.e.stop===stop).sort((a,b)=>a.e.walk-b.e.walk);
  if(!rows.length)return '';
  return '<section class="agenda station"><h3>'+route(rows[0].e).split(' <span class="walk">')[0]+' <small>· '+rows.length+' nearby</small></h3>'+rows.map(v=>rowSlot(v.slots[0],true)).join('')+'</section>';
 }).join('');
}
function nightPrice(s){
 return s.cost===null?nightMoney(s.venue.offer.price)+' + activity':'From '+nightMoney(s.cost);
}
function timeline(s,details){
 const [a,b]=s.legs,v=s.venue;
 const first=esc(v.offer.item)+' · '+nightMoney(v.offer.price)+(v.where?' · '+esc(v.where):'')+(v.notes?' · '+esc(v.notes):'');
 const second=esc(b.e.place)+' · '+esc(b.e.fee);
 const link=(url,title)=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+title+' ↗</a>';
 const food='https://kejjeh.github.io/nyc-food/p/?id='+encodeURIComponent(v.place_id);
 const maps='https://www.google.com/maps/dir/?api=1&travelmode=walking&origin='+encodeURIComponent(address(a.e))+'&destination='+encodeURIComponent(address(b.e));
 return '<div class="track"><div><time>'+hour(a.t)+'</time><div><strong>'+esc(v.restaurant)+'</strong><small>'+first+'</small>'+
  (details?'<small>'+esc(v.address)+' · Offer '+hour(v.start)+'–'+hour(v.end)+'</small><small>NYC Deals · Menu checked '+v.checked_on+'</small><div class="nightLinks">'+link(v.proof_url,'Menu')+link(food,'NYC Food')+'</div>':'')+
  '</div></div><div class="gap"><time>'+hour(a.finish)+'</time><div>Leave · '+s.gap+' min for travel and check-in'+(details?'<div class="nightLinks">'+link(maps,'Check the walk')+'</div>':'')+'</div></div>'+
  '<div><time>'+hour(b.t)+'</time><div><strong>'+esc(b.e.title)+'</strong><small>'+second+'</small>'+
  (details?(b.e.listing?'':'<small>'+esc(b.e.address)+' · '+esc(b.e.stop)+' station</small>')+
   '<small>'+esc(b.label.split(' · ')[0])+' · '+esc(b.label.split(' · ').at(-1))+'</small><p>'+esc(b.e.note)+'</p>'+
   '<div class="nightLinks">'+link(source(b),b.e.listing?'Ticketmaster':'Check activity')+'</div>':
   '<small>'+esc(b.label.split(' · ')[0])+'</small>')+'</div></div></div>';
}
function drawNights(now){
 const today=now.slice(0,10),last=nightVenues.map(v=>shift(v.checked_on,30)).sort().at(-1);
 $('nightDate').min=today;
 $('nightDate').max=last;
 const day=$('nightDate').value;
 const rows=nightOptions(now,day,{
  area:$('nightArea').value,kind:$('nightKind').value,cap:$('nightCap').value,
  earliest:$('nightEarliest').value,activity:$('nightActivity').value
 });
 $('nightCount').textContent=rows.length+' plan'+(rows.length===1?'':'s')+' · Base includes one item and listed admission. Extras, tax and tip vary. A price cap hides unknown fees.';
 $('results').innerHTML=rows.length?'<div class="duogrid nights">'+rows.map(s=>{
  const saved=picks.some(p=>p.key===s.key);
  return '<article class="duo"><div class="row"><span class="tag">'+esc(s.venue.area)+'</span><b>'+display(s.d)+'</b></div>'+
   timeline(s,false)+'<div class="row"><strong>'+nightPrice(s)+'</strong><button class="open" data-night="'+s.key+'" aria-label="View '+esc(s.e.place+' and '+s.legs[1].e.title)+'">'+(saved?'✓ Saved':'See plan →')+'</button></div></article>';
 }).join('')+'</div>':'<div class="empty"><h3>'+(today>last?'Offers need a fresh check':'No matching pair')+'</h3><p class="hint">'+
  (today>last?'The last reviewed window ended '+last+'. Browse individual outings while menus are refreshed.':'Try another date or clear your filters. Holiday dates and offers beyond '+last+' are excluded.')+
  '</p><div class="nightRecovery">'+
  (today<=last?((day?'<button data-nightweek>Next 7 days</button>':'')+'<button data-nightreset>Clear filters</button>'):'')+
  '<button data-view="browse">Explore outings</button></div></div>';
}
function openNight(key){
 const s=readNight(key,clock());
 if(!s){render();toast('This plan has expired. Choose a new time.');return}
 shareRows=[s];
 modal('Your night out',pickRow(s,'night')+'<div id="send"></div>','final');
 updateShare();
}
function nightPick(s,kind,label){
 const saved=picks.some(x=>x.key===s.key);
 return '<div class="pick nightPick">'+(label?'<span class="tag">'+label+'</span>':'')+
  '<div class="row"><strong>'+display(s.d)+' · '+s.d.slice(0,4)+'</strong><b class="fee">'+nightPrice(s)+'</b></div>'+
  timeline(s,true)+'<p class="hint">One item plus base admission when known. Confirm prices, hours, seats and the route. Nothing is booked.'+
  (!s.legs[1].finish&&!s.legs[1].e.listing?' Calendar holds one hour for the activity.':'')+'</p>'+
  (kind==='plan'?voteButtons(s):'')+
  (kind==='final'?'':'<button class="primary" data-toggle="'+s.key+'">'+(saved?'Remove from My picks':'Save both stops')+'</button> ')+
  '<button data-ics="'+s.key+'">Calendar · 2 stops</button> '+
  (kind==='mine'||kind==='reply'?'<button data-final="'+s.key+'">Choose this</button>':'')+'</div>';
}
function drawCombos(now){
 const choices=combos.map(c=>({c,legs:paired(c,now)[0]})).filter(v=>v.legs).sort((a,b)=>a.legs[0].start.localeCompare(b.legs[0].start));
 $('results').innerHTML='<div class="duogrid">'+choices.map(({c,legs:[a,b]})=>'<article class="duo '+a.e.type+'"><div class="row"><span class="tag">'+icon(a.e.type)+icon(b.e.type)+'</span><b class="fee">Next · '+display(a.d)+'</b></div><h3>'+c.title+'</h3><div class="route">'+route(a.e)+'</div><p><b>'+hour(a.t)+'</b> · '+a.e.title+'</p><p><b>'+hour(b.t)+'</b> · '+b.e.title+'</p><div class="row"><small>'+a.e.fee+' / '+b.e.fee+'</small><button class="open" data-pair="'+c.id+'">Plan →</button></div></article>').join('')+'</div>';
}
function duo(id){
 const c=combos.find(c=>c.id===id);
 pairChoices=paired(c,clock());
 if(!pairChoices.length){render();return}
 modal(c.title,'<p>'+c.note+'</p><label>Choose a day<select id="pairday">'+pairChoices.map(([a],i)=>'<option value="'+i+'">'+display(a.d)+' · '+a.d.slice(0,4)+'</option>').join('')+'</select></label><div id="legs"></div>','duo');
 function update(){
  pairRows=pairChoices[Number($('pairday').value)];
  $('legs').innerHTML=pairRows.map(s=>pickRow(s,'duo')).join('')+'<button class="full primary" data-pairadd>Add both to my picks</button><button class="full" data-batch>Download both calendar entries</button><div id="send"></div>';
  updateShare();
 }
 $('pairday').onchange=update;
 update();
}
function card({e,slots}){
 const s=slots[0],saved=picks.some(x=>x.e===e&&x.start>clock());
 return '<article class="'+e.type+'"><div class="row"><span class="tag">'+icon(e.type)+e.type+'</span><span class="fee">'+e.fee+'</span></div>'+
 star(e)+'<h4>'+e.title+'</h4><p class="place">'+e.place+'</p><div class="route">'+route(e)+'</div>'+
 '<div class="bottom"><div class="row small"><span>'+(flex(e)?'Choose a time':s.label)+'</span><span>' +activity(e)+'</span></div>'+
 '<div class="row"><strong>'+(flex(e)&&!['pick','today','weekend','week','eve'].includes($('when').value)?(e.from&&e.from>clock().slice(0,10)?'From '+display(e.from):e.id==='pantry'?'Mon – Sat':'Flexible') :fmt(s))+'</strong>'+
 '<button class="open" data-open="'+e.id+'" aria-label="View '+e.title+'">'+(saved?'✓ Saved':flex(e)?'Plan':'View')+' →</button></div></div></article>';
}
function modal(title,html,name){
 mode=name;
 modalHash=location.hash;
 $('modalTitle').textContent=title;
 body.innerHTML=html;
 if(!box.open)box.showModal();
 box.scrollTop=0;
}
function detail(id,key){
 const v=visible.find(v=>v.e.id===id);
 if(!v)return;
 const {e,slots}=v;
 const flexible=flex(e);
 selected=slots.find(s=>s.key===key)||slots[0];
 const dateOptions=slots.map(s=>'<option value="'+s.key+'" '+(s===selected?'selected':'')+'>'+fmt(s)+' · '+s.d.slice(0,4)+'</option>').join('');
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
  if(ok){
   const match=nightOptions(clock(),selected.d).find(s=>s.legs[1].key===selected.key);
   if(match)$('decision').innerHTML+='<button class="full" data-night="'+match.key+'">Start at '+esc(match.e.place)+' · '+hour(match.t)+' →</button>';
  }
 }
 for(const control of body.querySelectorAll('input,select'))control.onchange=change;
 change();
}

function voteButtons(s){
 const key=s.key;
 return '<div class="votes">'+[['yes','Works for me',reply],['maybe','Maybe',maybe],['no','Pass',declined]].map(([id,name,keys])=>'<button data-vote="'+key+'" data-choice="'+id+'" aria-pressed="'+keys.includes(key)+'">'+name+'</button>').join('')+'</div>';
}
function pickRow(s,kind){
 const e=s.e,key=s.key;
 const label=kind==='reply'?(maybe.includes(key)?'Maybe':declined.includes(key)?'Pass':'Works for me'):'';
 if(s.legs)return nightPick(s,kind,label);
 const linked=kind==='plan'||kind==='reply'||kind==='go';
 return '<div class="pick">'+(label?'<span class="tag">'+label+'</span>':'')+'<div class="row"><strong>'+e.title+'</strong><span class="fee">'+e.fee+'</span></div><p>'+fmt(s)+' · '+s.d.slice(0,4)+'</p><p>'+e.place+' · '+e.address+'</p><div class="route">'+route(e)+'</div><p class="hint">'+s.label+(s.finish?'':' · Calendar holds one hour')+'</p><details><summary>What to expect</summary><p>'+e.note+'</p></details>'+actions(s)+
 (kind==='plan'?voteButtons(s):'')+
 (linked||kind==='mine'?'<button data-toggle="'+key+'">'+(picks.some(x=>x.key===key)?'Remove from my picks':'Save to my picks')+'</button> ':'')+
 (kind==='mine'||kind==='reply'?'<button data-final="'+key+'">Choose this</button>':'')+'</div>';
}
function list(incoming=false){
 const now=clock(),kind=incoming?incomingMode:'mine';
 const rows=(incoming?received:picks).filter(s=>s.start>now).sort((a,b)=>a.start.localeCompare(b.start));
 const stale=incoming&&(missingNight||received.length!==rows.length);
 if(!incoming)picks=rows;
 const intro={plan:'Mark what works, then copy the reply link below. Only marked choices go back.',reply:'Here are the responses. Choose one to send a final plan.',go:'Here’s the plan. Check bookings and add the stops to your calendar.',mine:offline?'Copy the message below to compare times.':'Send your shortlist to a friend, or choose one outing for a final plan.'};
 const title={plan:'Shared plan',reply:'Friend’s choices',go:'The plan',mine:'My picks'};
 shareRows=rows;
 modal(title[kind],'<p>'+intro[kind]+'</p>'+(stale?'<p>Some choices expired or are unavailable. Ask for an updated plan.</p>':'')+
 (rows.length?(overlap(rows)?'<p class="warning">Some time windows overlap. Check the times before combining them.</p>':'')+rows.map(s=>pickRow(s,kind)).join('')+
 (['mine','go'].includes(kind)&&rows.length>1?'<button class="full" data-batch>Download all calendar entries</button>':'')+
 (['plan','mine'].includes(kind)?'<div id="send"></div>':''):'<p class="empty">'+(incoming?'No upcoming times in this link. Ask for a fresh list.':'Open an outing and choose a time to start.')+'</p>')+
 '<button class="full" data-dismiss>Explore outings</button>',incoming?'received':'mine');
 updateShare();
}
function updateShare(){
 if(!$('send'))return;
 const voting=mode==='received',final=mode==='duo'||mode==='final';
 const rows=mode==='duo'?pairRows:shareRows;
 const keys=voting?reply:rows.map(s=>s.key);
 const count=voting?keys.length+maybe.length+declined.length:keys.length;
 const url=location.origin+location.pathname+(voting?'#reply=':final?'#go=':'#plan=')+keys.join(',')+(voting?'&maybe='+maybe.join(',')+'&pass='+declined.join(','):'');
 const name=voting?'reply':final?'itinerary':'plan';
 const message=planText(rows).replace('Which of these work for you?',final?'Here’s the plan.':'Which of these work for you?');
 $('send').innerHTML=!count?'<p>Mark a time to create a reply.</p>':(offline?'':'<p class="hint">Anyone with this link can see the selected outings and times. Edits need a new link. Nothing is booked.</p><label>'+name.charAt(0).toUpperCase()+name.slice(1)+' link<input readonly id="url" value="'+esc(url)+'"></label><div class="row share"><button class="primary" data-copy="url">Copy '+name+' link</button>'+(navigator.share?'<button data-share>Share…</button>':'')+'</div>')+
 (!voting?'<details '+(offline?'open':'')+'><summary>Share as a text message</summary><textarea readonly rows="5" id="message">'+esc(message)+'</textarea><button data-copy="message">Copy message</button></details>':'')+'<p id="feedback" role="status"></p>';
}
function incoming(){
 if(!/^#(plan|reply|go)=/.test(location.hash))return;
 incomingMode=location.hash.slice(1).split('=')[0];
 const params=new URLSearchParams(location.hash.slice(1,5000));
 received=readKeys(params.get(incomingMode));
 reply=[];maybe=[];declined=[];
 if(incomingMode==='reply'){
  for(const [name,arr] of [['maybe',maybe],['pass',declined]]){
   for(const s of readKeys(params.get(name))){
    if(!received.some(x=>x.key===s.key)){received.push(s);arr.push(s.key)}
   }
  }
 }
 missingNight=[incomingMode,...(incomingMode==='reply'?['maybe','pass']:[])].some(name=>
  (params.get(name)||'').split(',').some(key=>/^n\d/.test(key)&&!received.some(s=>s.key===key)));
 list(true);
}
function decide(key){
 const s=readKeys(key)[0];if(!s)return;
 const from=mode==='received';
 shareRows=[s];
 modal('Send the plan',pickRow(s,'final')+'<div id="send"></div><button class="full" data-return="'+(from?'received':'mine')+'">Back to choices</button>','final');
 updateShare();
}
function toggle(s){
 if(!s||s.start<=clock())return;
 if(picks.some(x=>x.key===s.key))picks=picks.filter(x=>x.key!==s.key);
 else if(picks.length<30)picks.push(s);
 else {alert('This plan has 30 picks. Remove one to make space.');return}
 storePlan();
}
function reset(){
 for(const id of ['area','cost','when','kind','search','day'])$(id).value='';
 topic='All';flags.clear();weekOffset=0;agendaDate='';persistView();render();
}
$('topics').innerHTML=types.map(t=>'<button data-topic="'+t+'">'+icon(t)+t+'</button>').join('');
for(const stop of southbound){
 const e=events.find(x=>x.stop===stop);
 $('area').add(new Option((e.line||6)+' · '+stop,stop));
}
$('lucky').onclick=()=>{if(visible.length)detail(visible[Math.floor(Math.random()*visible.length)].e.id)};
function persistView(){
 if(offline)return;
 const query=new URLSearchParams(location.search);
 if(view==='browse')query.delete('view');else query.set('view',view);
 query.delete('area');query.delete('social');
 if($('area').value)query.set('area',$('area').value);
 if(flags.has('social'))query.set('social','1');
 history.replaceState(null,'',location.pathname+(query.size?'?'+query:'')+location.hash);
}
if(startParams.get('area')==='ues'||southbound.includes(startParams.get('area'))||['6','2'].includes(startParams.get('area')))$('area').value=startParams.get('area');
if(startParams.get('social')==='1')flags.add('social');
$('plan').onclick=()=>list();
$('clear').onclick=reset;
$('close').onclick=()=>box.close();
box.onclose=()=>{
 if(box.open)return;
 if(location.hash===modalHash&&location.hash&&/^#(plan|reply|go)=/.test(location.hash))history.replaceState(null,'',location.pathname+location.search);
 mode='';
};
for(const id of ['day','when','area','kind','cost'])$(id).onchange=()=>{
 if(id==='area')persistView();
 if($('when').value==='pick'&&!$('day').value)$('day').value=clock().slice(0,10);
 render();
 if(id==='when'&&$('when').value==='pick')try{$('day').showPicker()}catch{}
};
const nightFilters=['nightDate','nightEarliest','nightArea','nightKind','nightActivity','nightCap'];
for(const id of nightFilters)$(id).onchange=render;
$('search').oninput=render;
document.addEventListener('click',async event=>{
 const b=event.target.closest('button');
 if(!b)return;
 const a=b.dataset;
 if(a.topic){topic=a.topic;render()}
 if(a.open)detail(a.open,a.key);
 if(a.view){view=a.view;persistView();render()}
 if(a.filter){if(flags.has(a.filter))flags.delete(a.filter);else flags.add(a.filter);if(a.filter==='social')persistView();render()}
 if(a.day){agendaDate=agendaDate===a.day?'':a.day;render()}
 if('move' in a){weekOffset=a.move==='0'?0:Math.max(0,weekOffset+Number(a.move));agendaDate='';render()}
 if(a.star){
  if(stars.has(a.star))stars.delete(a.star);else stars.add(a.star);
  try{localStorage.setItem(starKey,[...stars].join(','))}catch{toast('Favorites last until you reload this page.')}
  if(flags.has('star'))render();
  else for(const st of document.querySelectorAll('[data-star]'))if(st.dataset.star===a.star){st.setAttribute('aria-pressed',stars.has(a.star));st.textContent=stars.has(a.star)?'★':'☆'}
 }
 if(a.night)openNight(a.night);
 if('nightreset' in a||'nightweek' in a){
  for(const id of ('nightweek' in a?['nightDate']:nightFilters))$(id).value='';
  render();
  $('nightDate').focus();
 }
 if(a.pair)duo(a.pair);
 if('pairadd' in a){
  const extra=pairRows.filter(s=>!picks.some(x=>x.key===s.key));
  if(extra.length+picks.length>30){alert('Remove a pick to make room for both stops.');return}
  picks.push(...extra);storePlan();list();
 }
 if(a.final)decide(a.final);
 if(a.return)list(a.return==='received');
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
  const choices={yes:reply,maybe,no:declined},selectedList=choices[a.choice];
  const existing=selectedList.includes(a.vote);
  for(const arr of Object.values(choices)){const i=arr.indexOf(a.vote);if(i>=0)arr.splice(i,1)}
  if(!existing)selectedList.push(a.vote);
  for(const btn of b.parentElement.children)btn.setAttribute('aria-pressed',choices[btn.dataset.choice].includes(a.vote));
  updateShare();
 }
 if('copy' in a||'share' in a||'batch' in a||a.ics){
  if(shareRows.some(s=>s.legs&&s.start<=clock())&&mode!=='duo'&&mode!=='details'){
   box.close();render();toast('A plan has expired. Pick a fresh time.');return;
  }
 }
 if('copy' in a||'share' in a){
  const input=$(a.copy||'url'),feedback=$('feedback');
  try{
   if('share' in a)await navigator.share({title:'Off the 6',url:input.value});
   else{await navigator.clipboard.writeText(input.value);feedback.textContent='Copied. Paste it into your chat.'}
  }catch(error){if(error.name!=='AbortError'){input.select();feedback.textContent='Select and copy the text above.'}}
 }
 if(a.ics||'batch' in a){
  const rows=a.ics?readKeys(a.ics):mode==='duo'?pairRows:shareRows;
  if(!rows.length)return;
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([batchCalendar(rows)],{type:'text/calendar;charset=utf-8'}));
  link.download=(a.ics||'Off-the-6')+'.ics';document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
 }
});
window.addEventListener('hashchange',incoming);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!box.open)render()});
let lastTick=clock();setInterval(()=>{if(!box.open&&lastTick!==clock()&&!document.hidden){lastTick=clock();render()}},60000);
render();incoming();
