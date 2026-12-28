// ══════════════════════════════════════════════════════
// DESKTOP ANIMATED BACKGROUND - matrix rain / dot scenes
// ══════════════════════════════════════════════════════
var MATRIX_FONT=16;
var MATRIX_CHARS="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

var _bgCanvas,_bgCtx,_bgW,_bgH,_bgLastTick=0;
var _bgDrops=[], _bgWall=null, _bgKey="";
var _bgStill=window.matchMedia("(prefers-reduced-motion: reduce)");
var _bgStyle=_bgValid(localStorage.getItem("wallpaperStyle"));

function _bgValid(style){return Object.hasOwn(DOT_SCENES,style)?style:"matrix";}

function setWallpaperStyle(style){
  _bgStyle=_bgValid(style);
  document.documentElement.classList.toggle("scene",_bgStyle!=="matrix");
  try{localStorage.setItem("wallpaperStyle",_bgStyle);}catch(e){}
  _bgKey="";
  // hard-clear so the previous style's trail doesn't linger/ghost through the switch
  if(_bgCtx){_bgCtx.fillStyle="rgb("+_bgRgb()+")";_bgCtx.fillRect(0,0,_bgW,_bgH);}
}

function _bgRgb(){return getComputedStyle(document.documentElement).getPropertyValue('--bg-rgb').trim()||"13,17,23";}

function _bgLight(){return document.documentElement.classList.contains('light');}

function _bgResize(){
  var cv=_bgCanvas;
  _bgW=cv.width=cv.offsetWidth||window.innerWidth;
  _bgH=cv.height=cv.offsetHeight||(window.innerHeight-44);

  // a wallpaper sitting behind desktop icons needs gaps the original
  // full-screen demo didn't: only ~45% of columns rain, rest stay empty
  var cols=Math.floor(_bgW/MATRIX_FONT);
  _bgDrops=[];
  for(var i=0;i<cols;i++)_bgDrops.push(Math.random()<0.22?Math.floor(Math.random()*-30):null);
  _bgKey="";
}

// classic matrix code-rain - same algorithm as the canonical canvas demo:
// one fixed column grid, a single falling glyph per column, each column
// independently re-rolls a ~2.5% chance to restart once it clears the bottom.
function _drawMatrix(accent){
  var ctx=_bgCtx;
  ctx.font=MATRIX_FONT+"px monospace";
  ctx.fillStyle="rgba("+accent+","+(_bgLight()?0.9:0.5)+")";
  for(var i=0;i<_bgDrops.length;i++){
    if(_bgDrops[i]===null)continue;
    var text=MATRIX_CHARS[Math.floor(Math.random()*MATRIX_CHARS.length)];
    ctx.fillText(text,i*MATRIX_FONT,_bgDrops[i]*MATRIX_FONT);
    if(_bgDrops[i]*MATRIX_FONT>_bgH&&Math.random()>0.975)_bgDrops[i]=0;
    _bgDrops[i]++;
  }
}

function _bgNext(ms){setTimeout(function(){requestAnimationFrame(_bgDraw);},ms);}

function _bgDraw(ts){
  // a full-screen phone app covers the wallpaper: just look again shortly
  if(document.documentElement.classList.contains("ph-app"))return _bgNext(250);
  _bgNext(_bgStyle==="matrix"?17:110);
  // matrix rain runs at ~30fps to match the classic cadence, the scenes at ~8fps
  if(ts-_bgLastTick<(_bgStyle==="matrix"?33:125))return;
  _bgLastTick=ts;
  var accent=getComputedStyle(document.documentElement).getPropertyValue('--accent-rgb').trim()||"0,255,157";

  if(_bgStyle!=="matrix"){
    var key=accent+_bgLight();
    if(key!==_bgKey){
      _bgWall=dotWall(_bgCanvas,_bgStyle,_bgLight(),accent.split(",").map(Number),7);
      _bgKey=key;
    }else if(_bgStill.matches)return;
    _bgWall(ts/1000+20);
    return;
  }

  _bgCtx.textBaseline="alphabetic";
  _bgCtx.fillStyle="rgba("+_bgRgb()+",0.15)";
  _bgCtx.fillRect(0,0,_bgW,_bgH);
  _drawMatrix(accent);
}

function initDesktopBg(){
  var cv=document.getElementById("desktopBg");
  if(!cv)return;
  _bgCanvas=cv;
  _bgCtx=cv.getContext("2d");
  _bgResize();
  window.addEventListener("resize",_bgResize);
  requestAnimationFrame(_bgDraw);
}
