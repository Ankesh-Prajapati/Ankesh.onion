// ══════════════════════════════════════════════════════
// DOT WALLPAPERS: each scene is painted as a tiny picture
// (one pixel per dot), then shown as halftone dots: brighter
// pixel, bigger dot. Night version on the dark desktop, day
// version (ink dots on paper) on the light one.
// ══════════════════════════════════════════════════════
function _aHash(x,y){const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n);}
function _aPick(s,k){return s[Math.max(0,Math.min(s.length-1,Math.floor(k*s.length)))];}
function _aRgb(c,a){return "rgba("+c+","+(a===undefined?1:a)+")";}
function _aCanvas(w,h,read){const c=document.createElement("canvas");c.width=w;c.height=h;return c.getContext("2d",{willReadFrequently:!!read});}

// how much of each pixel in a cell a dot covers, for 24 dot sizes
function _aDotMasks(cell){
  return Array.from({length:24},(_,k)=>{
    const r=k/23*cell*.6,m=new Float32Array(cell*cell);
    for(let y=0;y<cell;y++)for(let x=0;x<cell;x++)
      m[y*cell+x]=k?Math.max(0,Math.min(1,r+.5-Math.hypot(x+.5-cell/2,y+.5-cell/2))):0;
    return m;
  });
}

// cv: canvas, id: key of DOT_SCENES, light: day version, accent: [r,g,b], cell: dot spacing in px
// Scenes draw in units: the height is always 100, the width is W.
function dotWall(cv,id,light,accent,cell){
  const out=cv.getContext("2d"),w=cv.width,h=cv.height;
  const C=Math.ceil(w/cell),R=Math.ceil(h/cell),W=100*w/h;
  const pic=_aCanvas(C,R,true),still=_aCanvas(C,R),masks=_aDotMasks(cell);
  const units=g=>g.setTransform(h/100/cell,0,0,h/100/cell,0,0);
  units(still);
  const scene=DOT_SCENES[id](W,light,accent);
  scene.still(still);
  const paper=light?[234,240,237]:[6,8,12];
  const img=out.createImageData(w,h),px=img.data,seen=new Int32Array(C*R).fill(-1);
  return function(t){
    units(pic);
    scene.back(pic,t);
    pic.setTransform(1,0,0,1,0,0);pic.drawImage(still.canvas,0,0);
    units(pic);
    scene.front(pic,t,C,R);
    const d=pic.getImageData(0,0,C,R).data;
    for(let j=0,i=0;j<R;j++)for(let k=0;k<C;k++,i++){
      let r=d[i*4],g=d[i*4+1],b=d[i*4+2];
      const l=(r*.3+g*.59+b*.11)/255,s=Math.sqrt(light?1-l:l);
      const size=Math.min(23,Math.round(s*(light?25:23)));
      // the size carries the brightness, so give the colour itself back its strength
      const n=1/Math.max(.25,s);
      if(light){r=Math.max(0,255-(255-r)*n);g=Math.max(0,255-(255-g)*n);b=Math.max(0,255-(255-b)*n);}
      else{r=Math.min(255,r*n)*.8;g=Math.min(255,g*n)*.8;b=Math.min(255,b*n)*.8;}
      const key=size<<18|(r>>2)<<12|(g>>2)<<6|b>>2;
      if(key===seen[i])continue;
      seen[i]=key;
      const m=masks[size];
      for(let y=0;y<cell&&j*cell+y<h;y++)for(let x=0;x<cell&&k*cell+x<w;x++){
        const o=((j*cell+y)*w+k*cell+x)*4,a=m[y*cell+x]*(light?.6:1);
        px[o]=paper[0]+(r-paper[0])*a;px[o+1]=paper[1]+(g-paper[1])*a;px[o+2]=paper[2]+(b-paper[2])*a;px[o+3]=255;
      }
    }
    out.putImageData(img,0,0);
  };
}

// ── drawing helpers ──
function _aPoly(g,pts,fill){g.fillStyle=fill;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();}
function _aDot(g,x,y,r,fill){g.fillStyle=fill;g.beginPath();g.arc(x,y,r,0,7);g.fill();}
function _aFade(g,y0,y1,...cols){const f=g.createLinearGradient(0,y0,0,y1);cols.forEach((c,i)=>f.addColorStop(i/(cols.length-1),c));return f;}
function _aGlow(g,x,y,r,c,a){
  const f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,_aRgb(c,a));f.addColorStop(1,_aRgb(c,0));
  g.fillStyle=f;g.fillRect(x-r,y-r,2*r,2*r);
}
function _aStars(g,W,bottom,t){
  for(let i=0;i<W*bottom/85;i++){
    const h=_aHash(i,3);
    g.fillStyle=_aRgb([205,220,240],(.35+.6*h)*(.6+.4*Math.sin(t*(.5+h)+h*40)));
    g.fillRect(_aHash(i,1)*W,_aHash(i,2)*bottom,.8,.8);
  }
}
function _aMoon(g,x,y,r){
  _aGlow(g,x,y,r*4,[150,175,210],.35);
  _aDot(g,x,y,r,"rgb(232,234,226)");
  [[-.35,-.25,.24],[.3,.1,.3],[-.1,.45,.18],[.25,-.5,.14]].forEach(c=>_aDot(g,x+c[0]*r,y+c[1]*r,c[2]*r,"rgb(176,184,190)"));
}
function _aSun(g,x,y,r){_aGlow(g,x,y,r*5,[255,236,176],.8);_aDot(g,x,y,r,"rgb(246,190,84)");}
function _aClouds(g,W,t,bottom){
  const n=Math.ceil(W/45),span=W+50;
  for(let i=0;i<n;i++){
    const s=.7+_aHash(i,5)*.7,x=(i*span/n+_aHash(i,7)*20+t*(.35+.3*_aHash(i,8)))%span-25,y=8+_aHash(i,9)*bottom;
    for(const [c,o] of [["rgb(176,196,210)",1],["rgb(250,252,252)",0]])
      [[-8,1,3],[-4,-1.5,4],[1,-3,5],[6,-.5,4],[10,1.2,2.8]].forEach(b=>_aDot(g,x+b[0]*s,y+(b[1]+o)*s,b[2]*s,c));
  }
}
// a peak with a lit side, a shaded side and a ragged snow cap
function _aPeak(g,x,top,half,base,c){
  const edge=(dir,k)=>x+dir*half*k,n=9,left=[],right=[],mid=[];
  for(let i=0;i<=n;i++){
    const k=i/n,y=top+(base-top)*k,j=i&&i<n?1:0;
    left.push([edge(-1,k)+j*(_aHash(x+i,1)-.5)*half*.13,y]);
    right.push([edge(1,k)+j*(_aHash(x+i,2)-.5)*half*.13,y]);
    mid.push([x+j*(_aHash(x+i,3)-.35)*half*.34*k,y]);
  }
  _aPoly(g,left.concat(mid.slice().reverse()),c.lit);
  _aPoly(g,right.concat(mid.slice().reverse()),c.shade);
  const cap=(side,col)=>{
    const m=3,low=[];
    for(let i=0;i<=4;i++){const a=side[m][0],b=mid[m][0];low.push([a+(b-a)*i/4,side[m][1]+(i%2?(base-top)*.11:-(base-top)*.03)]);}
    _aPoly(g,side.slice(0,m+1).concat(low,mid.slice(0,m+1).reverse()),col);
  };
  cap(left,c.snow);cap(right,c.snowShade);
}
function _aPine(g,x,y,h,c){
  g.fillStyle=c.trunk;g.fillRect(x-h*.03,y-h*.12,h*.07,h*.14);
  for(let i=0;i<5;i++){
    const top=y-h+h*.16*i,bot=top+h*.27,half=h*(.09+.055*i);
    _aPoly(g,[[x,top],[x-half,bot],[x+half,bot]],c.dark);
    _aPoly(g,[[x,top],[x-half,bot],[x-half*.15,bot-h*.05]],c.lit);
    _aPoly(g,[[x,top],[x-half,bot],[x-half*.62,bot-h*.055]],c.snow);
  }
}
function _aHills(g,W,y,amp,s,fill){
  const p=[[0,101]];
  for(let x=0;x<=W+3;x+=3)p.push([x,y+amp*Math.sin(x*.035+s)+amp*.4*Math.sin(x*.09+s*3)]);
  p.push([W+3,101]);_aPoly(g,p,fill);
}

// water: copy the rows above y, upside down, each one swaying a little
function _aMirror(g,t,C,R,y0,base,strength,squash){
  const edge=Math.round(y0*R/100);
  g.setTransform(1,0,0,1,0,0);
  g.fillStyle=base;g.fillRect(0,edge,C,R-edge);
  for(let y=edge;y<R;y++){
    const d=(y-edge)/(R-edge),src=Math.round(edge-1-(y-edge)*squash);
    if(src<0)break;
    g.globalAlpha=strength*(1-d*.55);
    g.drawImage(g.canvas,0,src,C,1,Math.sin(y*.9+t*1.4)*(1+d*4)+Math.sin(y*2.3-t*.9)*1.2,y,C,1);
  }
  g.globalAlpha=1;
  return edge;
}

const DOT_SCENES={
  // ── snowy valley with a cabin, aurora at night ──
  aurora(W,light,accent){
    const cx=W*.6,cy=83;
    const veil=_aCanvas(1,64),f=veil.createLinearGradient(0,0,0,64);
    f.addColorStop(0,"rgba(130,80,220,0)");f.addColorStop(.35,"rgba(120,90,215,.35)");f.addColorStop(.8,_aRgb(accent,.85));f.addColorStop(1,_aRgb(accent,0));
    veil.fillStyle=f;veil.fillRect(0,0,1,64);
    const flakes=Array.from({length:Math.round(W*.8)},(_,i)=>[_aHash(i,41)*W,_aHash(i,42)*100,2.5+_aHash(i,43)*4,_aHash(i,44)]);
    return {
      back(g,t){
        g.fillStyle=light?_aFade(g,0,70,"rgb(150,196,224)","rgb(226,238,240)"):_aFade(g,0,75,"rgb(8,14,34)","rgb(22,44,66)");
        g.fillRect(0,0,W+2,101);
        if(light){_aSun(g,W*.8,17,5);_aClouds(g,W,t,16);return;}
        _aStars(g,W,60,t);
        g.globalCompositeOperation="lighter";
        for(let b=0;b<2;b++)for(let x=0;x<W;x+=.6){
          const base=(b?30:44)+7*Math.sin(x*.035+t*.12+b*2)+3*Math.sin(x*.09-t*.17+b);
          const ray=.55+.45*Math.sin(x*.75+2.5*Math.sin(x*.06+t*.15+b)+t*.3);
          const env=.5+.5*Math.sin(x*.03-t*.06+b*2.6+.9),len=16+20*ray;
          g.globalAlpha=env*(.3+.7*ray)*(b?.4:.8);
          g.drawImage(veil.canvas,x,base-len,.65,len);
        }
        g.globalAlpha=1;g.globalCompositeOperation="source-over";
      },
      still(g){
        const far=light?{lit:"rgb(158,184,202)",shade:"rgb(122,150,172)",snow:"rgb(250,252,253)",snowShade:"rgb(196,214,226)"}
                       :{lit:"rgb(50,72,98)",shade:"rgb(28,44,66)",snow:"rgb(176,198,220)",snowShade:"rgb(88,112,142)"};
        const near=light?{lit:"rgb(124,152,168)",shade:"rgb(92,120,138)",snow:"rgb(252,253,254)",snowShade:"rgb(180,202,216)"}
                        :{lit:"rgb(38,58,80)",shade:"rgb(20,34,52)",snow:"rgb(150,176,202)",snowShade:"rgb(68,92,120)"};
        for(let i=0,n=Math.ceil(W/34);i<=n;i++)_aPeak(g,i*W/n+(_aHash(i,11)-.5)*14,40+_aHash(i,12)*12,24+_aHash(i,13)*8,82,far);
        for(let i=0,n=Math.ceil(W/46);i<=n;i++)_aPeak(g,(i+.45)*W/n+(_aHash(i,14)-.5)*12,53+_aHash(i,15)*8,25+_aHash(i,16)*7,84,near);
        const tree=light?{trunk:"rgb(104,76,54)",dark:"rgb(48,92,78)",lit:"rgb(78,126,104)",snow:"rgb(236,244,246)"}
                        :{trunk:"rgb(58,42,34)",dark:"rgb(12,38,38)",lit:"rgb(26,66,60)",snow:"rgb(116,146,166)"};
        const small={...tree,snow:tree.lit};
        for(let i=0;i<W/3;i++)_aPine(g,_aHash(i,21)*W,76+_aHash(i,22)*3,7+_aHash(i,23)*5,small);
        _aHills(g,W,77,1.5,1,light?_aFade(g,75,100,"rgb(244,249,251)","rgb(196,214,224)"):_aFade(g,75,100,"rgb(112,138,166)","rgb(44,64,90)"));
        const free=x=>x<cx-9||x>cx+30;
        for(let i=0;i<W/9;i++){const x=_aHash(i,25)*W,d=_aHash(i,26);if(free(x))_aPine(g,x,80+d*5,14+d*9,tree);}
        // cabin
        if(!light)_aGlow(g,cx+10,cy+1,20,[255,176,80],.55);
        const log=light?["rgb(156,108,70)","rgb(118,78,50)"]:["rgb(112,74,48)","rgb(70,44,30)"];
        for(let i=0;i<6;i++){g.fillStyle=log[i%2];g.fillRect(cx,cy-9+i*1.5,21,1.55);}
        g.fillStyle=light?"rgb(134,110,96)":"rgb(92,78,74)";g.fillRect(cx+14.5,cy-21,3.4,8);
        g.fillStyle=light?"rgb(252,253,254)":"rgb(196,212,226)";g.fillRect(cx+14,cy-22,4.4,1.6);
        _aPoly(g,[[cx-2.5,cy-8.4],[cx+3.5,cy-17],[cx+17.5,cy-17],[cx+23.5,cy-8.4]],light?"rgb(250,252,253)":"rgb(178,198,216)");
        g.fillStyle=light?"rgb(150,176,194)":"rgb(78,100,126)";g.fillRect(cx-2.5,cy-9,26,1.3);
        const pane=light?"rgb(255,214,130)":"rgb(255,206,110)";
        for(const x of [cx+2.4,cx+14]){g.fillStyle=log[1];g.fillRect(x-.6,cy-7,5.6,5);g.fillStyle=pane;g.fillRect(x,cy-6.4,4.4,3.8);g.fillStyle=log[1];g.fillRect(x+1.9,cy-6.4,.6,3.8);}
        g.fillStyle=light?"rgb(84,54,38)":"rgb(44,28,22)";g.fillRect(cx+8.7,cy-6.5,3.6,6.6);
        _aHills(g,W,87,1.6,4,light?_aFade(g,85,100,"rgb(252,254,254)","rgb(208,224,232)"):_aFade(g,85,100,"rgb(134,160,186)","rgb(56,78,106)"));
        if(!light){g.save();g.translate(cx+10.5,88);g.scale(1,.3);_aGlow(g,0,0,17,[255,178,84],.6);g.restore();}
        for(let i=0;i<Math.ceil(W/38);i++){const x=(i+_aHash(i,31))*38;if(free(x))_aPine(g,x,91+_aHash(i,32)*5,24+_aHash(i,33)*9,tree);}
      },
      front(g,t){
        for(let i=0;i<12;i++){
          const a=(t*.07+i/12)%1;
          _aDot(g,cx+16.2+a*13+Math.sin(a*7+t*.3)*a*3,cy-22-a*24,1.1+a*3.6,_aRgb(light?[214,222,228]:[150,164,182],(1-a)*(light?.75:.4)));
        }
        for(const [x,y,v,h] of flakes){
          g.fillStyle=light?_aRgb([255,255,255],.95):_aRgb([225,236,248],.35+.6*h);
          g.fillRect(((x+t*(h-.2)+Math.sin(t*.6+h*30)*2)%W+W)%W,(y+t*v)%100,.8,.8);
        }
      }
    };
  },

  // ── city skyline mirrored in the water ──
  city(W,light,accent){
    const wy=74,wins=[],masts=[],mx=W*.7;
    const tower=(g,x,w,top,face,side,i,near)=>{
      g.fillStyle=face;g.fillRect(x,top,w,wy-top);
      g.fillStyle=side;g.fillRect(x+w*.72,top,w*.28,wy-top);
      const kind=Math.floor(_aHash(i,64)*4);
      if(kind===0){_aPoly(g,[[x,top+.1],[x+w/2,top-6],[x+w,top+.1]],face);_aPoly(g,[[x+w/2,top-6],[x+w,top+.1],[x+w*.6,top+.1]],side);}
      if(kind===1){g.fillStyle=face;g.fillRect(x+w*.18,top-3,w*.64,3.1);g.fillRect(x+w*.34,top-5.5,w*.32,2.6);}
      if(kind<2&&near){const h=kind?5.5:6;g.fillStyle=side;g.fillRect(x+w/2-.3,top-h-6,.7,6.2);masts.push([x+w/2+.05,top-h-6.5,i]);}
      if(kind===2){g.fillStyle=side;g.fillRect(x+w*.2,top-1.8,w*.25,2);}
      if(!near)return;
      for(let a=1.3;a<w-1.6;a+=2.35)for(let y=top+2.2;y<wy-2.5;y+=3)wins.push([x+a,y,_aHash(a*7+i,y),a>w*.7]);
    };
    const windowCols=light?["rgb(92,136,168)","rgb(214,232,242)",_aRgb(accent)]:["rgb(255,208,122)","rgb(238,168,84)",_aRgb(accent)];
    return {
      back(g,t){
        g.fillStyle=light?_aFade(g,0,wy,"rgb(140,190,222)","rgb(236,240,232)"):_aFade(g,0,wy,"rgb(8,10,30)","rgb(28,28,66)","rgb(98,62,100)");
        g.fillRect(0,0,W+2,101);
        if(light){_aSun(g,mx,17,5);_aClouds(g,W,t,15);return;}
        _aStars(g,W,50,t);_aMoon(g,mx,17,6.5);
        const p=(t*4)%(W*2);
        g.fillStyle="rgb(170,180,205)";g.fillRect(p,9+p*.02,1.4,1);
        if(t%1.2<.5){g.fillStyle="rgb(255,90,90)";g.fillRect(p-1,9+p*.02,.8,1);}
      },
      still(g){
        for(let x=-2,i=0;x<W;i++){
          const w=6+_aHash(i,51)*7,top=30+_aHash(i,52)*26;
          tower(g,x,w,top,...(light?["rgb(178,198,212)","rgb(160,182,198)"]:["rgb(44,40,78)","rgb(36,33,66)"]),i+90,false);x+=w*.92;
        }
        for(let x=-4,i=0;x<W;i++){
          const w=9+_aHash(i,61)*8,top=34+_aHash(i,62)*28,k=_aHash(i,63)*14;
          const c=v=>"rgb("+v.map(n=>Math.round(n+k))+")";
          tower(g,x,w,top,...(light?[c([128,154,176]),c([98,124,148])]:[c([20,24,46]),c([11,14,30])]),i,true);x+=w+_aHash(i,65)*2.5;
        }
        g.fillStyle=light?"rgb(104,122,134)":"rgb(60,58,84)";g.fillRect(0,wy-1.2,W+2,1.3);
      },
      front(g,t,C,R){
        for(const [x,y,h,shade] of wins){
          if(_aHash(h*97,Math.floor(t*.05+h*9))>(light?.8:.56))continue;
          g.globalAlpha=shade?.45:light?.8:1;
          g.fillStyle=windowCols[h>.9?2:h>.5?1:0];g.fillRect(x,y,1.25,1.5);
        }
        g.globalAlpha=1;
        for(const [x,y,i] of masts)if((t*.7+i*.37)%1<.55)_aDot(g,x,y,.8,"rgb(255,80,80)");
        const edge=_aMirror(g,t,C,R,wy,light?"rgb(172,200,214)":"rgb(10,14,32)",light?.6:.75,2.1);
        for(let i=0;i<C*.9;i++){
          const h=_aHash(i,71),y=edge+1+Math.floor(_aHash(i,72)*(R-edge)),b=Math.sin(t*(.6+h)+h*50);
          if(b<.2)continue;
          g.globalAlpha=b*.35;g.fillStyle=light?"#fff":"rgb(130,140,190)";
          g.fillRect(_aHash(i,73)*C+Math.sin(t*.3+h*9)*3,y,3+h*7,1);
        }
        g.globalAlpha=1;
      }
    };
  },

  // ── lighthouse on a cliff, sea in front ──
  lighthouse(W,light){
    const tx=W*.72,top=56,ty=25,hy=66,mx=W*.36;
    const L=(d,n)=>light?d:n;
    const foam=[[tx-31,88],[tx-27,83],[tx-23,79],[tx-36,93],[tx-40,98]];
    return {
      back(g,t){
        g.fillStyle=light?_aFade(g,0,hy,"rgb(134,190,226)","rgb(238,242,232)"):_aFade(g,0,hy,"rgb(7,13,30)","rgb(20,42,66)","rgb(46,78,98)");
        g.fillRect(0,0,W+2,101);
        if(light){
          _aSun(g,mx,18,5);_aClouds(g,W,t,17);
          g.strokeStyle="rgb(84,100,114)";g.lineWidth=.8;
          for(let i=0;i<5;i++){
            const x=(_aHash(i,81)*W+t*(1.5+_aHash(i,82)))%W,y=30+18*_aHash(i,83)+Math.sin(t*.6+i)*1.5,f=1+.9*Math.sin(t*4+i*2);
            g.beginPath();g.moveTo(x-2.6,y-f);g.lineTo(x,y);g.lineTo(x+2.6,y-f);g.stroke();
          }
        }else{_aStars(g,W,hy,t);_aMoon(g,mx,18,6.5);}
        // sea
        g.fillStyle=light?_aFade(g,hy,100,"rgb(134,178,200)","rgb(66,122,154)"):_aFade(g,hy,100,"rgb(34,66,90)","rgb(8,20,38)");
        g.fillRect(0,hy,W+2,101-hy);
        for(let i=0;i<W*1.7;i++){
          const h=_aHash(i,91),d=Math.pow(_aHash(i,92),1.4),y=hy+1+d*33,len=(2+h*6)*(.4+d);
          const x=((_aHash(i,93)*W+t*(.5+d*1.6))%(W+10))-8,b=.5+.5*Math.sin(t*(.7+h*.6)+h*60);
          g.fillStyle=_aRgb(h>.5?L([232,244,248],[104,146,172]):L([44,96,130],[5,13,26]),b*.65);
          g.fillRect(x,y+Math.sin(t*.9+x*.2)*.5,len,1);
        }
        for(let y=hy;y<100;y+=1){
          const d=(y-hy)/34,half=2+d*6,b=.5+.5*Math.sin(y*2.4+t*1.7);
          g.fillStyle=_aRgb(L([255,232,170],[214,224,224]),(.25+.6*b)*(1-d*.45));
          g.fillRect(mx-half*b+Math.sin(y*1.3+t)*1.6,y,half*2*b,1);
        }
      },
      still(g){
        // cliff: three rock layers, lit from the sea side
        _aPoly(g,[[tx-42,101],[tx-37,92],[tx-30,86],[tx-24,77],[tx-19,71],[tx-15,61],[tx-10,56.5],[tx+4,55],[tx+24,56],[tx+40,54],[W+2,57],[W+2,101]],L("rgb(150,146,134)","rgb(48,58,72)"));
        _aPoly(g,[[tx-26,101],[tx-20,88],[tx-13,80],[tx-9,67],[tx-3,60],[tx+14,61],[tx+34,59],[W+2,62],[W+2,101]],L("rgb(122,118,110)","rgb(34,42,55)"));
        _aPoly(g,[[tx-6,101],[tx+2,87],[tx+8,74],[tx+18,66],[tx+38,68],[W+2,70],[W+2,101]],L("rgb(98,96,92)","rgb(22,29,40)"));
        // cracks and ledges in the rock
        for(let i=0;i<70;i++){
          const x=tx-18+_aHash(i,95)*(W-tx+18),y=63+_aHash(i,96)*36,s=2+_aHash(i,97)*5;
          if(x<tx-12-(y-63)*.5)continue;
          g.strokeStyle=i%3?L("rgba(60,60,64,.5)","rgba(6,9,16,.8)"):L("rgba(214,206,188,.8)","rgba(96,114,134,.55)");
          g.lineWidth=.9;g.beginPath();g.moveTo(x,y);g.lineTo(x+s*.35,y+s*.5);g.lineTo(x+s*.2,y+s*1.1);g.stroke();
        }
        _aPoly(g,[[tx-16,62],[tx-10,55.6],[tx+4,54],[tx+24,55],[tx+40,53],[W+2,56],[W+2,60],[tx+36,57.5],[tx+20,59.5],[tx+4,58],[tx-9,60]],L("rgb(104,152,98)","rgb(38,78,66)"));
        // cottage
        const hx=tx+11,b=L("rgb(238,230,214)","rgb(120,118,122)");
        g.fillStyle=b;g.fillRect(hx,48,15,8);
        g.fillStyle=L("rgb(150,92,72)","rgb(66,44,46)");g.fillRect(hx+11,39,2.2,5);
        _aPoly(g,[[hx-1.5,48.3],[hx+2.5,42],[hx+12.5,42],[hx+16.5,48.3]],L("rgb(176,86,66)","rgb(84,48,50)"));
        g.fillStyle=L("rgb(92,130,156)","rgb(255,204,112)");g.fillRect(hx+2,50,2.8,2.8);g.fillRect(hx+10.2,50,2.8,2.8);
        g.fillStyle=L("rgb(112,72,54)","rgb(48,34,34)");g.fillRect(hx+6.3,50.5,2.5,5.5);
        // tower: tapered, striped, shaded round
        const half=y=>3+(y-ty)/(top-ty)*2.6;
        for(let i=0;i<6;i++){
          const a=ty+i*(top-ty)/6,z=ty+(i+1)*(top-ty)/6;
          _aPoly(g,[[tx-half(a),a],[tx+half(a),a],[tx+half(z),z+.1],[tx-half(z),z+.1]],i%2?L("rgb(204,62,54)","rgb(178,52,50)"):L("rgb(252,250,244)","rgb(214,216,214)"));
        }
        _aPoly(g,[[tx+.8,ty],[tx+half(ty),ty],[tx+half(top),top],[tx+1.6,top]],L("rgba(50,40,60,.28)","rgba(6,10,24,.5)"));
        g.fillStyle=L("rgb(70,80,92)","rgb(20,24,34)");g.fillRect(tx-.8,ty+7,1.4,2.4);g.fillRect(tx-.8,ty+17,1.4,2.4);
        g.fillStyle=L("rgb(70,78,88)","rgb(92,98,108)");g.fillRect(tx-4.8,ty-1.4,9.6,1.8);
        g.fillStyle=L("rgb(255,226,140)","rgb(255,240,180)");g.fillRect(tx-2.4,ty-6.4,4.8,5);
        g.fillStyle=L("rgb(70,78,88)","rgb(60,64,74)");g.fillRect(tx-2.7,ty-6.4,.7,5);g.fillRect(tx+2,ty-6.4,.7,5);
        _aPoly(g,[[tx-3.6,ty-6.2],[tx,ty-10.5],[tx+3.6,ty-6.2]],L("rgb(196,60,52)","rgb(168,50,48)"));
        g.fillRect(tx-.3,ty-12.5,.6,2.4);
      },
      front(g,t){
        for(const [x,y] of foam){
          const s=.5+.5*Math.sin(t*1.1+y);
          for(let i=0;i<4;i++)_aDot(g,x-i*1.4-s*1.5,y+i*.5,1.3*s+.3,_aRgb(L([255,255,255],[190,214,226]),.55*s+.15));
        }
        const bx=(t*.8+W*.14)%(W*.5)-5,by=76+.5*Math.sin(t*.9);
        g.save();g.translate(bx,by);g.rotate(.04*Math.sin(t*.8));
        _aPoly(g,[[0,-12],[0,-1.6],[6,-1.6]],L("rgb(252,250,244)","rgb(196,206,212)"));
        _aPoly(g,[[-.8,-10],[-.8,-1.6],[-4.4,-1.6]],L("rgb(222,96,78)","rgb(140,150,160)"));
        _aPoly(g,[[-6,-1],[7.5,-1],[5.4,2],[-4.2,2]],L("rgb(116,70,48)","rgb(96,66,52)"));
        g.restore();
        if(light)return;
        // the beam sweeps round: long when side on, a flash when it faces us
        const c=Math.cos(t*.4),ly=ty-4;
        g.globalCompositeOperation="lighter";
        for(const s of [c,-c]){
          const len=s*W*.75;
          if(Math.abs(s)<.05)continue;
          const f=g.createLinearGradient(tx,0,tx+len,0);
          f.addColorStop(0,"rgba(255,236,170,.8)");f.addColorStop(.35,"rgba(230,210,150,.28)");f.addColorStop(1,"rgba(200,200,160,0)");
          _aPoly(g,[[tx,ly-1],[tx+len,ly-9],[tx+len,ly+7],[tx,ly+1]],f);
        }
        _aGlow(g,tx,ly,8+8*Math.pow(1-Math.abs(c),3),[255,232,160],.8);
        g.globalCompositeOperation="source-over";
      }
    };
  },

  // ── palm beach at sunset (a clear morning by day) ──
  sunset(W,light){
    const hy=64,sx=W*.55,L=(d,n)=>light?d:n;
    const palms=[[W*.8,99,50,-9],[W*.9,100,62,7],[W*.12,101,40,8]];
    const dark=L("rgb(52,104,84)","rgb(4,3,9)"),bark=L("rgb(126,94,68)","rgb(4,3,9)");
    return {
      back(g,t){
        g.fillStyle=light?_aFade(g,0,hy,"rgb(112,184,220)","rgb(198,230,234)","rgb(253,240,214)")
                         :_aFade(g,0,hy,"rgb(26,16,56)","rgb(108,34,92)","rgb(216,82,66)","rgb(255,176,84)");
        g.fillRect(0,0,W+2,101);
        if(light)_aClouds(g,W,t,14);else _aStars(g,W,22,t);
        // long streaks of cloud lit from below
        for(let i=0;i<9;i++){
          const y=14+_aHash(i,2)*36,len=14+_aHash(i,3)*30,x=(_aHash(i,1)*W+t*(.3+.4*_aHash(i,4)))%(W+50)-45;
          g.fillStyle=L("rgba(255,255,255,.75)",y>32?"rgba(255,206,120,.55)":"rgba(226,96,110,.5)");
          g.fillRect(x,y,len,.9);g.fillRect(x+len*.2,y+1,len*.55,.9);
        }
        const r=L(7,12),y=L(38,hy-5);
        _aGlow(g,sx,y,r*3.6,[255,214,130],L(.8,.6));
        _aDot(g,sx,y,r,L("rgb(248,192,88)","rgb(255,236,170)"));
        for(const [x,top,half] of [[W*.18,53,34],[W*.36,57,26]])
          _aPoly(g,[[x-half,hy+.3],[x-half*.5,top+4],[x-half*.12,top],[x+half*.2,top+3],[x+half*.6,top+6],[x+half,hy+.3]],L("rgb(142,176,178)","rgb(74,28,68)"));
        g.fillStyle=light?_aFade(g,hy,96,"rgb(86,170,190)","rgb(150,214,212)"):_aFade(g,hy,96,"rgb(172,66,74)","rgb(36,16,54)");
        g.fillRect(0,hy,W+2,101-hy);
        for(let i=0;i<W*1.4;i++){
          const h=_aHash(i,91),d=Math.pow(_aHash(i,92),1.3),b=.5+.5*Math.sin(t*(.7+h*.6)+h*60);
          g.fillStyle=_aRgb(h>.45?L([240,252,250],[255,150,96]):L([48,132,158],[28,10,40]),b*.6);
          g.fillRect((_aHash(i,93)*W+t*(.4+d*1.4))%(W+10)-8,hy+1+d*30,(2+h*7)*(.4+d),.9);
        }
        for(let y=hy;y<96;y+=.8){
          const d=(y-hy)/32,b=.5+.5*Math.sin(y*2.6+t*1.8),half=(r*.9+d*3)*(.35+.65*b);
          g.fillStyle=_aRgb(L([255,236,180],[255,214,130]),(.3+.65*b)*(1-d*.6));
          g.fillRect(sx-half+Math.sin(y*1.4+t)*1.4,y,half*2,.8);
        }
        for(let i=0;i<7;i++){
          const x=(W*.2+i*5+(i%2)*3+t*1.8)%(W+30)-10,by=26+Math.abs(i-3)*1.8+Math.sin(t*.5+i),f=1.1*Math.sin(t*4.5+i*1.3);
          g.strokeStyle=L("rgb(70,92,104)","rgb(10,5,18)");g.lineWidth=.8;
          g.beginPath();g.moveTo(x-2.2,by-f);g.lineTo(x,by);g.lineTo(x+2.2,by-f);g.stroke();
        }
      },
      still(){},
      front(g,t){
        // surf sliding up the sand
        const wash=x=>91+2.4*Math.sin(x*.04+.6)+1.1*Math.sin(t*.55+x*.02);
        for(const [o,fill] of [[-1.3,L("rgb(252,254,254)","rgb(255,196,150)")],[0,L("rgb(240,220,178)","rgb(30,14,30)")]]){
          const p=[[0,101]];
          for(let x=0;x<=W+4;x+=4)p.push([x,wash(x)+o]);
          p.push([W+4,101]);_aPoly(g,p,fill);
        }
        palms.forEach(([x,y,h,lean],n)=>{
          const sway=Math.sin(t*.6+n*2)*.9,at=k=>[x+lean*k*k+sway*k*k,y-h*k];
          for(let i=0;i<30;i++){const [a,b]=at(i/30);g.fillStyle=bark;g.fillRect(a-1.1+i*.018,b-h/30,2.2-i*.036,h/30+.4);}
          const [px,py]=at(1);
          for(let f=0;f<9;f++){
            const ang=-Math.PI*(.02+.96*f/8)+Math.sin(t*.9+f+n)*.05,len=h*(.3+.06*Math.sin(f*2.1));
            // each frond: a drooping rib with leaflets hanging from it
            for(let i=1;i<=22;i++){
              const k=i/22,fx=px+Math.cos(ang)*len*k,fy=py+Math.sin(ang)*len*k*.75+len*.62*k*k;
              g.fillStyle=dark;g.fillRect(fx-.6,fy-.5,1.3,1);
              const leaf=len*.2*Math.sin(Math.PI*Math.min(1,k+.12));
              _aPoly(g,[[fx-.6,fy],[fx+.6,fy],[fx+Math.cos(ang)*leaf*.7,fy+leaf]],dark);
            }
          }
          for(let c=0;c<3;c++)_aDot(g,px-1.3+c*1.3,py+1.2,.95,bark);
        });
      }
    };
  },

  // ── wet street under neon signs ──
  neon(W,light,accent){
    const wy=76,mid=W*.56,L=(d,n)=>light?d:n;
    const hot=L(["200,30,110","0,120,170","190,110,0","120,60,200"],["255,60,150","60,210,255","255,180,60","180,110,255"]);
    const signs=[["ROOT",.2,28,0,9],["SSH",.34,46,1,7],["0DAY",.44,33,2,6],["CTF",.7,36,-1,8],["NMAP",.8,22,1,8],["SUDO",.075,50,3,8],["PWN",.9,47,0,8]];
    const wins=[];
    return {
      back(g){g.fillStyle=light?_aFade(g,0,wy,"rgb(166,194,212)","rgb(236,238,234)"):_aFade(g,0,wy,"rgb(10,8,26)","rgb(38,18,62)","rgb(120,44,104)");g.fillRect(0,0,W+2,101);},
      still(g){
        // distant towers down the street, then the two walls closing in
        for(let i=0;i<9;i++){const x=mid-24+i*5.4,h=20+_aHash(i,1)*24;g.fillStyle=L("rgb(178,192,206)","rgb(58,30,84)");g.fillRect(x,wy-h,5,h);}
        for(const dir of [-1,1])for(let i=4;i>=0;i--){
          const near=mid+dir*(17+i*(W*.12)),far=near+dir*W*.14,top=30-i*7+_aHash(i,dir+3)*6,x=Math.min(near,far),w=Math.abs(far-near)+.5;
          const v=L(196-i*16,30-i*4);
          g.fillStyle=L("rgb("+(v-22)+","+(v-6)+","+(v+8)+")","rgb("+v+","+(v-6)+","+(v+22)+")");g.fillRect(x,top,w,wy-top);
          g.fillStyle=L("rgba(70,90,110,.35)","rgba(0,0,0,.45)");g.fillRect(dir<0?x+w-2:x,top,2,wy-top);
          for(let a=3;a<w-3;a+=4)for(let y=top+4;y<wy-13;y+=5)wins.push([x+a,y,_aHash(a+i*9,y+dir)]);
          g.fillStyle=L("rgb(222,120,90)","rgb(150,52,72)");g.fillRect(x+w*.12,wy-11,w*.76,2);
          g.fillStyle=L("rgb(255,236,190)","rgb(255,196,120)");g.fillRect(x+w*.16,wy-8.6,w*.68,7);
          g.fillStyle=L("rgb(110,120,130)","rgb(40,22,40)");for(let k=1;k<4;k++)g.fillRect(x+w*(.16+.17*k),wy-8.6,.9,7);
        }
        g.strokeStyle=L("rgb(90,104,118)","rgb(12,8,22)");g.lineWidth=.8;
        for(let i=0;i<4;i++){g.beginPath();g.moveTo(mid-40-i*12,12+i*6);g.quadraticCurveTo(mid,34+i*3,mid+44+i*10,10+i*7);g.stroke();}
      },
      front(g,t,C,R){
        for(const [x,y,h] of wins)if(_aHash(h*91,Math.floor(t*.05+h*8))<.4){g.fillStyle=L("rgba(90,130,160,.7)",h>.5?"rgba(255,200,120,.75)":"rgba(120,150,220,.5)");g.fillRect(x,y,1.8,2.2);}
        g.textAlign="center";g.textBaseline="middle";
        for(const [word,fx,y,c,size] of signs){
          const x=fx*W,on=_aHash(Math.floor(t*9),x)>.06||Math.sin(t*.7+x)<.6,rgb=c<0?accent.join():hot[c],w=word.length*size*.62+4,h=size*1.35;
          if(!light&&on)_aGlow(g,x,y,w*.9,rgb,.4);
          g.fillStyle=L("rgb(250,250,246)","rgb(10,6,20)");g.fillRect(x-w/2,y-h/2,w,h);
          g.strokeStyle=g.fillStyle="rgba("+rgb+","+(on?1:.3)+")";g.lineWidth=.9;g.strokeRect(x-w/2,y-h/2,w,h);
          g.font="bold "+size+"px Consolas,Menlo,monospace";g.fillText(word,x,y+size*.05);
        }
        // someone walking home under an umbrella
        const px=mid-14+((t*1.1)%30),bob=.3*Math.sin(t*5),ink=L("rgb(48,56,70)","rgb(6,4,12)");
        g.fillStyle=ink;g.fillRect(px-1.2,wy-9+bob,2.6,5.6);g.fillRect(px-1.1+Math.sin(t*5)*.7,wy-3.6,1,3.6);g.fillRect(px+.3-Math.sin(t*5)*.7,wy-3.6,1,3.6);_aDot(g,px+.1,wy-10+bob,1.3,ink);
        g.fillStyle=L("rgb(206,52,72)","rgb(200,40,80)");g.beginPath();g.arc(px+.6,wy-11+bob,5,Math.PI,0);g.fill();
        _aMirror(g,t,C,R,wy,L("rgb(150,170,184)","rgb(8,6,18)"),L(.55,.7),1.7);
        g.setTransform(R/100,0,0,R/100,0,0);
        g.strokeStyle=L("rgba(80,110,140,.5)","rgba(170,190,240,.38)");g.lineWidth=.6;g.beginPath();
        for(let i=0;i<W*.55;i++){const v=70+_aHash(i,43)*50,y=(_aHash(i,42)*110+t*v)%110-8,x=(_aHash(i,41)*(W+20)-y*.14);g.moveTo(x,y);g.lineTo(x-.7,y+5);}
        g.stroke();
        for(let i=0;i<W*.2;i++){const h=_aHash(i,45),a=(t*(1+h)+h*9)%1,x=_aHash(i+Math.floor(t*(1+h)+h*9)*7,46)*W,y=wy+2+h*22;g.strokeStyle=L("rgba(255,255,255,","rgba(190,200,250,")+(1-a)*.7+")";g.beginPath();g.ellipse(x,y,a*4,a*1.4,0,0,7);g.stroke();}
      }
    };
  },

  // ── tent and campfire, Milky Way overhead ──
  camp(W,light){
    const fx=W*.56,fy=87,tx=W*.36,L=(d,n)=>light?d:n;
    const tree=L({trunk:"rgb(104,76,54)",dark:"rgb(46,100,74)",lit:"rgb(84,142,100)",snow:"rgb(120,170,120)"},{trunk:"rgb(8,8,14)",dark:"rgb(5,8,16)",lit:"rgb(10,18,28)",snow:"rgb(16,28,40)"});
    const river=u=>[W*(.98-.8*u),4+u*62];
    return {
      back(g,t){
        g.fillStyle=light?_aFade(g,0,70,"rgb(132,190,224)","rgb(234,242,236)"):_aFade(g,0,72,"rgb(7,8,26)","rgb(24,24,60)","rgb(66,48,92)");
        g.fillRect(0,0,W+2,101);
        if(light){_aSun(g,W*.8,18,5);_aClouds(g,W,t,18);return;}
        for(let i=0;i<16;i++){const [x,y]=river(i/15);_aGlow(g,x,y,15+6*_aHash(i,1),i%3?[96,84,190]:[190,110,170],.2);}
        for(let i=0;i<W*5;i++){
          const u=_aHash(i,51),o=(_aHash(i,52)+_aHash(i,53)+_aHash(i,54)-1.5)*30,[x,y]=river(u),h=_aHash(i,55);
          if(Math.abs(o+3)<2.4&&h<.8)continue; // dust lane
          g.fillStyle=_aRgb(h>.7?[255,226,214]:[186,196,255],.12+.5*h*(1-Math.abs(o)/45));g.fillRect(x+o*.5,y+o,.8,.8);
        }
        _aStars(g,W,70,t);
        const a=(t%9)/1.1;
        if(a<1){const x=W*(.2+.3*_aHash(Math.floor(t/9),1))+a*34,y=8+a*14;for(let i=0;i<9;i++){g.fillStyle=_aRgb([240,245,255],(1-i/9)*(1-a));g.fillRect(x-i*1.5,y-i*.62,1.3,.9);}}
      },
      still(g){
        _aHills(g,W,62,6,2,L("rgb(150,182,186)","rgb(26,26,54)"));
        _aHills(g,W,69,4,5,L("rgb(112,156,140)","rgb(15,17,36)"));
        for(let i=0;i<W/4;i++)_aPine(g,_aHash(i,21)*W,77+_aHash(i,22)*3,9+_aHash(i,23)*9,tree);
        _aHills(g,W,80,1.4,1,light?_aFade(g,78,100,"rgb(158,192,120)","rgb(96,140,84)"):_aFade(g,78,100,"rgb(22,26,34)","rgb(8,10,16)"));
        for(const [x,y,h] of [[W*.03,98,52],[W*.13,95,38],[W*.86,97,46],[W*.95,100,60]])_aPine(g,x,y,h,tree);
      },
      front(g,t){
        const f=.8+.12*Math.sin(t*9)+.1*Math.sin(t*13.7+1);
        if(!light){g.save();g.translate(fx,fy);g.scale(1,.5);_aGlow(g,0,0,52*f,[255,130,50],.55);g.restore();_aGlow(g,fx,fy-6,24*f,[255,150,60],.45);}
        // tent, lit from inside at night
        const glow=.85+.1*Math.sin(t*1.3);
        _aPoly(g,[[tx-15,89],[tx,68],[tx+4,68],[tx+22,87],[tx+12,90]],L("rgb(196,96,52)","rgb(86,36,22)"));
        _aPoly(g,[[tx-15,89],[tx,68],[tx+12,90]],L("rgb(244,150,74)","rgb("+[236,140,62].map(v=>Math.round(v*glow))+")"));
        _aPoly(g,[[tx-4,89.4],[tx,72],[tx+5,89.8]],L("rgb(110,62,44)","rgb(255,214,136)"));
        if(!light){g.fillStyle="rgb(70,34,22)";g.fillRect(tx-1.4,83,2.6,6);_aDot(g,tx-.1,81.6,1.5,"rgb(70,34,22)");}
        // logs, flames, sparks, smoke
        g.strokeStyle=L("rgb(112,76,50)","rgb(74,42,26)");g.lineWidth=1.8;
        g.beginPath();g.moveTo(fx-6,fy+1.6);g.lineTo(fx+5,fy-1.2);g.moveTo(fx+6,fy+1.6);g.lineTo(fx-5,fy-1.2);g.stroke();
        for(const [c,k] of [["rgb(238,84,30)",1],["rgb(255,160,48)",.68],["rgb(255,236,150)",.36]])
          for(let i=-2;i<=2;i++){
            const h=(13-Math.abs(i)*3.4)*k*(.8+.3*Math.sin(t*(7+i)+i*2)),x=fx+i*1.9*k,s=Math.sin(t*6+i*3)*1.2*k;
            _aPoly(g,[[x-2.1*k,fy-.6],[x-1.3*k+s*.3,fy-h*.5],[x+s,fy-h],[x+1.5*k+s*.3,fy-h*.45],[x+2.1*k,fy-.6]],c);
          }
        for(let i=0;i<14;i++){const a=(t*(.3+.2*_aHash(i,1))+i/14)%1;g.fillStyle=_aRgb([255,170,70],(1-a)*L(.6,1));g.fillRect(fx+Math.sin(a*9+i*2)*(2+a*6),fy-9-a*34,.8,.8);}
        for(let i=0;i<8;i++){const a=(t*.06+i/8)%1;_aDot(g,fx+a*16+Math.sin(a*6+i)*2,fy-16-a*42,1.5+a*5,_aRgb(L([226,232,234],[120,116,140]),(1-a)*L(.6,.16)));}
      }
    };
  },

  // ── white marble palace over a reflecting pool ──
  palace(W,light){
    const cx=W*.52,wy=74,L=(d,n)=>light?d:n;
    const white=L("rgb(250,246,238)","rgb(236,206,206)"),mid=L("rgb(214,212,212)","rgb(168,124,148)"),deep=L("rgb(150,160,176)","rgb(82,52,94)");
    const dome=(g,x,y,r)=>{
      // onion dome: lit left, shaded right, with a spire
      for(const [from,col] of [[-1,white],[.25,mid]]){
        const p=[];
        for(let i=0;i<=24;i++){const a=i/24,w=r*(a<.7?1.02+.12*Math.sin(a/.7*Math.PI):1.02*Math.pow(1-(a-.7)/.3,.62));p.push([x+w,y-a*r*1.75]);if(from<0)p.unshift([x-w,y-a*r*1.75]);else p.unshift([x+w*from,y-a*r*1.75]);}
        _aPoly(g,p,col);
      }
      g.fillStyle=L("rgb(200,160,80)","rgb(250,196,120)");g.fillRect(x-.35,y-r*1.75-r*.5,.8,r*.55);
    };
    const arch=(g,x,y,w,h,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(x-w/2,y);g.lineTo(x-w/2,y-h*.6);g.quadraticCurveTo(x-w/2,y-h*.85,x,y-h);g.quadraticCurveTo(x+w/2,y-h*.85,x+w/2,y-h*.6);g.lineTo(x+w/2,y);g.fill();};
    return {
      back(g,t){
        g.fillStyle=light?_aFade(g,0,wy,"rgb(126,186,222)","rgb(240,240,228)"):_aFade(g,0,wy,"rgb(22,16,54)","rgb(94,42,108)","rgb(222,104,104)","rgb(255,186,120)");
        g.fillRect(0,0,W+2,101);
        if(light)_aClouds(g,W,t,16);else _aStars(g,W,26,t);
        _aGlow(g,W*.2,L(18,62),30,[255,220,150],.7);_aDot(g,W*.2,L(18,62),L(5,8),L("rgb(246,190,84)","rgb(255,236,180)"));
        for(let i=0;i<9;i++){
          const x=(i*6+(i%3)*4+t*2.2)%(W+40)-20,y=20+(i%4)*3.5+Math.sin(t*.4+i)*2,f=1.1*Math.sin(t*5+i*1.7);
          g.strokeStyle=L("rgb(80,96,110)","rgb(36,18,48)");g.lineWidth=.8;g.beginPath();g.moveTo(x-1.9,y-f);g.lineTo(x,y);g.lineTo(x+1.9,y-f);g.stroke();
        }
      },
      still(g){
        _aHills(g,W,70,1.6,3,L("rgb(120,164,128)","rgb(62,32,70)"));
        for(const s of [-1,1])for(const [d,h] of [[44,40],[33,36]]){
          const x=cx+s*d,top=68-h;
          _aPoly(g,[[x-1.5,top],[x+1.5,top],[x+2.3,68],[x-2.3,68]],white);
          _aPoly(g,[[x+.4,top],[x+1.5,top],[x+2.3,68],[x+.6,68]],mid);
          g.fillStyle=deep;for(const k of [.0,.36,.7])g.fillRect(x-2.5,top+h*k,5,1);
          dome(g,x,top-.6,1.9);
        }
        g.fillStyle=mid;g.fillRect(cx-50,67,100,7.2);g.fillStyle=white;g.fillRect(cx-50,67,100,1.6);
        g.fillStyle=deep;for(let i=0;i<24;i++)g.fillRect(cx-48.5+i*4.1,70,1.6,4);
        g.fillStyle=mid;g.fillRect(cx-6.8,37,13.6,7);dome(g,cx,38,7.6);
        dome(g,cx-13.5,43,3.4);dome(g,cx+13.5,43,3.4);
        g.fillStyle=white;g.fillRect(cx-24,43,48,24.2);
        _aPoly(g,[[cx+18,43],[cx+24,43],[cx+24,67.2],[cx+18,67.2]],mid);
        g.fillStyle=white;g.fillRect(cx-8,39.6,16,28);g.fillStyle=mid;g.fillRect(cx-8,39.6,16,1);
        arch(g,cx,67,10.5,22,deep);arch(g,cx,67,5,12,L("rgb(92,100,120)","rgb(255,190,110)"));
        for(const s of [-1,1])for(const y of [66.5,54.5]){arch(g,cx+s*13,y,5.4,9.4,deep);arch(g,cx+s*20.6,y,3.8,9.4,deep);}
        for(const s of [-1,1])for(let i=0;i<5;i++){
          const x=cx+s*(57+i*11),h=13+i*3.4;
          g.fillStyle=L("rgb(54,110,82)","rgb(20,14,34)");g.beginPath();g.ellipse(x,74-h/2,2+i*.35,h/2,0,0,7);g.fill();
          g.fillStyle=L("rgb(98,150,104)","rgb(44,28,58)");g.beginPath();g.ellipse(x-.8,74-h/2,.8+i*.15,h*.4,0,0,7);g.fill();
        }
      },
      front(g,t,C,R){
        _aMirror(g,t*.6,C,R,wy,L("rgb(140,180,196)","rgb(40,22,58)"),L(.6,.7),1.9);
        g.setTransform(R/100,0,0,R/100,0,0);
        for(let i=0;i<W*.35;i++){const h=_aHash(i,71),b=Math.sin(t*(.5+h)+h*50);if(b>.3){g.fillStyle=_aRgb(L([255,255,255],[255,196,170]),b*.35);g.fillRect(_aHash(i,73)*W,wy+1.5+_aHash(i,72)*24,2+h*5,.8);}}
      }
    };
  }
};
