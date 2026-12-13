const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=['events.js','planner.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n');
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
 decide('hugh_2026-12-16_1900');assert.ok($('send').innerHTML.includes('#go=hugh_2026-12-16_1900'));
 console.log('Week, station, itinerary, shortlist and three-way reply checks passed.');
}
vm.runInContext('('+checkApp.toString()+')()',ctx);
