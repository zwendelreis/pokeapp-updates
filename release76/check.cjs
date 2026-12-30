// node release76/check.cjs assets/www
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const dir=process.argv[2]||'d';
const read=n=>fs.readFileSync(dir+'/'+n+'.js','utf8');
const ctx=vm.createContext({Hub:{read:()=>[],family:new Map()}});
const run=s=>vm.runInContext(s,ctx);
for(const f of ['catalog-data','catalog-ja','mapping','liga-data','personal-model','lists76'])run(read(f));
const src=read('personal-manager');
run(src.slice(src.indexOf('const search ='),src.indexOf('function optionList')));
const L=run('Lists76');
const cases=[
 ["1 Petrel da Equipe Rocket (176/182) [qualidade=nm][idioma=pten]",'sv10-176'],
 ["2 Team Rocket's Mewtwo ex DRI 81",'sv10-081'],
 ['8 Basic {P} Energy SVE 13','sve-013'],
 ['1 Murkrow da Equipe Rocket 127/182','sv10-127'],
 ['Mega Rayquaza ex MEP 118','mep-118'],
 ['4 Ultra Ball SVI 196','sv01-196'],
 ['3 Charizard ex (331/190)','ja-SV4a-331']
];
for(const [line,id] of cases){
 const rows=L.resolve(L.parse(line));assert.equal(rows.length,1,line);assert.equal(rows[0][0],id)
}
assert.equal(L.parse('Total Cards: 60'),null);
assert(L.resolve(L.parse('Petrel da Equipe Rocket')).length>1);
assert.equal(L.resolve(L.parse('1 Não existe (999/999)')).length,0);
for(const text of ['Mewtwo ex 81','DRI 81','Mewtwo ex 081/182'])assert.equal(L.find(text)[0][0],'sv10-081');
const cards=new Map([['sv10-081',4],['sv10-176',1],['sve-013',55]]);
assert.equal(L.stats(cards).total,60);assert.equal(L.stats(cards).warn.length,0);
for(const live of [true,false])for(const line of L.format(cards,live).split('\n')){
 const p=L.parse(line),rows=L.resolve(p);assert.equal(rows.length,1,line);assert.equal(cards.get(rows[0][0]),p.qty)
}
cards.set('sv10-213',1);assert.equal(L.stats(cards).warn.length,1);
const deck={name:'Rocket',id:'test',cards:[...cards]};
assert(L.valid([deck]));assert(!L.valid([deck,deck]));assert(!L.valid([{...deck,cards:[['missing',1]]}]));
console.log('Import, search, variants, counts, export and deck records OK');
