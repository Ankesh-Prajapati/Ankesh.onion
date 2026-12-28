// =====================================================================
// PHONE MODE - lock screen, home bar, recent apps, notification panel.
// Only acts while html.phone is set (see the <head> of index.html).
// =====================================================================
(function(){
  var root=document.documentElement;
  var still=matchMedia('(prefers-reduced-motion: reduce)');
  function el(id){return document.getElementById(id);}
  function has(c){return root.classList.contains(c);}
  function ico(d){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';}

  // ── home screen icons ──
  // On desktop these react to double click; on a phone one tap (or Enter) opens.
  var labels={};
  document.querySelectorAll('#desktopIcons .icon').forEach(function(ic,i){
    var code=ic.getAttribute('ondblclick');
    var name=/showIdCard/.test(code)?'idcard':/openBrowser/.test(code)?'browser':code.split("'")[1];
    var img=ic.querySelector('.icon-img');
    labels[name]=ic.querySelector('.icon-label').textContent;
    img.insertAdjacentHTML('beforeend',PHONE_ICONS(name));
    img.style.setProperty('--i',i);
    ic.tabIndex=0;ic.setAttribute('role','button');
    ic.addEventListener('click',function(e){if(isPhone())ic.ondblclick(e);});
    ic.addEventListener('keydown',function(e){if(e.key==='Enter')ic.ondblclick(e);});
  });

  // ── notifications ──
  var notes=[
    {i:'about',t:'Ankesh Prajapati',m:'Security Analyst, VAPT. 100+ engagements. Tap for my profile',app:'about'},
    {i:'projects',t:'Projects',m:'Security tools I built, live and open source',app:'projects'},
    {i:'contact',t:'Open to remote',m:'Say hello or grab my contact details',app:'contact'}
  ];
  function drawNotes(){
    [el('phNotes'),el('phLockNotes')].forEach(function(box,lock){
      box.textContent='';
      (lock?notes.slice(0,3):notes).forEach(function(n){
        var b=document.createElement(n.app?'button':'div');
        b.className='ph-note';
        b.innerHTML='<span class="ph-tile">'+PHONE_ICONS(n.i)+'</span><span><b></b><em></em></span><time>'+(n.at||'now')+'</time>';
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
    notes.unshift({i:i||'note',t:t,m:m});
    notes.length=Math.min(notes.length,8);
    drawNotes();
  };

  // ── drag helper ──
  // The element follows the finger; the click that ends a drag is swallowed.
  function drag(node,o){
    var x,y,on=false,moved=false,dy=0,v=0,ly,lt;
    node.addEventListener('pointerdown',function(e){
      if(!isPhone()||e.button)return;
      on=true;moved=false;dy=v=0;x=e.clientX;y=ly=e.clientY;lt=e.timeStamp;
      if(o.grab)node.setPointerCapture(e.pointerId); // thin bars: a mouse leaves them at once
    });
    node.addEventListener('pointermove',function(e){
      if(!on)return;
      dy=e.clientY-y;
      if(!moved){
        if(Math.abs(dy)<9||Math.abs(dy)<Math.abs(e.clientX-x))return;
        moved=true;
        try{node.setPointerCapture(e.pointerId);}catch(_){}
        if(o.start)o.start();
      }
      if(e.timeStamp>lt)v=(e.clientY-ly)/(e.timeStamp-lt);
      ly=e.clientY;lt=e.timeStamp;
      o.move(dy);
    });
    ['pointerup','pointercancel'].forEach(function(t){
      node.addEventListener(t,function(){if(on&&moved)o.end(dy,v);on=false;});
    });
    node.addEventListener('click',function(e){
      if(moved){moved=false;e.stopImmediatePropagation();e.preventDefault();}
    },true);
    if(o.tap)node.addEventListener('click',function(e){if(isPhone())o.tap(e);});
  }
  function follow(node,transform){node.style.transition='none';node.style.transform=transform;}
  function release(node){node.style.transition=node.style.transform=node.style.borderRadius='';}

  // ── lock screen ──
  var lock=el('phLock');
  function unlock(){release(lock);root.classList.remove('ph-locked');}
  window.phoneStart=function(){root.classList.remove('ph-boot');root.classList.add('ph-locked');}; // called once the boot screen is gone
  drag(lock,{
    move:function(dy){follow(lock,'translateY('+Math.min(0,dy)+'px)');},
    end:function(dy,v){if(dy<-90||v<-.4)unlock();else release(lock);},
    tap:unlock
  });

  // ── notification panel: only the top bar pulls it down ──
  var panel=el('phShade');
  function shade(on){
    release(panel);root.classList.remove('ph-pull');
    if(on&&(has('ph-locked')||!isPhone()))return;
    root.classList.toggle('ph-shade',on);
    if(on){drawTiles();arm();}
  }
  drag(el('taskbar'),{
    grab:true,
    start:function(){if(!has('ph-locked')){drawTiles();root.classList.add('ph-pull');}},
    move:function(dy){
      if(has('ph-locked'))return;
      follow(panel,'translateY('+Math.min(0,has('ph-shade')?dy:dy-innerHeight)+'px)');
    },
    end:function(dy,v){shade(has('ph-shade')?!(dy<-60||v<-.4):(dy>90||v>.4));},
    tap:function(){shade(!has('ph-shade'));}
  });
  panel.addEventListener('click',function(e){if(e.target===panel)shade(false);});
  // the panel scrolls, so an upward swipe closes it only once it is at its end
  var sy=null;
  panel.addEventListener('touchstart',function(e){
    sy=panel.scrollTop+panel.clientHeight>=panel.scrollHeight-2?e.touches[0].clientY:null;
  },{passive:true});
  panel.addEventListener('touchmove',function(e){if(sy!==null&&sy-e.touches[0].clientY>70)shade(false);},{passive:true});

  function drawTiles(){
    var light=has('light');
    var wall=WALLPAPER_STYLES.find(function(w){return w[0]===_bgStyle;});
    el('phDark').classList.toggle('on',!light);
    el('phDark').querySelector('small').textContent=light?'Off':'On';
    el('phWall').querySelector('small').textContent=wall?wall[1]:'';
  }
  [
    ['phDark','Dark mode','<path d="M21 12.8A9 9 0 1 1 11.200 3a7 7 0 0 0 9.800 9.800z"/>',function(){toggleUiMode();drawTiles();}],
    ['phWall','Wallpaper','<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-5-5L5 21"/>',function(){
      var i=WALLPAPER_STYLES.findIndex(function(w){return w[0]===_bgStyle;});
      setWallpaperStyle(WALLPAPER_STYLES[(i+1)%WALLPAPER_STYLES.length][0]);drawTiles();}],
    ['phFx','Season','<path d="M12 2v20M4 7l16 10M20 7L4 17"/>',function(){shade(false);playOccasion();},'Play effect'],
    ['phTheme','Colours','<circle cx="12" cy="12" r="9"/><path d="M12 3v18M12 8h8M12 16h8"/>',function(){shade(false);openWindow('wallpaper');},'Open theme'],
    ['phLockNow','Lock','<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',function(){goHome();window.phoneStart();},'Lock screen'],
    ['phRestart','Restart','<path d="M12 3v8M6.300 6.800a8 8 0 1 0 11.400 0"/>',function(){location.reload();},'Reboot phone']
  ].forEach(function(t){
    var b=document.createElement('button');
    b.type='button';b.id=t[0];
    b.innerHTML=ico(t[2])+'<span>'+t[1]+'<small>'+(t[4]||'')+'</small></span>';
    b.onclick=t[3];
    el('phTiles').appendChild(b);
  });
  el('phClear').onclick=function(){notes=[];drawNotes();};

  // ── running apps, newest first ──
  function running(){
    return Array.from(document.querySelectorAll('.window[id]')).filter(function(w){
      return w.style.display==='flex'&&!w.classList.contains('closing');
    }).sort(function(a,b){return b.style.zIndex-a.style.zIndex;});
  }
  function openApps(){return running().filter(function(w){return !w.classList.contains('minimized');});}
  function hide(w){release(w);setMinimized(w,w.dataset.win,true);}
  function goHome(){
    shade(false);recents(false);hideIdCard();
    if(document.activeElement)document.activeElement.blur(); // drops the keyboard
    openApps().forEach(hide);
  }
  // the back arrow leaves the app running, so it stays in recent apps
  document.addEventListener('click',function(e){
    var dot=isPhone()&&e.target.closest&&e.target.closest('.win-dot.close');
    if(!dot)return;
    e.stopPropagation();e.preventDefault();
    hide(dot.closest('.window'));
  },true);

  // ── recent apps: drag the home bar up and hold ──
  var rail=el('phRail');
  function preview(w){
    // a still copy of the app: no ids, no live frames, canvases copied by hand
    var c=w.cloneNode(true),from=w.querySelectorAll('canvas');
    c.classList.remove('minimized','focused');
    c.removeAttribute('id');c.removeAttribute('style');
    c.querySelectorAll('[id]').forEach(function(n){n.removeAttribute('id');});
    c.querySelectorAll('iframe').forEach(function(n){n.remove();});
    c.querySelectorAll('canvas').forEach(function(n,i){
      try{if(from[i].width)n.getContext('2d').drawImage(from[i],0,0);}catch(_){}
    });
    var box=document.createElement('div');
    box.className='rc-prev';box.inert=true;box.setAttribute('aria-hidden','true');
    box.appendChild(c);
    return box;
  }
  function card(w){
    var name=w.dataset.win,label=labels[name]||name,c=document.createElement('div');
    c.className='rc-card';
    c.innerHTML='<div class="rc-head"><span class="ph-tile">'+PHONE_ICONS(name)+'</span><b></b><button type="button" class="rc-x">✕</button></div><div class="rc-view"></div>';
    c.querySelector('b').textContent=label;
    c.querySelector('.rc-view').appendChild(preview(w));
    var open=document.createElement('button');
    open.type='button';open.className='rc-open';open.setAttribute('aria-label','Open '+label);
    open.onclick=function(){recents(false);openWindow(name);};
    c.querySelector('.rc-view').appendChild(open);
    var x=c.querySelector('.rc-x');
    x.setAttribute('aria-label','Close '+label);
    function kill(){
      closeWindow(name);
      c.style.transition='';c.style.transform='translateY(-110%)';c.style.opacity=0;
      setTimeout(function(){c.remove();emptyCheck();},still.matches?0:220);
    }
    x.onclick=kill;
    drag(c,{
      move:function(dy){follow(c,'translateY('+Math.min(0,dy)+'px)');},
      end:function(dy,v){if(dy<-110||v<-.5)kill();else release(c);}
    });
    return c;
  }
  function emptyCheck(){el('phRecents').classList.toggle('none',!rail.children.length);}
  function recents(on){
    if(on===has('ph-recents'))return;
    if(on){
      var list=running(),top=openApps()[0];
      rail.textContent='';
      list.forEach(function(w){rail.appendChild(card(w));});
      rail.scrollLeft=0;emptyCheck();
      if(top)openApps().forEach(hide);
      if(navigator.vibrate)navigator.vibrate(12);
      arm();
    }else setTimeout(function(){if(!has('ph-recents'))rail.textContent='';},300);
    root.classList.toggle('ph-recents',on);
  }
  el('phRcClear').onclick=function(){running().forEach(function(w){closeWindow(w.dataset.win);});recents(false);};
  el('phRecents').addEventListener('click',function(e){if(e.target===rail||e.target===this)recents(false);});

  var top,held,timer,anchor;
  drag(el('phHome'),{
    grab:true,
    start:function(){top=has('ph-shade')||has('ph-recents')?null:openApps()[0];held=false;anchor=0;},
    move:function(dy){
      if(held)return;
      var p=Math.min(1,Math.max(0,-dy/(innerHeight*.75)));
      if(top){follow(top,'translateY('+Math.min(0,dy*.35)+'px) scale('+(1-p*.55)+')');top.style.borderRadius='38px';}
      if(Math.abs(dy-anchor)>7){ // finger still travelling: restart the hold timer
        anchor=dy;clearTimeout(timer);
        if(dy<-55&&!has('ph-shade'))timer=setTimeout(function(){held=true;recents(true);},240);
      }
    },
    end:function(dy,v){
      clearTimeout(timer);
      if(held)return;
      if(dy<-40||v<-.3)goHome();else if(top)release(top);
    },
    tap:goHome
  });

  // One spare history entry while something is open, so the phone's own
  // back button leaves the app instead of the whole site.
  var armed=false;
  function arm(){if(!armed){armed=true;history.pushState({phone:1},'');}}
  addEventListener('popstate',function(){
    armed=false;
    if(!isPhone())return;
    var app=openApps()[0];
    if(has('ph-shade'))shade(false);
    else if(has('ph-recents'))recents(false);
    else if(el('idCardOverlay').classList.contains('show'))hideIdCard();
    else if(app)hide(app);
    if(openApps().length)arm();
  });
  window.phoneSync=function(){ // called whenever a window opens, closes or hides
    var on=openApps().length>0;
    root.classList.toggle('ph-app',on);
    if(on&&isPhone())arm();
  };
  document.addEventListener('keydown',function(e){if(e.key==='Escape'){shade(false);recents(false);}});

  // ── terminal widget: types a few true lines on a loop ──
  var LINES=[['whoami','ankesh, security analyst'],['cat role.txt','VAPT: web, api, network, mobile, cloud'],['wc -l reports/*','100+ assessments delivered'],['cat status','open to remote work']];
  var wi=0;
  function typeLine(){
    // only while the widget can be seen
    if(!isPhone()||document.hidden||['ph-boot','ph-locked','ph-app','ph-shade','ph-recents'].some(has))return setTimeout(typeLine,1000);
    var cmd=el('phCmd'),res=el('phRes'),l=LINES[wi++%LINES.length],n=0;
    res.textContent='';
    if(still.matches){cmd.textContent=l[0];res.textContent=l[1];return;}
    (function step(){
      cmd.textContent=l[0].slice(0,n);
      if(n++<l[0].length)return setTimeout(step,70);
      setTimeout(function(){res.textContent=l[1];},260);
      setTimeout(typeLine,4200);
    })();
  }
  el('phTerm').onclick=function(){openWindow('terminal');};
  typeLine();

  // ── clocks ──
  var shown='';
  function tick(){
    var d=new Date();
    var t=d.getHours()+':'+String(d.getMinutes()).padStart(2,'0');
    var day=d.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'});
    if(t+day===shown)return;
    shown=t+day;
    el('phTime').textContent=t;
    document.querySelectorAll('.ph-clock').forEach(function(n){n.textContent=t;});
    document.querySelectorAll('.ph-date').forEach(function(n){n.textContent=day;});
  }
  tick();setInterval(tick,1000);
  drawNotes();
})();
