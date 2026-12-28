// Apresentação compartilhada. Os controles continuam vinculados ao inventário.
const Prisma35=(()=>{
 const $=id=>document.getElementById(id);
 let syncWish=()=>{};
 function grid(){
    if(!document.body.classList.contains('list35'))return;
    Hub.prefs.gridWish35=true;syncWish();Hub.save()
 }
 function mount(){
   document.documentElement.classList.add('prisma35');
   if($('shelfHome')){
     const caption=$('shelfHome').querySelector('h1');
     caption.textContent='Meus álbuns';caption.classList.add('brand35');

     const top=$('shelfHome').querySelector('.screenTitle');
     top.after($('newAlbum').closest('.screenTitle'));
     $('catalogSearch').setAttribute('aria-label','Buscar por nome, número ou ilustrador');
     const sections=$('albums');
     const update=()=>{
       const nodes=sections.querySelectorAll('article');
       nodes.forEach((item,i)=>item.classList.toggle('compact35',(item.dataset.size38==='2'||(item.dataset.size38!=='1'&&i>0))&&!sections.classList.contains('stand23')));
     };
     new MutationObserver(update).observe(sections,{childList:true,attributes:true,attributeFilter:['class']});update()
   }
   if($('layoutBtn')&&Desk.view==='wanted'){
      document.body.classList.add('wishlist35');
      const toggle=Hub.action('',()=>{
         Hub.prefs.gridWish35=!Hub.prefs.gridWish35;Hub.save();sync();renderCards()
      },'wishlistToggle35');
      function sync(){
         const list=!Hub.prefs.gridWish35;document.body.classList.toggle('list35',list);
         toggle.textContent=list?'Ver em grade':'Ver em lista'
      }
      const previous=$('pageTop').previousElementSibling;
      const row=Hub.el('div','','wishTools35');$('pageTop').before(row);
      if(previous?.tagName==='BUTTON'&&previous.textContent.includes('prioridade'))row.append(previous);
      row.append(toggle);syncWish=sync;sync()
    }
 }
 window.addEventListener('DOMContentLoaded',mount,{once:true});
 return {grid,version:'6.11.0'}
})();
