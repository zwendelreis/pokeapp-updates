const Studio=(()=>{
 const {el,action,sheet,prefs,read,put,save}=Hub;
 const $=id=>document.getElementById(id),pk='pokemon-personal-progress-v1',ak='pokemon-personal-albums-v1',hk='demo-v2';
 const ownHome=!!$('binderHome'),shelf=!!$('catalogGrid'),book=!!$('layoutBtn');
 const key=c=>ownHome?Hub.key(c.id):c.id;
 const entries=()=>read(ak,[]);
 const now=()=>{const d=new Date();return new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)};
 const day=s=>new Date(s+'T12:00:00').toLocaleDateString('pt-BR');
 const fmt=n=>n.toLocaleString('pt-BR');
 const note=s=>el('p',s,'note23');
 const button=(s,fn)=>{const b=action(s,fn,'row23');b.setAttribute('aria-label',s);if(/^(Salvar|Guardar|Aplicar esta)/.test(s))b.classList.add('save23');return b};
 const dates=prefs.dates23??={},priority=prefs.priority23??={},physical=prefs.physical23??={},trades=prefs.trades23??={};
 const priorities=['Normal','Prioridade máxima','Comprar depois','Aguardar oferta'];
 function unified(){
   const h=read(hk,{}),p=Hub.progress(),q=new Map(p.quotes),history=new Map(p.quoteHistory||[]);
   if(!h.shared23){
     for(const [i,v] of Object.entries(h.quotes||{})){
       const id=Hub.key(+i),prev=q.get(id);
       if(!id||!v?.cents||!Number.isFinite(Date.parse(v.date)))continue;
       const migrated={...v,nm:true,variant:v.variant||''};
       if(!prev||prev.source||prev.reference||Date.parse(v.date)>Date.parse(prev.date))QuoteHistory.change(q,history,id,migrated);
       else if(prev.cents!==v.cents)history.set(id,[...(history.get(id)||[]),migrated])
     }
     put(pk,{...p,quotes:[...q],quoteHistory:[...history]});put(hk,{...h,quotes:{},shared23:true})
   }
   if((p.initialQuoteVersion||0)<1)QuoteHistory.seed(q,[ligaCatalogQuotes],0);
   return q
 }
 const amounts=unified();
 function syncPrices(){
  amounts.clear();for(const [k,v] of unified())amounts.set(k,v)
 }
 function price(id,value){
   const p=Hub.progress(),history=new Map(p.quoteHistory||[]);
   QuoteHistory.change(amounts,history,id,value?{...value,nm:true,variant:amounts.get(id)?.variant||''}:null);
   put(pk,{...p,quotes:[...amounts],initialQuoteVersion:1,quoteHistory:[...history]})
 }
 function pack(){
   const albums=entries();
   return {format:'pokemon-meus-albuns',version:3,albums,progress:Hub.progress(),home:read(hk,null),hub:prefs,extra:read('extra21',[]),settings:{shine:localStorage.shine!=='off',wide:localStorage.wideCards==='true',pins:albums.filter(a=>localStorage.getItem('pin:'+a.id)==='1').map(a=>a.id)}}
 }
 function verify(v){
   const p=v.progress||{},own=new Set(p.owned),issues=[];
   if(own.size!==p.owned?.length)issues.push('Identificadores repetidos');
   const m=new Map(p.details||[]);
   for(const [id,c] of m)if(!own.has(id)||!(c.quantity>0)||c.variants&&(!Editions.valid(c.variants)||c.variants.reduce((s,r)=>s+r.qty,0)!==c.quantity))issues.push('Conferir cópias de '+id);
   if(shelf||book)for(const id of new Set([...own,...(p.wanted||[]),...v.albums.flatMap(a=>a.cards)]))if(!catalogContains(id))issues.push('Carta fora do catálogo · '+id);
   return issues
 }
 function vault(mode,fn){
   return new Promise((ok,fail)=>{
     const req=indexedDB.open('ee-safe23',1);
     req.onupgradeneeded=()=>req.result.createObjectStore('snap');
     req.onerror=()=>fail(req.error);
     req.onsuccess=()=>{
       const db=req.result,tx=db.transaction('snap',mode),store=tx.objectStore('snap');
       const result=fn(store);
       tx.oncomplete=()=>{db.close();ok(result?.result)};tx.onabort=()=>{db.close();fail(tx.error)}
     }
   })
 }
 async function snapshot(type){
   const data=JSON.parse(Refine.seal(pack())),time=Date.now();
   await vault('readwrite',s=>{const k=type==='diário'?'d'+((Number(localStorage.autoIndex36)||0)+1)%7:'before';return s.put({type,time,data},k)});
   if(type==='diário'){localStorage.autoIndex36=((Number(localStorage.autoIndex36)||0)+1)%7;localStorage.setItem('lastAuto23',String(time))}
 }
 function preview(v){
   const n=v.albums.length,o=v.progress?.owned?.length??v.home?.owned?.length??0,w=v.progress?.wanted?.length??v.home?.wanted?.length??0;return n+(n===1?' álbum':' álbuns')+' · '+o+(o===1?' adquirida':' adquiridas')+' · '+w+(w===1?' desejo':' desejos')
 }
 async function safety(){
   if(!shelf){location.href='meus-albuns.html#safety';return}
   const d=sheet('Proteção do inventário'),list=el('div');
   const check=verify(pack());
   d.append(note(preview(pack())),note(check.length?check.slice(0,6).join(' · '):'Conferência concluída. Quantidades, variantes e identificadores consistentes.'),note('Última exportação registrada · '+(localStorage.export23?new Date(+localStorage.export23).toLocaleString('pt-BR'):'sem registro')),
    button('Exportar arquivo de backup',()=>{$('backupExport').click()}),button('Restaurar de um arquivo',()=>{d.close();$('backupImport').click()}),
    el('h3','Cópias neste aparelho'),Museum.frequency(d),note('Até sete cópias automáticas e uma anterior à restauração. Desinstalar o app apaga essas cópias.'),list);
   try{
     const snapshots=await vault('readonly',s=>s.getAll());
     for(const item of snapshots.sort((a,b)=>b.time-a.time))list.append(button((item.type==='diário'?'Automática':'Antes da restauração')+' · '+new Date(item.time).toLocaleString('pt-BR')+'\n'+preview(item.data),()=>{d.close();restore23(item.data)}));
     if(!snapshots.length)list.append(note('Ainda não há cópias locais.'))
   }catch{list.append(note('Armazenamento local indisponível. Exporte o arquivo.'))}
 }
 function autoTheme(){
   const dark=prefs.autoTheme23?matchMedia('(prefers-color-scheme: dark)').matches:read(hk,{}).dark??true;
   if(ownHome)theme(dark);else{document.documentElement.classList.toggle('dark',dark);put(hk,{...read(hk,{}),dark});Hub.paint()}
 }
 function settings(){
   const d=sheet('Configurações');d.classList.add('settings23');
   const group=t=>d.append(el('h3',t));
   const modes=el('div',undefined,'mode23');
   function draw(){
     modes.replaceChildren();
     for(const [i,name] of ['Claro','Escuro','Sistema','AMOLED'].entries()){
       const b=action(name,()=>{prefs.amoled38=i===3;prefs.autoTheme23=i===2;save();if(i!==2)put(hk,{...read(hk,{}),dark:i===1||i===3});autoTheme();Evolution.theme();draw()});
       b.setAttribute('aria-pressed',String(i===(prefs.amoled38?3:prefs.autoTheme23?2:+document.documentElement.classList.contains('dark'))));modes.append(b)
     }
   }
   group('Aparência');draw();d.append(modes,button('Tela inicial',Poke.settings),button('Cores e efeitos',Hub.settings),button('Tipografia',Hub.fonts),button('Navegação e movimento',Museum.settings));
   if(window.AndroidAlbum?.changeIcon)d.append(button('Ícone do aplicativo',Hub.icons));
   group('Inventário e fichários');d.append(button('Meu painel',Evolution.hub));d.append(button('Localização física e capacidade',()=>locations()),button('Trocas e reservas',()=>location.href=Hub.url('trade')),button('Minhas prioridades',()=>location.href=Hub.url('wanted')));
   d.append(button('Últimas aquisições',Museum.recent),button('Conquistas por Pokémon',Museum.medals));group('Imagens e armazenamento');d.append(button('Imagens offline',Evolution.storage));d.append(button('Revisar fontes de imagens e links',()=>{if(shelf||book)audit();else location.href='meus-albuns.html#audit'}));
   group('Compartilhamento');const text=el('input');text.placeholder='Busco';text.maxLength=45;text.value=prefs.intro23||'';text.onchange=()=>{prefs.intro23=text.value.trim();save()};d.append(note('Início da legenda das cartas procuradas'),text);
   Atelier.tools(d);Next32.tools(d);group('Backup e recuperação');d.append(button('Verificar dados e recuperar cópias',safety),button('Arquivos e expansões',()=>{d.close();if(shelf)$('backupMenu').click();else location.href='meus-albuns.html#backup'}));
   group('Sobre');d.append(button('Verificar atualizações',()=>window.AndroidAlbum?.checkUpdates63?.()),button('Histórico de versões',()=>window.AndroidAlbum?.releases63?.()));d.append(note('Pokeapp 6.10.0 · Prisma Premium · Dados locais neste aparelho. As estimativas não são cotações em tempo real.'))
 }
 function audit(){
   const d=sheet('Cobertura do catálogo'),list=[...catalogRows.keys()].map(catalogueCard),matched=c=>LigaLinks.linkFor(c).href.includes('cards%2Fcard');
   d.append(note(fmt(list.length)+' cartas · '+fmt(list.filter(c=>!c.lookup23).filter(c=>c.image).length)+' com fonte de imagem cadastrada.'),note('As demais dependem de consulta por edição e número. A disponibilidade externa pode mudar.'),note(fmt(list.filter(matched).length)+' links individuais. Nas demais, a Liga abre uma busca identificada.'),el('h3','Eevolutions · conferir links'));
   for(const r of Family){const c=catalogueCard(r.key);if(c&&!matched(c))d.append(button(r.name+' '+r.number+' · '+r.collection,()=>linkEditor(c.id)))}
 }
 function linkEditor(id,after){if(Next32.lock())return;
   const d=sheet('Link individual da Liga'),input=el('input');input.placeholder='https://www.ligapokemon.com.br/…';input.value=prefs.links23?.[id]||'';
   const c=Hub.family.get(id)||catalogueCard(id);
   d.append(note(c.name+' · '+c.number+' · '+c.collection),note('Cole o endereço da ficha exata, após conferir a edição e a numeração.'),input,button('Salvar link',()=>{
     if(!LigaLinks.valid(input.value.trim()))return Flow.notify('Use uma ficha individual da Liga Pokémon.');
     (prefs.links23??={})[id]=input.value.trim();save();d.close();after?.()
   }),button('Usar endereço original',()=>{delete prefs.links23?.[id];save();d.close();after?.()}))
 }
 function field(d,t,value,type='text'){
   const label=el('label',t,'field23'),i=el('input');i.type=type;i.value=value||'';i.maxLength=48;label.append(i);d.append(label);return i
 }
 function positions(id){
   const a=physical[id];if(!a)return '';
   const page=Math.ceil(a.slot/20);
   return a.name+' · Pág. '+page+' · '+(page%2?'Frente':'Verso')+' · Linha '+(Math.floor((a.slot-1)%20/5)+1)+' · Coluna '+((a.slot-1)%5+1)
 }
 function locations(id){if(id&&Next32.lock())return;
   const d=sheet(id?'Localização física':'Fichários físicos'),a=physical[id],f=field(d,'Fichário',a?.name||prefs.book23||'Principal'),report=note('');
   d.append(report);
   function draw(){
     const name=f.value.trim().toLowerCase(),set=Object.entries(physical).filter(([,v])=>v.name.trim().toLowerCase()===name);
     report.textContent='5 × 4 · 64 páginas · '+set.length+' de 1.280 espaços ocupados · '+(1280-set.length)+' livres';
     return set
   }
   f.oninput=draw;const list=draw();
   if(!id){
     f.onchange=()=>{if(f.value.trim()){prefs.book23=f.value.trim();save();d.close();locations()}};
     d.append(note('Para registrar uma posição, abra uma carta adquirida e toque em “Organizar”.'));
     for(const [k,v] of list.sort((a,b)=>a[1].slot-b[1].slot)){
       const c=Hub.family.get(k)||(!ownHome&&catalogueCard(k));d.append(button((c?c.name+' '+c.number:k)+'\n'+positions(k),()=>locations(k)))
     }
     return
   }
   const pg=field(d,'Página · 1 a 64',Math.ceil((a?.slot||1)/20),'number'),row=field(d,'Linha · 1 a 4',Math.floor(((a?.slot||1)-1)%20/5)+1,'number'),col=field(d,'Coluna · 1 a 5',((a?.slot||1)-1)%5+1,'number');
   d.append(button('Guardar posição',()=>{
     const vals=[pg,row,col].map(i=>i.valueAsNumber),slot=(vals[0]-1)*20+(vals[1]-1)*5+vals[2];
     if(!f.value.trim()||vals.some((v,i)=>!Number.isInteger(v)||v<1||v>[64,4,5][i]))return Flow.notify('Confira o fichário, a página, a linha e a coluna.');
     if(draw().some(([k,v])=>k!==id&&v.slot===slot))return Flow.notify('Este espaço já está ocupado.');
     const finish=Next32.beforePlan();prefs.book23=f.value.trim();physical[id]={slot,name:prefs.book23};save();finish();d.close()
   }),button('Liberar espaço',()=>{const finish=Next32.beforePlan();delete physical[id];save();finish();d.close()}))
 }
 function groups(v){
   if(!v)return [];
   const m=new Map();
   for(const r of Editions.rows(v)){const k=JSON.stringify([r.type,r.language,r.condition]);m.set(k,{...r,k,qty:r.qty+(m.get(k)?.qty||0)})}
   return [...m.values()]
 }
 function offer(id,v){return groups(v).map(r=>({...r,n:Math.min(r.qty,Math.max(0,Number(trades[id]?.[r.k])||0))})).filter(r=>r.n)}
 function manage(id){if(Next32.lock())return;
   const d=sheet('Organizar carta'),p=Hub.progress(),v=new Map(p.details).get(id),have=p.owned.includes(id);
   const c=Hub.family.get(id)||(!ownHome&&catalogueCard(id));
   d.append(note(c?c.name+' · '+c.number:id));
   if(p.wanted.includes(id)){
     d.append(el('h3','Prioridade nos desejos'));
     priorities.forEach((t,i)=>{const b=button(t,()=>{priority[id]=i;save();if(book&&Desk.view==='wanted')location.reload();else d.close()});b.setAttribute('aria-pressed',String(i===(priority[id]||0)));d.append(b)})
   }
   if(have){
     const date=field(d,'Data de aquisição',dates[id],'date');date.max=now();
     d.append(button(positions(id)||'Definir posição no fichário',()=>locations(id)),el('h3','Disponíveis para troca'),note('Escolha quantas cópias oferecer. O restante fica reservado.'));
     const inputs=groups(v).map(r=>{const i=field(d,[r.type,r.language,r.condition].filter(Boolean).join(' · ')+' (até '+r.qty+')',String(offer(id,v).find(x=>x.k===r.k)?.n||0),'number');i.min=0;i.max=r.qty;return [r,i]});
     d.append(button('Salvar organização',()=>{
       if(!date.checkValidity()||inputs.some(([r,i])=>!Number.isInteger(i.valueAsNumber)||+i.value<0||+i.value>r.qty))return Flow.notify('Confira a data e as quantidades.');
       if(date.value)dates[id]=date.value;else delete dates[id];
       trades[id]=Object.fromEntries(inputs.map(([r,i])=>[r.k,+i.value]));
       prefs.stages??={};if(offer(id,v).length)prefs.stages[id]='Disponível para troca';else if(prefs.stages[id]==='Disponível para troca')delete prefs.stages[id];
       save();if(book&&['trade','smart'].includes(Desk.view))location.reload();else {d.close();Flow.notify('Organização salva')}
     }))
   }else if(!p.wanted.includes(id))d.append(note('Marque a carta como desejada ou adquirida para definir prioridade, data e posição.'));
   d.append(button('Corrigir link da Liga',()=>linkEditor(id,()=>{if(ownHome)details(c)})))
 }
 function tradeText(c){
   const k=c.id,v=offer(k,details.get(k));return c.name+' '+c.number+' — '+c.collection+'\n'+v.map(r=>[r.n+'×',r.type,r.language,r.condition].filter(Boolean).join(' · ')).join(', ')
 }
 function shareTrade(){
   const picked=cards.filter(c=>offer(c.id,details.get(c.id)).length);
   if(!picked.length)return Flow.notify('Defina a quantidade em Organizar antes de compartilhar.');
   CollectionTools.openShare(picked,setCatalogImage)
 }
 function mark(id,have){
   if(have){if(!Object.hasOwn(dates,id))dates[id]=now();const v=new Map(Hub.progress().details).get(id);if(v&&trades[id])trades[id]=Object.fromEntries(offer(id,v).map(r=>[r.k,r.n]))}
   else{delete dates[id];if(!physical[id]?.reserved)delete physical[id];delete trades[id]}
   for(const a of entries())if(a.cards.includes(id))(prefs.used23??={})[a.id]=Date.now();
   save()
 }

 function timeline(){
   if(ownHome){location.href='meus-albuns.html#timeline';return}
   const d=sheet('Linha do tempo'),events=(prefs.history||[]).filter(r=>r.time&&catalogContains(r.id)).map(r=>({...r,date:new Date(r.time).toLocaleDateString('sv-SE')}));
   for(const id of Hub.progress().owned)if(dates[id])events.push({date:dates[id],id,text:'Aquisição'});
   let last='';
   for(const r of events.sort((a,b)=>b.date.localeCompare(a.date))){
     if(last!==r.date){last=r.date;d.append(el('h3',day(last)))}
     const c=catalogueCard(r.id);if(!c)continue;
     const n=button(c.name+' '+c.number+'\n'+r.text,()=>location.href=Hub.url('card',r.id)),img=new Image();img.alt='';img.loading='lazy';img.className='thumb23';n.prepend(img);if(c.image&&!c.lookup23)img.src=catalogImageUrl(c.image);else img.remove();d.append(n)
   }
   if(!events.length)d.append(note('As aquisições e edições aparecerão aqui.'))
 }
 function stats23(){
   const p=Hub.progress(),m=new Map(p.details),a=$('stats'),grid=el('div',undefined,'metrics23'),n=p.owned.length;
   const total=p.owned.reduce((s,k)=>s+(m.get(k)?.quantity||1),0),count=p.owned.reduce((s,k)=>s+(new Set(groups(m.get(k)).map(r=>r.type+'|'+r.language)).size||1),0);
   const list=Poke.all(),group=list.find(a=>a.id===Poke.focus())||{name:'Todos os álbuns',cards:[...new Set(list.flatMap(a=>a.cards))]};
   const unique=new Set(p.owned),done=group.cards.filter(k=>unique.has(k)).length;
   const pc=100*done/(group.cards.length||1),ring=el('div',undefined,'ring23');
   ring.style.setProperty('--ratio',pc+'%');ring.append(el('b',pc.toLocaleString('pt-BR',{maximumFractionDigits:1})+'%'));
   const head=el('div',undefined,'summary23'),info=el('div');info.append(el('small',group.name),el('h2',done+' de '+group.cards.length),el('span',(group.cards.length===done?'Completo':group.cards.length-done===1?'Falta 1 carta':'Faltam '+fmt(group.cards.length-done)+' cartas')));head.append(ring,info);head.setAttribute('role','button');head.tabIndex=0;
   head.onclick=()=>location.href=group.id===Poke.family?'index.html?open=family#album':Poke.url(group.id||'@library');
   head.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();head.click()}};
   for(const [value,title] of [[n,'Cartas únicas'],[total,'Cópias físicas'],[count,'Versões'],[p.owned.filter(k=>dates[k]?.startsWith(now().slice(0,7))).length,'Novas no mês']]){
     const box=el('div'),icon=document.createElementNS('http://www.w3.org/2000/svg','svg');
     icon.setAttribute('aria-hidden','true');icon.setAttribute('viewBox','0 0 24 24');
     const glyph=document.createElementNS(icon.namespaceURI,'path');
     glyph.setAttribute('d',['M6 3h12v18H6z M9 12l2 2 4-5','M8 3h12v14H8z M4 7v14h12','M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5','M4 5h16v16H4z M8 3v4m8-4v4M4 10h16M12 13v5m-2.5-2.5h5'][grid.children.length]);
     icon.append(glyph);
     box.append(icon,el('strong',fmt(value)),el('small',title));grid.append(box)
   }
   const recent=el('div',undefined,'recent23'),have=new Set(p.owned);
   for(const k of [...p.owned].reverse().sort((a,b)=>(dates[b]||'').localeCompare(dates[a]||'')).slice(0,6)){
     const c=Hub.family.get(k);
     const b=action('',()=>{if(c)details(cards.find(x=>x.id===c.id));else location.href=Hub.url('card',k)}),im=new Image();
     if(!c)b.append(el('span','Ver carta'));b.append(im);recent.append(b);Poke.thumb(im,k)
   }
   a.prepend(head,el('h3','Inventário geral','inventory31'),grid,button('Linha do tempo',timeline),recent);
   if(group.cards.length)Refine.insights(head,group,unique,dates);else head.remove();if(!recent.children.length)recent.hidden=true;
   const near=entries().map(x=>({...x,left:x.cards.filter(k=>!have.has(k)).length})).filter(x=>x.left&&x.left<=x.cards.length*.25).sort((a,b)=>a.left-b.left);
   if(near.length)recent.after(note('Quase lá · '+near[0].name+' · faltam '+near[0].left))
 }
 function arrange(slot,name){
   const d=sheet('Organizar páginas'),modes=['Pokémon','Data de lançamento','Expansão','Número','Raridade'],out=el('div'),split=el('input'),label=el('label','Separar grupos por página'),row=el('div',undefined,'mode23');
   split.type='checkbox';label.append(split);let mode=0,result=[];
   const col=new Intl.Collator('pt-BR',{numeric:true}),per=Desk.size();
   function draw(){
     [...row.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===mode));
     const field=c=>[c.pokemon||c.name,(CardOrder.release(c)||'9999').slice(0,4),c.collection,c.number,c.rarity][mode]||'Outras';
     const sorted=[...cards];if(mode===1)CardOrder.sort(sorted,'release-asc',c=>c);else sorted.sort((a,b)=>col.compare(field(a),field(b))||col.compare(a.number,b.number));
     split.disabled=![0,2].includes(mode);result=[];let prev=null;
     for(const c of sorted){const k=field(c);if(!split.disabled&&split.checked&&prev!==null&&prev!==k)while(result.length%per)result.push(null);result.push(c.id);prev=k}
     const pages=Math.ceil(result.length/per);
     const preview=el('div',undefined,'preview23'),info=note(''),ctrl=el('div',undefined,'mode23');let i=0;
     function show(){
       info.textContent='Prévia · página '+(i+1)+' de '+pages+' · '+(result.length-cards.length)+' espaços livres entre grupos';
       preview.style.gridTemplateColumns='repeat('+AlbumUI.current(slot)[0]+',1fr)';
       preview.replaceChildren(...result.slice(i*per,(i+1)*per).map(id=>{const c=cardsById.get(id);if(!c)return el('span','·');const im=new Image();im.alt=c.name;showCardImage(im,c);return im}));
       ctrl.firstChild.disabled=!i;ctrl.lastChild.disabled=i>=pages-1
     }
     ctrl.append(action('Anterior',()=>{i--;show()}),action('Próxima',()=>{i++;show()}));out.replaceChildren(info,preview,ctrl);show()
   }
   modes.forEach((s,i)=>row.append(action(s,()=>{mode=i;draw()})));split.onchange=draw;
   d.append(row,label,out,note('Apenas o fichário digital será reorganizado. As reservas anteriores serão substituídas e os marcadores continuarão nas mesmas posições.'),button('Aplicar esta ordem',async()=>{
     if(!await AlbumUI.ask('Aplicar nova ordem?', 'Substituir a organização e os espaços reservados deste álbum?','Aplicar'))return;
     slot.old23=slot.order||[];slot.order=result;slot.values={};slot.status='all';slot.page=1;prefs.split=false;save();sessionStorage.removeItem('22:'+location.search);location.reload()
   }));
   if(slot.old23)d.append(button('Recuperar ordem anterior',()=>{slot.order=slot.old23;delete slot.old23;save();location.reload()}));
   draw()
 }
 function shelfSetup(){
   const bar=el('div',undefined,'shelfTools23'),q=el('input');q.placeholder='Buscar nos álbuns';q.type='search';q.id='find23';q.oninput=renderAlbums;
   const layout=action('',()=>{prefs.stand23=!prefs.stand23;save();update();renderAlbums()}),sort=action('Ordenar',()=>{
     const d=sheet('Ordenar álbuns');
     ['Manual','Nome','Recentes','Progresso'].forEach((s,i)=>{const b=button(s,()=>{prefs.order23=i;save();renderAlbums();d.close()});b.setAttribute('aria-pressed',i===(prefs.order23||0));d.append(b)})
   });
   function update(){layout.dataset.icon34=prefs.stand23?'list':'grid';layout.setAttribute('aria-label',prefs.stand23?'Lista':'Estante');$('albums').classList.toggle('stand23',!!prefs.stand23)}
   bar.append(q,sort,layout);$('albums').before(bar);update();renderAlbums()
 }
 function ordered(list,owned,pinned){
   const scores=new Map(),f=a=>{if(!scores.has(a))scores.set(a,a.cards.filter(k=>owned.has(k)).length/a.cards.length);return scores.get(a)};
   const ranks=new Map((prefs.order30||[]).map((id,i)=>[id,i])),term=compact($('find23')?.value||'');
   const score=a=>Math.max(prefs.used23?.[a.id]||0,prefs.open33?.[a.id]||0);
   const cmp=[()=>0,(a,b)=>a.name.localeCompare(b.name,'pt-BR'),(a,b)=>score(b)-score(a),(a,b)=>f(b)-f(a)][prefs.order23]||(()=>0);
   return list.filter(a=>!term||compact(a.name).includes(term)).sort((a,b)=>Number(pinned(b))-Number(pinned(a))||cmp(a,b)||(ranks.get(a.id)??-1)-(ranks.get(b.id)??-1))
 }
 function drag(n,a){
   const h=action('⠿',()=>{});h.className='drag23';h.setAttribute('aria-label','Mover '+a.name);h.title='Arraste para mudar a ordem';n.dataset.sortId=a.id;
   function move(id){
     if(!id||id===a.id||Next32.lock())return;
     const next=[...albums].sort((a,b)=>(prefs.order30||[]).indexOf(a.id)-(prefs.order30||[]).indexOf(b.id)),from=next.findIndex(x=>x.id===a.id),to=next.findIndex(x=>x.id===id);
     if(from<0||to<0)return;
     if(Poke.pin({id})!==Poke.pin(a))return Flow.notify('Mova dentro do mesmo grupo de fixação.');
     next.splice(to,0,next.splice(from,1)[0]);prefs.order23=0;prefs.order30=next.map(a=>a.id);save();renderAlbums()
   }
   h.onpointerdown=e=>{h.setPointerCapture(e.pointerId);n.classList.add('dragging23')};
   h.onpointermove=e=>{if(!h.hasPointerCapture(e.pointerId))return;const main=$('shelfHome').parentNode;if(e.clientY<85)main.scrollTop-=16;if(e.clientY>innerHeight-120)main.scrollTop+=16};
   h.onpointercancel=()=>n.classList.remove('dragging23');
   h.onpointerup=e=>{n.classList.remove('dragging23');move(document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-sort-id]')?.dataset.sortId)};
   h.onkeydown=e=>{if(['ArrowUp','ArrowDown'].includes(e.key))move((e.key==='ArrowUp'?n.previousElementSibling:n.nextElementSibling)?.dataset.sortId)};
   Atelier.drag(n,a,h);n.querySelector('h2').prepend(h);
   const time=prefs.used23?.[a.id];if(time)n.append(el('small','Atualizado em '+new Date(time).toLocaleDateString('pt-BR'),'updated23'))
 }
 const favorites=()=>prefs.search23||[];
 function searchSetup(){
   const q=$('catalogSearch'),chips=el('div',undefined,'chips23'),bar=el('div',undefined,'chips23'),suggest=el('div',undefined,'suggest23');
   chips.id='chips23';$('builder').querySelector('.tools').after(chips);q.parentNode.after(suggest);
   function run(t){q.value=t;filter();suggest.replaceChildren();remember()}
   function remember(){const t=q.value.trim().slice(0,100);if(t){prefs.last23=[t,...(prefs.last23||[]).filter(k=>k!==t)].slice(0,8);save()}}
   const list=()=>{const d=sheet('Minhas buscas');for(const [t,values] of [['Favoritas',favorites()],['Recentes',prefs.last23||[]]]){d.append(el('h3',t));if(!values.length)d.append(note('Nenhuma busca por enquanto.'));for(const v of values)d.append(button(v,()=>{d.close();run(v)}))}
     d.append(button('Limpar recentes',()=>{prefs.last23=[];save();d.close()}))};
   bar.append(action('Ilustrador',()=>Atelier.artist()),action('Minhas buscas',list),action('☆ Favoritar',()=>{const t=q.value.trim().slice(0,100);if(!t)return Flow.notify('Digite um nome ou número.');const has=favorites().includes(t);prefs.search23=has?favorites().filter(x=>x!==t):[t,...favorites()].slice(0,40);save();Flow.notify(has?'Removida das favoritas':'Busca favorita salva')}));
   $('builder').querySelector('.tools').before(bar);
   q.addEventListener('change',remember);q.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();remember();q.blur()}});
   q.addEventListener('input',()=>{
     const t=compact(q.value);suggest.replaceChildren();
     if(t.length<2)return;
     for(const s of speciesNames.filter(x=>x.key.startsWith(t)&&x.key!==t).slice(0,4)){
       const b=action(s.name,()=>run(s.name)),r=catalogData.cards.find(x=>x[7].includes(+s.id)&&(x[10]||x[11]));
       if(r){const im=new Image();im.alt='';im.src=catalogImageUrl(r[10]||r[11]);im.onerror=()=>im.remove();b.prepend(im)}
       suggest.append(b)
     }
   });filters()
 }
 function filters(){
   const chips=$('chips23');if(!chips)return;chips.replaceChildren();
   for(const id of ['catalogSpecies','catalogExpansion','catalogOfficial','catalogPrinted'])for(const o of $(id).selectedOptions)chips.append(action(o.text+' ×',()=>{o.selected=false;updateFilterLabels();filter()}));
   for(const [id,t] of [['onlyPics','Com fonte de imagem'],['catalogFamily','Família'],['showSelected','Seleção']])if($(id).checked)chips.append(action(t+' ×',()=>{$(id).checked=false;filter()}))
 }
 function ready(){
   autoTheme();matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(prefs.autoTheme23)autoTheme()});
   const gear=action('',settings,'gear23');gear.setAttribute('aria-label','Configurações');
   gear.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M10 3h4l.6 2.2 2.1 1.2 2.2-.6 2 3.5-1.6 1.6v2.2l1.6 1.6-2 3.5-2.2-.6-2.1 1.2L14 21h-4l-.6-2.2-2.1-1.2-2.2.6-2-3.5 1.6-1.6v-2.2L3.1 9.3l2-3.5 2.2.6 2.1-1.2Z"/><circle cx="12" cy="12" r="3.3"/></svg>';
   if(ownHome)$('moreHub').after(gear);if(book&&document.body.classList.contains('book30'))$('personalTab').parentElement.append(gear);
   if(shelf){
     $('moreShelf').after(gear);shelfSetup();searchSetup();
     const open=()=>({'#timeline':timeline,'#safety':safety,'#audit':audit})[location.hash]?.();open();addEventListener('hashchange',open);
     $('backups').append(button('Cópias automáticas e recuperação',()=>{$('backups').close();safety()}));
   }
   if(book&&Desk.view==='trade')$('pageTop').before(button('Compartilhar quantidades disponíveis',shareTrade));
   if(book&&Desk.view==='wanted')$('pageTop').before(button('Por prioridade',()=>{$('cardOrder').value='';resetPage()}));
   Museum.schedule(snapshot)
 }
 document.addEventListener('DOMContentLoaded',ready);
 return {syncPrices,offer,amounts,price,verify,preview,snapshot,settings,mark,manage,positions,tradeText,stats23,arrange,ordered,drag,filters,priority,priorities,now,timeline,safety}
})();
