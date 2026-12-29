/* Pokeapp 3.3 · controles comuns às três telas */
const Atelier=(()=>{
 const {prefs:p,el,action:button,sheet,read,save}=Hub;
 const id=k=>document.getElementById(k),note=t=>el('p',t,'note32');
 const ak='pokemon-personal-albums-v1',pk='pokemon-personal-progress-v1';
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const themes=[
 ['Esmeralda','#006b60','#72e2c2','#ecf5ef','#0d1c1e'],
 ['Umbreon','#845705','#ffce53','#faf5e8','#111116'],
 ['Espeon','#65459e','#d1b4ff','#f4effc','#1b1729'],
 ['Sylveon','#a43264','#ffadd2','#fff1f6','#281922'],
 ['Glaceon','#155f92','#98dcff','#eef7ff','#101f2a'],
 ['Charizard','#a93e13','#ffa370','#fff2e6','#221a18'],
 ['Lugia','#304eb3','#a3bbff','#eef2ff','#101729'],
 ['Leafeon','#426522','#bce780','#f5f7e9','#141e16'],
 ['Pawmi','#a03520','#ffab90','#fff4ef','#25171a'],
 ['Prisma','#4455bb','#b0c4ff','#f5f6fc','#0b0f1e']
 ];
 const quickDefault={language:'Português',condition:'NM',type:'Normal'};
 function validate(v){
   if(!v)return;
   for(const k of ['open33','themes33','goals33','artists33']){
     if(v[k]!=null&&(typeof v[k]!=='object'||Array.isArray(v[k])))throw Error('Preferência inválida')
   }
   if(v.scenes34&&(typeof v.scenes34!=='object'||Array.isArray(v.scenes34)||Object.values(v.scenes34).some(n=>!Number.isInteger(n)||n<0||n>4)))throw Error('Capa inválida');
   if(v.quick33&&!Editions.valid([{...v.quick33,qty:1}]))throw Error('Registro rápido inválido');
   if(Object.values(v.artists33||{}).some(s=>typeof s!=='string'||s.length>100))throw Error('Ilustrador inválido')
 }
 function unchanged(k,r){
   if(!k||!r)return false;
   const a=read(ak,[]).find(x=>x.id===k);
   if(!a)return false;
   return r.name===a.name&&eq(r.selected,a.cards)&&eq(r.cover,a.cover.featured)&&r.color===a.cover.color&&
    Number(r.style32??p.styles32?.[k]??0)===Number(p.styles32?.[k]??0)&&eq(r.discover32??{},p.discover32?.[k]??{})
 }
 function cleanDraft(k){if(k&&unchanged(k,read('draft22-'+k,null)))localStorage.removeItem('draft22-'+k)}
 function paint(){
   const root=document.documentElement,dark=root.classList.contains('dark');
   const i=p.themes33?.[Poke.current]??p.theme33;
   const t=themes[i];root.removeAttribute('data-palette');
   if(!Array.isArray(t))return;
   root.dataset.palette=i;
   for(const [key,v] of Object.entries({'--a33':t[dark?2:1],'--base33':t[dark?4:3]}))root.style.setProperty(key,v)
 }
 function palette(a){
   const d=sheet(a?'Tema de '+a.name:'Tema do aplicativo');
   const active=a?p.themes33?.[a.id]:p.theme33;
   const set=i=>{
     if(a){if(Next32.lock())return;(p.themes33??={})[a.id]=i}
     else p.theme33=i;
     save();d.close();paint()
   };
   d.append(note('As cores acompanham o modo claro ou escuro.'),button((active==null?'✓  ':'')+(a?'Usar tema do aplicativo':'Usar cor de destaque'),()=>set(null)));
   themes.forEach(([t,light,dark],i)=>{
     const b=button(t,()=>set(i),'theme33');b.setAttribute('aria-pressed',i===active);
     for(const color of [dark,light]){const sw=el('i');sw.style.backgroundColor=color;b.prepend(sw)}d.append(b)
   })
 }
 function recent(visible){
   id('recent33')?.remove();
   const candidates=visible.filter(a=>p.open33?.[a.id]).sort((a,b)=>p.open33[b.id]-p.open33[a.id]).slice(0,4);
   if(candidates.length<2||id('find23')?.value)return;
   const box=el('details','','recent33');box.id='recent33';box.open=!!p.recent33;
   box.append(el('summary','Abertos recentemente'));const row=el('div');box.append(row);
   for(const a of candidates){
     const b=el('a',a.name);b.href=Poke.url(a.id);const im=new Image();b.prepend(im);row.append(b);
     const k=a.cover.featured[0]||a.cards[0];im.alt='';if(k)requestAnimationFrame(()=>Poke.thumb(im,k))
   }
   box.ontoggle=()=>{if(box.isConnected&&!!p.recent33!==box.open){p.recent33=box.open;save()}};
   id('albums').before(box)
 }
 let moving;
 function drag(n,a,h){
   h.addEventListener('pointerdown',()=>{moving=new Map([...id('albums').children].map(x=>[x.dataset.albumId,x.getBoundingClientRect()]))});
   h.addEventListener('pointerup',()=>{
     if(!moving||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
     for(const x of id('albums').children){
       const r=moving.get(x.dataset.albumId);if(!r)continue;
       const s=x.getBoundingClientRect();x.animate([{transform:'translate('+(r.left-s.left)+'px,'+(r.top-s.top)+'px)'},{transform:'none'}],{duration:240,easing:'ease-out'})
     }moving=null
   })
 }
 function tools(d){
   d.append(el('h3','Coleção'),button('Temas do aplicativo',()=>palette()),button('Registro rápido',defaults),button('Repetidas e trocas',duplicates),button('Saúde da coleção',health),button('Buscar por ilustrador',()=>artist()))
 }
 function options(a,open){return [button('Modo de compra',open(shop)),button('Metas de coleção',open(goals)),button('Tema do álbum',open(palette))]}
 function defaults(){
   const d=sheet('Registro rápido'),v={...(p.quick33||quickDefault)};
   d.append(note('Segure “Já tenho” na ficha de uma carta faltante para registrar uma cópia. Confira o acabamento e o idioma antes de usar.'));
   for(const [k,t,list] of [['language','Idioma',Editions.langs],['condition','Condição',Editions.grades],['type','Acabamento',Editions.types]]){
     const b=button('',()=>{const s=sheet(t);for(const value of list)s.append(button((value===v[k]?'✓  ':'')+value,()=>{v[k]=value;s.close();draw()}))});
     function draw(){b.textContent=t+' · '+v[k]+'  ›'}draw();d.append(b)
   }
   d.append(button('Salvar preferências',()=>{p.quick33=v;save();d.close()}))
 }
 function quick(k){
   if(Next32.lock())return;
   const state=Hub.progress();if(state.owned.includes(k))return;
   const v={...(p.quick33||quickDefault),qty:1};
   if(typeof catalogueCard==='function'&&catalogueCard(k)?.printLanguage==='JA'&&v.language!=='Japonês')return AlbumUI.ask('Edição japonesa','Use o toque simples para conferir o idioma e o acabamento antes de registrar.');
   const next={quantity:1,variants:[v],language:v.language,condition:v.condition,finishes:v.type==='A definir'?{}:{[v.type]:1},languages:[],price:null};
   const before=Flow.inventory(),map=new Map(state.details);map.set(k,next);
   state.owned.push(k);state.wanted=state.wanted.filter(x=>x!==k);state.details=[...map];
   if(id('binderHome')){
     const key=Hub.family.get(k).id;copies[key]=next;owned.add(key);wanted.delete(key);if(!Hub.commit(()=>{window.saveHome22();Hub.mark(k,true)}))return;closeSheet();render()
   }else if(id('layoutBtn')){
     owned.add(k);wanted.delete(k);details.set(k,next);
     if(!saveProgress(()=>Hub.mark(k,true)))return;id('detail').close();renderCards();renderProgress()
   }else{
     if(!Hub.commit(()=>{Hub.put(pk,state);Hub.homeFrom(state);Hub.mark(k,true)}))return;id('peek22')?.close();renderResults();refreshHome();renderAlbums()
   }
   before()
 }
 function hold(b,k){
   if(!b)return;
   b.title='Segure para registrar · '+Object.values(p.quick33||quickDefault).join(' · ');
   b.classList.add('hold33');
   let timer,held=false;
   const stop=()=>{clearTimeout(timer);b.classList.remove('press33')};
   b.onpointerdown=e=>{
     if(!e.isPrimary||e.button!==0)return;stop();held=false;b.classList.add('press33');
     timer=setTimeout(()=>{held=true;b.dataset.held33='1';stop();if(b.isConnected&&b.closest('dialog[open],.sheet:not([hidden])'))quick(k)},610)
   };
   b.onpointerleave=b.onpointerup=b.onpointercancel=stop;
   b.oncontextmenu=e=>e.preventDefault();
   if(!b.dataset.guarded33){
     b.dataset.guarded33='1';b.addEventListener('click',e=>{if(b.dataset.held33==='1'){e.stopImmediatePropagation();e.preventDefault();delete b.dataset.held33}},true)
   }
   const down=b.onpointerdown;b.onpointerdown=e=>{delete b.dataset.held33;down(e)};
   b.onpointerup=()=>{if(held)b.dataset.held33='1';stop()}
 }
 function detailsPanel(host,im,k,chips,panel){
   const own=Hub.progress().owned.includes(k);
   const b=host.classList.contains('sheet')?id('own'):Array.from(host.querySelectorAll('button')).find(b=>['Já tenho','+ Tenho'].includes(b.textContent.trim()));
   if(!own)hold(b,k);else if(b){b.removeAttribute('title');b.oncontextmenu=null;b.onpointerdown=b.onpointerup=null;b.classList.remove('hold33');delete b.dataset.held33}
   if(host.classList.contains('sheet')){
     const copies=el('span','','summary33');copies.append(...chips.children);host.querySelector('p').append(copies)
   }
   const more=el('details','','meta33');more.append(el('summary','Edição e ilustração'));
   const by=button('Ilustrador',()=>artist(k));more.append(by);panel.append(more);
   if(own&&new Map(Hub.progress().details).get(k)?.variants?.length>1)panel.append(button('Comparar versões',()=>Museum.variants(k)));const nav=el('div','','nav33');
   for(const delta of [-1,1]){
     const n=button(delta<0?'‹':'›',()=>Flow.next(delta));n.setAttribute('aria-label',delta<0?'Carta anterior':'Próxima carta');nav.append(n)
   }
   host.querySelector('.nav33')?.remove();im.closest('.vShine')?.after(nav);
   const color=()=>{
     if(!panel.isConnected||!im.naturalWidth)return;
     try{
       const cv=el('canvas');cv.width=cv.height=1;const ctx=cv.getContext('2d');ctx.drawImage(im,0,0,1,1);
       const [r,g,b]=ctx.getImageData(0,0,1,1).data;host.style.setProperty('--art33','rgba('+[r,g,b,.29].join(',')+')')
     }catch{}
   };
   host.classList.add('dossier33');host.style.removeProperty('--art33');if(im.complete)color();else im.addEventListener('load',color,{once:true});
   Poke.catalog().then(()=>{
     if(!panel.isConnected)return;
     const c=catalogueCard(k);if(!c)return;
     const rarity=c.rarity||'',symbol=/uncommon|incomum/i.test(rarity)?'◆':/common|comum/i.test(rarity)?'●':/rare|rar[ao]/i.test(rarity)?'★':'◇';
     const r=el('small',symbol+' '+({Common:'Comum',Uncommon:'Incomum',Rare:'Rara'}[rarity]||rarity));r.className='rarity33';chips.prepend(r);
     const code=Hub.family.get(k)?.liga?.[1]||c.setCode||catalogRows.get(k)[1];
     chips.prepend(el('small',String(code).toUpperCase(),'set33'));
     more.append(el('span',[c.collection,c.number,c.tcgType,c.form].filter(Boolean).join(' · '),'note32'));
     Refine.edition(more,c,k);if(credit(k)){const name=button('Arte de '+credit(k),()=>artist(k),'artist34');name.setAttribute('aria-label','Ver ilustrações de '+credit(k));chips.append(name)}by.textContent='Ilustrador · '+(credit(k)||'Consultar')+'  ›';
     for(const n of host.querySelectorAll('.summary33 small,.info32 small'))for(const [lang,flag] of Object.entries(flags))if(n.textContent.includes(lang)){n.prepend(flag+' ');break}
     if(own)im.closest('.vShine')?.classList.toggle('foil33',!!im.closest('.shiny'))
   }).catch(()=>{by.textContent='Ilustrador indisponível'})
 }
 const flags={'Português':'🇧🇷','Inglês':'🇺🇸','Japonês':'🇯🇵','Espanhol':'🇪🇸','Francês':'🇫🇷','Italiano':'🇮🇹','Alemão':'🇩🇪','Coreano':'🇰🇷','Chinês':'🇨🇳','Indonésio':'🇮🇩','Tailandês':'🇹🇭'};

 function listBox(d,keys,extra=()=>'',open=k=>location.href=Hub.url('card',k)){
   const box=el('div','','items33'),next=button('Ver mais',draw);
   let pos=0;
   function draw(){
     const chunk=keys.slice(pos,pos+16);
     for(const k of chunk){
       const c=catalogueCard(k);if(!c)continue;
       const b=button('',()=>open(k));b.dataset.key=k;box.append(b);
       const im=new Image();im.alt='';b.append(im,el('span',c.name+' · '+c.number+'\n'+c.collection+'\n'+extra(k,c)));Poke.thumb(im,k)
     }
     pos+=chunk.length;next.hidden=pos>=keys.length
   }
   d.append(box,next);draw();return box
 }
 const line=(...nodes)=>{const l=el('div','','line32');l.append(...nodes);return l};
 function input(label){const q=el('input');q.type='search';q.placeholder=label;q.setAttribute('aria-label',label);return q}
 const finishNames={normal:'Normal',reverse:'Reverse Holo',holo:'Holo',pokeball:'Poké Bola',masterball:'Master Bola'};
 function pending(k){return ['Comprada','Em trânsito'].includes(p.stages?.[k])}
 function price(k){return Studio.amounts.get(k)?.cents??PriceReference.get({id:k})?.[0]??Infinity}
 async function shop(a){
   await Poke.catalog();Studio.syncPrices();
   const d=sheet('Modo de compra'),state=Hub.progress(),owned=new Set(state.owned),wanted=new Set(state.wanted),m=new Map(state.details),selected=new Set();
   const modes=['Faltantes','Desejos','A caminho','Variantes'],tabs=line(),q=input('Buscar nome, número ou coleção'),out=el('section'),sort=button('',()=>{sortBy=(sortBy+1)%3;draw()}),send=button('',()=>{
     const keys=[...selected];if(!keys.length)return;
     const addInfo=(card,key)=>card&&({...card,shopping72:true,requested:variants.get(key)?.join(' / ')});
     if(id('binderHome')){document.querySelectorAll('dialog[open]').forEach(x=>x.close());shareCards(keys.map(k=>addInfo(Hub.family.get(k),k)))}
     else CollectionTools.openShare(keys.map(k=>addInfo(catalogueCard(k),k)),setCatalogImage)
   },'send33');
   let mode=0,sortBy=1;
   const variants=new Map();
   for(const k of a.cards)if(owned.has(k)){
     const types=new Set(Editions.rows(m.get(k)).map(r=>r.type));
     const rest=Evolution.goals(k).filter(t=>t&&!types.has(t));
     if(rest.length)variants.set(k,rest)
   }
   function sync(){send.textContent='Compartilhar · '+selected.size;send.disabled=!selected.size}
   function draw(){
     const t=compact(q.value),list=a.cards.filter(k=>{
       if(mode===2)return !owned.has(k)&&pending(k);
       if(pending(k))return false;
       return mode===3?variants.has(k):!owned.has(k)&&(!mode||wanted.has(k))
     }).filter(k=>{if(!t)return true;const c=catalogueCard(k);return compact(c.name+' '+c.number+' '+c.collection).includes(t)});
     if(sortBy)list.sort((x,y)=>(price(x)-price(y))*(sortBy===1?1:-1));
     sort.textContent=['Ordem do álbum','Menor preço ↑','Maior preço ↓'][sortBy];
     [...tabs.children].forEach((b,i)=>b.setAttribute('aria-pressed',mode===i));
     out.replaceChildren(note(a.name+' · '+list.length+' resultados'+(mode===3?' · Acabamentos sugeridos pelo catálogo. Confira a edição.':' · Valores de referência.')));
     const box=listBox(out,list,(k,c)=>[pending(k)?p.stages[k]:'',mode===3?'Falta conferir '+variants.get(k).join(', '):'',PriceReference.label(c,Studio.amounts.get(k))].filter(Boolean).join('\n'),k=>{
       if(mode===2)return location.href=Hub.url('card',k);
       if(selected.has(k))selected.delete(k);else selected.add(k);
       for(const b of box.children)b.setAttribute('aria-pressed',selected.has(b.dataset.key));sync()
     });
     new MutationObserver(()=>{for(const b of box.children)b.setAttribute('aria-pressed',selected.has(b.dataset.key))}).observe(box,{childList:true});
     for(const b of box.children)b.setAttribute('aria-pressed',selected.has(b.dataset.key));sync()
   }
   modes.forEach((t,i)=>tabs.append(button(t,()=>{mode=i;draw()})));
   q.oninput=draw;d.classList.add('shop33');d.append(tabs,q,sort,out,send);draw()
 }
 function classify(k,v){
   const rows=Editions.rows(v),types=new Set(),langs=new Set(),grades=new Set(),seen=new Set(),tags=new Set();
   for(const r of rows){
     const signature=JSON.stringify([r.type,r.language,r.condition]);
     if((r.qty>1||seen.has(signature))&&r.type!=='A definir'&&r.language&&r.condition)tags.add('Idênticas');
     types.add(r.type);langs.add(r.language);grades.add(r.condition);seen.add(signature)
   }
   if(types.size>1)tags.add('Acabamentos');
   if(langs.size>1)tags.add('Idiomas');
   if(grades.size>1)tags.add('Condições');
   if(Studio.offer(k,v).length||p.stages?.[k]==='Disponível para troca')tags.add('Para troca');
   return tags
 }
 async function duplicates(){
   await Poke.catalog();
   const d=sheet('Repetidas e trocas'),m=new Map(Hub.progress().details),box=el('section'),tabs=line(),tags=new Map();
   for(const [k,v] of m)if(v.quantity>1||p.stages?.[k]==='Disponível para troca'||Studio.offer(k,v).length)tags.set(k,classify(k,v));
   const options=['Todas','Idênticas','Acabamentos','Idiomas','Condições','Para troca'];
   function show(t){
     const list=[...tags.keys()].filter(k=>t==='Todas'||tags.get(k).has(t));
     [...tabs.children].forEach((b,i)=>b.setAttribute('aria-pressed',t===options[i]));
     box.replaceChildren(note(list.length+' cartas · Toque para organizar as cópias.'));
     listBox(box,list,k=>Editions.summary(m.get(k))+'\n'+([...tags.get(k)].join(' · ')||'Revise os dados das cópias'),k=>Studio.manage(k))
   }
   for(const t of options)tabs.append(button(t,()=>show(t)));
   d.append(tabs,box);show('Todas')
 }
 function issues(state,keys){
   const m=new Map(state.details),own=new Set(state.owned),pos=new Map(),conflicts=new Set(),bad=[],incomplete=[],old=[],unknown=[],dup=[];
   for(const [k,v] of Object.entries(p.physical23||{})){
     const loc=[v.name.trim().toLowerCase(),v.slot].join('#');
     if(pos.has(loc)){conflicts.add(k);conflicts.add(pos.get(loc))}pos.set(loc,k)
   }
   const quotes=new Map(state.quotes);
   for(const k of keys){
     const c=catalogueCard(k);if(!c)continue;
     if(!c.image||c.lookup23&&!localStorage.getItem('pic23:'+k)||failed.has(k))bad.push(k);
     const raw=quotes.get(k)?.date||PriceReference.get(c)?.[2],age=Date.now()-Date.parse(raw);
     if(!Number.isFinite(age))unknown.push(k);else if(age>90*86400000)old.push(k);
     if(!own.has(k))continue;
     const v=m.get(k);if(!v||Editions.rows(v).some(r=>!r.language||!r.condition||r.type==='A definir'))incomplete.push(k);
     if(v&&classify(k,v).has('Idênticas'))dup.push(k)
   }
   return {'Imagem ausente ou a verificar':bad,'Dados incompletos de cópias':incomplete,'Cópias idênticas':dup,'Cotações com mais de 90 dias':old,'Referências sem data':unknown,'Posições em conflito':[...conflicts]}
 }
 const failed=new Set();
 async function health(){
   await Poke.catalog();
   const d=sheet('Saúde da coleção'),state=Hub.progress(),keys=new Set([...state.owned,...state.wanted,...Poke.all().flatMap(a=>a.cards),...Object.keys(p.physical23||{})]);
   d.append(note(keys.size+' cartas distintas · Inventário, desejos e álbuns. A verificação de imagens considera as fontes cadastradas e falhas nesta sessão.'));
   for(const [label,list] of Object.entries(issues(state,keys))){
     const b=button(label+' · '+list.length,()=>{
       const s=sheet(label);s.append(note('Toque em uma carta para conferir o registro.'));listBox(s,list,k=>Studio.positions(k))
     });b.disabled=!list.length;d.append(b)
   }
   d.append(button('Abrir repetidas e trocas',duplicates),button('Conferir backup e inventário',Studio.safety))
 }
 function target(a,mode,value,capacity,includeJa){
   const own=new Set(Hub.progress().owned),groups=new Map(),rows=a.cards.map(k=>catalogRows.get(k)).filter(Boolean);
   function add(x,k){if(!groups.has(x))groups.set(x,new Set());groups.get(x).add(k)}
   if(mode==='album'||mode==='page')for(const r of rows)for(const x of r[7])add(x,r[0]);
   else for(const r of catalogRows.values()){
     if(!includeJa&&r[16])continue;
     if(mode==='species'&&r[7].includes(+value)||mode==='set'&&r[1]===value)add(r[0],r[0]);
     if(mode==='family')for(const x of r[7])if(catalogData.species[x]?.[1]===catalogData.species[value]?.[1])add(x,r[0])
   }
   let total=0,n=0;const gaps=[];
   for(const [x,keys] of groups){
     const need=mode==='page'?capacity:1,count=[...keys].filter(k=>own.has(k)).length;
     total+=need;n+=Math.min(count,need);
     if(count<need)gaps.push({name:typeof x==='number'?catalogData.species[x][0]:catalogueCard(x).name+' '+catalogueCard(x).number,need:need-count,available:keys.size-count,keys})
   }
   return {n,total,gaps}
 }
 async function goals(a){
   await Poke.catalog();const d=sheet('Metas de coleção'),saved=p.goals33?.[a.id]||{};
   const species=new Set(),sets=new Set();
   for(const k of a.cards){const r=catalogRows.get(k);if(r){sets.add(r[1]);for(const x of r[7])species.add(x)}}
   const choices={album:'Uma de cada espécie',species:'Todas as cartas de um Pokémon',family:'Completar família evolutiva',set:'Completar expansão',page:'Uma página por Pokémon'};
   let mode=Object.hasOwn(choices,saved.mode)?saved.mode:'album',value=saved.value,capacity=saved.capacity||20,ja=!!saved.ja;
   const tabs=line(),body=el('section');
   function draw(){
     body.replaceChildren();
     [...tabs.children].forEach((b,i)=>b.setAttribute('aria-pressed',mode===Object.keys(choices)[i]));
     const label=x=>mode==='set'?catalogData.sets[x][0]:catalogData.species[x][0];
     if(['set','species','family'].includes(mode)){
       const opts=[...(mode==='set'?sets:species)].sort((a,b)=>label(a).localeCompare(label(b),'pt-BR'));
       if(!opts.includes(value))value=opts[0];
       if(value===undefined){body.append(note('O álbum não contém Pokémon identificados.'));return}
       body.append(button(label(value)+'  ›',()=>{
         const s=sheet('Escolher objetivo'),q=input('Pesquisar'),box=el('section');s.append(q,box);
         const search=()=>box.replaceChildren(...opts.filter(x=>compact(label(x)).includes(compact(q.value))).map(x=>button(label(x),()=>{value=x;s.close();draw()})));
         q.oninput=search;search()
       }));
       if(mode!=='set')body.append(button((ja?'✓  ':'')+'Incluir edições japonesas',()=>{ja=!ja;draw()}))
     }
     if(mode==='page')body.append(line(...[9,12,16,20].map(n=>button((capacity===n?'✓ ':'')+n,()=>{capacity=n;draw()}))));
     const res=target(a,mode,value,capacity,mode==='set'||ja);
     const progress=el('progress');progress.max=res.total||1;progress.value=res.n;
     body.append(note((mode==='album'||mode==='page'?'Seleção do álbum':'Catálogo completo')+' · '+res.n+' de '+res.total+' · Cartas diferentes, sem contar cópias.'),progress,button('Salvar meta',()=>{
       if(Next32.lock())return;(p.goals33??={})[a.id]={mode,value,capacity,ja};save();d.close();Flow.notify('Meta salva. Nenhuma carta adicionada.')
     }));
     if(res.gaps.length)body.append(el('h3','Faltam'));
     for(const g of res.gaps)body.append(note(g.name+' · '+g.need+(g.available<g.need?' · Amplie a seleção para preencher a página.':'')))
   }
   for(const [k,t] of Object.entries(choices))tabs.append(button(t,()=>{mode=k;draw()}));
   d.append(note(a.name+' · A meta acompanha o inventário. A seleção do álbum permanece como está.'),tabs,body);draw()
 }
 const seeds={...Artists34,'mep-118':'takuyoa','swsh3-136':'tetsuya koizumi'};
 for(let i=26;i<=34;i++)seeds['swsh12.5gg-GG'+i]='Kouki Saitou';
 function credits(){return {...seeds,...Object.fromEntries(read('extra21',[]).filter(c=>c.illustrator).map(c=>[c.id,c.illustrator])),...p.artists33}}
 function credit(k){return p.artists33?.[k]||seeds[k]||(k?.startsWith('pack-')?read('extra21',[]).find(c=>c.id===k)?.illustrator:'')}
 async function artist(k){
   await Poke.catalog();const d=sheet('Buscar por ilustrador'),q=input('Nome do ilustrador'),msg=note(''),out=el('section');
   q.maxLength=100;q.value=k?credit(k)||'':'';
   const c=k&&catalogueCard(k);
   if(c)d.append(note(c.name+' · '+c.number+' · '+c.collection));
   d.append(q,msg);
   const draw=()=>{
     const term=compact(q.value.trim()),records=Object.entries(credits()).filter(([key])=>catalogContains(key)),map=new Map(records);
     const keys=records.filter(([,name])=>compact(name).includes(term)).map(([key])=>key);
     msg.textContent=keys.length+' resultados locais · '+records.length+' créditos conhecidos. A cobertura é parcial.';
     out.replaceChildren();listBox(out,keys,key=>map.get(key))
   };
   q.oninput=draw;
   if(c)d.append(button('Salvar crédito nesta carta',async()=>{
     if(Next32.lock()||!q.value.trim()||!await AlbumUI.ask('Confirmar ilustrador?',q.value.trim()+' · '+c.name+' '+c.number,'Salvar'))return;
     (p.artists33??={})[k]=q.value.trim();save();draw()
   }));
   const lookup=button('Consultar TCGdex',async()=>{
     if(Next32.lock())return;
     const name=q.value.trim();if(!name&&!c)return q.focus();
     lookup.disabled=true;msg.textContent='Consultando créditos…';
     try{
       const load=async(type,key)=>{const r=await fetch('./credits33?type='+type+'&key='+encodeURIComponent(key));if(!r.ok)throw Error();return r.json()};
       let author=name;
       if(!author){
         const card=await load('cards',k);
         if(card.id!==k||typeof card.illustrator!=='string'||!card.illustrator.trim()||card.illustrator.length>100)throw Error();
         author=card.illustrator.trim();q.value=author;(p.artists33??={})[k]=author;save();draw()
       }
       const response=await load('illustrators',author);
       const values=Array.isArray(response)?response:response.cards;if(!Array.isArray(values))throw Error();
       const map={...p.artists33};
       for(const item of values)if(catalogContains(item.id)&&!map[item.id]&&!seeds[item.id])map[item.id]=author;
       p.artists33=map;save();q.value=author;draw()
     }catch{draw();msg.textContent+=' Consulta incompleta. Confira a conexão, o nome ou a disponibilidade da edição.'}
     finally{lookup.disabled=false}
   });
   d.append(lookup,note('A consulta envia apenas o código da carta ou o nome do artista à TCGdex. Os créditos encontrados ficam disponíveis offline.'),out);draw()
 }
 document.addEventListener('DOMContentLoaded',()=>{
   paint();new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
   for(const node of document.querySelectorAll('.cover,#personalCover')){
     const image=node.querySelector('img');
     if(!image)continue;
     const update=()=>{try{
       const cv=el('canvas');cv.width=cv.height=1;const ctx=cv.getContext('2d');ctx.drawImage(image,0,0,1,1);
       const [r,g,b]=ctx.getImageData(0,0,1,1).data;
       node.style.setProperty('--ambient33','rgba('+[r,g,b,.38].join(',')+')')
     }catch{}};
     if(image.complete)update();else image.addEventListener('load',update,{once:true})
   }
 });
 return {options,tools,unchanged,cleanDraft,recent,drag,validate,details:detailsPanel,shop,health,duplicates,goals,target,issues,classify,artist,credit,credits,failed,paint,quick}
})();
