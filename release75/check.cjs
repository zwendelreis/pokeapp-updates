const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const read=n=>fs.readFileSync((process.argv[2]||'d')+'/'+n+'.js','utf8');
const state={localStorage:{getItem:()=>null},window:{addEventListener(){}},document:{createElement:()=>({getContext:()=>ctx})},Path2D:class{}};
vm.createContext(state);
const run=s=>vm.runInContext(s,state);
for(const f of ['catalog-data','catalog-ja','mapping'])run(read(f));
run(read('shared').replace('migrate();paint();','')+';this.H=Hub');
run('this.oldIds=[...catalogData.cards,...japaneseCatalog.cards].map(r=>r[0])');
run(read('personal-model'));
run(read('price-reference')+';this.Price=PriceReference');
run('this.rows=catalogRows;this.card=catalogueCard;this.all=catalogData.cards');
for(let id of state.oldIds)assert(state.rows.has(id));
assert.equal(state.rows.size,state.all.length);
for(let r of state.all){let c=state.card(r[0]);assert(c.name&&c.collection&&c.number,r[0])}
console.log('Cards',state.all.length,'Base',state.oldIds.length);
let src=read('personal-manager');
run(src.slice(src.indexOf('const search ='),src.indexOf('function optionList')));
run("this.match=(value)=>{const byId=()=>({value});"+src.match(/const query = compact\(byId\('catalogSearch'\).*?;\s*const words = .*?;/s)[0]+"return catalogData.cards.filter((r,i)=>words.every(w=>search[i].includes(w))).map(r=>r[0])}");
for(let q of ['Mega Rayquaza Promo','Raikaza Promo','MEP 118','MEP118','Mega Rayquaza ex 118','Rayquaza box','MEP #118']){
 let ids=state.match(q);assert(ids.includes('mep-118'),q);console.log(q,ids.length)
}
assert.equal(state.Price.get({id:'mep-118'})[0],4999);
assert(state.Price.explain({id:'mep-118'}).includes('Zukan'));
run(read('stack-share').replace('return {open}','return {open,draw,modes}')+';this.S=StackShare');
let calls=[];
const ctx=new Proxy({measureText:()=>({width:125}),createLinearGradient:()=>({addColorStop(){}}),fillText(t){calls.push([t,this.fillStyle])},stroke(){calls.push(['stroke',this.strokeStyle])}},{get:(o,k)=>o[k]??(()=>{})});
let total=0;
for(let [label,day,night] of JSON.parse(read('shared').match(/const palette=(\[.*?\]);/)[1])){
 state.H.prefs.color=[day,night];
 for(let m=0;m<5;m++)for(let n of [1,3,9])for(let style of ['dynamic','dark'])for(let ratio of [1,1.25,16/9]){
   calls=[];state.S.draw({getContext:()=>ctx},Array(n).fill({naturalWidth:570,naturalHeight:795}),[state.card('mep-118')],m,style,ratio,['detalhes'],true);
   for(const t of ['stroke',state.S.modes[m][0],'detalhes'])assert(calls.some(([k,v])=>k===t&&v===night),label+' '+t);
   total++
 }
}
console.log('Exports',total)
