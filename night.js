'use strict';
// Reviewed subset and join rules in README. Change the revision if any pairing,
// upstream record, price or time changes. Never reinterpret an old invitation.
const nightRevision='n261218a';
const nightVenues=[
 {"id":"la-voglia-hh","restaurant":"La Voglia","address":"1645 3rd Ave","days":["mon","tue","wed","thu","fri","sat","sun"],"start":"16:00","end":"19:00","where":"","proof_url":"https://lavoglianyc.com/drink-menu","checked_on":"2026-12-15","notes":"","place_id":"ChIJ2Z_EuD9ZwokRB_t-ovxEzxI","offer":{"item":"Happy hour cocktails","price":12,"kind":"drink"},"area":"Upper East Side","activities":{"trivia":45,"hex":45,"pasta":45,"swing":45,"ping":45}},
 {"id":"emmy-squared-ues-hh","restaurant":"Emmy Squared Pizza","address":"1426 3rd Ave","days":["mon","tue","wed","thu","fri"],"start":"15:00","end":"18:00","where":"","proof_url":"https://www.emmysquaredpizza.com/location/upper-east-side/","checked_on":"2026-12-15","notes":"","place_id":"ChIJo3ImdCVZwokReFP7Bc1M4ag","offer":{"item":"Select beer","price":5,"kind":"drink"},"area":"Upper East Side","activities":{"hex":45,"pasta":45,"ping":45}},
 {"id":"zen-ramen-sushi-hh","restaurant":"Zen Ramen & Sushi","address":"150 W 36th St.","days":["mon","tue","wed","thu","fri","sat","sun"],"start":"16:00","end":"20:00","where":"","proof_url":"https://zenramensushiny.com/happy-hour/","checked_on":"2026-12-15","notes":"$6.75 by card.","place_id":"ChIJwWtKCKxZwokRVZw2bMXkmyU","offer":{"item":"Sushi rolls and appetizers, each (cash)","price":6.49,"kind":"food"},"area":"Midtown","activities":{"ice":45}},
 {"id":"dos-caminos-lexington-hh","restaurant":"Dos Caminos","address":"480 Lexington Ave","days":["mon","tue","wed","thu","fri"],"start":"15:00","end":"18:00","where":"Bar and lounge","proof_url":"https://www.doscaminos.com/location/dos-caminos-lexington/","checked_on":"2026-12-15","notes":"","place_id":"ChIJa-TVwLZZwokRmS6lmOgg0p4","offer":{"item":"Queso, guacamole or taquitos","price":8,"kind":"food"},"area":"Midtown","activities":{"hugh":45}},
 {"id":"cafe-maud-east-village-hh","restaurant":"Café Maud","address":"132 2nd Ave","days":["mon","tue","wed","thu","fri","sat","sun"],"start":"15:00","end":"18:00","where":"Bar","proof_url":"https://www.cafemaud.com/happy-hour","checked_on":"2026-12-15","notes":"","place_id":"ChIJ09yg-llZwokRKAgp0jg6TCU","offer":{"item":"Personal pizzas","price":7,"kind":"food"},"area":"East Village","activities":{"dnd":60,"astor":45,"irving":45}},
 {"id":"amelias-hh","restaurant":"Amelia's","address":"450 Park Ave S","days":["mon","tue","wed","thu","fri"],"start":"14:00","end":"18:00","where":"","proof_url":"https://www.amelias.nyc/menus/","checked_on":"2026-12-15","notes":"","place_id":"ChIJl8lNGklZwokR74ZlsWi3uoY","offer":{"item":"Fries","price":5,"kind":"food"},"area":"Gramercy","activities":{"gramercy":45}}
];
const nightShows=[
 {"id":"gramercy","listing":"ticketmaster:k7vGF_FBi7yg4","title":"Luke Abranches & Wyatt Feegrado: Sibling Rivalry Tour","place":"Gramercy Theatre","address":"Gramercy Theatre","dates":["2026-12-18"],"time":"18:30","url":"https://www.ticketmaster.com/luke-abranches-wyatt-feegrado-sibling-rivalry-new-york-new-york-12-18-2026/event/0000648EAC139D55","fee":"Check ticket price","note":"Check admission, age limits and doors with the venue. The calendar holds one hour."},
 {"id":"astor","listing":"ticketmaster:vv17GZ_oGkTF_vNL","title":"The Conversation","place":"Astor Place Theatre","address":"Astor Place Theatre","dates":["2026-12-18"],"time":"19:00","url":"https://www.ticketmaster.com/the-conversation-new-york-new-york-12-18-2026/event/0300651FC86418DF","fee":"Check ticket price","note":"Check admission, age limits and doors with the venue. The calendar holds one hour."},
 {"id":"irving","listing":"ticketmaster:k7vGF_oxiyZxM","title":"Amorphis & Insomnium","place":"Irving Plaza Powered By Verizon 5G","address":"Irving Plaza Powered By Verizon 5G","dates":["2026-12-19"],"time":"18:30","url":"https://www.ticketmaster.com/amorphis-insomnium-new-york-new-york-12-19-2026/event/00006518ACE408B7","fee":"Check ticket price","note":"Check admission, age limits and doors with the venue. The calendar holds one hour."}
];

const nightEvents=new Map([...events,...nightShows].map(e=>[e.id,e]));
const nightMoney=n=>'$'+(Number.isInteger(n)?n:n.toFixed(2));
const nightMinutes=t=>Number(t.slice(0,2))*60+Number(t.slice(-2));
const nightTime=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
function nightPlan(venue,e,d,t,now){
 const today=now.slice(0,10),expiry=shift(venue.checked_on,30);
 if(today<venue.checked_on||d<today||d>expiry||holiday(d))return;
 if(!venue.days.includes(['sun','mon','tue','wed','thu','fri','sat'][weekday(d)]))return;
 const minimum=venue.activities[e.id];
 if(!minimum||!available(e,d)||!ranges(e,d).includes(t))return;
 if(e.listing&&today<'2026-12-17')return;
 const close=Math.min(nightMinutes(venue.end)-15,nightMinutes(t)-minimum);
 const begin=nightTime(close-45),gap=nightMinutes(t)-close;
 if(begin<venue.start||gap>75||d+'T'+begin<=now)return;
 const offer=venue.offer,fee=nightMoney(offer.price);
 const first=slot({id:nightRevision+venue.id,title:offer.item,place:venue.restaurant,address:venue.address,
  end:nightTime(close),fee,url:venue.proof_url},d,begin);
 first.label=fee+(venue.where?' · '+venue.where:'')+(venue.notes?' · '+venue.notes:'')+
  ' · Menu checked '+venue.checked_on+' · Confirm offer and hours';
 const second=slot(e,d,t);
 second.label+=' · '+e.fee+' · '+(e.listing?'NYC Events snapshot 2026-12-17':'Off the 6 reviewed '+reviewed);
 const cost=Number.isFinite(e.price)?Math.round(100*(e.price+offer.price))/100:null;
 const key=[nightRevision,venue.id.split('-')[0],e.id,d,t.replace(':','')].join('_');
 return {...first,key,finish:second.finish||nightTime(nightMinutes(t)+60),legs:[first,second],venue,gap,cost};
}
function readNight(key,now){
 const [revision,id,event,d,hhmm,extra]=key.split('_');
 if(revision!==nightRevision||extra!==undefined||!/^\d{4}$/.test(hhmm)||!/^20\d\d-\d\d-\d\d$/.test(d)||isNaN(+stamp(d))||shift(d,0)!==d)return;
 const venue=nightVenues.find(v=>v.id.split('-')[0]===id),e=nightEvents.get(event);
 if(!venue||!e)return;
 const s=nightPlan(venue,e,d,hhmm.slice(0,2)+':'+hhmm.slice(2),now);
 if(s?.key===key)return s;
}
function nightOptions(now,day='',{area,kind,cap,earliest,activity}={}){
 const today=now.slice(0,10),rows=[];
 if(day&&(!/^20\d\d-\d\d-\d\d$/.test(day)||isNaN(+stamp(day))||shift(day,0)!==day))return rows;
 const dates=day?[day]:Array.from({length:7},(_,i)=>shift(today,i));
 for(const venue of nightVenues){
  if((area&&venue.area!==area)||(kind&&venue.offer.kind!==kind))continue;
  for(const event of Object.keys(venue.activities)){
   const e=nightEvents.get(event);
   if(!e||(activity&&(e.listing?'Shows':e.type)!==activity))continue;
   // Closest upcoming choice per pairing. Picking a day reveals every compatible time.
   next:for(const d of dates){
    for(const t of ranges(e,d)){
     const s=nightPlan(venue,e,d,t,now);
     if(!s||(earliest&&s.t<earliest)||(cap&&(s.cost===null||s.cost>Number(cap))))continue;
     rows.push(s);
     if(!day)break next;
    }
   }
  }
 }
 return rows.sort((a,b)=>a.start.localeCompare(b.start)||a.gap-b.gap);
}
function nightText(s){
 const [a,b]=s.legs;
 return display(s.d)+' · '+s.d.slice(0,4)+'\n'+hour(a.t)+' · '+a.e.place+', '+a.e.address+' · '+a.e.title+' · '+a.label+'\n'+source(a)+
  '\nLeave by '+hour(a.finish)+' · '+s.gap+' min for travel and check-in\n'+hour(b.t)+' · '+b.e.title+' at '+b.e.place+
  (b.e.address===b.e.place?'':', '+b.e.address)+' · '+b.label+'\n'+b.e.note+'\n'+source(b)+'\nConfirm both stops. Nothing is booked.';
}
