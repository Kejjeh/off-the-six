'use strict';
const zone = 'America/New_York';
function clock(d=new Date()){
 const values=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hourCycle:'h23',hour:'2-digit',minute:'2-digit'}).formatToParts(d).map(p=>[p.type,p.value]));
 return values.year+'-'+values.month+'-'+values.day+'T'+values.hour+':'+values.minute;
}
const stamp=d=>new Date(d+'T12:00:00Z');
const weekday=d=>stamp(d).getUTCDay();
const shift=(d,n)=>new Date(+stamp(d)+n*86400000).toISOString().slice(0,10);
const display=d=>stamp(d).toLocaleDateString('en-US',{timeZone:'UTC',weekday:'short',month:'short',day:'numeric'});
const hour=t=>(Number(t.slice(0,2))%12||12)+(t.endsWith('00')?'':t.slice(2))+(t<'12'?' am':' pm');
const ues=e=>['96 St','86 St','77 St','68 St–Hunter'].includes(e.stop);
const holiday=d=>['2026-12-24','2026-12-25','2026-12-31','2027-01-01'].includes(d);
const flex=e=>!e.dates&&!e.days;
const ranges=(e,d)=>e.times?[...(weekday(d)%6===0?e.weekend:[]),...e.times]:[e.time];
function status(e,d){
 if(e.id==='market'&&d<='2027-01-02')return 'Winter hours';
 if(e.dates?.includes(d))return 'Listed date';
 if(flex(e))return 'Proposed time';
 return 'Usual schedule';
}
function available(e,d){
 if((e.from&&d<e.from)||(e.until&&d>e.until))return false;
 if(e.skip?.includes(d))return false;
 if(e.dates?.includes(d))return true;
 if(!e.park&&!e.allowedHoliday&&holiday(d))return false;
 if(e.repeat)return d>e.dates[0]&&((stamp(d)-stamp(e.dates[0]))/86400000)%e.repeat===0;
 if(e.monthly)return d>e.dates[0]&&weekday(d)===weekday(e.dates[0])&&Math.ceil(Number(d.slice(-2))/7)===e.monthly;
 if(e.dates&&!e.days)return false;
 return (e.days||e.allowed||[0,1,2,3,4,5,6]).includes(weekday(d));
}
function slot(e,d,t){
 if(e.id==='market'&&t==='09:30')return {e,d,t,finish:'10:30',key:e.id+'_'+d+'_0930',start:d+'T'+t,label:'Proposed time'};
 return {e,d,t,finish:e.id==='market'&&d>'2027-01-02'?'14:30':e.end,key:e.id+'_'+d+'_'+t.replace(':',''),start:d+'T'+t,label:status(e,d)};
}
function valid(s){
 const {e,d,t}=s;
 if(e.id==='market'&&t==='09:30')return available(e,d);
 return available(e,d)&&(/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(t))&&((flex(e)&&!e.times&&t>='06:00'&&t<='23:00')||ranges(e,d).includes(t));
}
function readKeys(raw,now){
 const slots=[];
 for(const key of new Set(String(raw).slice(0,1500).split(','))){
  if(/^n\d/.test(key)&&typeof readNight==='function'){
   const s=readNight(key,now||clock());
   if(s)slots.push(s);
   continue;
  }
  const m=/^([a-z]+)_(20\d\d-\d\d-\d\d)_(\d\d)(\d\d)$/.exec(key);
  if(!m)continue;
  const e=events.find(e=>e.id===m[1]),d=m[2];
  if(!e||isNaN(+stamp(d))||shift(d,0)!==d)continue;
  const s=slot(e,d,m[3]+':'+m[4]);
  if(valid(s))slots.push(s);
 }
 return slots.sort((a,b)=>a.start.localeCompare(b.start));
}
function options(e,now,when='',specific=''){
 const today=now.slice(0,10),weekend=shift(today,(6-weekday(today))%7);
 let dates=Array.from({length:56},(_,i)=>shift(today,i));
 if(e.dates)dates=[...new Set([...dates,...e.dates.filter(d=>d>=today)])].sort();
 if(when==='pick'&&specific)dates=[specific];
 if(when==='agenda')dates=Array.from({length:7},(_,i)=>shift(specific,i));
 if(when==='today')dates=[today];
 if(when==='week')dates=dates.slice(0,7);
 if(when==='weekend')dates=weekday(today)===0?[today]:[weekend,shift(weekend,1)];
 const slots=[];
 for(const d of dates){
  if(d<today||!available(e,d))continue;
  for(let t of ranges(e,d)){
   if(flex(e)&&!e.times&&!e.park&&e.id!=='pantry'&&when==='eve'&&t<'17:00')t='18:00';
   if(flex(e)&&!e.times&&d===today&&t<=now.slice(11)){
    const later=Number(now.slice(11,13))+1;
    if(later<=(e.park?15:e.id==='pantry'?14:20))t=String(later).padStart(2,'0')+':00';
   }
   if(d+'T'+t<=now||(when==='eve'&&t<'17:00'))continue;
   slots.push(slot(e,d,t));
  }
 }
 return slots;
}
function utc(local){
 const ms=Date.parse(local+'Z');
 const adjusted=new Date(ms+(ms-Date.parse(clock(new Date(ms))+'Z')));
 return adjusted.toISOString().replace(/[-:]/g,'').replace('.000','');
}
const address=e=>e.address+(e.id==='bronx'?', NY':', New York, NY');
const source=s=>s.e.series&&s.label.startsWith('Usual schedule')?s.e.series:s.e.url;
function calendar(s){
 const {e,d,start,key,label}=s;
 const escape=t=>t.replace(/([\\;,])/g,'\\$1').replace(/\n/g,'\\n');
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Off the 6//NYC//EN','BEGIN:VEVENT',
 'UID:'+key+'@off-the-six.github.io','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z',
 'DTSTART:'+utc(start),...(s.finish?['DTEND:'+utc(d+'T'+s.finish)]:['DURATION:PT1H']),
 'SUMMARY:'+escape(e.title+' at '+e.place),'LOCATION:'+escape(address(e)),
 'DESCRIPTION:'+escape(label+'. Confirm with organizer.'+(e.end?'':' One-hour calendar placeholder.')+'\n'+source(s)),
 'URL:'+source(s),'STATUS:TENTATIVE','END:VEVENT','END:VCALENDAR'];
 return lines.map(l=>l.match(/.{1,60}/gu).join('\r\n ')).join('\r\n')+'\r\n';
}

const southbound=['Morrison Av','110 St','103 St','96 St','86 St','77 St','68 St–Hunter','59 St','51 St','Grand Central','14 St–Union Sq','Central Park North'];
const indoor='swing hugh night draw eye pickle laps dnd frick hex pasta cafe trivia ping design spiral third artist city fair hall grand'.split(' ');
const social='swing hugh bird ramble draw eye pickle dnd bronx morn pasta pantry trivia rally views juggle'.split(' ');
const experiences={
 hugh:'Join a new table',swing:'Rotating partners',ramble:'Guided walk',bird:'Guided walk',eye:'Small-group discussion',draw:'Guided workshop',dnd:'Join a table',trivia:'Team game',rally:'Bring paddles',pickle:'Some experience',juggle:'Beginner friendly',hall:'Weekdays only',design:'Daily last hour',market:'Saturday market',city:'Wednesday evenings',pantry:'Book a shift',ping:'Reserve a table',laps:'Check access',pasta:'Hands-on class',views:'Guided walk',bronx:'Walk or run',morn:'Walk or run'
};
function activity(e){return experiences[e.id]||(e.own?'Self-guided':'Hosted')}
function outdoors(e){return !indoor.includes(e.id)&&e.id!=='pantry'}
function batchCalendar(rows){
 const unique=new Map(rows.flatMap(s=>s.legs||[s]).map(s=>[s.key,s]));
 const entries=Array.from(unique.values()).map(s=>calendar(s).split('BEGIN:VEVENT')[1].split('END:VEVENT')[0]);
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Off the 6//NYC//EN',...entries.map(v=>'BEGIN:VEVENT'+v+'END:VEVENT'),'END:VCALENDAR',''].join('\r\n');
}
const combos=[
 {id:'tables',title:'Dinner and a new table',main:'hugh',first:'hall',at:'17:30',note:'Get food at The Hugh, then walk over to the game tables inside the same hall. Ask the host where play continues after 9 pm.'},
 {id:'marketwalk',title:'Market to waterfront',main:'market',second:'river',at:'11:00',override:'09:30',note:'Meet at 9:30 am, pick up something for a picnic and leave by 10:30. Head east toward the river and up to 86th Street.'},
 {id:'pub',title:'A warm-up before trivia',main:'trivia',first:'hex',at:'17:30',note:'Start with a short cooperative game at Hex. Leave by 7:20 pm to walk uptown to Caledonia and find a table. Drinks cost extra.'},
 {id:'riverside',title:'From the river to a rally',main:'ping',first:'river',at:'13:00',override:'14:30',note:'Walk the promenade for about an hour. Head west on 86th Street for a reserved table at PingPod.'},
 {id:'gallery',title:'A garden and city history',main:'city',first:'garden',at:'15:00',note:'Meet at Vanderbilt Gate, then walk south along Fifth Avenue to the museum’s free evening. Leave the garden before dusk.'},
 {id:'icewalk',title:'A walk and a skate',main:'rink',first:'meer',at:'12:30',note:'Loop around the Meer, then skate at the Davis Center. Check the ice calendar first and adjust your day around an available session.'},
 {id:'station',title:'Lunch and holiday stalls',main:'fair',first:'grand',at:'12:30',note:'Start at the food market in Lexington Passage and walk to Vanderbilt Hall. Both stops are inside Grand Central.'},
 {id:'kitchen',title:'Coffee, games and pasta',main:'pasta',first:'cafe',at:'14:00',override:'17:00',note:'Start with a game on 87th Street and head south for a pasta class. Check café hours and book both seats for dinner.'}
];
function paired(c,now,when='',day=''){
 const main=events.find(e=>e.id===c.main),extra=events.find(e=>e.id===(c.first||c.second));
 const out=[];
 const dates=new Set(options(main,now,when==='eve'?'':when,day).map(s=>s.d));
 for(const d of dates){
  const a=slot(main,d,c.override||main.time),b=slot(extra,d,c.at);
  const legs=c.first?[b,a]:[a,b];
  if(legs.some(s=>s.start<=now||!valid(s))||(when==='eve'&&legs[0].t<'17:00'))continue;
  out.push(legs);
 }
 return out;
}
function overlap(rows){
 return rows.some((s,i)=>rows.some((other,j)=>i!==j&&s.d===other.d&&s.t<=other.t&&(s.t===other.t||s.finish&&s.finish>other.t)));
}
function planText(rows){
 return 'Which of these work for you? (NYC time)\n\n'+rows.map((s,i)=>(i+1)+'. '+(s.legs?nightText(s):s.e.title+' · '+display(s.d)+' '+hour(s.t)+' · '+s.label+'\n'+s.e.place+', '+s.e.address+' · '+(s.e.line||6)+' to '+s.e.stop+' · '+s.e.fee+'\n'+source(s))).join('\n\n');
}
