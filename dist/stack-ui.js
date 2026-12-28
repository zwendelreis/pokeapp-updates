if(!document.documentElement.id)document.documentElement.id="stackRoot";
window.addEventListener('DOMContentLoaded',()=>setTimeout(()=>{
 const $=s=>document.querySelector(s);
 function menu(parent,label,items){
  const b=Hub.action('',()=>{
   const d=Hub.sheet(label);
   for(const [text,target] of items()){
    if(!target||target.hidden)continue;
    d.append(Hub.action(text,()=>{d.close();target.click()}))
   }
  },'options72');
  b.setAttribute('aria-label',label);b.textContent='•••';parent.append(b)
 }
 const first=$('#firstAlbum');
 if(first){
  const intro=Hub.el('div',undefined,'intro72');
  intro.innerHTML='<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/></svg><h2>Seu primeiro álbum</h2><p>Organize por Pokémon ou coleção.</p>';
  first.before(intro);first.textContent='+ Criar álbum';
  const sync=()=>{intro.hidden=first.hidden;$('#newAlbum').classList.toggle('hide72',!first.hidden&&!localStorage.getItem('draft22-new'))};
  new MutationObserver(sync).observe(first,{attributes:true,attributeFilter:['hidden']});sync();
  const tools=$('#builder .tools');
  if(tools){
    const filter=tools.querySelector('[data-sheet=catalogFilters]');
    const more=tools.previousElementSibling;
    if(more?.matches(".chips23")){
     more.classList.add('extra72');
     menu(tools,'Mais opções de busca',()=>[...more.querySelectorAll('button')].map(b=>[b.textContent.replace('☆','').trim(),b]))
    }
    if(filter)filter.setAttribute('aria-label','Filtros')
  }
 }
 if(document.body.classList.contains('wishlist35')){
  const head=$('.header-inner'),tabs=$('.tabs');
  if(!head||!tabs)return;
  const name=Hub.el('h1','Desejos','title72');
  head.prepend(name);
  menu(head,'Opções dos desejos',()=>[
   ['Selecionar cartas',$('#batchShareToggle')],['Ver resumo',head.querySelector('[data-icon=summary]')],['Ordenar',$('.searchRow [data-sheet=sorting]')],
   ...Array.from(tabs.querySelectorAll('button')).slice(0,3).map(t=>[t.textContent+(t.getAttribute('aria-pressed')==='true'?' ✓':''),t]),
   ['Opções do fichário',$('#layoutBtn')],['Ajustes',head.querySelector('.gear23')],['Álbuns',$('#personalTab')]
  ]);
  document.body.classList.add('compact72')
 }
},0))
