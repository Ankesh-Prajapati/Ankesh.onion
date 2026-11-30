// ═════════════════════════════════════════════════════════════════
// ONION BROWSER - in-portfolio browser for project links.
// Only pages on this GitHub Pages host are framed; most other sites
// (github.com, linkedin.com) send X-Frame-Options / frame-ancestors
// and would just render blank, so they get a themed "refused" page
// with a button to open them in a real tab instead.
// ═════════════════════════════════════════════════════════════════
var BR_HOME='onion://home';
var BR_HOST='ankesh-prajapati.github.io';
var BR_BOOKMARKS=[
  {t:'PhishAware',u:'https://ankesh-prajapati.github.io/PhishAware/',d:'Phishing awareness simulator',tag:'LIVE'},
  {t:'GhostRecon',u:'https://github.com/Ankesh-Prajapati/GhostRecon',d:'OSINT dork engine, source code',tag:'REPO'},
  {t:'GitHub',u:'https://github.com/Ankesh-Prajapati',d:'All repositories',tag:'REPO'},
  {t:'Ankesh.onion',u:'https://ankesh-prajapati.github.io/Ankesh.onion/',d:'This portfolio. Yes, inside itself.',tag:'LIVE'}
];
var br={hist:[],i:-1};

function brEl(id){return document.getElementById(id);}
function brEmbeddable(u){try{return new URL(u).host===BR_HOST;}catch(e){return false;}}

function openBrowser(u){
  openWindow('browser');
  if(u)browserGo(u);else if(br.i<0)browserGo(BR_HOME);
}
function browserEnsure(){if(br.i<0)browserGo(BR_HOME);}

function browserGo(u){
  br.hist=br.hist.slice(0,br.i+1);
  if(br.hist[br.i]!==u){br.hist.push(u);br.i=br.hist.length-1;}
  brRender();
}
function browserBack(){if(br.i>0){br.i--;brRender();}}
function browserFwd(){if(br.i<br.hist.length-1){br.i++;brRender();}}
function browserReload(){
  var f=brEl('brFrame'),u=br.hist[br.i];
  if(brEmbeddable(u)){brLoading();f.src=u;}else brRender();
}
function browserExternal(){
  var u=br.hist[br.i];
  if(u&&u!==BR_HOME)window.open(u,'_blank','noopener');
}
function browserClose(){
  var f=brEl('brFrame');
  if(f)f.src='about:blank'; // stop anything still running inside
  br={hist:[],i:-1};
}

function brLoading(){
  var p=brEl('brProgress');
  p.className='br-progress';void p.offsetWidth;p.className='br-progress loading';
}
function brDone(){
  var p=brEl('brProgress');
  if(p.className.indexOf('loading')>=0)p.className='br-progress done';
}

function brRender(){
  var u=br.hist[br.i],f=brEl('brFrame'),page=brEl('brPage');
  brEl('brUrl').value=u===BR_HOME?BR_HOME:u.replace(/^https?:\/\//,'');
  brEl('brLock').style.visibility=u===BR_HOME?'hidden':'visible';
  brEl('brBack').disabled=br.i<=0;
  brEl('brFwd').disabled=br.i>=br.hist.length-1;
  brEl('brExt').disabled=u===BR_HOME;

  if(u!==BR_HOME&&brEmbeddable(u)){
    page.style.display='none';f.style.display='block';
    brLoading();f.src=u;
    return;
  }
  f.style.display='none';f.src='about:blank';
  brEl('brProgress').className='br-progress';
  page.style.display='flex';
  page.innerHTML=u===BR_HOME?brHomeHTML():brBlockedHTML(u);
}

function brHomeHTML(){
  return '<div class="br-home">'+
    '<div class="br-logo">onion<span>://</span>home</div>'+
    '<div class="br-sub">bookmarks &middot; projects and profiles</div>'+
    '<div class="br-cards">'+BR_BOOKMARKS.map(function(b){
      return '<button class="br-card" onclick="browserGo(\''+b.u+'\')">'+
        '<span class="br-tag'+(b.tag==='LIVE'?' live':'')+'">'+b.tag+'</span>'+
        '<b>'+escHtml(b.t)+'</b><span>'+escHtml(b.d)+'</span>'+
        '<i>'+escHtml(b.u.replace(/^https:\/\//,''))+'</i></button>';
    }).join('')+'</div></div>';
}
function brBlockedHTML(u){
  var host='';try{host=new URL(u).host;}catch(e){}
  return '<div class="br-blocked">'+
    '<div class="br-code">ERR_BLOCKED_BY_FRAME_ANCESTORS</div>'+
    '<div class="br-big">'+escHtml(host)+' refused to connect</div>'+
    '<p>This site sends <code>X-Frame-Options: DENY</code>, so browsers won\'t show it inside another page. '+
    'That\'s clickjacking protection working exactly as intended.</p>'+
    '<button class="br-open" onclick="browserExternal()">Open in a real tab &#x2197;</button>'+
    '</div>';
}

document.addEventListener('DOMContentLoaded',function(){
  var f=brEl('brFrame');
  if(f)f.addEventListener('load',function(){if(f.src&&f.src!=='about:blank')brDone();});
});
