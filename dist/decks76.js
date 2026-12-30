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
   d.dataset.swipeDismissDisabled='';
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
 async function sendList(title,text){
   if(window.AndroidAlbum?.shareDeckText){window.AndroidAlbum.shareDeckText(title,text);return true}
   if(navigator.share)try{await navigator.share({title,text});return true}catch(error){if(error.name==='AbortError')return true}
   return false
 }
 function shareDeck(cards,state,deckName){
   const {d,main,foot}=panel('Compartilhar deck');
   d.classList.add('shareDeck81');
   if(deckName)main.append(el('p',deckName,'shareName81'));
   const photoCards=[...state.missing].map(([id,quantity])=>({...catalogueCard(id),deckQuantity:quantity}));
   const imageTitle=el('h3','Imagem dos faltantes');
   const imageText=note(photoCards.length?total(state.remaining)+' · '+photoCards.length+(photoCards.length===1?' edição':' edições'):'Você já tem todas as cartas.');
   const photos=button('Ver prévia',()=>StackShare.open(photoCards,setCatalogImage,false,{deckName}),'photoAction81');
   photos.disabled=!photoCards.length;
   const imageInfo=el('div');imageInfo.append(imageTitle,imageText);
   const imageSection=line(imageInfo,photos);
   imageSection.classList.add('shareImage81');

   const scopes=[
     {label:'Deck completo',cards},
     {label:'Cartas que faltam',cards:state.missing},
     {label:'Cartas que já tenho',cards:state.have}
   ];
   const scope=el('select'),format=el('select');
   for(const [index,item] of scopes.entries()){
     const option=new Option(item.label,String(index));option.disabled=!item.cards.size;scope.append(option)
   }
   format.append(new Option('Liga Pokémon','liga'),new Option('TCG Live','live'));
   const field=(name,select)=>{
     select.setAttribute("aria-label",name);
     const label=el('label',undefined,'shareField81');label.append(el('span',name),select);return label
   };
   const fields=line(field('Cartas',scope),field('Formato',format));fields.classList.add('shareFields81');
   const area=el('textarea');area.readOnly=true;area.rows=5;area.setAttribute('aria-label','Prévia da lista em texto');
   const preview=el('details',undefined,'sharePreview81'),previewTitle=el('summary');
   preview.append(previewTitle,area);
   const status=note('');status.setAttribute('role','status');
   const getScope=()=>scopes[Number(scope.value)];
   function update(){
     const selected=getScope();
     area.value=L.format(selected.cards,format.value==='live');
     const count=[...selected.cards.values()].reduce((sum,n)=>sum+n,0);
     previewTitle.textContent='Prévia da lista · '+total(count);
     status.textContent=''
   }
   scope.onchange=format.onchange=update;
   update();
   const copy=button('Copiar texto',async()=>{
     try{await navigator.clipboard.writeText(area.value);status.textContent='Lista copiada.'}
     catch{preview.open=true;area.focus();area.select();status.textContent=document.execCommand('copy')?'Lista copiada.':'Selecione e copie o texto.'}
   });
   const share=button('Compartilhar texto',async()=>{
     if(!await sendList(getScope().label,area.value)){preview.open=true;status.textContent='Use Copiar texto para enviar a lista.'}
   },'primary76');
   const textSection=el('section',undefined,'shareText81');
   textSection.append(el('h3','Lista em texto'),fields,preview);
   main.append(imageSection,textSection);
   foot.append(status,line(copy,share))
 }
 const decks=()=>Hub.prefs.decks76||[];
 function persist(next){
   if(!L.valid(next))return false;
   const old=Hub.prefs.decks76;
   try{Hub.prefs.decks76=next;Hub.save()}catch{Hub.prefs.decks76=old;return false}
   shelf();return true
 }
 async function deleteDeck(deck,after){
   if(Next32.lock()||!await AlbumUI.ask('Excluir deck?',deck.name+' será removido. Sua coleção será mantida.','Excluir',true))return;
   if(!persist(decks().filter(value=>value.id!==deck.id)))return Flow.notify('Não foi possível excluir o deck.');
   after?.();Flow.notify('Deck excluído')
 }
 function editor(deck){
   const {main,foot,d,close}=panel(deck?'Editar deck':'Novo deck'),map=new Map(deck?.cards||[]);
   const name=input('Nome do deck'),search=input('Nome, número ou código','search'),list=el('div'),summary=el('div',undefined,'summary76'),result=el('div'),status=note('');
   name.value=deck?.name||'';name.maxLength=72;
   let dirty=false,timer,savedId=deck?.id;
   const marks=new Map(deck?.have||[]);
   function addHeading(container,id,previous){
     const group=L.group(id);
     if(group!==previous)container.append(el('h3',L.groups[group],'deckGroup82'));
     return group
   }
   const availability=()=>L.checklist(map,marks,Hub.progress());
   function checkDeck(){
     const {d:checkDialog,main:body,foot:actions}=panel('Cartas do deck');
     const report=note(''),rows=el('div'),options=el('select'),savedStatus=note('As marcações são salvas a cada toque.');
     savedStatus.setAttribute('role','status');
     options.setAttribute('aria-label','Filtrar cartas do deck');
     options.append(new Option('Todas as cartas','all'),new Option('Só as que faltam','missing'),new Option('Só as que tenho','have'));
     report.setAttribute('role','status');
     function refresh(){
       const scroll=body.scrollTop;
       const state=availability(),visible=options.value;
       report.textContent='Tenho '+state.ready+' · Faltam '+state.remaining;
       rows.replaceChildren();
       let previous=-1;
       for(const [id,qty] of L.ordered(map)){
         const count=state.have.get(id)||0;
         if(visible==='missing'&&count===qty||visible==='have'&&!count)continue;
         previous=addHeading(rows,id,previous);
         const name=catalogueCard(id).name;
         const update=value=>{
           if(Next32.lock())return;
           const previous=marks.get(id);
           marks.set(id,value);
           if(!saveCurrent()){
             if(previous===undefined)marks.delete(id);else marks.set(id,previous);
             savedStatus.textContent='Não foi possível salvar. Dê um nome ao deck ou confira o espaço disponível.';
             return
           }
           savedStatus.textContent='Marcação salva.';
           draw();refresh();
         };
         const minus=button('−',()=>update(count-1)),add=button('+',()=>update(count+1));
         minus.disabled=count===0;add.disabled=count===qty;
         minus.setAttribute('aria-label','Diminuir cópias que tenho de '+name);
         add.setAttribute('aria-label','Aumentar cópias que tenho de '+name);
         const quick=button('Tenho todas',()=>update(qty));
         quick.setAttribute('aria-label','Marcar todas as cópias de '+name);
         quick.disabled=count===qty;
         const copies=line(minus,el('span',count+' / '+qty,'counter78'),add,quick);
         copies.classList.add('checkCopies77');
         const box=cardLine(id);
         box.querySelector('.text76').append(el('small',copiesFor(qty-count)));
         rows.append(box,copies)
       }
       if(!rows.children.length)rows.append(note(visible==='missing'?'Você já tem todas as cópias do deck.':'Nenhuma cópia marcada neste filtro.'));
       body.scrollTop=scroll;
     }
     options.onchange=()=>{body.scrollTop=0;refresh()};
     body.append(report,options,rows);
     actions.append(savedStatus,line(button('Compartilhar',()=>shareDeck(map,availability(),name.value.trim()),'primary76'),button('Concluir',()=>checkDialog.close())));
     refresh()
   }
   const copiesFor=n=>n?'Faltam '+n+' cópia'+(n===1?'':'s'):'Completo';
   const change=()=>{dirty=true;draw()};
   name.oninput=()=>{dirty=true;status.textContent=''};
   function saveCurrent(){
     const title=name.value.trim();
     if(!title||!map.size)return false;
     const value={id:savedId||crypto.randomUUID(),name:title,cards:L.ordered(map),have:[...marks].filter(([id])=>map.has(id))};
     const next=savedId?decks().map(item=>item.id===savedId?value:item):[value,...decks()];
     if(!persist(next))return false;
     savedId=value.id;dirty=false;return true
   }
   const save=button('Salvar deck',()=>{
     if(!name.value.trim()){status.textContent='Dê um nome ao deck.';name.focus();return}
     if(!map.size||Next32.lock())return;
     if(saveCurrent()){d.close();Flow.notify('Deck salvo')}
     else status.textContent='Não foi possível salvar o deck.'
   },'primary76');
   const plus=(id,by)=>{
     const q=(map.get(id)||0)+by;if(q>999)return;
     if(q>0)map.set(id,q);else {map.delete(id);marks.delete(id)}
     change()
   };
   function control(id){
     const count=map.get(id)||0;
     const minus=button('−',()=>plus(id,-1)),add=button('+',()=>plus(id,1));
     minus.disabled=count===0;add.disabled=count>=999;
     minus.setAttribute('aria-label','Retirar uma cópia');add.setAttribute('aria-label','Adicionar uma cópia');
     const bar=line(minus,el('span',count,'counter78'),add);bar.classList.add('qty76');return bar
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
       list.append(button('Tenho '+ready+' · Faltam '+remaining+' ›',()=>{
         if(!name.value.trim()){status.textContent='Dê um nome ao deck para salvar as marcações.';name.focus();return}
         checkDeck()
       },'checkDeck77'));
       let previous=-1;
       for(const [id,qty] of L.ordered(map)){
         previous=addHeading(list,id,previous);
         const box=cardLine(id,control(id)),m=qty-(have.get(id)||0);
         if(m)box.querySelector('.text76').append(el('small',(m===1?'Falta ':'Faltam ')+m+'×','accent76'));
         list.append(box)
       }
       list.append(note('Contagem por edição. A checagem não valida rotação ou todas as regras de torneio.'));
     }
     save.disabled=!map.size;out.disabled=!map.size;remove.hidden=!savedId;showHits()
   }
   const out=button('Compartilhar',()=>shareDeck(map,availability(),name.value.trim()),'primary76');
   const remove=button('Excluir deck',()=>{
     const current=decks().find(value=>value.id===savedId);
     if(current)deleteDeck(current,()=>d.close())
   },'danger78');
   const clear=button('Limpar',()=>{clearTimeout(timer);search.value='';showHits();search.focus()},'flat76');
   main.append(name,summary,line(button('Importar lista',()=>importList(map,change)),out),line(search,clear),result,list);
   foot.append(status,line(save,remove));draw();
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
     b.append(text,el('b',n+'/60 · faltam '+remaining,'accent76'));section.append(b,button('Excluir deck',()=>deleteDeck(value),'danger78 shelfDelete78'))
   }
 }
 window.addEventListener('DOMContentLoaded',()=>setTimeout(()=>{
   const title=home.querySelector('.screenTitle');title.querySelector('h1').textContent='Biblioteca';
   title.classList.add('title76');title.after(tabs,section);tab(location.hash==='#decks');
   const imp=button('Importar lista',()=>importList(null),'import76');
   $('#builder .catalogSearch').after(imp)
 },0))
})();
