/* Visible back control for iOS, semantic navigation, and safe web updates. */
(()=>{
 const app=document.getElementById('app');
 function syncBack(){if(view==='home')return;const h=app.querySelector('.bible-header,.song-category-header,.song-reading-header,.notes-header');if(!h||h.querySelector('.apple-back'))return;const b=document.createElement('button');b.className='apple-back';b.type='button';b.textContent='‹';b.setAttribute('aria-label','Atrás');b.onclick=()=>window.idrmBack();const spacer=h.querySelector('.bible-header-spacer,.song-header-spacer');if(spacer)spacer.replaceWith(b);else h.prepend(b);}
 new MutationObserver(syncBack).observe(app,{childList:true,subtree:true});syncBack();
 // Real navigation entries, created during user interaction, not a reserve.
 const back=idrmBack, key='idrm181', overlayIds=['update106','locator-choice','bible-locator','idrm-dialog142','idrm-confirm','minister-contact-overlay','bible-action-overlay','dialog112'];
 const signature=()=>JSON.stringify([view,view==='song'||view==='category'||view==='index'||view==='favorites'?cat:null,view==='bible-read'||view==='bible-book'||view==='bible-verse-menu'?bibleBook:null,view==='bible-read'?bibleChapter:null,overlayIds.filter(id=>document.getElementById(id))]);
 let stack=[signature()], index=0, active=false, navPending=false, handling=false;
 function write(push,i){try{history[push?'pushState':'replaceState']({...history.state,[key]:i},'',location.href);return true}catch(e){return false}}
 if('scrollRestoration' in history)history.scrollRestoration='manual';
 write(false,0);
 function activate(){if(active)return;active=true; // one root entry, made after a genuine user action
   if(write(true,1)){stack.push(signature());index=1;}}
 function reconcile(){if(!active||handling||navPending)return;const next=signature();if(next===stack[index])return;
   // Internal arrows already changed the screen: consume the matching entry.
   let prior=-1;for(let i=index-1;i>=1;i--)if(stack[i]===next){prior=i;break;}
   if(prior>=1){navPending=true;history.go(prior-index);return;}
   if(write(true,index+1)){stack=stack.slice(0,index+1);stack.push(next);index++;}}
 function semantic(){if(view==='home'&&!overlayIds.some(id=>document.getElementById(id)))return;back();}
 window.idrmBack=()=>{activate();semantic();reconcile();};
 // Capture genuine interactions before the app changes its screen. The observer
 // also covers asynchronous transitions and overlays without changing their UI.
 for(const type of ['click','pointerup','keydown','touchend'])document.addEventListener(type,()=>{activate();queueMicrotask(reconcile)},{capture:true,passive:true});
 new MutationObserver(reconcile).observe(document.body,{childList:true,subtree:true});
 window.addEventListener('popstate',e=>{const target=e.state?.[key];handling=true;
   try{if(navPending){navPending=false;index=Number.isInteger(target)?target:0;stack=stack.slice(0,index+1);stack[index]=signature();return;}
     semantic();index=Number.isInteger(target)?target:0;stack=stack.slice(0,index+1);stack[index]=signature();
     if(index===0){if(write(true,1)){index=1;stack.push(signature());}}
     else write(false,index);
   }finally{handling=false;}});
 // Existing autosave persists notes; do not re-render on resume or rotation.
 function save(){try{autosave118()}catch(e){console.warn('IDRM: guardado pendiente',e)}}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});window.addEventListener('pagehide',save);
 if(!('serviceWorker' in navigator))return;
 const VERSION=186;
 let pending=false,reloading=false,registration,checking=false;
 function safe(){if(!pending||reloading||document.hidden||view!=='home'||document.querySelector('.bible-action-overlay,#update106,#idrm-dialog142,#idrm-confirm'))return;save();reloading=true;location.reload()}
 function inspect(){const controller=navigator.serviceWorker.controller;if(!controller)return;const channel=new MessageChannel();const timer=setTimeout(()=>channel.port1.close(),3000);channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();if(Number(e.data?.version)>VERSION){pending=true;safe()}};controller.postMessage({type:'IDRM_VERSION'},[channel.port2]);}
 navigator.serviceWorker.addEventListener('controllerchange',()=>{pending=true;safe();inspect()});
 new MutationObserver(safe).observe(document.body,{childList:true,subtree:true});
 async function check(){if(checking||!navigator.onLine)return;checking=true;try{registration=registration||await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});await registration.update();inspect()}catch(e){console.warn('IDRM: actualización pendiente',e)}finally{checking=false;safe()}}
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});window.addEventListener('pageshow',check);window.addEventListener('online',check);window.addEventListener('focus',check);setInterval(()=>{if(!document.hidden)check()},60000);check();
})();
