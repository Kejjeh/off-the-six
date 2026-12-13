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
 if(e.dates?.includes(d))return 'Listed date';
 if(flex(e))return 'Proposed time';
 return 'Usual schedule';
}
function available(e,d){
 if((e.from&&d<e.from)||(e.until&&d>e.until))return false;
 if(e.dates?.includes(d))return true;
 if(!e.park&&holiday(d))return false;
 if(e.repeat)return d>e.dates[0]&&((stamp(d)-stamp(e.dates[0]))/86400000)%e.repeat===0;
 if(e.dates)return false;
 return (e.days||e.allowed||[0,1,2,3,4,5,6]).includes(weekday(d));
}
function slot(e,d,t){
 return {e,d,t,key:e.id+'_'+d+'_'+t.replace(':',''),start:d+'T'+t,label:status(e,d)};
}
function valid(s){
 const {e,d,t}=s;
 return available(e,d)&&(/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(t))&&((flex(e)&&!e.times&&t>='06:00'&&t<='23:00')||ranges(e,d).includes(t));
}
function readKeys(raw){
 const slots=[];
 for(const key of new Set(String(raw).slice(0,1500).split(','))){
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
 if(e.dates)dates=[...new Set([...dates,...e.dates])].sort();
 if(when==='pick'&&specific)dates=[specific];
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
const address=e=>e.address+', New York, NY';
const source=s=>s.e.series&&s.label==='Usual schedule'?s.e.series:s.e.url;
function calendar(s){
 const {e,d,start,key,label}=s;
 const escape=t=>t.replace(/([\\;,])/g,'\\$1').replace(/\n/g,'\\n');
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Off the 6//NYC//EN','BEGIN:VEVENT',
 'UID:'+key+'@off-the-six.github.io','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z',
 'DTSTART:'+utc(start),...(e.end?['DTEND:'+utc(d+'T'+e.end)]:['DURATION:PT1H']),
 'SUMMARY:'+escape(e.title+' at '+e.place),'LOCATION:'+escape(address(e)),
 'DESCRIPTION:'+escape(label+'. Confirm with organizer.'+(e.end?'':' One-hour calendar placeholder.')+'\n'+source(s)),
 'URL:'+source(s),'STATUS:TENTATIVE','END:VEVENT','END:VCALENDAR'];
 return lines.map(l=>l.match(/.{1,60}/gu).join('\r\n ')).join('\r\n')+'\r\n';
}
