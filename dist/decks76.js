(()=>{
 const {el}=Hub, L=Lists76, $=s=>document.querySelector(s);
 const button=(text,fn,cls='')=>{const b=el('button',text,cls);b.type='button';b.onclick=fn;return b};
 const line=(...children)=>{const box=el('div',undefined,'line76');box.append(...children);return box};
 const input=(placeholder,type='text')=>{const i=el('input');i.type=type;i.placeholder=placeholder;i.setAttribute('aria-label',placeholder);return i};
 const note=s=>el('p',s,'note76');
 const total=n=>n+' carta'+(n===1?'':'s');
 const err=s=>AlbumUI.ask('Confira a lista',s);
 function panel(title){
   const d=el('dialog',undefined,'deck76'),main=el('div',undefined,'main76'),foot=el('div',undefined,'foot76');
   d.setAttribute('aria-label',title);
   const close=button('Fechar',()=>d.close(),'flat76'),head=line(el('h2',title),close);head.classList.add('head76');
   d.append(head,main,foot);document.body.append(d);d.onclose=()=>d.remove();d.showModal();
   return {d,main,foot,head,close}
 }
 function label(id){
   const c=catalogueCard(id);
   const name=el('div',undefined,'text76');
   name.append(el('strong',c.name),el('small',c.number+' · '+c.collection));
   return name
 }
 function cardLine(id,...actions){
   const img=el('img');img.alt='';img.width=34;img.height=47;
   setCatalogImage(img,catalogueCard(id)).then(ok=>{if(!ok)img.hidden=true}).catch(()=>img.hidden=true);
   const box=line(img,label(id),...actions);box.classList.add('card76');return box
 }
 function importList(target,done){
   const {d,main,foot}=panel('Importar lista');
   const area=el('textarea');area.rows=10;area.maxLength=90000;area.setAttribute('aria-label','Lista de cartas');
   area.placeholder="1 Petrel da Equipe Rocket (176/182)\n2 Team Rocket's Mewtwo ex DRI 81\n8 Basic {P} Energy SVE 13";
   const status=note('');status.setAttribute('role','status');
   function write(){
     main.replaceChildren(el('h3','Cole sua lista da Liga ou do TCG Live'),area,
      note('Uma carta por linha. Use nome e número ou código da expansão. Sem quantidade, vale uma cópia.'),
      note(target?'As quantidades serão somadas ao deck.':'Cada edição entra uma vez no álbum. Sua seleção atual será mantida.'),status);
     foot.replaceChildren(button('Conferir lista',review,'primary76'));main.scrollTop=0
   }
   function review(){
     const lines=area.value.split(/\r?\n/).map(t=>L.parse(t)).filter(Boolean);
     if(!lines.length||lines.length>500){status.textContent='Informe de 1 a 500 linhas de cartas.';return}
     const rows=lines.map(p=>{
       const valid=p.qty>0&&p.qty<=999;
       const exact=valid?L.resolve(p):[];
       return {p,valid,choice:exact.length===1?exact[0][0]:'',options:exact.length?exact:valid&&p.num?L.resolve(p,false):[]}
     });
     const summary=note(''),apply=button('Adicionar',commit,'primary76');
     const collect=()=>{
       const map=new Map();
       for(const r of rows)if(r.choice&&!r.skip)map.set(r.choice,(map.get(r.choice)||0)+r.p.qty);
       return map
     };
     function sync(){
       const pending=rows.filter(r=>!r.skip&&!r.choice).length,map=collect();
       const n=target?[...map.values()].reduce((a,b)=>a+b,0):[...map.keys()].filter(k=>!selections.has(k)).length;
       const skipped=rows.filter(r=>r.skip).length;
       summary.textContent=[pending?pending+' para revisar':'Lista conferida',skipped?skipped+' ignorada(s)':'',!target&&map.size>n?(map.size-n)+' já no álbum':''].filter(Boolean).join(' · ');
       apply.disabled=!!pending||!n;apply.textContent='Adicionar '+total(n)
     }
     function commit(){
       const map=collect();
       if(target&&[...map].some(([id,n])=>n+(target.get(id)||0)>999))return err('O limite é de 999 cópias por edição.');
       if(target){for(const [id,n] of map)target.set(id,n+(target.get(id)||0))}
       else{
         for(const id of map.keys())selections.add(id);
         byId('catalogSearch').value='';byId('showSelected').checked=true;
         for(const key of ['catalogExpansion','catalogOfficial','catalogPrinted','catalogSpecies'])byId(key).value='';
         byId('onlyPics').checked=false;updateFilterLabels();filter();renderSelection();Flow.storeBuilder()
       }
       d.close();done?.()
     }
     main.replaceChildren();
     for(const r of rows.sort((a,b)=>Boolean(a.choice)-Boolean(b.choice))){
       if(r.choice){main.append(cardLine(r.choice,el('b',r.p.qty+'×')));continue}
       const box=el('div',undefined,'review76'),skip=button('Ignorar',()=>{
         r.skip=!r.skip;skip.textContent=r.skip?'Desfazer':'Ignorar';select.disabled=r.skip;box.classList.toggle('skip76',r.skip);sync()
       });
       const select=el('select');select.setAttribute('aria-label','Escolha a edição de '+r.p.raw);
       box.append(line(el('strong',r.p.raw),skip));
       if(r.options.length){
         select.append(new Option('Escolha a edição…',''));
         for(const c of r.options)select.append(new Option((c[3]||c[4])+' · '+c[2]+' · '+catalogData.sets[c[1]][0],c[0]));
         select.onchange=()=>{r.choice=select.value;sync()};box.append(select)
       }else box.append(note(r.valid?'Sem correspondência. Edite a linha ou ignore.':'Quantidade inválida. Use de 1 a 999.'));
       main.append(box)
     }
     status.textContent='';foot.replaceChildren(summary,line(button('Editar texto',write),apply));sync();main.scrollTop=0
   }
   write()
 }
 function exportList(map,title='Exportar lista'){
   const {main,foot}=panel(title),area=el('textarea'),fmt=el('select'),status=note('');
   fmt.setAttribute('aria-label','Formato');fmt.append(new Option('Liga Pokémon','liga'),new Option('TCG Live','live'));
   area.readOnly=true;area.rows=12;fmt.onchange=()=>{area.value=L.format(map,fmt.value==='live');status.textContent=''};fmt.onchange();
   main.append(fmt,area,note('Confira a edição antes de importar em outro serviço. Cartas sem código compatível usam nome e número.'),status);
   foot.append(button('Copiar lista',async()=>{
     try{await navigator.clipboard.writeText(area.value);status.textContent='Lista copiada.'}
     catch{area.focus();area.select();status.textContent=document.execCommand('copy')?'Lista copiada.':'Selecione e copie o texto.'}
   },'primary76'),button('Compartilhar lista',async()=>{
     if(window.AndroidAlbum?.shareDeckText){window.AndroidAlbum.shareDeckText(title,area.value);return}
     if(navigator.share)try{await navigator.share({title,text:area.value});return}catch(error){if(error.name==='AbortError')return}
     status.textContent='Use Copiar lista para enviar o texto.'
   }))
 }
 const decks=()=>Hub.prefs.decks76||[];
 function persist(next){
   if(!L.valid(next))return false;
   const old=Hub.prefs.decks76;
   try{Hub.prefs.decks76=next;Hub.save()}catch{Hub.prefs.decks76=old;return false}
   shelf();return true
 }
 function editor(deck){
   const {main,foot,d,close}=panel(deck?'Editar deck':'Novo deck'),map=new Map(deck?.cards||[]);
   const name=input('Nome do deck'),search=input('Nome, número ou código','search'),list=el('div'),summary=el('div',undefined,'summary76'),result=el('div'),status=note('');
   name.value=deck?.name||'';name.maxLength=72;
   let dirty=false,timer;
   const marks=new Map(deck?.have||[]);
   const availability=()=>L.checklist(map,marks,Hub.progress());
   function checkDeck(){
     const {d:checkDialog,main:body,foot:actions}=panel('Cartas do deck');
     const report=note(''),rows=el('div'),options=el('select'),sharing=el('div');
     options.setAttribute('aria-label','Filtrar cartas do deck');
     options.append(new Option('Todas as cartas','all'),new Option('Só as que faltam','missing'),new Option('Só as que tenho','have'));
     report.setAttribute('role','status');
     function refresh(){
       const state=availability(),visible=options.value;
       report.textContent='Tenho '+state.ready+' · Faltam '+state.remaining;
       rows.replaceChildren();
       for(const [id,qty] of map){
         const count=state.have.get(id)||0;
         if(visible==='missing'&&count===qty||visible==='have'&&!count)continue;
         const name=catalogueCard(id).name;
         const quantity=input('Cópias que tenho de '+name,'number');
         quantity.min=0;quantity.max=qty;quantity.value=count;quantity.inputMode='numeric';
         const update=value=>{
           marks.set(id,value);change();refresh();
         };
         quantity.onchange=()=>{
           const value=quantity.valueAsNumber;
           if(Number.isInteger(value)&&value>=0&&value<=qty&&value!==count)update(value);
           else quantity.value=count
         };
         const quick=button(count===qty?'✓ Tenho todas':'Marcar todas',()=>update(count===qty?0:qty));
         quick.setAttribute('aria-label',(count===qty?'Desmarcar cópias de ':'Marcar todas as cópias de ')+name);
         quick.setAttribute('aria-pressed',count===qty);
         const copies=line(el('span','Tenho'),quantity,el('span','de '+qty),quick);
         copies.classList.add('checkCopies77');
         const box=cardLine(id);
         box.querySelector('.text76').append(el('small',copiesFor(qty-count)));
         rows.append(box,copies)
       }
       if(!rows.children.length)rows.append(note(visible==='missing'?'Você já tem todas as cópias do deck.':'Nenhuma cópia marcada neste filtro.'));
       const shareMissing=button('Lista do que falta',()=>exportList(state.missing,'Cartas que faltam'));
       const shareHave=button('Lista do que tenho',()=>exportList(state.have,'Cartas que já tenho'));
       shareMissing.disabled=!state.remaining;shareHave.disabled=!state.ready;
       sharing.replaceChildren(line(shareMissing,shareHave))
     }
     options.onchange=refresh;
     body.append(report,options,rows);
     actions.append(sharing,button('Concluir',()=>checkDialog.close(),'primary76'));
     refresh()
   }
   const copiesFor=n=>n?'Faltam '+n+' cópia'+(n===1?'':'s'):'Completo';
   const change=()=>{dirty=true;draw()};
   name.oninput=()=>{dirty=true;status.textContent=''};
   const save=button('Salvar deck',()=>{
     if(!name.value.trim()){status.textContent='Dê um nome ao deck.';name.focus();return}
     if(!map.size||Next32.lock())return;
     const value={id:deck?.id||crypto.randomUUID(),name:name.value.trim(),cards:[...map],have:[...marks].filter(([id])=>map.has(id))};
     if(persist(deck?decks().map(x=>x.id===deck.id?value:x):[value,...decks()])){
       d.close();Flow.notify('Deck salvo')
     }
   },'primary76');
   const plus=(id,by)=>{
     const q=(map.get(id)||0)+by;if(q>999)return;
     if(q>0)map.set(id,q);else {map.delete(id);marks.delete(id)}
     change()
   };
   function control(id){
     const minus=button('−',()=>plus(id,-1)),add=button('+',()=>plus(id,1)),q=input('Quantidade','number');
     q.min=0;q.max=999;q.value=map.get(id)||0;q.inputMode='numeric';minus.disabled=!map.has(id);
     minus.setAttribute('aria-label','Retirar uma cópia');add.setAttribute('aria-label','Adicionar uma cópia');
     q.onchange=()=>{const v=q.valueAsNumber;if(Number.isInteger(v)&&v>=0&&v<=999)plus(id,v-(map.get(id)||0));else q.value=map.get(id)||0};
     add.disabled=(map.get(id)||0)>=999;const bar=line(minus,q,add);bar.classList.add('qty76');return bar
   }
   let limit=18,hits=[];
   function showHits(){
     result.replaceChildren();list.hidden=!!search.value.trim();
     if(!list.hidden)return;
     if(!hits.length){result.append(note('Nenhuma carta encontrada. Confira o nome e o número.'));return}
     result.append(note(total(hits.length)+' · toque em + para adicionar'));
     for(const r of hits.slice(0,limit))result.append(cardLine(r[0],control(r[0])));
     if(hits.length>limit)result.append(button('Ver mais',()=>{limit+=18;showHits()}))
   }
   search.oninput=()=>{clearTimeout(timer);timer=setTimeout(()=>{limit=18;hits=L.find(search.value);showHits()},150)};
   function draw(){
     const {counts,total:n,warn}=L.stats(map),{have,ready,remaining}=availability();
     summary.replaceChildren(line(el('strong',n+' / 60'),el('small',n===60?'Contagem completa':n>60?'Retire '+(n-60):'Faltam '+(60-n))),
       note(counts[0]+' Pokémon · '+counts[1]+(counts[1]===1?' Treinador · ':' Treinadores · ')+counts[2]+(counts[2]===1?' Energia':' Energias')+(counts[3]?' · '+counts[3]+' outras':'')));
     if(warn.length)summary.append(note('Revise o limite de 4 por nome · '+warn.join(', ')));
     list.replaceChildren();
     if(!map.size)list.append(note('Busque uma carta ou importe uma lista para começar.'));
     else{
       list.append(button('Tenho '+ready+' · Faltam '+remaining+' ›',checkDeck,'checkDeck77'));
       for(const [id,qty] of map){
         const box=cardLine(id,control(id)),m=qty-(have.get(id)||0);
         if(m)box.querySelector('.text76').append(el('small',(m===1?'Falta ':'Faltam ')+m+'×','accent76'));
         list.append(box)
       }
       list.append(note('Contagem por edição. A checagem não valida rotação ou todas as regras de torneio.'));
     }
     save.disabled=!map.size;out.disabled=!map.size;showHits()
   }
   const out=button('Exportar',()=>exportList(map));
   const clear=button('Limpar',()=>{clearTimeout(timer);search.value='';showHits();search.focus()},'flat76');
   main.append(name,summary,line(button('Importar lista',()=>importList(map,change)),out),line(search,clear),result,list);
   if(deck)main.append(button('Excluir deck',async()=>{
     if(Next32.lock()||!await AlbumUI.ask('Excluir deck?',deck.name+' será removido. Sua coleção será mantida.','Excluir',true))return;
     if(persist(decks().filter(x=>x.id!==deck.id))){d.close()}
   },'flat76'));
   foot.append(status,save);draw();
   async function leave(){if(!dirty||await AlbumUI.ask('Descartar alterações?','As mudanças neste deck ainda não foram salvas.','Descartar',true)){d.close()}}
   close.onclick=leave;d.oncancel=e=>{e.preventDefault();leave()};
   const prev=window.flowBack;
   window.flowBack=()=>{if(d.open&&[...document.querySelectorAll('dialog[open]')].at(-1)===d){leave();return true}return prev()};
   d.addEventListener('close',()=>{clearTimeout(timer);window.flowBack=prev},{once:true})
 }
 const home=$('#shelfHome'),section=el('div',undefined,'shelf76'),albumsTab=button('Álbuns',()=>tab(false)),decksTab=button('Decks',()=>tab(true)),tabs=line(albumsTab,decksTab);
 tabs.classList.add('tabs76');
 function tab(on){
   home.classList.toggle('playing76',on);section.hidden=!on;
   albumsTab.setAttribute('aria-pressed',!on);decksTab.setAttribute('aria-pressed',on);
   if(on)shelf()
 }
 function shelf(){
   const create=button('+ Novo deck',()=>editor(),'primary76');
   section.replaceChildren(line(el('h2','Meus decks'),create));
   if(!decks().length){
     const empty=el('div',undefined,'empty76');
     empty.innerHTML='<svg width="36" height="36" viewBox="0 0 32 32" stroke="currentColor" fill="none" stroke-width="1.5"><rect x="10" y="4" width="17" height="23" rx="3"/><path d="M7 8L4 9a2 2 0 0 0-1 2l4 17 12 1M18.5 10l4 5.5-4 5.5-4-5.5Z"/></svg>';
     empty.append(el('h3','Monte seu primeiro deck'),note('Escolha as cartas ou cole uma lista da Liga Pokémon ou do TCG Live.'));section.append(empty)
   }
   for(const value of decks()){
     const {total:n,counts}=L.stats(value.cards),b=button('',()=>editor(value),'deckRow76'),text=el('div',undefined,'text76');
     text.append(el('strong',value.name),el('small',counts[0]+' Pokémon · '+counts[1]+' Trein. · '+counts[2]+' Energ.'));
     const {remaining}=L.checklist(value.cards,new Map(value.have||[]),Hub.progress());
     b.append(text,el('b',n+'/60 · faltam '+remaining,'accent76'));section.append(b)
   }
 }
 window.addEventListener('DOMContentLoaded',()=>setTimeout(()=>{
   const title=home.querySelector('.screenTitle');title.querySelector('h1').textContent='Biblioteca';
   title.classList.add('title76');title.after(tabs,section);tab(location.hash==='#decks');
   const imp=button('Importar lista',()=>importList(null),'import76');
   $('#builder .catalogSearch').after(imp)
 },0))
})();
