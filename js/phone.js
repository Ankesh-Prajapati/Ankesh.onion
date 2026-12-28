// =====================================================================
// PHONE MODE - lock screen, home bar, notification panel, back button.
// Only acts while html.phone is set (see the <head> of index.html).
// =====================================================================
(function(){
  var root=document.documentElement;
  function el(id){return document.getElementById(id);}
  function has(c){return root.classList.contains(c);}
  function ico(d){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';}

  // ── notifications ──
  var notes=[
    {i:'👤',t:'Ankesh Prajapati',m:'Security Analyst, VAPT. 100+ engagements. Tap for my profile',app:'about'},
    {i:'🛡️',t:'Projects',m:'Security tools I built, live and open source',app:'projects'},
    {i:'📡',t:'Open to remote',m:'Say hello or grab my contact details',app:'contact'}
  ];
  function drawNotes(){
    [el('phNotes'),el('phLockNotes')].forEach(function(box,lock){
      box.textContent='';
      (lock?notes.slice(0,3):notes).forEach(function(n){
        var b=document.createElement(n.app?'button':'div');
        b.className='ph-note';
        b.innerHTML='<span aria-hidden="true"></span><span><b></b><em></em></span>';
        b.firstChild.textContent=n.i;
        b.querySelector('b').textContent=n.t;
        b.querySelector('em').textContent=n.m;
        if(n.app)b.onclick=function(e){e.stopPropagation();unlock();shade(false);openWindow(n.app);};
        box.appendChild(b);
      });
    });
    if(!notes.length)el('phNotes').innerHTML='<div class="ph-none">No notifications</div>';
    el('phClear').style.visibility=notes.length?'':'hidden';
  }
  window.phoneNotify=function(t,m,i){
    notes=notes.filter(function(n){return n.t!==t;});
    notes.unshift({i:i||'⚡',t:t,m:m});
    notes.length=Math.min(notes.length,8);
    drawNotes();
  };

  // ── lock screen ──
  function unlock(){root.classList.remove('ph-locked');}
  window.phoneStart=function(){root.classList.add('ph-locked');}; // called once the boot screen is gone

  // ── notification panel ──
  function shade(on){
    if(on&&(has('ph-locked')||!isPhone()))return;
    root.classList.toggle('ph-shade',on);
    if(on){drawTiles();arm();}
  }
  function drawTiles(){
    var light=has('light');
    var wall=WALLPAPER_STYLES.find(function(w){return w[0]===_bgStyle;});
    el('phDark').classList.toggle('on',!light);
    el('phDark').querySelector('small').textContent=light?'Off':'On';
    el('phWall').querySelector('small').textContent=wall?wall[1]:'';
  }
  var TILES=[
    ['phDark','Dark mode','<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',function(){toggleUiMode();drawTiles();}],
    ['phWall','Wallpaper','<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-5-5L5 21"/>',function(){
      var i=WALLPAPER_STYLES.findIndex(function(w){return w[0]===_bgStyle;});
      setWallpaperStyle(WALLPAPER_STYLES[(i+1)%WALLPAPER_STYLES.length][0]);drawTiles();}],
    ['phFx','Season','<path d="M12 2v20M4 7l16 10M20 7L4 17"/>',function(){shade(false);playOccasion();},'Play effect'],
    ['phTheme','Colours','<circle cx="12" cy="12" r="9"/><path d="M12 3v18M12 8h8M12 16h8"/>',function(){shade(false);openWindow('wallpaper');},'Open theme'],
    ['phLockNow','Lock','<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',function(){goHome();window.phoneStart();},'Lock screen'],
    ['phRestart','Restart','<path d="M12 3v8M6.3 6.8a8 8 0 1 0 11.4 0"/>',function(){location.reload();},'Reboot phone']
  ];
  TILES.forEach(function(t){
    var b=document.createElement('button');
    b.type='button';b.id=t[0];
    b.innerHTML=ico(t[2])+'<span>'+t[1]+'<small>'+(t[4]||'')+'</small></span>';
    b.onclick=t[3];
    el('phTiles').appendChild(b);
  });
  el('phClear').onclick=function(){notes=[];drawNotes();};

  // ── home and back ──
  function openApps(){
    return Array.from(document.querySelectorAll('.window')).filter(function(w){
      return w.style.display==='flex'&&!w.classList.contains('minimized')&&!w.classList.contains('closing');
    });
  }
  function goHome(){
    shade(false);hideIdCard();
    if(document.activeElement)document.activeElement.blur(); // drops the keyboard
    openApps().forEach(function(w){setMinimized(w,w.dataset.win,true);});
  }
  // One spare history entry while something is open, so the phone's own
  // back button leaves the app instead of the whole site.
  var armed=false;
  function arm(){if(!armed){armed=true;history.pushState({phone:1},'');}}
  addEventListener('popstate',function(){
    armed=false;
    if(!isPhone())return;
    if(has('ph-shade'))shade(false);
    else if(el('idCardOverlay').classList.contains('show'))hideIdCard();
    else{
      var top=openApps().sort(function(a,b){return b.style.zIndex-a.style.zIndex;})[0];
      if(top)closeWindow(top.dataset.win);
    }
    if(openApps().length)arm();
  });
  window.phoneSync=function(){ // called whenever a window opens, closes or hides
    var on=openApps().length>0;
    root.classList.toggle('ph-app',on);
    if(on&&isPhone())arm();
  };

  // ── gestures ──
  // cb gets 'up', 'down' or 'tap'; the click after a swipe is swallowed
  function swipe(node,cb){
    var x,y,swiped=false;
    node.addEventListener('pointerdown',function(e){x=e.clientX;y=e.clientY;swiped=false;});
    node.addEventListener('pointermove',function(e){
      if(y===undefined||swiped||!isPhone())return;
      var dy=e.clientY-y;
      if(Math.abs(dy)>26&&Math.abs(dy)>Math.abs(e.clientX-x)){swiped=true;cb(dy<0?'up':'down');}
    });
    ['pointerup','pointercancel'].forEach(function(t){addEventListener(t,function(){y=undefined;});});
    node.addEventListener('click',function(e){
      if(swiped){swiped=false;e.stopPropagation();e.preventDefault();}
    },true);
    node.addEventListener('click',function(){if(isPhone())cb('tap');});
  }
  swipe(el('phLock'),function(d){if(d!=='down')unlock();});
  swipe(el('phHome'),function(d){if(d!=='down')goHome();});
  swipe(el('taskbar'),function(d){if(d==='tap')shade(!has('ph-shade'));else shade(d==='down');});
  swipe(el('desktop'),function(d){if(d==='down')shade(true);});
  swipe(el('phShade').querySelector('.ph-head'),function(d){if(d==='up')shade(false);});
  // the panel scrolls, so it closes on an upward swipe only when already at its end
  var sy;
  el('phShade').addEventListener('touchstart',function(e){
    var s=el('phShade');
    sy=s.scrollTop+s.clientHeight>=s.scrollHeight-2?e.touches[0].clientY:null;
  },{passive:true});
  el('phShade').addEventListener('touchmove',function(e){if(sy!==null&&sy-e.touches[0].clientY>70)shade(false);},{passive:true});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')shade(false);});

  // icons react to double click on desktop: on a phone one click (or Enter) is enough
  document.querySelectorAll('#desktopIcons .icon').forEach(function(ic){
    ic.tabIndex=0;ic.setAttribute('role','button');
    ic.addEventListener('click',function(e){if(isPhone())ic.ondblclick(e);});
    ic.addEventListener('keydown',function(e){if(e.key==='Enter')ic.ondblclick(e);});
  });

  // ── clocks ──
  function tick(){
    var d=new Date();
    var t=d.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',hour12:false});
    var day=d.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'});
    el('phTime').textContent=t;
    document.querySelectorAll('.ph-clock').forEach(function(n){n.textContent=t;});
    document.querySelectorAll('.ph-date').forEach(function(n){n.textContent=day;});
  }
  tick();setInterval(tick,1000);
  drawNotes();
})();
