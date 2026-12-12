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
 // A bounded reserve is replenished on every real interaction and popstate.
 // Use the same semantic handler for the visible arrow and browser back.
 const marker='idrm180Guard', reserve=8;
 function arm(){try{
   let depth=Number(history.state?.[marker])||0;
   if(depth<0||depth>reserve)depth=0;
   for(let i=depth+1;i<=reserve;i++)history.pushState({[marker]:i},'',location.href);
 }catch(e){console.warn('IDRM: historial no disponible',e)}}
 function semanticBack(){arm();if(view==='home'&&!document.querySelector('#update106,#idrm-dialog142,#idrm-confirm,#minister-contact-overlay,#dialog112,#bible-action-overlay,#bible-locator,#locator-choice'))return;back();}
 window.idrmBack=semanticBack;
 document.addEventListener('click',arm,true);
 document.addEventListener('touchend',arm,{capture:true,passive:true});
 document.addEventListener('keydown',arm,true);
 window.addEventListener('pageshow',arm);
 window.addEventListener('popstate',semanticBack);
 arm();
 if(!('serviceWorker' in navigator))return;
 let previous=navigator.serviceWorker.controller,pending=false,reloading=false,registration;
 function safe(){if(!pending||reloading||document.hidden||view!=='home'||draft112||document.querySelector('.bible-action-overlay,#update106'))return;reloading=true;location.reload()}
 navigator.serviceWorker.addEventListener('controllerchange',()=>{const next=navigator.serviceWorker.controller;if(previous&&next&&next!==previous)pending=true;previous=next;safe()});
 new MutationObserver(safe).observe(document.body,{childList:true,subtree:true});
 async function check(){if(!navigator.onLine)return;try{registration=registration||await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});await registration.update()}catch(e){console.warn('IDRM: actualización pendiente',e)}safe()}
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});window.addEventListener('pageshow',check);window.addEventListener('online',check);check();
})();
