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
 console.log(events.length+' listings, '+count+' time options tested. Checks passed.');
}
vm.runInNewContext(src+'\n('+check.toString()+')()',{assert,console});
new vm.Script(fs.readFileSync('app.js','utf8'));
