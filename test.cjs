const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=['events.js','planner.js','night.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n');
function check(){
 const now='2026-12-13T15:00';
 const get=id=>events.find(e=>e.id===id);
 assert.equal(new Set(events.map(e=>e.id)).size,events.length);
 let count=0;
 for(const e of events){
  assert.match(e.url,/^https:\/\//);
  assert.ok(e.address&&e.stop&&e.type&&e.title&&e.place&&e.note&&e.fee);
  for(const s of options(e,now)){
   assert.ok(valid(s),s.key);
   assert.equal(readKeys(s.key)[0].key,s.key);
   assert.ok(calendar(s).includes('DTSTART:'+utc(s.start)));
   count++;
  }
 }
 assert.equal(utc('2026-12-15T19:00'),'20261216T000000Z');
 assert.equal(utc('2027-04-09T18:30'),'20270409T223000Z');
 assert.equal(clock(new Date('2026-12-15T04:15Z')),'2026-12-14T23:15');
 assert.equal(options(get('swing'),'2026-12-15T19:05')[0].d,'2026-12-22');
 assert.equal(options(get('night'),now,'pick','2026-12-25').length,0);
 assert.equal(options(get('cafe'),now)[0].d,'2027-01-02');
 assert.equal(options(get('hugh'),now)[1].d,'2026-12-30');
 assert.equal(options(get('bird'),'2026-12-20T08:55').length,0);
 assert.equal(options(get('pasta'),now,'pick','2026-12-19').length,6);
 assert.equal(readKeys('hex_2026-12-40_9999,swing_2026-12-15_2130,abc,<b>').length,0);
 assert.equal(readKeys('swing_2026-12-15_1900,hugh_2026-12-16_1900').length,2);
 assert.equal(options(get('design'),now,'pick','2026-12-15').length,0);
 assert.equal(options(get('third'),now,'pick','2027-01-21').length,1);
 assert.equal(options(get('third'),now,'pick','2027-01-14').length,0);
 assert.equal(options(get('city'),now,'pick','2026-12-23').length,1);
 assert.ok(events.every(e=>southbound.includes(e.stop)));
 assert.equal(options(get('market'),now,'pick','2027-01-09')[0].finish,'14:30');
 for(const c of combos){
  const pairs=paired(c,now);
  assert.ok(pairs.length,c.id);
  for(const rows of pairs){
   assert.equal(rows[0].d,rows[1].d);
   assert.ok(rows[0].start<rows[1].start);
   assert.ok(!overlap(rows),c.id);
   assert.equal(readKeys(rows.map(s=>s.key).join(',')).length,2);
  }
  assert.equal(batchCalendar(pairs[0]).match(/BEGIN:VEVENT/g).length,2);
 }
 assert.ok(overlap(readKeys('third_2026-12-17_1700,artist_2026-12-17_1900')));
 const friday='2026-12-18T09:00',tuesday='2026-12-22';
 const nights=nightOptions(friday,tuesday);
 const trip=nights.find(n=>n.legs[1].e.id==='trivia');
 assert.equal(trip.legs[0].e.place,'La Voglia');
 assert.equal(trip.start,'2026-12-22T18:00');
 assert.equal(trip.gap,75);
 assert.equal(trip.cost,12);
 // The first stop controls the cutoff. A later session can rescue the same pairing.
 const cooking=nightOptions(friday,'',{activity:'Food',earliest:'17:30'});
 assert.equal(cooking.length,1);
 assert.equal(cooking[0].start,'2026-12-18T18:00');
 assert.equal(cooking[0].legs[1].key,'pasta_2026-12-18_2000');
 assert.equal(nightOptions(friday,tuesday,{activity:'Games',earliest:'18:00'})[0].key,trip.key);
 assert.equal(nightOptions(friday,tuesday,{earliest:'18:01'}).length,0);
 const sunday='2026-12-20T12:00',budget={kind:'food',cap:25};
 const weekend=['2026-12-20','2026-12-26','2026-12-27','2027-01-02','2027-01-03','2027-01-09','2027-01-10'];
 for(const d of weekend){
  const choices=nightOptions(sunday,d,budget);
  assert.deepEqual(choices.map(s=>s.legs[1].e.id),['bryant']);
  const [walk]=choices,[a,b]=walk.legs;
  assert.equal(walk.cost,6.49);
  assert.deepEqual([a.t,a.finish,walk.gap,b.t,b.finish],['17:15','18:00',45,'18:45','19:30']);
  assert.match(nightText(walk),/\$6\.75 by card/);
  assert.match(b.label,/Proposed time.*2026-12-20/);
  assert.equal(readKeys(walk.key,sunday)[0].key,walk.key);
  assert.equal(readKeys(walk.key,walk.start).length,0);
  assert.equal(batchCalendar([walk]).match(/STATUS:TENTATIVE/g).length,2);
  for(const changed of [{place_id:'other'},{place_id:''},{id:'another-offer'},{end:'17:00'}]){
   assert.equal(nightPlan({...walk.venue,...changed},b.e,d,b.t,sunday),undefined);
  }
 }
 const walkOnly={...budget,area:'Midtown',activity:'Walks'};
 const [walk]=nightOptions(sunday,'',walkOnly);
 assert.equal(walk.d,weekend[0]);
 assert.equal(nightOptions(friday,walk.d,walkOnly).length,0);
 for(const d of ['2026-12-21','2026-12-25','2027-01-16'])assert.equal(nightOptions(sunday,d,walkOnly).length,0);
 assert.equal(nightOptions(sunday,walk.d,{...walkOnly,cap:6.48}).length,0);
 assert.equal(nightOptions(sunday,walk.d,{...walkOnly,earliest:'17:16'}).length,0);
 assert.equal(readKeys(walk.key.replace(nightRevision,'n261218b'),sunday).length,0);
 assert.equal(readKeys(trip.key.replace(nightRevision,'n261218b'),sunday).length,0);
 const ordered=nightOptions(sunday).map(s=>s.key);
 nightVenues.reverse();
 try{assert.deepEqual(nightOptions(sunday).map(s=>s.key),ordered)}finally{nightVenues.reverse()}
 const shows=nightOptions(friday,'',{activity:'Shows'});
 assert.deepEqual(shows.map(s=>s.legs[1].e.id).sort(),['goldfish','irving']);
 assert.equal(nightOptions(friday,'',{activity:'Shows',cap:75}).length,0);
 for(const activity of ['Games','Sports','Dance','Food','Shows']){
  const expected=Array.from({length:7},(_,i)=>nightOptions(friday,shift('2026-12-18',i))).flat()
   .filter(s=>s.t>='16:30'&&(s.legs[1].e.listing?'Shows':s.legs[1].e.type)===activity);
  const pairs=new Set(),first=expected.filter(s=>{
   const key=s.venue.id+'_'+s.legs[1].e.id;
   if(pairs.has(key))return false;
   pairs.add(key);return true;
  });
  assert.ok(first.length);
  assert.deepEqual(nightOptions(friday,'',{activity,earliest:'16:30'}).map(s=>s.key),first.map(s=>s.key));
 }
 assert.ok(!nightOptions(friday,'2026-12-25').length);
 assert.ok(!nightOptions(friday,'2026-12-31').length);
 assert.ok(!nightOptions(friday,'2027-01-15').length);
 assert.ok(!nightOptions('2026-12-14T10:00').length);
 assert.ok(!nightOptions('2027-01-15T09:00').length);
 assert.ok(!nightOptions(friday,'2026-12-19').some(s=>s.venue.id==='emmy-squared-ues-hh'));
 assert.ok(!nightOptions(friday,'2026-12-18',{cap:25}).some(s=>s.cost===null||s.cost>25));
 assert.equal(nightOptions(friday,'2026-12-18',{activity:'Shows'}).length,0);
 assert.equal(nightOptions('2026-12-17T23:59','2026-12-19',{activity:'Shows'}).length,0);
 assert.equal(nightOptions('2026-12-20T17:00','',{activity:'Shows'}).length,0);
 const moved=nightOptions(friday,'2026-12-20',{activity:'Shows'});
 assert.equal(moved.length,1);
 assert.equal(moved[0].legs[1].e.listing,'ticketmaster:k7vGF_KpjZJac');
 assert.equal(moved[0].legs[1].e.place,'Irving Plaza Powered By Verizon 5G');
 assert.equal(moved[0].legs[1].start,'2026-12-20T18:30');
 assert.equal(moved[0].cost,null);
 assert.match(nightText(moved[0]),/NYC Events snapshot 2026-12-18/);
 assert.equal(nightOptions(friday,'2026-12-20',{area:'Gramercy'}).length,0);
 const games=nightOptions(friday,'2026-12-21',{area:'Gramercy'});
 assert.equal(games.length,1);
 assert.equal(games[0].legs[1].e.id,'dnd');
 assert.equal(games[0].legs[0].finish,'17:45');
 assert.equal(games[0].gap,75);
 for(const d of ['2026-12-24','2026-12-25','2026-12-31','2027-01-01']){
  assert.equal(nightOptions(friday,d).length,0);
 }
 assert.ok(nightOptions(friday,'2026-12-19',{kind:'food'}).some(s=>s.legs[1].e.title.includes('Amorphis')));
 assert.equal(readKeys(trip.key,trip.start).length,0);
 assert.equal(readKeys(trip.key+'x',friday).length,0);
 assert.equal(readKeys(trip.key.replace(tuesday,'2026-12-23'),friday).length,0);
 assert.equal(readKeys(trip.key.replace(tuesday,'2026-12-40'),friday).length,0);
 assert.equal(readKeys(trip.key.replace('2000','2100'),friday).length,0);
 assert.equal(readKeys(trip.key+','+trip.key,friday).length,1);
 assert.ok(overlap([trip,trip.legs[1]]));
 assert.equal(batchCalendar([trip,trip.legs[1]]).match(/BEGIN:VEVENT/g).length,2);
 assert.equal(source(nightOptions(friday,'2026-12-30').find(s=>s.legs[1].e.id==='hugh').legs[1]),get('hugh').series);
 assert.equal(new Set(nightVenues.map(v=>v.id.split('-')[0])).size,nightVenues.length);
 const cal=batchCalendar([trip]);
 assert.equal(cal.match(/BEGIN:VEVENT/g).length,2);
 assert.ok(cal.includes('DTSTART:20261222T230000Z')&&cal.includes('DTEND:20261222T234500Z')&&cal.includes('DTSTART:20261223T010000Z'));
 assert.ok(planText([trip]).includes('La Voglia')&&planText([trip]).includes('Caledonia'));
 const ids=new Set();
 let total=0;
 for(let day=friday.slice(0,10);day<='2027-01-14';day=shift(day,1)){
  const snapshot=day<sunday.slice(0,10)?friday:sunday;
  for(const s of nightOptions(snapshot,day)){
   const [a,b]=s.legs;
   assert.equal(readKeys(s.key,snapshot)[0].key,s.key);
   assert.ok(a.t>=s.venue.start&&a.finish<s.venue.end&&a.finish<b.t&&a.d===day&&b.d===day);
   assert.ok(s.gap>=45&&s.gap<=75);
   assert.ok(valid(b)&&!holiday(day));
   assert.ok(s.key.length<=48&&!ids.has(s.key));
   assert.ok(s.venue.place_id&&s.venue.proof_url.startsWith('https://'));
   ids.add(s.key);total++;
  }
 }
 assert.ok(total>40);
 console.log(total+' dated night plans verified through expiry.');
 console.log(events.length+' listings, '+count+' time options tested. Checks passed.');
}
vm.runInNewContext(src+'\n('+check.toString()+')()',{assert,console});
new vm.Script(fs.readFileSync('app.js','utf8'));

const els={};
const document={documentElement:{hasAttribute:()=>false},addEventListener(){},getElementById:id=>els[id]??={value:'',children:[],dataset:{},add(){},showModal(){this.open=true},close(){this.open=false},querySelectorAll(){return []}}};
const ctx=vm.createContext({assert,document,window:{addEventListener(){}},URLSearchParams,console,setTimeout(){},clearTimeout(){},setInterval(){},Option:function(){},history:{replaceState(){}},location:{search:'',origin:'https://kejjeh.github.io',pathname:'/off-the-six/',hash:''},navigator:{}});
vm.runInContext(src+"\nclock=()=> '2026-12-13T15:00';\n"+fs.readFileSync('app.js','utf8'),ctx);
function checkApp(){
 assert.equal(visible.length,events.length);
 $('area').value='ues';render();assert.equal(visible.length,events.filter(ues).length);reset();
 view='week';agendaDate='2026-12-16';render();
 assert.ok(visible.some(v=>v.e.id==='hugh'));assert.ok(visible.every(v=>v.slots.every(s=>s.d===agendaDate)));
 flags.add('social');render();
 assert.deepEqual(visible.filter(v=>v.slots.some(s=>s.label==='Listed date')).map(v=>v.e.id),['juggle','hugh']);
 flags.clear();
 view='route';render();assert.ok($('results').innerHTML.includes('station'));
 view='duos';render();assert.ok($('results').innerHTML.includes('marketwalk'));
 duo('tables');assert.ok($('send').innerHTML.includes('#go=hall_2026-12-16_1730,hugh_2026-12-16_1900'));
 view='browse';reset();
 location.hash='#plan=swing_2026-12-15_1900,hugh_2026-12-16_1900,night_2026-12-18_1700';incoming();
 assert.equal(received.length,3);assert.equal(picks.length,0);
 // A late close event from a previous dialog must not clear a newly opened vote.
 box.onclose(); assert.equal(mode,'received'); assert.ok(location.hash.startsWith('#plan='));
 box.open=false;location.hash='#plan=hugh_2026-12-16_1900';box.onclose();
 assert.ok(location.hash.startsWith('#plan='));
 location.hash='#plan=swing_2026-12-15_1900,hugh_2026-12-16_1900,night_2026-12-18_1700';incoming();
 reply=[received[1].key];maybe=[received[0].key];declined=[received[2].key];updateShare();
 const hash=$('send').innerHTML.split('#reply=')[1].split('"')[0].replaceAll('&amp;','&');
 location.hash='#reply='+hash;incoming();
 assert.equal(maybe.length,1);assert.equal(declined.length,1);assert.equal(received.length,3);
 assert.doesNotMatch(body.innerHTML,/Some choices expired/);
 // A removed listing or cancelled date must be announced. The remaining choices still open.
 const kept='swing_2026-12-15_1900';
 for(const gone of ['removed_2026-12-15_1900','swing_2026-12-16_1900']){
  for(const link of ['#plan='+kept+','+gone,'#go='+gone+','+kept,'#reply='+kept+'&maybe='+gone+'&pass=','#reply='+kept+'&maybe=&pass='+gone]){
   location.hash=link;incoming();
   assert.deepEqual(received.map(s=>s.key),[kept],link);
   assert.match(body.innerHTML,/Some choices expired or are unavailable/,link);
  }
 }
 location.hash='#plan='+kept;incoming();
 assert.doesNotMatch(body.innerHTML,/Some choices expired/);
 location.hash='#reply='+hash;incoming();
 decide('hugh_2026-12-16_1900');assert.ok($('send').innerHTML.includes('#go=hugh_2026-12-16_1900'));
 clock=()=> '2026-12-18T09:00';
 view='night';$('nightDate').value='2026-12-22';$('nightArea').value='Upper East Side';
 $('nightKind').value='drink';$('nightCap').value='15';render();
 assert.ok($('results').innerHTML.includes('Caledonia'));
 assert.ok(!$('results').innerHTML.includes('PingPod')&&!$('results').innerHTML.includes('Aunt Jake'));
 $('nightActivity').value='Shows';$('nightEarliest').value='17:00';render();
 assert.match($('results').innerHTML,/No matching pair/);
 assert.match($('results').innerHTML,/data-nightreset/);
 $('nightActivity').value='Games';$('nightEarliest').value='18:00';render();
 assert.match($('results').innerHTML,/Caledonia/);
 const trip=nightOptions(clock(),$('nightDate').value).find(n=>n.legs[1].e.id==='trivia');
 openNight(trip.key);
 assert.ok($('send').innerHTML.includes('#go='+trip.key));
 assert.ok(body.innerHTML.includes('nyc-food/p/?id='+trip.venue.place_id));
 location.hash='#plan='+trip.key;incoming();
 assert.equal(received.length,1);
 assert.equal((body.innerHTML.match(/data-vote=/g)||[]).length,3);
 maybe=[trip.key];updateShare();
 assert.ok($('send').innerHTML.includes('maybe='+trip.key));
 location.hash='#go='+trip.key.replace(nightRevision,'n261218a');incoming();
 assert.equal(received.length,0);
 clock=()=> '2026-12-20T12:00';
 $('nightDate').value='2026-12-26';$('nightArea').value='Midtown';
 $('nightKind').value='food';$('nightCap').value='25';
 $('nightActivity').value='Walks';$('nightEarliest').value='17:15';render();
 assert.match($('results').innerHTML,/Winter photo walk/);
 assert.match($('results').innerHTML,/From \$6\.49/);
 assert.doesNotMatch($('results').innerHTML,/Skating/);
 clock=()=> '2027-01-15T09:00';render();
 assert.ok($('results').innerHTML.includes('Offers need a fresh check'));
 console.log('Week, station, itinerary, shortlist and three-way reply checks passed.');
}
vm.runInContext('('+checkApp.toString()+')()',ctx);
