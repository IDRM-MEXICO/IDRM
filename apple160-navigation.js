/* Visible back control for iOS, semantic navigation, and safe web updates. */
(()=>{
 const app=document.getElementById('app');
 function syncBack(){if(view==='home')return;const h=app.querySelector('.bible-header,.song-category-header,.song-reading-header,.notes-header');if(!h||h.querySelector('.apple-back'))return;const b=document.createElement('button');b.className='apple-back';b.type='button';b.textContent='‹';b.setAttribute('aria-label','Atrás');b.onclick=()=>window.idrmBack();const spacer=h.querySelector('.bible-header-spacer,.song-header-spacer');if(spacer)spacer.replaceWith(b);else h.prepend(b);}
 new MutationObserver(syncBack).observe(app,{childList:true,subtree:true});syncBack();
 // Maintain a browser history entry while inside the app. The actual semantic
 // back handler from Android knows about drafts, search, overlays and reading.
 // Keep a sentinel above the original page, independent of the current view.
 // Re-arm synchronously before semantic navigation, including same-view dialogs.
 const back=idrmBack;
 const marker='idrm179Guard';
 function arm(){try{if(history.state?.[marker]!==true)history.pushState({[marker]:true},'',location.href)}catch(e){console.warn('IDRM: historial no disponible',e)}}
 // A trusted interaction also establishes the guard on Safari installations.
 document.addEventListener('click',arm,true);
 document.addEventListener('touchstart',arm,{capture:true,passive:true});
 new MutationObserver(arm).observe(app,{childList:true});
 window.addEventListener('pageshow',arm);
 window.addEventListener('popstate',()=>{arm();back()});
 arm();
 if(!('serviceWorker' in navigator))return;
 let previous=navigator.serviceWorker.controller,pending=false,reloading=false,registration;
 function safe(){if(!pending||reloading||document.hidden||view!=='home'||draft112||document.querySelector('.bible-action-overlay,#update106'))return;reloading=true;location.reload()}
 navigator.serviceWorker.addEventListener('controllerchange',()=>{const next=navigator.serviceWorker.controller;if(previous&&next&&next!==previous)pending=true;previous=next;safe()});
 new MutationObserver(safe).observe(document.body,{childList:true,subtree:true});
 async function check(){if(!navigator.onLine)return;try{registration=registration||await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});await registration.update()}catch(e){console.warn('IDRM: actualización pendiente',e)}safe()}
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});window.addEventListener('pageshow',check);window.addEventListener('online',check);check();
})();
