// ═════════════════════════════════════════════════════════════════
// ONION BROWSER - in-portfolio browser for project links.
// Only pages on this GitHub Pages host are framed; most other sites
// (github.com repos, linkedin.com) send X-Frame-Options / frame-ancestors
// and would just render blank, so they get a themed "refused" page
// with a button to open them in a real tab instead.
// ═════════════════════════════════════════════════════════════════
var BR_HOME='onion://home';
var BR_HOST='ankesh-prajapati.github.io';
var BR_BOOKMARKS=[
  {t:'GhostRecon',u:'https://ankesh-prajapati.github.io/ghostrecon/',d:'OSINT dork engine',tag:'LIVE',g:'tools'},
  {t:'PhishAware',u:'https://ankesh-prajapati.github.io/PhishAware/',d:'Phishing awareness simulator',tag:'LIVE',g:'tools'},
  {t:'ProtoHop',u:'https://ankesh-prajapati.github.io/ProtoHop/',d:'Interactive protocol lessons',tag:'LIVE',g:'tools'},
  {t:'GHOSTGRID',u:'https://ankesh-prajapati.github.io/GHOSTGRID/',d:'Live cyber threat map',tag:'LIVE',g:'tools'},
  {t:'Warden',u:'https://github.com/Ankesh-Prajapati/Warden',d:'Thick-client static analysis',tag:'REPO',g:'tools'},
  {t:'GhostRecon v2',u:'https://github.com/Ankesh-Prajapati/GHOSTRECON_V2.0',d:'OSINT correlation console',tag:'REPO',g:'tools'},
  {t:'Midnight Capsule',u:'https://ankesh-prajapati.github.io/Midnight-Capsule/',d:'3D vintage typewriter',tag:'LIVE',g:'fun'},
  {t:'Type Garden',u:'https://ankesh-prajapati.github.io/Type-Garden/',d:'Typing toy that grows a garden',tag:'LIVE',g:'fun'}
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
  function cards(g){
    return '<div class="br-cards">'+BR_BOOKMARKS.filter(function(b){return b.g===g;}).map(function(b){
      return '<button class="br-card" onclick="browserGo(\''+b.u+'\')">'+
        '<span class="br-tag'+(b.tag==='LIVE'?' live':'')+'">'+b.tag+'</span>'+
        '<b>'+escHtml(b.t)+'</b><span>'+escHtml(b.d)+'</span>'+
        '<i>'+escHtml(b.u.replace(/^https:\/\//,''))+'</i></button>';
    }).join('')+'</div>';
  }
  return '<div class="br-home">'+
    '<div class="br-logo">onion<span>://</span>home</div>'+
    '<div class="br-sub">bookmarks &middot; live projects and source</div>'+
    '<div class="br-group">security tools</div>'+cards('tools')+
    '<div class="br-group">just for fun</div>'+cards('fun')+
    '</div>';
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
