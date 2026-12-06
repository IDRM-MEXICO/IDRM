/* Visible back control for iOS, semantic navigation, and safe web updates. */
(()=>{
 const app=document.getElementById('app');
 function syncBack(){if(view==='home')return;const h=app.querySelector('.bible-header,.song-category-header,.song-reading-header,.notes-header');if(!h||h.querySelector('.apple-back'))return;const b=document.createElement('button');b.className='apple-back';b.type='button';b.textContent='‹';b.setAttribute('aria-label','Atrás');b.onclick=()=>window.idrmBack();const spacer=h.querySelector('.bible-header-spacer,.song-header-spacer');if(spacer)spacer.replaceWith(b);else h.prepend(b);}
 new MutationObserver(syncBack).observe(app,{childList:true,subtree:true});syncBack();
 // Maintain a browser history entry while inside the app. The actual semantic
 // back handler from Android knows about drafts, search, overlays and reading.
 const back=idrmBack;let routeKey='',armed=false;
 function key(){return [view,view==='category'||view==='song'||view==='index'?cat:'',view==='bible-book'?bibleBook:''].join(':')}
 function sync(){const k=key();if(k===routeKey)return;routeKey=k;if(view!=='home'&&!armed){try{history.pushState({idrm160:true},'',location.href);armed=true}catch(e){}}}
 new MutationObserver(sync).observe(app,{childList:true});sync();
 window.addEventListener('popstate',()=>{armed=false;if(view!=='home'||document.querySelector('.bible-action-overlay')){back();routeKey='';sync()}});
 if(!('serviceWorker' in navigator))return;
 let previous=navigator.serviceWorker.controller,pending=false,reloading=false,registration;
 function safe(){if(!pending||reloading||document.hidden||view!=='home'||draft112||document.querySelector('.bible-action-overlay,#update106'))return;reloading=true;location.reload()}
 navigator.serviceWorker.addEventListener('controllerchange',()=>{const next=navigator.serviceWorker.controller;if(previous&&next&&next!==previous)pending=true;previous=next;safe()});
 new MutationObserver(safe).observe(document.body,{childList:true,subtree:true});
 async function check(){if(!navigator.onLine)return;try{registration=registration||await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});await registration.update()}catch(e){console.warn('IDRM: actualización pendiente',e)}safe()}
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});window.addEventListener('pageshow',check);window.addEventListener('online',check);check();
})();
