(() => {
  'use strict';
  const games = window.games = window.games || {};
  const clamp = (n,min,max) => Math.max(min, Math.min(max,n));
  const grad = (id,a,b) => `<linearGradient id="kc-${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const path = (d,fill,attr='') => `<path d="${d}" fill="${fill}" ${attr}></path>`;
  const stroke = (d,color,w,attr='') => path(d,'none',`stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${attr}`);
  const spot = (x,y,r,fill,attr='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${attr}></circle>`;
  const star = (x,y,scale,color='#ffcb41')=>`<g transform="translate(${x},${y}) scale(${scale})">${path('M0 -17 Q3 -4 14 0 Q3 3 0 17 Q-2 4 -14 0 Q-3 -3 0 -17Z',color)}</g>`;
  const face=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})">${spot(-22,0,4.8,'#3d2746')}${spot(22,0,4.8,'#3d2746')}
    ${spot(-23,-1,1.5,'white')}${spot(21,-1,1.5,'white')}
    ${stroke('M-8 5 Q0 16 8 5','#3d2746',3.6)}
    <ellipse cx="-31" cy="9" rx="8" ry="5" fill="#ff8c9c"></ellipse><ellipse cx="31" cy="9" rx="8" ry="5" fill="#ff8c9c"></ellipse></g>`;
  const btn=(icon,text,id='act')=>`<button type="button" class="krc-btn" data-kc="${id}">${icon || ''}${text}</button>`;
  const defs=`<filter id="kc-shadow" x="-40%" y="-40%" width="180%" height="190%"><feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="#422e68" flood-opacity=".16"/></filter>
  <filter id="kc-tiny" x="-40%" y="-40%" width="180%" height="190%"><feDropShadow dx="0" dy="2.5" stdDeviation="1.4" flood-color="#402047" flood-opacity=".19"/></filter>
  <pattern id="kc-dots" patternUnits="userSpaceOnUse" width="21" height="21"><circle cx="10" cy="10" r="1.3" fill="#988bc9" opacity=".25"></circle></pattern>`;
  const pos=(svg,e)=>{
    const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
    const mat=svg.getScreenCTM();
    return mat?p.matrixTransform(mat.inverse()):{x:-1000,y:-1000};
  };
  const wiggle=(node)=>{
    if (!node) return;
    node.classList.remove('krc-wiggle'); node.getBoundingClientRect(); node.classList.add('krc-wiggle');
  };
  function setup(root,api,label,colors,more=''){
    root.innerHTML=`<div class="krc"><svg class="krc-board" viewBox="0 0 640 338" role="group" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">
    <defs>${defs}${grad('bg',...colors)}${more}</defs>
    <rect x="1" y="1" width="638" height="336" rx="32" fill="url(#kc-bg)" stroke="${colors[1]}" stroke-width="2"></rect>
    <rect x="1" y="1" width="638" height="336" rx="32" fill="url(#kc-dots)" opacity=".73"></rect>
    <g class="krc-live"></g></svg><div class="krc-tools"></div></div>`;
    const wrap=root.firstElementChild, svg=wrap.firstElementChild, board=svg.lastElementChild, tray=wrap.lastElementChild;
    const later=(ms,fn)=>setTimeout(()=>{if(wrap.isConnected)fn()},ms);
    const icon=name=>api.icon?api.icon(name):'';
    const tools=(html)=>{
      const current=wrap.contains(document.activeElement)?document.activeElement:null;
      const transfer=current && current.matches(':focus-visible');
      tray.innerHTML=html;
      if (transfer) tray.querySelector('button:enabled')?.focus({preventScroll:true});
    };
    const done=(ms=800)=>later(ms,()=>api.win());
    return {wrap,svg,board,tray,later,icon,tools,done};
  }

  // Cut three coloured sheets, then fold the lower vertex of a square.
  games.gunting=function(root,api){
    const extra=grad('pink','#ffacd0','#ff73ac')+grad('yellow','#ffe576','#ffbc30')+grad('green','#9df0ac','#55cc92')
      +grad('metal','#fff','#a2b5d1')+grad('red','#ff6271','#e92652')+grad('fold','#ffda47','#ffac23');
    const {svg,board,tray,later,icon,tools,done}=setup(root,api,'Gunting tiga garisan dan lipat kertas',['#f5f1ff','#e8e6ff'],extra);
    const colors=['pink','yellow','green'], lines=['lurus','beralun','zigzag'];
    const cuts=['M4 15H46','M4 16 Q10 1 18 15T32 15T46 15','M4 21L14 9 25 21 36 9 46 21','M8 25L25 4 42 25Z'];
    let stage=0, t=0, busy=false, drag=null, lastBeat=0;
    const px=p=>108+p*424;
    const py=p=>163+(stage===0?0:stage===1?Math.sin(4*Math.PI*p)*39:39*(1-4*Math.abs((p*3)%1-.5)));
    const line=(n=1)=>{
      let points=`M${px(0)} ${py(0)}`;
      for(let i=1; i<144*n; i++) points+=`L${px(i/144).toFixed(2)} ${py(i/144).toFixed(2)}`;
      return points+`L${px(n).toFixed(2)} ${py(n).toFixed(2)}`;
    };
    function scissors(n){
      const angle=clamp(Math.atan2(py(Math.min(1,n+.01))-py(Math.max(0,n-.01)),8.48)*180/Math.PI,-30,30);
      const blade=`<path d="M-56 -7 Q-61 -11 -54 -14 L-11 -9 L-5 -9 L9 -9 Q13 -4 5 -2 L-36 0Z" fill="url(#kc-metal)" stroke="#475674" stroke-width="2.4" transform="translate(0,7)"></path>
        <ellipse cx="-68" cy="0" rx="20" ry="14" fill="none" stroke="#ab1646" stroke-width="12"></ellipse><ellipse cx="-68" cy="0" rx="20" ry="14" fill="none" stroke="url(#kc-red)" stroke-width="8"></ellipse>
        ${stroke('M-80 -9 Q-73 -14 -66 -13','#ffcbc8',2)}`;
      const spread=14+4*Math.sin(n*44);
      return `<g transform="translate(${px(n)},${py(n)}) rotate(${angle})" filter="url(#kc-tiny)" class="krc-grab" data-cut="1">
        <g transform="translate(-32,0) rotate(${spread}) translate(39,0)">${blade}</g>
        <g transform="translate(-32,0) rotate(${-spread}) translate(39,0)">${blade}</g>
        ${spot(-32,0,6,'#435178')}${spot(-32,-1,4,'#e3f1ff')}
        <rect x="-110" y="-51" width="130" height="102" fill="transparent"></rect></g>`;
    }
    const tabs=()=>`<div class="krc-chips" role="img" aria-label="Langkah ${stage+1} daripada 4">${cuts.map((d,i)=>`<span class="krc-chip" ${i===stage?'data-current':i<stage?'data-done':''}><svg viewBox="0 0 50 30">${stroke(i<stage?'M13 16L21 24L38 6':d,'currentColor',5)}</svg></span>`).join('')}</div>`;
    function updateCut(){
      const active=board.querySelector('.krc-moving');
      const next=clamp((Math.floor(t*4+1e-5)+1)/4,0,1);
      active.innerHTML=`${t>0?stroke(line(t),'#f4f1ff',6):''}
      ${t>0?stroke(line(t),'#7852be',1.8):''}
      ${t<1?`<g data-next="1" class="krc-tap"><g class="krc-breathe">${spot(px(next),py(next),17,'#ffffffc9')}${spot(px(next),py(next),10,'#694cd4','stroke="white" stroke-width="3"')}</g>${spot(px(next),py(next),34,'transparent')}</g>`:''}
      ${scissors(t)}`;
    }
    function drawCut(){
      const track=line();
      const halves=[track+'V60Q532 49 521 49H119Q108 49 108 60Z',track+'V272Q532 283 521 283H119Q108 283 108 272Z'];
      board.innerHTML=`${star(59,58,1.1)}${star(589,247,.8,'#cd8cf1')}${star(560,65,.6,'#ffac5c')}
        <g filter="url(#kc-shadow)">${halves.map(d=>path(d,`url(#kc-${colors[stage]})`,'class="krc-half" style="transition:transform .38s ease-in-out"')).join('')}</g>
        ${stroke('M116 73 V62 Q116 57 122 57 H514','#fff7',5)}
        <g class="krc-guide">${stroke(track,'#ffffffcb',7)}${stroke(track,'#45375f',4,'stroke-dasharray="9 11"')}</g>
        <g class="krc-moving"></g>`;
      updateCut();
      tools(tabs()+btn(icon('scissors'),'Gunting'));
      api.say(`Seret gunting ikut garisan ${lines[stage]} atau sentuh titik ungu.`);
    }
    function cut(n){
      if (busy || stage===3 || n<=t) return;
      t=clamp(n,0,1);
      if(t>=.982)t=1;
      updateCut();
      if(t-lastBeat>=.09||t===1){api.sound('snip');lastBeat=t}
      if(t<1)return;
      busy=true;drag=null;
      tray.querySelector('button').disabled=true;
      board.querySelector('.krc-guide').innerHTML='';
      board.querySelector('.krc-moving').innerHTML='';
      board.querySelectorAll('.krc-half').forEach((p,i)=>{p.style.transform=`translateY(${i?24:-24}px)`});
      api.progress(stage+1,4);
      api.say('Bagus! Kertas sudah dipotong.');
      later(760,()=>{stage++;t=0;lastBeat=0;busy=false;if(stage===3)drawFold();else drawCut()});
    }
    const advance=()=>cut((Math.floor(4*t+1e-5)+1)/4);
    function drawFold(){
      api.say('Temukan bucu bawah dengan bucu atas untuk membuat segi tiga.');
      board.innerHTML=`${star(104,102,1.15)}${star(543,223,.85,'#bc88ff')}${star(565,77,.65)}
      <g filter="url(#kc-shadow)">${path('M176 169 L320 25 L464 169 L320 313Z','url(#kc-yellow)')}</g>
      ${stroke('M188 167 L320 35 L449 164','#fff9',5)}
      ${stroke('M182 169H458','#9e5d2c',3,'stroke-dasharray="10 10"')}
      <g id="kc-flap">${path('M176 169H464L320 313Z','url(#kc-fold)')}</g>
      <g id="kc-hint">${stroke('M320 293 V51','#8d58d3',4,'stroke-dasharray="4 10"')}
        ${stroke('M305 70L320 51L335 70','#8d58d3',5)}
        ${spot(320,25,17,'white','stroke="#8d58d3" stroke-width="3" stroke-dasharray="4 5"')}
        <g class="krc-grab">${spot(320,309,19,'white')}<g class="krc-breathe">${spot(320,309,13,'#8256d9')}</g></g>
      </g>`;
      tools(tabs()+btn(icon('fold-vertical'),'Lipat kertas'));
    }
    function fold(){
      if(busy)return;
      busy=true;drag=null;
      api.sound('pop');tray.querySelector('button').disabled=true;
      board.innerHTML=`${star(104,102,1.15)}${star(543,223,.85,'#bc88ff')}${star(565,77,.65)}
        <g filter="url(#kc-shadow)">${path('M176 169L320 25L464 169Z','url(#kc-yellow)')}</g>
        <g class="krc-fold">${path('M176 169L320 25L464 169Z','url(#kc-fold)')}${stroke('M193 162L320 36L447 162','#fff7',4)}</g>`;
      later(520,()=>{
        board.insertAdjacentHTML('beforeend',`<g class="krc-arrive">${face(320,115)}${star(426,87,1.1)}${star(229,124,.65,'#fc77a7')}</g>`);
        api.progress(4,4);api.say('Kertas segi empat sama kini menjadi segi tiga!');done(870);
      });
    }
    tray.addEventListener('click',e=>{if(e.target.closest('button')&&!busy){stage===3?fold():advance()}});
    svg.addEventListener('pointerdown',e=>{
      if(busy||drag||!e.isPrimary||e.button!==0)return;
      const p=pos(svg,e);
      if(stage===3){
        if(Math.abs(p.x-320)>170 || Math.abs(p.x-320)+Math.abs(p.y-169)>185)return;
        if(p.y<131){fold();return}
        drag={id:e.pointerId,x:p.x,y:p.y};
      }else{
        if(e.target.closest('[data-next]')){advance();return}
        const x=px(t),y=py(t);
        if(e.target.closest('[data-cut]')||Math.hypot(p.x-x,p.y-y)<39){
          drag={id:e.pointerId,x:p.x,y:p.y,offsetX:x-p.x,offsetY:y-p.y};
        }else{
          const n=clamp((p.x-108)/424,0,1);
          if(n>t && n-t<.32 && Math.abs(p.y-py(n))<39){cut(n);return}
          api.say('Mulakan pada gunting. Ikut titik ungu.');return;
        }
      }
      svg.setPointerCapture(e.pointerId);
    });
    svg.addEventListener('pointermove',e=>{
      if(!drag||drag.id!==e.pointerId||busy)return;
      const p=pos(svg,e);
      if(stage===3){
        const tip=clamp(313+p.y-drag.y,25,313);
        if(tip<80){fold();return}
        board.querySelector('#kc-flap').innerHTML=path(`M176 169H464L320 ${tip}Z`,'url(#kc-fold)');
        board.querySelector('#kc-hint').style.visibility='hidden';
      }else{
        const n=clamp((p.x+drag.offsetX-108)/424,0,1);
        if(n>t && n-t<.22 && Math.abs(p.y+drag.offsetY-py(n))<46)cut(n);
      }
    });
    function release(e){
      if(!drag||e.pointerId!==drag.id)return;
      const p=pos(svg,e), tapped=e.type==='pointerup'&&Math.hypot(p.x-drag.x,p.y-drag.y)<12;
      drag=null;
      if(stage===3){if(tapped || p.y<120)fold();else drawFold()}
      else if(tapped)advance();
    }
    svg.addEventListener('pointerup',release);svg.addEventListener('pointercancel',release);
    api.progress(0,4);drawCut();
  };

  // One sheet tears into eight pieces. Crumple each one, then build an apple collage.
  games.epal=function(root,api){
    const apple='M454 72 C374 27 294 81 303 181 C308 249 358 340 423 318 Q454 306 485 318 C550 340 600 249 605 181 C614 81 534 27 454 72Z';
    const slots=[[366,129],[454,137],[542,129],[366,208],[454,216],[542,208],[410,281],[498,281]];
    const paperCenters=slots.map((_,i)=>[85+114*(i%2),53+Math.floor(i/2)*77]);
    const extra=grad('leaf','#bde957','#58b740')+grad('stock','#ff6866','#df1454')+grad('flesh','#fff5db','#ffded5')
      +`<clipPath id="kc-apple">${path(apple,'white')}</clipPath>`;
    const {svg,board,tray,icon,tools,done}=setup(root,api,'Koyak dan ramas kertas merah untuk membuat kolaj epal',['#fff8e0','#ffecca'],extra);
    let torn=false, pile=[], used=[], drag=null, last=-1, selected=-1;
    const shades=['#ff4654','#e7243e','#ff6d62','#f93440','#d72239','#ff5f66','#ff8581','#f04248','#ff5350','#c32443','#fe3946','#f92b3b','#ff6051'];
    function ball(i,r){
      const loop=[[3,-48],[24,-44],[33,-33],[47,-22],[44,-6],[50,11],[36,37],[19,40],[3,48],[-16,45],[-33,37],[-43,19],[-50,6],[-41,-17],[-32,-33],[-17,-37]];
      const inner=[[8,-28],[21,-26],[18,-19],[33,-9],[16,3],[26,12],[14,18],[9,30],[0,23],[-14,32],[-10,16],[-29,15],[-19,0],[-33,-12],[-17,-19],[-11,-26]];
      let art=path('M'+loop.join(' ')+'Z','#dc1a40');
      loop.forEach((a,j)=>{
        const k=(j+1)%loop.length;
        const tri=(a,b,c,color)=>path(`M${a}L${b} ${c}Z`,color,`stroke="${color}" stroke-width=".6"`);
        art+=tri(a,loop[k],inner[j],shades[(j+3*i)%13]);
        art+=tri(loop[k],inner[k],inner[j],shades[(j*3+4+i)%13]);
        art+=tri([3,-4],inner[k],inner[j],shades[(j+8)%13]);
      });
      return `<g transform="rotate(${(i*47)%90-45}) scale(${r/50})">${art}
        ${stroke('M-32 -29L-18 -19L-26 -8 M3 -36L17 -27 M30 9L23 17L11 14','#fff7',2.2)}
        ${stroke('M-39 7L-29 15L-24 24 M6 35L17 26L29 25','#a51c3f88',3)}</g>`;
    }
    const ripped=(i)=>{
      const jag='M-45 -25 L-37 -28 -32 -25 -27 -28 -15 -24 -4 -28 5 -25 16 -28 33 -23 46 -27 43 -15 47 -9 43 2 47 8 43 19 46 26 37 23 25 27 18 24 10 27 2 25 -9 28 -22 24 -36 28 -46 24 -44 13 -47 5 -43 -6 -47 -16Z';
      return `<g transform="rotate(${[-5,8,6,-5,-6,3,7,-4][i]})">${path(jag,'url(#kc-stock)','stroke="#fff1f1" stroke-width="1.7"')}${stroke('M-39 -18L-27 -21 -14 -17','#fff6',3.5)}</g>`;
    };
    function source(){
      if(!torn){
        const tear='M139 52L136 68 146 81 135 99 144 116 132 129 145 145 136 157 147 170 133 185 142 201 136 215 143 227 135 241 144 259 138 279';
        const along='M40 0L52 -4 72 4 86 -5 98 0 110 -5 122 3 141 -3 153 2 170 -3 184 3 198 -4 216 3 238 0';
        return `<g data-paper="1" class="krc-tap">
           <g filter="url(#kc-shadow)"><rect x="37" y="51" width="206" height="232" rx="5" fill="url(#kc-stock)"></rect></g>
           ${path('M205 51L243 88H205Z','#b1284790')}${path('M205 51H243V88Z','#fff4df')}
           ${path('M205 51L243 88H205Z','#ffac99')}
           ${stroke('M45 78V59H98','#ffbcaf',3)}
           ${stroke(tear,'#fff9',3,'stroke-dasharray="6 6"')}
           ${[110,167,226].map(y=>stroke(along,'#fff9',3,`transform="translate(0,${y})" stroke-dasharray="6 6"`)).join('')}
           <g class="krc-breathe">${spot(139,169,23,'#fff')}${spot(139,169,13,'#7957da')}</g>
        </g>`;
      }
      return paperCenters.map(([x,y],i)=>{
        if(used.includes(i))return spot(x,y,13,'#fbe2ba');
        const ready=pile.includes(i);
        return `<g data-piece="${i}" class="${ready?'krc-grab':'krc-tap'}" transform="translate(${x} ${y})">
           ${selected===i?spot(0,0,36,'#ffdf94','stroke="#7445ce" stroke-width="3.5"'):''}
           <g filter="url(#kc-tiny)"><g class="${last===i||last===-2?'krc-arrive':''}">
             ${ready?ball(i,31):ripped(i)}
           </g></g>
           <rect x="-49" y="-35" width="98" height="70" fill="transparent"></rect>
         </g>`;
      }).join('');
    }
    const filled=Array(8).fill(-1);
    function draw(){
      const complete=used.length===8, ready=pile.length===8;
      board.innerHTML=`${star(274,44,.75)}${star(593,46,.72,'#ff8f74')}${star(275,298,.95,'#ff8f74')}
        ${stroke('M452 87Q452 49 432 24','#8d402b',16)}${stroke('M450 64Q446 41 430 25','#c07f39',6)}
        ${path('M456 59Q463 4 539 15Q522 65 456 59Z','url(#kc-leaf)','stroke="#368b46" stroke-width="3"')}
        ${stroke('M457 56Q478 36 519 24','#429d40',3)}
        ${stroke('M474 32Q490 18 516 19','#fff9',4)}
        ${path(apple,complete?'#f73243':'url(#kc-flesh)','stroke="#fff" stroke-width="11" filter="url(#kc-shadow)"')}
        <g clip-path="url(#kc-apple)">${slots.map(([x,y],i)=>{
          const j=filled[i];
          return j>=0?`<g transform="translate(${x},${y})"><g class="${last===i?'krc-arrive':''}" filter="url(#kc-tiny)">${ball(j,i===1||i===4?55:67)}</g></g>`:'';
        }).join('')}</g>
        ${path(apple,'none',`stroke="${complete?'#bb2039':'#ee6271'}" stroke-width="4"`)}
        ${slots.map(([x,y],i)=>{
          if(filled[i]>=0)return '';
          return `<g data-slot="${i}" class="${ready?'krc-tap':''}">
            ${spot(x,y,30,ready?'#fff9ee':'#fff8f0',`stroke="${ready?'#eb4657':'#ee9f9b'}" stroke-width="3" stroke-dasharray="5 5"`)}
            ${ready?stroke(`M${x-9} ${y}h18 M${x} ${y-9}v18`,'#eb4657',4):''}
            ${spot(x,y,39,'transparent')}
          </g>`;
        }).join('')}
        ${source()}${complete?star(329,75,1.1)+star(576,261,.95)+star(412,26,.68):''}`;
      tools(complete?'':!torn?btn(icon('hand'),'Koyak kertas'):!ready?btn(icon('hand'),'Ramas semua'):btn(icon('hand'),'Tampal satu'));
      last=-1;
    }
    function tear(){
      torn=true;last=-2;
      api.sound('snip');api.progress(1,10);api.say('Sentuh setiap cebisan untuk meramasnya menjadi bebola.');
      draw();
    }
    function crush(i){
      if(!torn||pile.length===8)return;
      pile=i===-2?slots.map((_,k)=>k):pile.concat([i]);
      last=i;
      api.sound('pop');
      if(pile.length===8){
        api.progress(2,10);
        api.say('Seret bebola ke epal atau sentuh bulatan kosong.');
      }
      draw();
    }
    function place(i,j){
      if(i<0||filled[i]!==-1||pile.length<8)return;
      if(j<0)j=selected>=0?selected:pile.find(p=>!used.includes(p));
      if(used.includes(j)||j==null)return;
      last=i; selected=-1; filled[i]=j; used.push(j);
      api.sound('good');api.progress(2+used.length,10);
      draw();
      if(used.length===8){api.say('Kolaj epal merah kamu sudah siap!');done(1100)}
    }
    tray.addEventListener('click',e=>{
      if(!e.target.closest('button'))return;
      if(!torn)tear();
      else if(pile.length<8)crush(-2);
      else place(filled.indexOf(-1),-1);
    });
    svg.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0||drag||used.length===8)return;
      const p=pos(svg,e);
      if(!torn){
        if(e.target.closest('[data-paper]'))tear();
        else api.say('Sentuh kertas merah untuk mengoyakkannya.');
        return;
      }
      const piece=e.target.closest('[data-piece]'), slot=e.target.closest('[data-slot]');
      if(piece){
        const j=+piece.dataset.piece;
        if(!pile.includes(j)){crush(j);return}
        if(pile.length<8){api.say('Ramas cebisan yang masih leper.');return}
        selected=j;
        drag={id:e.pointerId,j,p};
        svg.setPointerCapture(e.pointerId);
        draw();
        return;
      }
      if(slot && pile.length===8)place(+slot.dataset.slot,-1);
      else if(pile.length<8)api.say('Ramas semua cebisan dahulu.');
    });
    svg.addEventListener('pointermove',e=>{
      if(!drag||e.pointerId!==drag.id)return;
      const p=pos(svg,e), node=board.querySelector(`[data-piece="${drag.j}"]`);
      if(!node)return;
      node.setAttribute('transform',`translate(${p.x} ${p.y})`);
      if(board.lastElementChild!==node)board.appendChild(node);
    });
    function release(e){
      if(!drag||e.pointerId!==drag.id)return;
      const p=pos(svg,e), {j}=drag;drag=null;
      const distances=slots.map(([x,y],i)=>filled[i]<0?Math.hypot(p.x-x,p.y-y):Infinity);
      const d=Math.min(...distances);
      if(e.type==='pointerup' && d<62)place(distances.indexOf(d),j);
      else {draw();api.say('Sentuh bulatan kosong pada epal.')}
    }
    svg.addEventListener('pointerup',release);svg.addEventListener('pointercancel',release);
    api.progress(0,10);api.say('Sentuh kertas merah untuk mengoyakkannya.');draw();
  };

  // Knead, roll and bend each clay strip, then add two white clouds.
  games.doh=function(root,api){
    const colors=[
      ['merah','#ff5269','#c62746','#ffac9e'],
      ['kuning','#ffd133','#ef9419','#fff5a0'],
      ['hijau','#58d263','#269b55','#bcf78d'],
      ['biru','#39baf6','#2083cb','#9df4ff'],
      ['ungu','#a969f1','#7340c7','#e9b3ff']
    ];
    const extras=grad('puff','#fffefa','#e5e5ff')+colors.map(([,base,dark,light],i)=>
      `<linearGradient id="kc-bar${i}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${light}"/><stop offset=".45" stop-color="${base}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
       <radialGradient id="kc-lump${i}" cx=".33" cy=".24" r=".76"><stop stop-color="${light}"/><stop offset=".44" stop-color="${base}"/><stop offset="1" stop-color="${dark}"/></radialGradient>`
    ).join('');
    const {wrap,svg,board,tray,tools,icon,done}=setup(root,api,'Uli doh berwarna dan bentukkan pelangi',['#dcf5ff','#edfaff'],extras);
    let index=0, phase='choose', drag=null, moved=false, justPlaced=-1;
    const clouds=[false,false], radius=i=>232-37*i;
    const arc=(r,y=263)=>`M${320-r} ${y} A${r} ${r} 0 0 1 ${320+r} ${y}`;
    function band(i){
      const r=radius(i), [,base,dark,light]=colors[i];
      if(i>=index){
        const active=i===index;
        return `<g data-arc="${i}" class="${active&&phase==='place'?'krc-tap':''}">
          ${stroke(arc(r),active?light:'#fff',32)}
          ${stroke(arc(r),active?dark:'#afd4ed',active?4:3,'stroke-dasharray="7 11"')}
          ${active&&phase==='place'?spot(320,263-r,15,'white')+stroke(`M312 ${263-r}H328 M320 ${255-r}v16`,dark,4):''}
        </g>`;
      }
      return `<g class="${i===justPlaced?'krc-arrive':''}">
        ${stroke(arc(r,266),dark,37)}
        ${stroke(arc(r,261),base,34)}
        ${stroke(arc(r+3,259),light,18,'opacity=".37"')}
        ${stroke(arc(r+6,259),light,6,'opacity=".57"')}
        ${stroke(arc(r+8,259),'white',4,'opacity=".55" stroke-dasharray="12 17 34 110 25 32 15 1200"')}
      </g>`;
    }
    function cloud(i){
      const outline='M-68 28C-120 26 -117 -39 -65 -33C-54 -83 25 -81 32 -41C70 -63 117 -25 91 10Q79 30 57 28Z';
      const x=i===0?155:485;
      return `<g transform="translate(${x} 280)" data-cloud="${i}">
        ${clouds[i]?`<g filter="url(#kc-shadow)"><g class="${justPlaced===i+5?'krc-arrive':''}">
          ${path(outline,'url(#kc-puff)')}
          ${stroke('M-57 -33Q-35 -75 6 -54','#fff',8)}
          ${face(0,-17,1.15)}
        </g></g>`:`<g class="krc-tap">${path(outline,'#ffffffcc','stroke="#6f5bc7" stroke-width="4" stroke-dasharray="7 7"')}
          <g class="krc-breathe">${spot(0,-17,20,'white')}${stroke('M-10 -17H10 M0 -27V-7','#7554d1',6)}</g></g>`}
      </g>`;
    }
    function lump(i){
      return `<svg viewBox="0 0 88 61" aria-hidden="true">
        <ellipse cx="44" cy="54" rx="32" ry="5" fill="#443868" opacity=".12"></ellipse>
        ${path('M12 35 Q15 6 38 5 Q60 1 72 21 C89 45 64 56 42 56 Q9 56 12 35Z',`url(#kc-lump${i})`)}
        ${stroke('M23 25Q26 16 37 14','#fff9',4)}
        ${spot(41,12,2.5,'#fff9')}
        ${i<index?stroke('M32 30L40 38L58 20','#fff',6):''}
      </svg>`;
    }
    function strip(i){
      return `<svg viewBox="0 0 368 58" aria-hidden="true">
        <ellipse cx="184" cy="51" rx="169" ry="5" fill="#443868" opacity=".12"></ellipse>
        ${path('M5 33 C5 13 19 11 47 10 Q179 3 319 9 Q361 8 363 29 Q366 48 335 48 Q181 42 28 49 Q6 50 5 33Z',`url(#kc-bar${i})`)}
        ${stroke('M19 24Q29 17 50 17 M61 17H78 M291 15L327 16','#fff9',5)}
      </svg>`;
    }
    function render(){
      const count=clouds.filter(Boolean).length;
      api.progress(index*3+(phase==='roll'?1:phase==='place'?2:0)+count,17);
      board.innerHTML=`${star(69,79,1.2)}${star(104,45,.58,'#ff86a1')}${star(571,80,1.1,'#ff9a9a')}${star(529,47,.65)}
        ${star(320,235,.85)}${star(285,273,.52,'#ce90ed')}${star(356,269,.54,'#ff9b91')}
        ${colors.map((_,i)=>band(i)).join('')}
        ${index===5?cloud(0)+cloud(1):''}`;
      justPlaced=-1;
      if(index===5){
        if(count===2){
          api.say('Cantiknya pelangi dan awan kamu!');
          tools('');done(1200);return;
        }
        api.say('Tambah doh putih di kedua-dua hujung pelangi.');
        tools(clouds.map((set,i)=>set?'':btn(icon('cloud'),i?'Awan kanan':'Awan kiri',String(i))).join(''));
        return;
      }
      const color=colors[index][0];
      let body;
      if(phase==='choose'){
        api.say(`Pilih doh ${color} untuk diuli.`);
        body=colors.map(([name],i)=>`<button class="krc-ball" type="button" data-kc="${i}" ${i<index?'disabled':''}>${lump(i)}${name[0].toUpperCase()+name.slice(1)}</button>`).join('');
      }else if(phase==='roll'){
        api.say('Gosok atau sentuh doh untuk membuat jalur panjang.');
        body=`<button class="krc-ball krc-arrive" type="button" data-kc="roll">${lump(index)}Gentel</button>`;
      }else{
        api.say(`Letakkan jalur ${color} pada lengkung. Seret atau sentuh.`);
        body=`<button class="krc-strip" type="button" data-kc="place"><span style="width:100%;display:block" class="krc-roll">${strip(index)}</span>Lengkungkan jalur</button>`;
      }
      tools(`<div class="krc-clay">${body}</div>`);
    }
    function apply(key){
      if(index===5){
        const n=Number(key);
        if(![0,1].includes(n)||clouds[n])return;
        clouds[n]=true;justPlaced=5+n;api.sound('good');
      }else if(phase==='choose'){
        if(Number(key)!==index){
          api.sound('oops');api.say(`Cuba lagi. Cari doh ${colors[index][0]}.`);
          wiggle(tray.querySelector(`[data-kc="${key}"]`));return;
        }
        phase='roll';api.sound('pop');
      }else if(phase==='roll'){
        phase='place';api.sound('pop');
      }else{
        justPlaced=index;index++;phase='choose';api.sound('good');
      }
      render();
    }
    tray.addEventListener('click',e=>{
      const button=e.target.closest('button[data-kc]');
      if(!button || (moved && e.detail!==0))return;
      apply(button.dataset.kc);
    });
    svg.addEventListener('click',e=>{
      const p=pos(svg,e), r=Math.hypot(p.x-320,p.y-263);
      if(index===5){
        const target=e.target.closest('[data-cloud]');
        if(target)apply(target.dataset.cloud);
      }else if(phase==='place'){
        if(Math.abs(r-radius(index))<42 && p.y<311)apply('place');
        else api.say('Sentuh tanda tambah pada lengkung berwarna.');
      }
    });
    tray.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0||drag)return;
      moved=false;
      const button=e.target.closest('button[data-kc]');
      if(!button||index===5||phase==='choose')return;
      drag={button,id:e.pointerId,x:e.clientX,y:e.clientY};
      button.setPointerCapture(e.pointerId);
    });
    tray.addEventListener('pointermove',e=>{
      if(!drag||e.pointerId!==drag.id)return;
      if(!moved && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<9)return;
      moved=true;
      if(phase==='roll'){
        const n=clamp(Math.abs(e.clientX-drag.x)/70,0,1);
        drag.button.querySelector('svg').style.transform=`scale(${1+1.7*n},${1-.5*n})`;
        return;
      }
      if(!drag.ghost){
        drag.button.classList.add('krc-pulling');
        drag.ghost=document.createElement('div');drag.ghost.className='krc-ghost';
        drag.ghost.style.width=drag.button.getBoundingClientRect().width+'px';
        drag.ghost.innerHTML=strip(index);wrap.appendChild(drag.ghost);
      }
      drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';
    });
    function release(e){
      if(!drag||e.pointerId!==drag.id)return;
      const node=drag.button;
      node.classList.remove('krc-pulling');node.querySelector('svg').style.transform='';
      drag.ghost?.remove();drag=null;
      if(!moved||e.type==='pointercancel')return;
      const p=pos(svg,e);
      if(phase==='roll')apply('roll');
      else if(phase==='place'&&p.y>=-30&&p.y<311&&Math.abs(Math.hypot(p.x-320,p.y-263)-radius(index))<77)apply('place');
      else api.say('Cuba letak jalur pada tanda tambah.');
    }
    tray.addEventListener('pointerup',release);tray.addEventListener('pointercancel',release);
    render();
  };
})();
