// Run after changing the site to refresh the downloadable copy and public guide.
const fs=require('node:fs'),vm=require('node:vm');
const get=file=>fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n');
const put=(file,s)=>fs.writeFileSync(file,s.trimEnd()+'\n');
const js=['events.js','planner.js','night.js','app.js'].map(get);
const versioned=get('index.html').replace(/(href|src)="(style\.css|app\.js|planner\.js|night\.js|events\.js)(?:\?v=[a-f0-9]+)?"/g,(_,attr,file)=>{
 const hash=require('node:crypto').createHash('sha256').update(get(file)).digest('hex').slice(0,12);
 return attr+'="'+file+'?v='+hash+'"';
});
put('index.html',versioned);
const portable=versioned
 .replace('<html lang="en">','<html lang="en" data-portable>')
 .replace('<link rel="icon" href="six.svg">','')
 .replace(/<link rel="stylesheet" href="style\.css[^"]*">/,()=>'<style>'+get('style.css')+'</style>')
 .replace(/<script defer.+<\/script>/,'')
 .replace(/src="(six|city).svg"/g,(_,id)=>'src="data:image/svg+xml,'+encodeURIComponent(get(id+'.svg'))+'"')
 .replace('</body>',()=>'<script>\n'+js.join('\n')+'</script>\n</body>');
put('Off-the-6.html',portable);
function buildRows(){
 const names=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
 const byStop=events.slice().sort((a,b)=>southbound.indexOf(a.stop)-southbound.indexOf(b.stop));
 return byStop.map(e=>{
  let when=flex(e)?'Choose a time':e.days?e.days.length===7?'Daily':e.days.map(d=>names[d]).join(', '):e.monthly?'Third Thu':e.repeat?'Every other Wed from '+display(e.dates[0]):e.dates.slice(0,3).map(d=>display(d).slice(5)).join(', ')+(e.dates.length>3?' and more':'');
  if(!flex(e))when+=' · '+hour(e.time);
  if(e.from)when+=' from '+display(e.from);
  if(e.until)when+=' through '+display(e.until)+', '+e.until.slice(0,4);
  return '| ['+e.title+']('+e.url+') · '+e.place+' | ['+(e.line||6)+' · '+e.stop+'](https://www.google.com/maps/dir/?api=1&travelmode=transit&destination='+encodeURIComponent(address(e))+') · '+e.walk+' min | '+when+' | '+e.fee+' |';
 }).join('\n');
}
const rows=vm.runInNewContext(js.slice(0,2).join('\n')+'\n('+buildRows.toString()+')()');
const readme=get('README.md');
const prefix=readme.split('| --- | --- | --- | --- |')[0];
put('README.md',prefix+'| --- | --- | --- | --- |\n'+rows+'\n\n## Event maintenance'+readme.split('## Event maintenance')[1]);
