const Flow=(()=>{
 const {prefs,el,action,sheet,save}=Hub, $=id=>document.getElementById(id);
 const home=!!$('binderHome'),catalog=!!$('catalogGrid'),book=!!$('layoutBtn');
 const albumsKey='pokemon-personal-albums-v1',pk='pokemon-personal-progress-v1';
 const read=k=>JSON.parse(sessionStorage.getItem('22:'+k)||localStorage.getItem('resume36:'+k)||'null');
 const remember=(k,v)=>{try{sessionStorage.setItem('22:'+k,JSON.stringify(v));if(k==='home'||k.startsWith('?personal='))localStorage.setItem('resume36:'+k,JSON.stringify({...v,selection:[],selecting:false,batchShareMode:false}))}catch{}};
 const motion=()=>!prefs.still36&&!matchMedia('(prefers-reduced-motion:reduce)').matches;
 const buzz=()=>{if(!prefs.vibration)return;if(window.AndroidAlbum?.touchFeedback)window.AndroidAlbum.touchFeedback();else navigator.vibrate?.(18)};
 const ids=()=>home?[...selected.keys()].map(Hub.key):book?[...batchShareIds]:[...selections];
 const dialogs=[];
 const modal=HTMLDialogElement.prototype.showModal;
 HTMLDialogElement.prototype.showModal=function(){
   modal.call(this);
   if(!dialogs.includes(this)){dialogs.push(this);this.addEventListener('close',()=>{dialogs.splice(dialogs.indexOf(this),1)},{once:true})}
 };
 const top=()=>dialogs.filter(d=>d.open).at(-1)||document.querySelector('.sheet:not([hidden])');
 function dismiss(d){if(d?.tagName==='DIALOG')d.close();else if(home)closeSheet()}
 let clearNotice=()=>{};
 function notify(message,undo){
   clearNotice();
   const n=el('div',undefined,'feedback22');n.id='feedback22';n.setAttribute('role','status');
   n.append(el('span',message));
   const base=undo?3000:2300;
   const duration=Math.max(base,Number(window.AndroidAlbum?.noticeDuration?.(base,!!undo))||base);
   let timer,down=null,used=false;
   function close(){
     clearTimeout(timer);n.remove();
     if(clearNotice===close)clearNotice=()=>{}
   }
   clearNotice=close;
   if(undo)n.append(action('Desfazer',()=>{
     if(used||!n.isConnected)return;
     used=true;close();undo()
   }));
   n.addEventListener('pointerdown',e=>{
     if(!e.isPrimary)return;
     clearTimeout(timer);down={x:e.clientX,y:e.clientY};
     e.target.setPointerCapture?.(e.pointerId)
   });
   n.addEventListener('pointermove',e=>{
     if(!down||!e.isPrimary)return;
     const dx=e.clientX-down.x;
     n.style.transform='translateX('+dx+'px)';
     n.style.opacity=String(Math.max(.35,1-Math.abs(dx)/180))
   });
   function release(e){
     if(!down||!e.isPrimary)return;
     const dx=Math.abs(e.clientX-down.x),dy=Math.abs(e.clientY-down.y);
     down=null;
     if(e.type==='pointerup'&&dx>48&&dx>dy){close();return}
     n.style.transform='';n.style.opacity='';
     timer=setTimeout(close,Math.max(950,deadline-performance.now()))
   }
   n.addEventListener('pointerup',release);n.addEventListener('pointercancel',release);
   (top()||document.body).append(n);
   const deadline=performance.now()+duration;
   timer=setTimeout(close,duration)
 }
 function undo(keys,message){
   const metadata=JSON.stringify([prefs.dates23,prefs.physical23,prefs.trades23]);const old=keys.map(k=>localStorage.getItem(k)),stage=JSON.stringify(prefs.stages||{}),history=prefs.history||[];
   return ()=>{
     const now=keys.map(k=>localStorage.getItem(k));
     if(now.every((v,i)=>v===old[i]))return;
     const afterMeta=JSON.stringify([prefs.dates23,prefs.physical23,prefs.trades23,prefs.stages||{}]);Next32.record({keys,message,now,old,metadata,stage,history});notify(message,()=>{
       if(keys.some((k,i)=>localStorage.getItem(k)!==now[i])||keys.includes(pk)&&afterMeta!==JSON.stringify([prefs.dates23,prefs.physical23,prefs.trades23,prefs.stages||{}]))return notify('Houve outra alteração. Seus dados foram mantidos.');
       keys.forEach((k,i)=>old[i]===null?localStorage.removeItem(k):localStorage.setItem(k,old[i]));
       if(keys.includes(pk)){[prefs.dates23,prefs.physical23,prefs.trades23]=JSON.parse(metadata);prefs.stages=JSON.parse(stage);prefs.history=history;save()}
       location.reload()
     })
   }
 }
 function inventory(){return undo([pk,'demo-v2'],'Inventário atualizado')}
 function repeated(value){
   if(!value)return false;
   const seen=new Set();
   return Editions.rows(value).some(r=>{
     const k=JSON.stringify([r.type,r.language]);
     if(r.type==='A definir'||!r.language||r.language.includes(' / '))return false;
     if(r.qty>1||seen.has(k))return true;
     seen.add(k);return false
   })
 }
 function smart(p,map,rule){
   const own=new Set(p.owned);
   if(rule==='missing')return Family.map(c=>c.key).filter(k=>!own.has(k));
   if(rule==='recent')return [...p.owned].reverse().sort((a,b)=>(prefs.dates23[b]||'').localeCompare(prefs.dates23[a]||'')).slice(0,30);
   if(rule==='swap')return p.owned.filter(id=>prefs.stages?.[id]==='Disponível para troca');
   if(rule==='spare')return p.owned.filter(id=>repeated(map.get(id)));
   if(rule==='jp'||rule==='reverse')return p.owned.filter(id=>catalogueCard(id)?.printLanguage==='JA'&&rule==='jp'||Editions.rows(map.get(id)).some(r=>rule==='jp'?r.language.includes('Japonês'):r.type==='Reverse Holo'));
   if(rule?.startsWith('set-'))return catalogData.cards.filter(r=>r[1]===rule.slice(4)&&!own.has(r[0])).map(r=>r[0]);
   return []
 }
 const rules={recent:'Últimas 30 adquiridas',jp:'Em japonês',reverse:'Reverse Holo',swap:'Marcadas para troca',spare:'Repetidas por versão'};
 function smartTitle(rule){return Object.hasOwn(rules,rule)?rules[rule]:'Faltam · '+(catalogData.sets[rule?.slice(4)]?.[0]||'Expansão')}
 function lists(){
   if(home){location.href='meus-albuns.html#lists';return}
   const d=sheet('Listas inteligentes'),p=Hub.progress(),map=new Map(p.details);
   const open=k=>location.href=Hub.url('smart')+'&rule='+encodeURIComponent(k);
   d.append(el('p','As listas acompanham seu inventário automaticamente.'));
   for(const [k,t] of Object.entries(rules))d.append(action(t+'  ·  '+smart(p,map,k).length,()=>open(k)));
   d.append(action('Faltantes de uma expansão  ›',()=>{
     const s=sheet('Escolher expansão'),q=el('input'),out=el('div');q.placeholder='Buscar expansão';
     const codes=[...new Set(catalogData.cards.map(r=>r[1]))];
     const draw=()=>out.replaceChildren(...codes.filter(k=>catalogData.sets[k][0].toLowerCase().includes(q.value.toLowerCase())).map(k=>action(catalogData.sets[k][0]+' · '+k,()=>open('set-'+k))));
     s.append(q,out);q.oninput=draw;draw()
   }),el('p','Repetidas exigem o mesmo acabamento identificado e idioma registrado. Confira a condição antes da troca.'))
 }
 function add(keys){
   const d=sheet('Adicionar ao álbum'),albums=Hub.read(albumsKey,[]);
   async function apply(a){
     if(Next32.lock())return;const have=new Set(a.cards),n=keys.filter(k=>!have.has(k)).length;
     if(!n)return Flow.notify('Todas já estão no álbum.');
     if(keys.length>1&&!await AlbumUI.ask('Adicionar ao álbum?',a.name+' · '+n+' novas cartas. O inventário será preservado.','Adicionar '+n))return;
     const before=undo([albumsKey],'Álbum atualizado');
     if(catalog&&editing===a.id&&!$('builder').hidden)return notify('Salve sua edição antes de adicionar cartas.');
     (prefs.used23??={})[a.id]=Date.now();save();const next={...a,cards:[...new Set([...a.cards,...keys])]};
     Hub.put(albumsKey,[...albums.filter(v=>v.id!==a.id),next].sort((x,y)=>albums.findIndex(a=>a.id===x.id)-albums.findIndex(a=>a.id===y.id)));
     d.close();if(catalog){window.refreshAlbums22()}before()
   }
   const label=el('input');label.placeholder='Nome do novo álbum';label.maxLength=72;
   d.append(label,action('Criar com a seleção',()=>{if(!label.value.trim())return label.focus();apply({name:label.value.trim(),id:crypto.randomUUID(),cards:[],cover:{color:'auto',featured:[]}})}));
   for(const a of albums)d.append(action(a.name+'  ·  '+a.cards.length,()=>apply(a)))
 }
 async function wish(keys){if(Next32.lock())return;
   if(keys.length>1&&!await AlbumUI.ask('Adicionar aos desejos?',keys.length+' cartas selecionadas. As já desejadas serão mantidas.','Confirmar'))return;
   const before=inventory();
   if(home){for(const k of keys){const c=Hub.family.get(k);if(c)wanted.add(c.id)}saveHome22();render()}
   else if(book){for(const k of keys)wanted.add(k);saveProgress();renderCards()}
   else{const p=Hub.progress();p.wanted=[...new Set([...p.wanted,...keys])];if(!Hub.commit(()=>{Hub.put(pk,p);Hub.homeFrom(p)}))return}
   before()
 }
 function batch(){
   const bar=$('actions22');
   if(!bar)return;
   const n=home?selected.size:book?batchShareIds.size:selections.size;
   bar.hidden=home?!selecting||view==='stats':book?!batchShareMode:!$('albumName').disabled||!n||$('builder').hidden;
   bar.firstChild.textContent='×  '+n;
   for(const b of [...bar.children].slice(1))b.disabled=!n;
   bar.firstChild.setAttribute('aria-label','Cancelar seleção ('+n+')');
   document.body.classList.toggle('choosing22',!bar.hidden)
 }
 function cancel(){
   if(home)selectMode(false);
   if(book)$('batchShareToggle').click();
   if(catalog){selections.clear();featured.clear();$('showSelected').checked=false;filter()}
 }
 async function ownSelected(){
   if(Next32.lock())return;
   const keys=[...new Set(ids())].filter(Boolean);
   if(!keys.length)return;
   try{await Poke.catalog()}catch{Flow.notify('Não foi possível carregar o catálogo.');return}
   const p=Hub.progress(),have=new Set(p.owned),fresh=keys.filter(k=>!have.has(k));
   if(!fresh.length){notify('Todas as cartas selecionadas já estão no inventário.');return}
   const d=sheet('Marcar como Tenho'),summary=el('p',fresh.length+' novas cartas · '+(keys.length-fresh.length)+' já registradas. Será adicionada uma cópia de cada carta nova.');
   d.append(summary);
   const variant={type:'A definir',language:'',condition:''},defaults=prefs.quick33;
   if(defaults)for(const k of Object.keys(variant))if(defaults[k])variant[k]=defaults[k];
   function option(label,key,values){
     const wrap=el('label',label,'bulkField70'),select=el('select');select.setAttribute('aria-label',label);
     for(const value of values){const o=el('option',value||'A definir');o.value=value;select.append(o)}
     select.value=variant[key];select.onchange=()=>variant[key]=select.value;wrap.append(select);d.append(wrap)
   }
   option('Acabamento','type',Editions.types);
   option('Idioma','language',['',...Editions.langs]);
   option('Condição','condition',['',...Editions.grades]);
   const label=el('label','Data de aquisição','bulkField70'),date=el('input');date.type='date';date.setAttribute('aria-label','Data de aquisição');date.value=Studio.now();date.max=Studio.now();date.required=true;label.append(date);d.append(label);
   d.append(action('Marcar '+fresh.length+' '+(fresh.length===1?'carta':'cartas'),()=>{
     if(Next32.lock()||!date.reportValidity()||!Editions.valid([{...variant,qty:1}]))return;
     const done=inventory(),n=Hub.acquireMany(keys,variant,date.value);
     if(n<0)return;
     d.close();
     if(catalog&&$('albumName').disabled){
       selections.clear();featured.clear();renderResults();renderSelection();done();return
     }
     done();
     if(home){selectMode(false);remember('home',{filter,sort,exactGroup,homePage,y:scrollY,selection:[],selecting:false})}
     else if(book){batchShareIds.clear();batchShareMode=false;remember(location.search,{y:scrollY,selection:[],batchShareMode:false})}
     else if(catalog){storeBuilder();if($('builder').hidden)selections.clear()}
     sessionStorage.setItem('bulk70notice',n+' cartas marcadas como Tenho.');
     location.reload()
   },'bulkConfirm70'),action('Cancelar',()=>d.close()))
 }
 function makeBar(){
   const bar=el('div');bar.id='actions22';
   const more=action('Mais',()=>{
     const cards=ids(),d=sheet('Ações da seleção');
     const option=(label,fn)=>d.append(action(label,()=>{d.close();fn(cards)}));
     option('Desejos',wish);
     if(cards.length===2||cards.length===3)option('Comparar',list=>Next32.compare(list));
   });
   more.setAttribute('aria-haspopup','dialog');
   const share=action('',()=>$(home?'sendBatch':book?'batchShareOpen':'shareResults').click());
   share.setAttribute('aria-label','Compartilhar');
   share.innerHTML='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-4m-6.8 7 6.8 4"/></svg>';
   const own=action('Tenho',ownSelected,'ownBatch70');
   own.setAttribute('aria-label','Marcar Tenho');
   bar.append(action('',cancel),own,action('Álbum',()=>add(ids())),more,share);
   bar.firstChild.setAttribute('aria-label','Cancelar seleção');document.body.append(bar);batch()
 }
 const modeKey=home?'@family':catalog?'@catalog':Poke.current;
 function mode(){return prefs.modes30?.[modeKey]||prefs.mode22||'basic'}
 function modes(d){
   const row=el('div',undefined,'modes22');
   for(const [key,t] of [['art','Galeria'],['basic','Colecionador'],['full','Detalhado']]){
     const b=action(t,()=>{(prefs.modes30??={})[modeKey]=key;save();paint();if(document.body.classList.contains('list35')){Prisma35.grid();renderCards()}d.close()});
     b.setAttribute('aria-pressed',key===mode());row.append(b)
   }
   d.querySelector('.gridHint').before(row,el('p',home?'O início destaca algumas artes primeiro. Abra o fichário para ver a ordem física.':book?'A ordem do álbum respeita as posições do fichário.':'Toque e segure uma carta para selecionar várias.', 'hint22'))
 }
 function paint(){document.body.dataset.mode=mode()}
 function caption(n,c,v,price){
   const box=el('div',undefined,'meta22');if(!home)box.onclick=()=>n.querySelector('.picture')?.click();
   box.append(el('b',c.name),el('span',c.number),el('small',c.collection),el('small',v?Editions.summary(v):'Faltante'),el('strong',price));
   n.append(box);box.dataset.number=n.dataset.num41=c.number||""
 }
 let current=null;
 function expand(n,panel){
   current=n;
   const img=panel.querySelector('img');
   if(!img||!n||!motion())return;
   const a=n.getBoundingClientRect();
   requestAnimationFrame(()=>{
     const b=img.getBoundingClientRect();
     if(b.width&&a.width)img.animate([{transform:'translate('+(a.left+a.width/2-b.left-b.width/2)+'px,'+(a.top+a.height/2-b.top-b.height/2)+'px) scale('+a.width/b.width+')',opacity:.55},{transform:'none',opacity:1}],{duration:250,easing:'cubic-bezier(.2,.8,.2,1)'})
   })
 }
 function shrink(){
   if(!['detail','peek22'].includes(top()?.id))return;
   if(!current||!motion())return;
   const img=top()?.querySelector('img');
   if(!img||!current.isConnected)return;
   const a=img.getBoundingClientRect(),b=current.getBoundingClientRect();
   if(!a.width||!b.width)return;
   const ghost=img.cloneNode();ghost.removeAttribute('id');ghost.className='return22';
   Object.assign(ghost.style,{left:a.x+'px',top:a.y+'px',width:a.width+'px',height:a.height+'px'});
   document.body.append(ghost);
   ghost.animate([{}, {transform:'translate('+(b.x-a.x)+'px,'+(b.y-a.y)+'px) scale('+b.width/a.width+')',opacity:.35}],{duration:180}).onfinish=()=>ghost.remove();
   current=null
 }

 function peek(c,n){
   const d=sheet(c.name+' · '+c.number), img=new Image(), p=Hub.progress();
   const variants=CatalogEditions.options(c.id);
   const first=variants.findIndex(v=>v.card.id===c.id);
   const owned=new Set(p.owned), copies=new Map(p.details);
   const useCanonical=$('albumName').disabled;
   d.id='peek22';current=n;
   const title=d.querySelector('h2'), status=el('p'), imageNote=el('small', '', 'printing-image-note');
   const select=el('select'), language=el('label', 'Idioma da edição', 'printing-language');
   const actions=el('div','','secondary412');
   const liga=el('a', '', 'printing-liga');
   liga.target='_blank';liga.rel='noopener noreferrer';
   liga.onclick=event=>{
     if(window.AndroidAlbum?.openLink){
       event.preventDefault();
       window.AndroidAlbum.openLink(liga.href);
     }
   };
   for(const v of variants)select.append(new Option(CatalogEditions.label(v.language)+' · '+v.card.number));
   select.selectedIndex=Math.max(0,first);
   language.append(select);language.hidden=variants.length<2;
   d.append(language,img,status,imageNote,liga,actions);
   const press=fn=>()=>{d.close();fn()};
   let rendition=0, inspectedId;
   async function draw(){
     const active=++rendition;
     img.catalogLoadToken=Symbol();
     const edition=variants[select.selectedIndex]||{language:'',card:c};
     const print=edition.card;
     const id=useCanonical && !owned.has(print.id) ? CatalogEditions.canonicalId(c.id) : print.id;
     const inventoryCard=catalogueCard(id);
     const hasCopy=owned.has(id);
     const lookup=CatalogEditions.ligaFor(edition);
     title.textContent=print.name+' · '+print.number;
     const anyCopy=useCanonical ? owned.has(CatalogEditions.ownedId(id, owned)) : hasCopy;
     status.textContent=[print.collection, print.setCode, anyCopy?'Na coleção':'Faltante'].filter(Boolean).join(' · ');
     liga.href=lookup.href;liga.textContent=lookup.text;
     const price=action(CollectionTools.quoteLabel(print),press(()=>CollectionTools.openQuote(print,renderResults)));
     d.querySelector('.price412')?.remove();
     if(!edition.searchLiga)status.after(Card412.price(price,price.textContent));
     actions.replaceChildren(
       action(copies.has(id)?'Minha carta':'Já tenho',press(()=>editCatalog(inventoryCard,CatalogEditions.inventoryLanguage(edition.language)))),
       action(selections.has(c.id)?'Desmarcar':'Selecionar',press(()=>n.querySelector('input').click())),
       action(p.wanted.includes(id)?'Retirar dos desejos':'Adicionar aos desejos',press(()=>{
         if(Next32.lock())return;const before=inventory();
         p.wanted=p.wanted.includes(id)?p.wanted.filter(k=>k!==id):p.wanted.concat(id);
         if(!Hub.commit(()=>{Hub.put(pk,p);Hub.homeFrom(p)}))return;before()
       })),
       action('Organizar',()=>Studio.manage(id)),
       action('Compartilhar',press(()=>CollectionTools.openShare([print.image?print:{...print,image:print.referenceImage}],setCatalogImage)))
     );
     if(!useCanonical)actions.append(action(featured.has(c.id)?'Retirar da capa':'Destacar na capa',press(()=>n.querySelector('[data-cover-card]').click())));
     if(inspectedId!==id || !d.querySelector('.info32')){
       Next32.detail(img,id);
       inspectedId=id;
     }
     img.alt=print.name;img.hidden=true;imageNote.textContent='';
     if(print.image && await setCatalogImage(img,print)){
       if(active!==rendition)return;
       img.hidden=false;
       imageNote.textContent=img.dataset.language && img.dataset.language.replace('PT-BR','PT')!==edition.language && edition.language
         ? 'Imagem de referência · '+CatalogEditions.label(img.dataset.language.replace('PT-BR','PT')) : '';
     }else if(active===rendition){
       const reference=print.referenceImage;
       if(reference && await setCatalogImage(img,{...print,image:reference,imageLanguage:'JA'})){
         if(active!==rendition)return;
         img.hidden=false;imageNote.textContent='Imagem de referência · Japonês';
       }else if(active===rendition) imageNote.textContent='Imagem indisponível';
     }
   }
   select.onchange=draw;
   draw();
   expand(n.querySelector('.picture'),d);current=n
 }
 function editCatalog(c,language){if(Next32.lock())return;
   const d=sheet(c.name+' · '+c.number),p=Hub.progress(),values=new Map(p.details),v=values.get(c.id),form=el('div'),get=Editions.editor(form,v,language);form.id='editionForm';
   function commit(result){
     const before=inventory();
     if(result){
       values.set(c.id,{...result,price:v?.price??null,languages:[]});
       p.owned=[...new Set([...p.owned,c.id])];p.wanted=p.wanted.filter(k=>k!==c.id)
     }else{values.delete(c.id);p.owned=p.owned.filter(k=>k!==c.id)}
     p.details=[...values];if(!Hub.commit(()=>{Hub.put(pk,p);Hub.homeFrom(p);Hub.mark(c.id,!!result)}))return;
     d.close();renderResults();renderAlbums();refreshHome();before()
   }
   d.append(form,action('Salvar',()=>{const result=get();if(result)commit(result)}));
   if(v)d.append(action('Remover cópias',async()=>{if(await AlbumUI.remove(c,v,catalogImageUrl(c.image)))commit(null)}))
 }
 const draftKey=()=>editing?'draft22-'+editing:'draft22-new';
 function storeBuilder(){
   if(!catalog||$('builder').hidden||restoring)return;
   const browse=$('albumName').disabled;
   const data={discover32:Next32.draftPrefs(),style32:$('builder').dataset.style32,name:$('albumName').value,base:editing?albums.find(a=>a.id===editing)?.cards:undefined,selected:[...selections],cover:[...featured],color:$('coverColor').value,page,y:scrollY,
    fields:fields.map(id=>{const n=$(id);return n.multiple?[...n.selectedOptions].map(o=>o.value):n.type==='checkbox'?n.checked:n.value})};
   if(browse)remember('search',data);
   else if(editing&&Atelier.unchanged(editing,data))localStorage.removeItem(draftKey());
   else if(data.name||selections.size||editing){
     try{localStorage.setItem(draftKey(),JSON.stringify(data))}catch{notify('Sem espaço para salvar o rascunho.')}
   }else localStorage.removeItem(draftKey())
 }
 let restoring=false;
 function restoreBuilder(browse){
   if(browse&&!location.hash)history.replaceState(null,'','meus-albuns.html#search');
   Atelier.cleanDraft(editing);const r=browse?read('search'):Hub.read(draftKey(),null);
   if(r&&location.hash!=='#favorite'){
     restoring=true;
     selections.clear();featured.clear();
     r.selected.filter(catalogContains).forEach(k=>selections.add(k));r.cover.filter(k=>selections.has(k)).forEach(k=>featured.add(k));
     if(editing&&Array.isArray(r.base)){const base=new Set(r.base);for(const k of albums.find(a=>a.id===editing)?.cards||[])if(!base.has(k))selections.add(k)}
     $('albumName').value=r.name;$('coverColor').value=r.color;
     fields.forEach((id,i)=>{const n=$(id),v=r.fields[i];if(n.multiple){for(const o of n.options)o.selected=v.includes(o.value)}else if(n.type==='checkbox')n.checked=v;else n.value=v});
     updateFilterLabels();filter();page=r.page;renderResults();restoring=false;
     requestAnimationFrame(()=>scrollTo(0,r.y));
     if(!browse)notify('Rascunho recuperado')
   }
   if(!browse){
     $('discard22')?.remove();
     const b=action('Descartar',async()=>{
       if(await AlbumUI.ask('Descartar rascunho?','Você perderá as alterações ainda não salvas.','Descartar',true)){
         $('builder').hidden=true;localStorage.removeItem(draftKey());$('discard22').remove();batch();window.refreshAlbums22()
       }
     });b.id='discard22';$('cancelAlbum').before(b)
   }else $('discard22')?.remove();
   batch()
 }
 function scrollRestore(y){requestAnimationFrame(()=>scrollTo(0,y||0))}
 function keep(){if(Flow.restoring)return;
   if(!catalog&&typeof Prism40!=='undefined'&&Prism40.browsing)return;
   if(catalog){storeBuilder();if($('builder').hidden)remember('shelf',document.querySelector('main.personal').scrollTop)}
   else if(home){
     if(view==='album')remember('home',{filter,sort,exactGroup,homePage,y:scrollY,selection:[...selected.keys()],selecting});
     else remember('stats',scrollY)
   }else remember(location.search,{y:scrollY,selection:[...batchShareIds],batchShareMode})
 }
 function resume(){
   if(home){
     const r=read('home');
     if(r&&view==='album'){
       filter=r.filter;sort=r.sort;exactGroup=r.exactGroup;homePage=r.homePage;selecting=r.selecting;
       selected.clear();for(const c of cards)if(r.selection.includes(c.id))selected.set(c.id,c);
       updateSelection();render();scrollRestore(r.y)
     }else if(view==='stats')scrollRestore(read('stats'))
   }else if(book){
     const r=read(location.search);
     if(r&&Desk.view!=='card'){
       batchShareMode=r.batchShareMode;for(const id of r.selection)if(cardsById.has(id))batchShareIds.add(id);
       updateBatchShare();if(batchShareMode)renderCards();scrollRestore(r.y)
     }
   }else if($('builder').hidden)requestAnimationFrame(()=>document.querySelector('main.personal').scrollTop=read('shelf')||0)
 }
 function next(delta){
   const nodes=[...document.querySelectorAll(home?'#grid .card':book?'#grid .picture':'#catalogGrid .card')];
   const i=nodes.indexOf(current);if(i<0)return;
   let n=nodes[i+delta];
   if(!n){
     const b=$(home?(delta>0?'nextHome':'prevHome'):catalog?(delta>0?'catalogNext':'catalogPrevious'):(delta>0?'nextPage':'previousPage'));
     if(!b||b.disabled||home&&!prefs.homePaged)return;
     b.click();
     n=[...document.querySelectorAll(home?'#grid .card':book?'#grid .picture':'#catalogGrid .card')].at(delta>0?0:-1)
   }
   if(!n)return;
   if(catalog){dismiss(top());peek(catalogueCard(n.dataset.cardId),n)}
   else n.click()
 }
 function hold(n){
   if(book&&document.body.classList.contains('arranging'))return;
   buzz();
   if(home){if(!selecting){selecting=true;updateSelection();document.querySelectorAll('#grid .card').forEach(b=>b.setAttribute('aria-pressed','false'))}n.click()}
   if(book){const id=n.dataset.cardId;if(!batchShareMode){batchShareMode=true;renderCards()}[...$('grid').querySelectorAll('.card')].find(c=>c.dataset.cardId===id)?.querySelector('input')?.click()}
   if(catalog)n.querySelector('input').click()
 }
 function gestures(){
   const grid=$(catalog?'catalogGrid':'grid');
   let start,timer,pinch,held=false;
   const dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
   grid.addEventListener('contextmenu',e=>e.preventDefault());
   // A troca dos nós da grade pode impedir que touchend chegue ao documento.
   // Descartar apenas o clique gerado pelo mesmo toque, até o próximo pointerdown.
   document.addEventListener('pointerdown',()=>{held=false},true);
   document.addEventListener('click',e=>{
     if(held&&e.isTrusted&&e.detail>0){
       held=false;e.preventDefault();e.stopImmediatePropagation()
     }
   },true);

   document.addEventListener('touchstart',e=>{
     clearTimeout(timer);held=false;
     const panel=top();
     if(e.target.closest('.feedback22')||panel?.hasAttribute('data-swipe-dismiss-disabled')){start=null;pinch=0;return}
     const t=e.touches,n=e.target.closest('.card');
     if(t.length>1){start=null;if(grid.contains(e.target)&&!panel&&t.length===2&&!document.body.classList.contains('arranging'))pinch=dist(t);return}
     start={x:t[0].clientX,y:t[0].clientY,panel,grid:grid.contains(e.target),atTop:!panel?.scrollTop};
     if(n&&start.grid&&!panel&&!n.classList.contains('reserved')&&!document.body.classList.contains('arranging'))timer=setTimeout(()=>{held=true;start=null;hold(n)},440)
   },{passive:true});
   document.addEventListener('touchmove',e=>{
     const t=e.touches;
     if(pinch&&t.length===2){
       if(e.cancelable)e.preventDefault();
       const diff=dist(t)-pinch;
       if(Math.abs(diff)>36){
         const k=Math.min(5,Math.max(2,+(grid.dataset.layout||'3x4')[0]+(diff<0?1:-1)));
         pinch=0;const key={2:'2x3',3:'3x4',4:'4x4',5:'5x4'}[k];
         if(book)Desk.resize(key);else if(catalog)resizeCatalog22(key);else resizeHome22(key,prefs.homePaged!==false);
         buzz()
       }
     }
     if(start&&Math.hypot(t[0].clientX-start.x,t[0].clientY-start.y)>10)clearTimeout(timer)
   },{passive:false});
   document.addEventListener('touchcancel',()=>{held=false;start=null;pinch=0;clearTimeout(timer)});
   document.addEventListener('touchend',e=>{
     clearTimeout(timer);pinch=0;if(held){held=false;if(e.cancelable)e.preventDefault();return}if(!start)return;
     const {x,y,panel,grid:onGrid,atTop}=start;start=null;
     const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;
     if(panel&&panel===top()&&atTop&&dy>90&&Math.abs(dx)<50&&!e.target.closest('input,textarea,select')){shrink();dismiss(panel);return}
     if(Math.abs(dx)<64||Math.abs(dy)>45)return;
     if(panel){if(['peek22','detail'].includes(panel.id))next(dx<0?1:-1);return}
     if(!onGrid||document.body.classList.contains('arranging'))return;
     const b=$(home?(dx<0?'nextHome':'prevHome'):catalog?(dx<0?'catalogNext':'catalogPrevious'):(dx<0?'nextPage':'previousPage'));
     if(!b.disabled&&(!home||prefs.homePaged)){
       b.click();if(motion())grid.animate([{opacity:.45,transform:'translateX('+(dx<0?30:-30)+'px)'},{}],{duration:215})
     }
   },{passive:false})
 }
 window.flowBack=()=>{
   const d=top();if(d){if(['peek22','detail'].includes(d.id))shrink();dismiss(d);return true}
   if(document.body.classList.contains('choosing22')){cancel();return true}
   if(catalog&&!$('builder').hidden){if(Next32.back())return true;$('cancelAlbum').click();return true}return false
 };
 document.addEventListener('DOMContentLoaded',()=>{
   // Só salvar a seleção quando o módulo da tela já carregou.
   window.addEventListener('pagehide',keep);
   document.addEventListener('visibilitychange',()=>{if(document.hidden)keep()});
   const syncBars=()=>{window.AndroidAlbum?.systemTheme?.(document.documentElement.classList.contains('dark'));Evolution.theme()};
   new MutationObserver(syncBars).observe(document.documentElement,{attributes:true,attributeFilter:['class']});syncBars();
   paint();makeBar();gestures();resume();
   const bulkNotice=sessionStorage.getItem('bulk70notice');if(bulkNotice){sessionStorage.removeItem('bulk70notice');notify(bulkNotice)}
   if(catalog){
     $('albumForm').addEventListener('input',storeBuilder);
     $('albumForm').addEventListener('change',storeBuilder);
     const b=action('Listas inteligentes',lists,'smart22');$('browseCatalog').after(b);
     window.refreshAlbums22=()=>{try{albums=loadAlbums().map(cleanAlbum)}catch{return};renderAlbums();const add=$('newAlbum'),draft=!!localStorage.getItem('draft22-new');add.setAttribute('aria-label',draft?'Retomar rascunho':'Novo álbum');add.querySelector('path').setAttribute('d',draft?'M4 20h5L21 8l-5-5L4 15zM13 6l5 5':'M5 12h14M12 5v14')};
     window.refreshAlbums22();
     if(location.hash==='#lists')lists();
     window.addEventListener('hashchange',()=>{

       if(location.hash==='#lists')lists();

     })
   }
   document.addEventListener('click',e=>{
     if(['peek22','detail'].includes(top()?.id)&&e.target.closest('.close,.hubHead button,#detail form button,#shade'))shrink()
   },true);
   let y=scrollY;window.addEventListener('scroll',()=>{if(Math.abs(scrollY-y)>14){document.body.classList.toggle('reading22',scrollY>160&&scrollY>y);y=scrollY}},{passive:true})
 });
 return {restoring:false,buzz,read,keep,resume,notify,inventory,undo,repeated,smart,smartTitle,lists,modes,caption,next,expand,peek,batch,storeBuilder,restoreBuilder,draftKey}
})();
