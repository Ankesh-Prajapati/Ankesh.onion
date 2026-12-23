// ═════════════════════════════════════════════════════════════════
// SEASONS & FESTIVALS - a ~10 second effect after boot, picked by date.
// Nothing persists: the canvas removes itself when the show ends.
// Replay from the tray icon; preview any with ?fx=diwali or the
// terminal command `celebrate diwali`.
// ═════════════════════════════════════════════════════════════════
(function(){
// ponytail: lunar festival dates are hardcoded; add the next years before 2029
var LUNAR={
  diwali:['2026-11-08','2027-10-29','2028-10-17'],
  holi:['2026-03-04','2027-03-22','2028-03-11']
};
function nearLunar(id,today,before,after){
  return LUNAR[id].some(function(s){
    var p=s.split('-'),diff=Math.round((today-new Date(+p[0],p[1]-1,+p[2]))/864e5);
    return diff>=-before&&diff<=after;
  });
}
var OCCASIONS=[
  {id:'newyear',fx:'fireworks',icon:'🎆',msg:function(d){return 'Happy New Year '+(d.getMonth()===11?d.getFullYear()+1:d.getFullYear());},on:function(m,d){return (m===12&&d===31)||(m===1&&d<=2);}},
  {id:'uttarayan',fx:'kites',icon:'🪁',msg:'Happy Uttarayan',on:function(m,d){return m===1&&d>=13&&d<=15;}},
  {id:'republic',fx:'tricolor',icon:'🇮🇳',msg:'Happy Republic Day',on:function(m,d){return m===1&&d===26;}},
  {id:'valentine',fx:'hearts',icon:'💘',msg:'Happy Valentine\'s Day',on:function(m,d){return m===2&&d===14;}},
  {id:'holi',fx:'holi',icon:'🎨',msg:'Happy Holi',on:function(m,d,t){return nearLunar('holi',t,1,0);}},
  {id:'independence',fx:'tricolor',icon:'🇮🇳',msg:'Happy Independence Day',on:function(m,d){return m===8&&d===15;}},
  {id:'halloween',fx:'bats',icon:'🎃',msg:'Happy Halloween',on:function(m,d){return m===10&&d===31;}},
  {id:'diwali',fx:'diwali',icon:'🪔',msg:'Happy Diwali',on:function(m,d,t){return nearLunar('diwali',t,2,1);}},
  {id:'christmas',fx:'snow',icon:'🎄',msg:'Merry Christmas',on:function(m,d){return m===12&&d>=20&&d<=26;}},
  // seasons (India) when no festival is on
  {id:'winter',fx:'snow',icon:'❄️',msg:'Winter mode on',on:function(m){return m===12||m<=2;}},
  {id:'spring',fx:'petals',icon:'🌸',msg:'Spring is here',on:function(m){return m>=3&&m<=5;}},
  {id:'monsoon',fx:'rain',icon:'🌧️',msg:'Monsoon season',on:function(m){return m>=6&&m<=9;}},
  {id:'autumn',fx:'leaves',icon:'🍂',msg:'Autumn on Ankesh-OS',on:function(){return true;}}
];
function pick(id){
  if(id)return OCCASIONS.filter(function(o){return o.id===id||o.fx===id;})[0];
  var n=new Date(),t=new Date(n.getFullYear(),n.getMonth(),n.getDate());
  return OCCASIONS.filter(function(o){return o.on(t.getMonth()+1,t.getDate(),t);})[0];
}

// ── effects ──
function rnd(a,b){return a+Math.random()*(b-a);}
function any(a){return a[Math.floor(Math.random()*a.length)];}
var light=function(){return document.documentElement.classList.contains('light');};
function burst(add,x,y,colors,n,speed,opt){
  var c=any(colors);
  for(var i=0;i<n;i++){
    var a=Math.random()*6.28,s=speed*rnd(.35,1);
    add({x:x,y:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,g:opt.g,drag:opt.drag,life:rnd(opt.life*.7,opt.life),r:rnd(opt.r[0],opt.r[1]),
      color:opt.multi?any(colors):c,kind:opt.kind||'spark'});
  }
}
var FX={
  snow:{rate:38,pile:true,prefill:90,spawn:function(W){return {x:rnd(-20,W),y:-8,vx:rnd(4,14),vy:rnd(75,135),r:rnd(.8,2.2),sw:rnd(0,6.28),swA:rnd(8,22),kind:'flake'};}},
  rain:{rate:110,spawn:function(W){return {x:rnd(0,W+150),y:-30,vx:-110,vy:rnd(750,950),len:rnd(12,22),kind:'drop'};}},
  leaves:{rate:5,spawn:function(W){return {x:rnd(0,W),y:-20,vx:rnd(-10,20),vy:rnd(40,75),sw:rnd(0,6.28),swA:rnd(30,60),rot:rnd(0,6.28),vr:rnd(-2,2),r:rnd(6,10),color:any(['#e8711c','#c2410c','#f59e0b','#b45309','#dc2626']),kind:'leaf'};}},
  petals:{rate:9,spawn:function(W){return {x:rnd(-40,W),y:-10,vx:rnd(15,35),vy:rnd(35,60),sw:rnd(0,6.28),swA:rnd(20,40),rot:rnd(0,6.28),vr:rnd(-3,3),r:rnd(3,6),color:any(['#f9a8d4','#fbcfe8','#f472b6','#fce7f3']),kind:'leaf'};}},
  hearts:{rate:9,spawn:function(W){return {x:rnd(0,W),y:-16,vx:0,vy:rnd(40,80),sw:rnd(0,6.28),swA:rnd(15,30),rot:rnd(-.4,.4),vr:rnd(-.6,.6),r:rnd(6,12),color:any(['#ff4d6d','#ff8fab','#e11d48','#fb7185']),kind:'heart'};}},
  confetti:{rate:45,spawn:function(W){return {x:rnd(0,W),y:-10,vx:rnd(-30,30),vy:rnd(90,160),rot:rnd(0,6.28),vr:rnd(-8,8),r:rnd(3,5),color:any(['#00ff9d','#ff3355','#febc2e','#58a6ff','#c084fc']),kind:'paper'};}},
  tricolor:{rate:45,spawn:function(W){return {x:rnd(0,W),y:-10,vx:rnd(-30,30),vy:rnd(90,160),rot:rnd(0,6.28),vr:rnd(-8,8),r:rnd(3,5),color:any(['#FF9933','#FF9933','#ffffff','#138808','#138808','#000080']),kind:'paper'};}},
  bats:{rate:3.2,spawn:function(W,H){var l=Math.random()<.5;return {x:l?-40:W+40,y:rnd(H*.08,H*.6),vx:(l?1:-1)*rnd(150,260),vy:rnd(-20,20),sw:rnd(0,6.28),swA:rnd(20,40),r:rnd(10,17),flap:rnd(0,6.28),kind:'bat'};}},
  kites:{rate:1.4,spawn:function(W,H){return {x:rnd(-30,W*.6),y:rnd(H*.55,H),vx:rnd(35,70),vy:rnd(-55,-30),sw:rnd(0,6.28),swA:rnd(25,45),r:rnd(14,22),rot:rnd(-.3,.3),color:any(['#ef4444','#f59e0b','#22c55e','#3b82f6','#a855f7','#ec4899']),kind:'kite'};}},
  fireworks:{rate:1.8,glow:true,colors:['#ff3355','#00ff9d','#58a6ff','#febc2e','#c084fc','#ffffff'],spawn:rocket},
  diwali:{rate:2.2,glow:true,colors:['#ffd166','#ffb703','#fb8500','#ffe8a3','#ff6b35'],spawn:rocket},
  holi:{rate:2.6,spawn:function(W,H,add){
    burst(add,rnd(W*.1,W*.9),rnd(H*.15,H*.75),['#ff3d9a','#ffd400','#22c55e','#2f80ed','#a855f7','#ff7a00'],46,260,{g:30,drag:2.2,life:2.2,r:[4,13],kind:'puff'});
    return null;}}
};
function rocket(W,H){return {x:rnd(W*.1,W*.9),y:H,vx:rnd(-30,30),vy:-rnd(H*.85,H*1.15),g:H*.6,kind:'rocket',fx:this};}

function drawP(ctx,p,t){
  ctx.fillStyle=p.color||'#fff';
  switch(p.kind){
    case 'flake':ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.28);
      if(light()){ctx.fillStyle='#ffffff';ctx.fill();ctx.strokeStyle='rgba(90,120,150,.55)';ctx.lineWidth=.8;ctx.stroke();}
      else{ctx.fillStyle='rgba(255,255,255,.9)';ctx.fill();}break;
    case 'drop':ctx.strokeStyle=light()?'rgba(40,90,150,.45)':'rgba(170,200,255,.55)';ctx.lineWidth=1.2;ctx.beginPath();
      ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+p.vx*p.len/p.vy,p.y-p.len);ctx.stroke();break;
    case 'leaf':ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.scale(1,Math.abs(Math.cos(p.rot*1.7))*.6+.4);
      ctx.beginPath();ctx.ellipse(0,0,p.r,p.r*.45,0,0,6.28);ctx.fill();ctx.restore();break;
    case 'heart':ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);var s=p.r/10;ctx.scale(s,s);ctx.beginPath();
      ctx.moveTo(0,4);ctx.bezierCurveTo(-10,-4,-6,-12,0,-6);ctx.bezierCurveTo(6,-12,10,-4,0,4);ctx.fill();ctx.restore();break;
    case 'paper':ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.scale(1,Math.cos(p.rot*2));ctx.fillRect(-p.r,-p.r*.6,p.r*2,p.r*1.2);ctx.restore();break;
    case 'bat':var f=Math.sin(t*16+p.flap),r=p.r,up=-f*r*.7;ctx.save();ctx.translate(p.x,p.y);if(p.vx<0)ctx.scale(-1,1);
      ctx.fillStyle=light()?'#2b1a33':'#1c0f26';ctx.shadowColor='rgba(255,140,26,.75)';ctx.shadowBlur=6;ctx.beginPath();ctx.moveTo(0,-r*.2);
      for(var sd=-1;sd<=1;sd+=2){ // each wing: arched top edge to the tip, scalloped trailing edge back to the body
        ctx.quadraticCurveTo(sd*r*.9,-r*.55+up*.6,sd*r*1.9,up-r*.15);
        ctx.quadraticCurveTo(sd*r*1.5,r*.05+up*.3,sd*r*1.25,r*.15+up*.2);
        ctx.quadraticCurveTo(sd*r*.95,-r*.05+up*.2,sd*r*.7,r*.2+up*.1);
        ctx.quadraticCurveTo(sd*r*.4,0,0,r*.25);
        if(sd<0)ctx.moveTo(0,-r*.2);
      }
      ctx.fill();ctx.beginPath();ctx.ellipse(0,0,r*.2,r*.32,0,0,6.28);ctx.fill();
      ctx.beginPath();ctx.moveTo(-r*.16,-r*.25);ctx.lineTo(-r*.1,-r*.48);ctx.lineTo(-r*.02,-r*.28);ctx.lineTo(r*.02,-r*.28);ctx.lineTo(r*.1,-r*.48);ctx.lineTo(r*.16,-r*.25);ctx.fill();ctx.restore();break;
    case 'kite':ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot+Math.sin(t*2+p.sw)*.15);var r=p.r;
      ctx.beginPath();ctx.moveTo(0,-r);ctx.lineTo(r*.75,0);ctx.lineTo(0,r*.9);ctx.lineTo(-r*.75,0);ctx.closePath();ctx.fill();
      ctx.strokeStyle='rgba(0,0,0,.35)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,-r);ctx.lineTo(0,r*.9);ctx.moveTo(-r*.75,0);ctx.quadraticCurveTo(0,-r*.35,r*.75,0);ctx.stroke();
      ctx.strokeStyle=light()?'rgba(60,60,60,.45)':'rgba(255,255,255,.35)';ctx.beginPath();ctx.moveTo(0,r*.9);
      for(var k=1;k<=6;k++)ctx.lineTo(Math.sin(t*5+k+p.sw)*4,r*.9+k*6);ctx.stroke();ctx.restore();break;
    case 'rocket':ctx.fillStyle='#ffe8a3';ctx.beginPath();ctx.arc(p.x,p.y,1.8,0,6.28);ctx.fill();break;
    case 'puff':ctx.globalAlpha*=Math.min(1,p.life/p.max)*.55;ctx.beginPath();ctx.arc(p.x,p.y,p.r*(1.6-p.life/p.max*.6),0,6.28);ctx.fill();break;
    default:ctx.globalAlpha*=Math.min(1,p.life/p.max);ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.28);ctx.fill();
  }
}

// ── player ──
var SPAWN_END=6.5,FADE_AT=8.5,END=10,run=null,mouse={x:-999,y:-999};
addEventListener('pointermove',function(e){mouse.x=e.clientX;mouse.y=e.clientY;},{passive:true});
addEventListener('pointerleave',function(){mouse.x=mouse.y=-999;});
function groundY(){
  var dock=document.getElementById('desktopIcons'),tb=document.getElementById('taskbar');
  var g=tb?tb.getBoundingClientRect().top:innerHeight;
  // on phones the icons become a full-width dock above the taskbar; on desktop they're a side column
  var r=dock&&dock.getBoundingClientRect();
  if(r&&r.width>=innerWidth*.9&&r.top>innerHeight*.5)g=Math.min(g,r.top);
  return g;
}
function play(id){
  var o=pick(id);if(!o)return false;
  stop();
  var fx=FX[o.fx],cv=document.createElement('canvas'),ctx=cv.getContext('2d');
  cv.className='fx-canvas';document.body.appendChild(cv);
  var dpr=Math.min(2,devicePixelRatio||1),W,H,G,pile,ps=[],acc=0,t0=performance.now(),last=t0,t=0;
  function size(){W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;G=groundY();pile=new Float32Array(Math.ceil(W/4)+1);}
  size();
  function add(p){if(ps.length<420){p.max=p.life;ps.push(p);}}
  // start mid-fall so it's already snowing/raining when the effect appears
  for(var f=0;f<(fx.prefill||0);f++){var q=fx.spawn.call(fx,W,G,add);if(q){q.y=rnd(0,G*.85);add(q);}}
  run={cv:cv,raf:0,onresize:function(){size();if(!run.raf)frame(performance.now());},
    // click on empty desktop: throw a handful of whatever is falling (fireworks burst right there)
    poke:function(x,y){
      var n0=ps.length;
      if(fx.colors)burst(add,x,y,fx.colors,50,rnd(150,220),{g:90,drag:1.1,life:1.5,r:[1,2.2],multi:true});
      else if(fx===FX.holi)burst(add,x,y,['#ff3d9a','#ffd400','#22c55e','#2f80ed','#a855f7','#ff7a00'],40,240,{g:30,drag:2.2,life:2,r:[4,12],kind:'puff'});
      else for(var k=0;k<14;k++){var p=fx.spawn.call(fx,W,G,add);if(!p)continue;
        p.x=x;p.y=y;p.vy0=p.vy;p.vy=-rnd(80,220);p.vx=rnd(-160,160);p.g=420;p.thrown=true;add(p);}
      for(var q=n0;q<ps.length;q++)ps[q].thrown=true;
      if(!run.raf){last=performance.now();frame(last);}
    }};
  addEventListener('resize',run.onresize);
  function frame(now){
    var dt=Math.min(.05,Math.max(0,(now-last)/1000));t=(now-t0)/1000;last=now;run.raf=0;
    if(t>=END&&!fx.pile&&!ps.length){stop();return;}
    if(t<SPAWN_END){
      acc+=fx.rate*Math.min(1,t/1.2)*dt;
      while(acc>=1){acc--;var p=fx.spawn.call(fx,W,G,add);if(p)add(p);}
    }
    // the timed show fades out; flakes thrown by clicks afterwards stay solid
    var fade=t<FADE_AT||t>=END+.05?1:Math.max(0,(END-t)/(END-FADE_AT));
    if(t>=END&&!run.ended){run.ended=true;ps=ps.filter(function(p){return p.thrown;});}
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
    ctx.save();ctx.beginPath();ctx.rect(0,0,W,G);ctx.clip();
    if(fx.glow)ctx.globalCompositeOperation=light()?'source-over':'lighter';
    for(var i=ps.length-1;i>=0;i--){
      var p=ps[i];
      if(p.drag){var k=Math.max(0,1-p.drag*dt);p.vx*=k;p.vy*=k;}
      p.vy+=(p.g||0)*dt;
      if(p.vy0!==undefined&&p.vy>=p.vy0){p.vy=p.vy0;p.g=0;p.vx*=.9;delete p.vy0;}
      // drift away from the cursor
      if(p.kind!=='rocket'&&p.kind!=='spark'&&p.kind!=='puff'){
        var dx=p.x-mouse.x,dy=p.y-mouse.y,d2=dx*dx+dy*dy;
        if(d2<8100&&d2>1){var d=Math.sqrt(d2),f=(1-d/90)*520*dt;p.x+=dx/d*f;p.y+=dy/d*f*.6;}
      }
      p.x+=(p.vx+(p.swA?Math.sin(t*1.6+p.sw)*p.swA:0))*dt;p.y+=p.vy*dt;
      if(p.vr)p.rot+=p.vr*dt;
      if(p.life!==undefined&&(p.life-=dt)<=0){ps.splice(i,1);continue;}
      if(p.kind==='rocket'&&p.vy>-60){
        ps.splice(i,1);
        burst(add,p.x,p.y,p.fx.colors,fx===FX.diwali?70:56,rnd(150,230),{g:90,drag:1.1,life:1.6,r:[1,2.2],multi:fx===FX.diwali});
        continue;
      }
      if(p.kind==='drop'&&p.y>=G-2){ps.splice(i,1);
        for(var s=0;s<2;s++)add({x:p.x,y:G-2,vx:rnd(-50,50),vy:-rnd(60,120),g:600,life:.3,r:1,color:light()?'rgba(40,90,150,.5)':'rgba(170,200,255,.7)'});continue;}
      if(fx.pile&&p.kind==='flake'){
        var c=Math.max(0,Math.min(pile.length-1,Math.floor(p.x/4)));
        if(p.y>=G-pile[c]){
          for(var o2=-2;o2<=2;o2++)if(pile[c+o2]!==undefined)pile[c+o2]=Math.min(10,pile[c+o2]+p.r*(1.6-Math.abs(o2)*.5));
          ps.splice(i,1);continue;
        }
      }
      if(p.y>G+30||p.y<-60&&p.vy<0||p.x<-80||p.x>W+80){ps.splice(i,1);continue;}
      ctx.globalAlpha=p.thrown?1:fade;drawP(ctx,p,t);
    }
    if(fx.pile){
      // the drift stays on the taskbar after the snowfall ends
      ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
      ctx.fillStyle=light()?'#ffffff':'#eef4f8';
      ctx.shadowColor=light()?'rgba(70,100,130,.45)':'rgba(255,255,255,.25)';ctx.shadowBlur=light()?5:4;
      ctx.beginPath();ctx.moveTo(0,G);
      for(var j=0;j<pile.length;j++){var a=(pile[j-1]||pile[j])*.25+pile[j]*.5+(pile[j+1]||pile[j])*.25;ctx.lineTo(j*4,G-a);}
      ctx.lineTo(W,G);ctx.closePath();ctx.fill();
    }
    ctx.restore();
    // once the show is over, sleep until a click throws more
    if(t<END||ps.length)run.raf=requestAnimationFrame(frame);
  }
  frame(t0);
  return o;
}
function stop(){
  if(!run)return;
  cancelAnimationFrame(run.raf);removeEventListener('resize',run.onresize);
  run.cv.remove();run=null;
}
addEventListener('pointerdown',function(e){
  if(!run||e.button>0)return;
  var tg=e.target;
  if(tg.closest&&tg.closest('#desktop')&&!tg.closest('.window,.icon,#deskClock'))run.poke(e.clientX,e.clientY);
});

window.playOccasion=play;
window.occasionList=function(){return OCCASIONS.map(function(o){return o.id;});};

// tray button shows today's occasion; click replays it
var today=pick(),fxParam=new URLSearchParams(location.search).get('fx');
document.addEventListener('DOMContentLoaded',function(){
  var b=document.getElementById('trayFx');
  if(b&&today){b.textContent=today.icon;b.title='Replay: '+(typeof today.msg==='function'?today.msg(new Date()):today.msg);}
});
// auto-play once, after the boot screen is gone (skipped for reduced motion)
(function wait(){
  if(document.getElementById('loadingScreen'))return setTimeout(wait,300);
  if(fxParam||!matchMedia('(prefers-reduced-motion: reduce)').matches)setTimeout(function(){play(fxParam);},700);
})();
})();
