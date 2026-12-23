// ===================== CLOCK =====================
function updateClock(){
  const now=new Date();
  document.getElementById("clock").textContent=
    now.toLocaleDateString("en-IN",{weekday:"short",month:"short",day:"2-digit"})+" "+
    now.toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit",hour12:true});
}
setInterval(updateClock,1000);updateClock();

// ===================== NEOFETCH UPTIME =====================
const startTime=Date.now();
setInterval(()=>{
  const el=document.getElementById("nfUptime");
  if(!el)return;
  const s=Math.floor((Date.now()-startTime)/1000);
  el.textContent=`${Math.floor(s/3600)}h ${Math.floor((s%3600)/60)}m ${s%60}s`;
},1000);
// ════════════════════════════════════════════════════════════════
// DESKTOP CLOCK WIDGET
// ════════════════════════════════════════════════════════════════
(function(){
  function tickClock(){
    var now  = new Date();
    var h    = String(now.getHours()).padStart(2,'0');
    var m    = String(now.getMinutes()).padStart(2,'0');
    var s    = String(now.getSeconds()).padStart(2,'0');
    var days = ['SUN','MON','TUE','WED','THU','FRI','SAT'];
    var mons = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
    var dateStr = days[now.getDay()] + ', ' + mons[now.getMonth()] + ' ' +
                  String(now.getDate()).padStart(2,'0') + ' ' + now.getFullYear();

    var tEl = document.getElementById('deskClockTime');
    var dEl = document.getElementById('deskClockDate');
    var bar = document.getElementById('deskClockSecBar');
    if(tEl) tEl.textContent = h + ':' + m + ':' + s;
    if(dEl) dEl.textContent = dateStr;
    if(bar) bar.style.width = ((now.getSeconds()/60)*100) + '%';
  }
  tickClock();
  setInterval(tickClock, 1000);

})();
