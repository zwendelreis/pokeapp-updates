// Name and print matching shared by the catalogue, albums and decks.
const Lists76=(()=>{
 const norm=s=>compact(s).replace(/[’'´]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
   .replace(/\b(?:raikaza|raiquaza|rayquasa|raykaza)\b/g,'rayquaza');
 const number=s=>s.toLowerCase().replace(/^([a-z]*)0+(?=\d)/,'$1');
 const codes={sv01:'SVI',sve:'SVE',mee:'MEE',mep:'MEP',svp:'SVP',swshp:'SWSH',swsh1:'SSH',swsh2:'RCL',swsh3:'DAA',swsh4:'VIV',swsh5:'BST',swsh6:'CRE',swsh7:'EVS',swsh8:'FST',swsh9:'BRS',swsh10:'ASR',swsh11:'LOR',swsh12:'SIT','swsh12.5':'CRZ'};
 const aliases=new Map(),numbers=new Map(),names=new Map(),cache=new Map();
 const add=(map,k,v)=>{if(!map.has(k))map.set(k,new Set());map.get(k).add(v)};
 for(const r of catalogData.cards){
   const set=r[1],liga=ligaCardIndex[r[0]]?.[1];
   if(liga&&!Object.hasOwn(codes,set))codes[set]=liga;
   for(const c of [set,r[16],liga,codes[set]])if(c)add(aliases,c.toUpperCase(),set);
   const n=number(r[2].split('/')[0]);add(numbers,n,r);
   if(/^(?:swsh|sm|xy|bw|dp|hgss)\d/.test(n))add(numbers,n.replace(/^[a-z]+/,''),r);
 }
 const energy={G:'grass',R:'fire',W:'water',L:'lightning',P:'psychic',F:'fighting',D:'darkness',M:'metal',Y:'fairy'};
 function keys(r){
   if(cache.has(r))return cache.get(r);
   const list=[r[3],r[4],r[17],ligaCardIndex[r[0]]?.[0]?.replace(/\s*\([^()]*\)$/,'')].filter(Boolean).map(norm);
   if(r[5]==='Energia')for(const n of [...list])list.push(n.replace(/^basic /,'').replace(/^energia basica /,'energia '));
   const result=[...new Set(list)];cache.set(r,result);return result
 }
 function parse(raw,importing=true){
   let s=raw.trim().replace(/^[•*-]\s+/,'').replace(/\s*\[[^\]]*=[^\]]*\]/g,'').replace(/\s+/g,' ').trim();
   if(!s||/^(?:pok[eé]mons?|treinador(?:es)?|trainers?|energ(?:y|ies|ias?)|total(?: de cartas| cards)?|cartas no total|deck list|baralho)\s*:?\s*\d*\s*$/i.test(s)&&importing)return null;
   let qty=1;
   if(importing||/^\d+\s+.*\d/.test(s))s=s.replace(/^(\d+)\s*x?\s+(?=\S)/i,(_,q)=>{qty=+q;return ''});
   s=s.replace(/^([a-z]{2,5})[-#](\d+)$/i,'$1 $2');
   let set='',num='',den='';
   const m=s.match(/(?:^|\s|\()#?([A-Za-z]{0,5}\d+[a-z]?)(?:\s*\/\s*([A-Za-z]*\d+[a-z]?))?\)?(?:\s+(?:PH|RH|Holo))?$/i);
   if(m){
     num=number(m[1]);den=m[2]?number(m[2]):'';s=s.slice(0,m.index).trim();
     const t=s.split(' '),last=t.at(-1).toUpperCase();
     if((t.length===1||!['EX','GX','V','VSTAR','VMAX','BREAK','SP'].includes(last))&&aliases.has(last)&&(!den||t.length===1)&&(!/^\d+$/.test(last))){set=last;t.pop();s=t.join(' ')}
     if(!set&&!s&&!den){
       const joined=m[1].match(/^([a-z]+)(\d+)$/i);
       if(joined&&aliases.has(joined[1].toUpperCase())){set=joined[1].toUpperCase();num=number(joined[2])}
     }
   }
   const en=s.match(/\{([GRWLPFDMY])\}/i);
   if(en&&/energ/i.test(s))s=energy[en[1].toUpperCase()]+' energy';
   let name=norm(s).replace(/^basic (.+ energy)$/,'$1').replace(/^energia basica /,'energia ');
   return {raw,qty,name,num,den,set}
 }
 function resolve(p,strict=true){
   let rows;
   if(p.num)rows=[...(numbers.get(p.num)||[])];
   else if(strict){
     if(!names.size)for(const r of catalogData.cards)for(const k of keys(r))add(names,k,r);
     rows=[...(names.get(p.name)||[])];
   }else rows=catalogData.cards;
   const words=p.name.split(' ');
   return rows.filter(r=>{
     if(p.set&&!aliases.get(p.set)?.has(r[1]))return false;
     if(p.den&&number(r[2].split('/')[1]||'')!==p.den)return false;
     if(!p.name)return true;
     const list=keys(r);
     if(strict)return list.includes(p.name);
     const text=list.join(' ')+' '+compact(r[0]+' '+catalogData.sets[r[1]][0]+' '+(r[6]||''));
     return words.every(w=>text.includes(w))
   })
 }
 function find(s){
   const p=parse(s,false);if(!p)return [];const raw=norm(s);
   if(!p.num){
     const words=p.name.split(' ').filter(Boolean);
     if(!words.length)return [];
     return catalogData.cards.filter((r,i)=>words.every(w=>search[i].includes(w)||w.includes('s')&&search[i].replace(/[’']/g,'').includes(w)))
   }
   const found=resolve(p,false);
   if(!found.length&&!p.set&&!p.den&&p.name)return catalogData.cards.filter((r,i)=>search[i].includes(raw));
   return found
 }
 function numbered(s){
   if(!/\d/.test(s))return null;const p=parse(s,false);if(!p?.num||(!p.name&&!p.den&&!p.set))return null;
   const rows=resolve(p,false);
   return rows.length||p.den||p.set?new Set(rows):null
 }
 function valid(list){
   return Array.isArray(list)&&new Set(list.map(d=>d?.id)).size===list.length&&list.every(d=>d&&typeof d.id==='string'&&/^[a-z0-9-]{1,64}$/.test(d.id)&&typeof d.name==='string'&&d.name.trim()&&d.name.length<=72&&Array.isArray(d.cards)&&d.cards.length&&d.cards.every(pair=>Array.isArray(pair)&&pair.length===2&&catalogContains(pair[0])&&Number.isInteger(pair[1])&&pair[1]>0&&pair[1]<=999)&&new Set(d.cards.map(c=>c[0])).size===d.cards.length&&validHave(d))
 }
 function validHave(deck){
   if(deck.have===undefined)return true;
   const quantities=new Map(deck.cards);
   return Array.isArray(deck.have)&&deck.have.every(pair=>Array.isArray(pair)&&pair.length===2&&quantities.has(pair[0])&&Number.isInteger(pair[1])&&pair[1]>=0&&pair[1]<=999)&&new Set(deck.have.map(pair=>pair[0])).size===deck.have.length
 }
 const groups=['Pokémon','Apoiadores','Itens','Ferramentas','Estádios','Outros treinadores','Energias','Outras cartas'];
 const collator=new Intl.Collator('pt-BR',{numeric:true,sensitivity:'base'});
 function group(id){
   const row=catalogRows.get(id);
   switch(row?.[5]){
     case 'Pokémon':return 0;
     case 'Energia':return 6;
     case 'Treinador':
       return keys(row).map(name=>trainerKinds82[name]).find(kind=>kind!==undefined)??5;
     default:return 7
   }
 }
 function ordered(entries){
   return [...entries].map(entry=>{
     const [id]=entry,row=catalogRows.get(id);
     return {entry,group:group(id),name:row?.[3]||row?.[4]||id}
   }).sort((a,b)=>a.group-b.group||collator.compare(a.name,b.name)||collator.compare(a.entry[0],b.entry[0]))
     .map(row=>row.entry)
 }
 function checklist(cards,marks,progress){
   const owned=new Set(progress.owned),details=new Map(progress.details),have=new Map(),missing=new Map();
   let ready=0,remaining=0;
   for(const [id,qty] of ordered(cards)){
     const known=owned.has(id)?details.get(id)?.quantity||1:0;
     const count=Math.min(qty,marks.get(id)??known);
     if(count)have.set(id,count);
     if(count<qty)missing.set(id,qty-count);
     ready+=count;remaining+=qty-count
   }
   return {have,missing,ready,remaining}
 }
 function stats(map){
   const tally=new Map(),counts=[0,0,0,0],warn=[];
   for(const [id,n] of map){
     const r=catalogRows.get(id),i=['Pokémon','Treinador','Energia'].indexOf(r[5]);counts[i<0?3:i]+=n;
     if(i===2&&/^(basic )?(grass|fire|water|lightning|psychic|fighting|darkness|metal|fairy) energy$/.test(norm(r[4])))continue;
     const key=norm(r[4]||r[3]);tally.set(key,(tally.get(key)||0)+n)
   }
   for(const [name,n] of tally)if(n>4)warn.push(n+'× '+name);
   return {counts,total:counts.reduce((s,n)=>s+n,0),warn}
 }
 function format(map,live){
   return ordered(map).map(([id,n])=>{
     const r=catalogRows.get(id),code=codes[r[1]],num=r[2].split('/')[0].replace(/^0+(?=\d)/,'');
     const e=norm(r[4]).match(/^(?:basic )?(\w+) energy$/),symbol=e&&Object.keys(energy).find(k=>energy[k]===e[1]);
     const en=symbol?'Basic {'+symbol+'} Energy':r[4];
     return n+' '+(live&&code&&!r[16]?en+' '+code+' '+num:(r[3]||r[4])+' ('+r[2]+')')
   }).join('\n')
 }
 return {parse,resolve,find,numbered,stats,valid,format,checklist,ordered,group,groups}
})();
