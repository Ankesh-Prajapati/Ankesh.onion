// ===================== CONTEXT MENU =====================
function toggleStartMenu(){
  const m=document.getElementById("startMenu");
  if(m.style.display==="flex"){hideStart();return;}
  hideCtx();
  m.style.display="flex";
}
function hideStart(){
  const m=document.getElementById("startMenu");
  if(m) m.style.display="none";
}
function showCtxMenu(e){
  e.preventDefault();
  if(isPhone())return e.target.closest(".icon")||openWindow("wallpaper"); // long press on the home screen
  const m=document.getElementById("ctxMenu");
  m.style.display="block";
  m.style.left=Math.max(0,Math.min(e.clientX,innerWidth-m.offsetWidth-8))+"px";
  m.style.top=Math.max(0,Math.min(e.clientY,innerHeight-m.offsetHeight-8))+"px";
}
function hideCtx(){document.getElementById("ctxMenu").style.display="none";}
document.addEventListener("click",(e)=>{
  if(!e.target.closest("#ctxMenu")) hideCtx();
  if(!e.target.closest("#startMenu")&&!e.target.closest(".taskbar-start")) hideStart();
});
document.addEventListener("contextmenu",(e)=>{if(e.target===document.body||e.target===document.getElementById("desktop")||e.target.id==="desktop")return;hideCtx();});

function showIdCard(){
  document.getElementById("idCardOverlay").classList.add("show");
  decryptReveal(document.querySelector("#idTicket .it-title"),600);
}
function hideIdCard(){document.getElementById("idCardOverlay").classList.remove("show");}
document.addEventListener("keydown",(e)=>{if(e.key==="Escape")hideIdCard();});

function openAllWindows(){["about","skills","experience","projects","certs","contact","terminal","neofetch"].forEach(openWindow);}
function closeAllWindows(){["about","skills","experience","projects","certs","contact","terminal","neofetch","wallpaper","arcade","browser"].forEach(closeWindow);}

// ===================== NOTIFICATIONS =====================
let notifTimeout;
function showNotif(title,msg){
  if(isPhone())phoneNotify(title,msg);
  let n=document.querySelector(".notif");
  if(n)n.remove();
  clearTimeout(notifTimeout);
  n=document.createElement("div");
  n.className="notif";
  n.innerHTML=`<div class="notif-title">⚡ ${title}</div><div>${msg}</div>`;
  document.body.appendChild(n);
  notifTimeout=setTimeout(()=>{if(n.parentNode)n.remove();},2500);
}

function copyPgpFingerprint(el){
  const fp=el.textContent.replace(/\s+/g," ").trim();
  navigator.clipboard.writeText(fp).then(()=>showNotif("PGP","Fingerprint copied"));
}
