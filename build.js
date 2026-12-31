(() => {
  'use strict';
  const games = window.games || (window.games = {});
  const shades = [
    ['Merah', '#fc5260', '#ff8792', '#d92349', '#b61a38'],
    ['Kuning', '#ffce32', '#ffed7d', '#f0a118', '#bd6a02'],
    ['Hijau', '#66ce64', '#affa83', '#1ca65f', '#10844b'],
    ['Biru', '#45beff', '#98e7ff', '#1f88de', '#156cb7'],
    ['Ungu', '#ae73ef', '#dfb0ff', '#8652d6', '#6e37a8'],
    ['Jingga', '#ff9147', '#ffca7f', '#f66824', '#c74d11']
  ];
  const sampleColors = [0,4,1,3,2];
  const gifts = ['Batang', 'Butang', 'Penutup', 'Penyedut', 'Doh'];
  const color = c => shades[c][1];
  const name = c => shades[c][0];
  const ink = c => shades[c][4];
  const svg = (vb, html, attrs = 'aria-hidden="true"') => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '" ' + attrs + '>' + html + '</svg>';
  const at = (x, y, a, html, scale = 1) => '<g transform="translate('+x+' '+y+') rotate('+a+') scale('+scale+')">'+html+'</g>';
  const defs = () => `<svg width="0" height="0" style="position:absolute;pointer-events:none" aria-hidden="true"><defs>
    ${shades.map((s,i)=>`<linearGradient id="kb-gradient${i}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${s[1]}"/><stop offset=".22" stop-color="${s[2]}"/>
      <stop offset=".48" stop-color="${s[1]}"/><stop offset="1" stop-color="${s[3]}"/>
    </linearGradient>
    <radialGradient id="kb-ball${i}" cx=".35" cy=".2" r=".85">
      <stop offset="0" stop-color="${s[2]}"/><stop offset=".62" stop-color="${s[1]}"/><stop offset="1" stop-color="${s[3]}"/>
    </radialGradient>`).join('')}
    <pattern id="kb-paper" patternUnits="userSpaceOnUse" width="24" height="24">
      <circle cx="12" cy="12" r="1.65" fill="#ac9ecf" opacity=".4"/>
    </pattern>
  </defs></svg>`;
  function stick(c, w=136, h=30) {
    const x = -w/2, y = -h/2;
    return `<rect x="${x}" y="${y+3}" width="${w}" height="${h}" rx="${h/2}" fill="${ink(c)}"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h/2}" fill="url(#kb-gradient${c})" stroke="${ink(c)}" stroke-width="1.6"/>
      <path d="M${x+h/2} ${y+6} h${w*.27} m5 0 h4" stroke="white" stroke-opacity=".66" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M${x+h/2} ${-y-6} h${w*.26} m7 0 h${w*.31}" stroke="${ink(c)}" stroke-opacity=".24" stroke-width="2" stroke-linecap="round"/>`;
  }
  function straw(c,w=92,h=28) {
    const rx=Math.min(7,h*.18), x=-w/2+rx, y=-h/2;
    return `<path d="M${x} ${y} H${-x} a${rx} ${-y} 0 0 1 0 ${h} H${x} a${rx} ${-y} 0 0 1 0 ${-h}Z" stroke="${ink(c)}" stroke-width="1.6" fill="url(#kb-gradient${c})"/>
      <path d="M${x+h*.23} ${y*.62} H${-x-h*.35}" stroke="white" stroke-width="${h*.115}" stroke-linecap="round" opacity=".7"/>
      <ellipse cx="${-x}" cy="0" rx="${rx}" ry="${-y-1.2}" fill="${ink(c)}" stroke="${shades[c][2]}" stroke-width="2.4"/>`;
  }
  function piece(m,c) {
    if(m===0) return stick(c);
    if(m===3) return straw(c);
    if(m===1) return `<circle r="27" cy="3" fill="${ink(c)}"/>
      <circle r="27" fill="url(#kb-ball${c})" stroke="${ink(c)}" stroke-width="1.6"/>
      <circle r="20" fill="none" stroke="${ink(c)}" stroke-width="2.5" opacity=".55"/>
      <path d="M-19 -13 Q-14 -21 -4 -23" fill="none" stroke="white" stroke-width="3.3" stroke-linecap="round" opacity=".8"/>
      ${[-7,7].flatMap(x=>[-7,7].map(y=>`<circle cx="${x}" cy="${y}" r="4.1" fill="#632e58" stroke="${shades[c][2]}" stroke-width="1.5"/>`)).join('')}`;
    if(m===2) return `<circle r="33" cy="3" fill="${ink(c)}"/><circle r="33" fill="url(#kb-ball${c})" stroke="${ink(c)}" stroke-width="2"/>
      <circle r="31" stroke="${ink(c)}" stroke-width="4" opacity=".6" stroke-dasharray="2 3.1" fill="none"/>
      <circle r="26" stroke="${shades[c][2]}" stroke-width="2.5" fill="none"/>
      <path d="M-20 -8 Q-16 -18 -5 -20" fill="none" stroke="white" stroke-width="4" stroke-linecap="round" opacity=".7"/>`;
    return `<path d="M-37 1 Q-35 -13 -22 -14 C-18 -28 2 -30 8 -20 Q22 -25 30 -11 C48 -3 40 19 24 21 Q18 26 8 23 Q-9 30 -18 22 Q-45 23 -37 1Z" fill="url(#kb-ball${c})" stroke="${ink(c)}" stroke-width="2.4"/>
      <path d="M-17 -12 Q-10 -22 -1 -18 M-29 -3 l2 -2" stroke="#fff" stroke-width="4.5" stroke-linecap="round" opacity=".7" fill="none"/>`;
  }
  const size=[[136,30],[54,54],[66,66],[92,28],[80,52]];
  const picture = (m,c) => svg('-78 -41 156 82',at(0,-2,-8,piece(m,c), [1,1.25,1,1.3,1.22][m]));
  const round = (n,l,h)=>Math.max(l,Math.min(n,h));
  const button = (label,icon,extra='') => `<button type="button" class="kb-tool" ${extra}>${icon}<span>${label}</span></button>`;
  const slot = (title, dataset, body) => `<g role="button" tabindex="0" aria-label="${title}" ${dataset} class="kb-hit">${body}</g>`;
  function keys(el) {
    el.addEventListener('keydown', e => {
      if (!e.target.matches('.kb-hit') || (e.key!=='Enter' && e.key!==' ')) return;
      e.preventDefault();
      e.target.dispatchEvent(new MouseEvent('click', { bubbles:true }));
    });
  }
  // Both dragging and a two-tap alternative work for small hands.
  function dragTray(button, graphic, start, end) {
    let p=null, ghost=null;
    function clear(){
      if(ghost) ghost.remove();
      p=ghost=null;
    }
    button.addEventListener('pointerdown',e=>{
      if(e.button!==0 || p) return;
      p={id:e.pointerId,x:e.clientX,y:e.clientY};
      button.setPointerCapture(e.pointerId);
    });
    button.addEventListener('pointermove', e=>{
      if(!p || e.pointerId!==p.id) return;
      if(!ghost && Math.hypot(e.clientX-p.x,e.clientY-p.y)>7){
        start();
        const host=button.closest('.kb-game');
        ghost=document.createElement('div');
        ghost.className='kb-ghost';
        ghost.innerHTML=graphic();
        host.append(ghost);
      }
      if(!ghost) return;
      const b=ghost.parentElement.getBoundingClientRect();
      ghost.style.left=e.clientX-b.left+'px';
      ghost.style.top=e.clientY-b.top+'px';
    });
    button.addEventListener('pointerup', e=>{
      if(!p || e.pointerId!==p.id) return;
      const dragged=!!ghost;
      clear();
      if(!dragged) return;
      button.addEventListener('click', ev=>{ev.stopImmediatePropagation();ev.preventDefault()}, {once:true,capture:true,signal:AbortSignal.timeout(160)});
      end(e);
    });
    button.addEventListener('pointercancel',clear);
    button.addEventListener('lostpointercapture',clear);
  }
  function place(board,event) {
    const pt=board.createSVGPoint();
    pt.x=event.clientX;pt.y=event.clientY;
    return pt.matrixTransform(board.getScreenCTM().inverse());
  }
  function example() {
    const items=[
      [2,1,472,62],[4,2,134,289],[4,2,474,282],
      ...[0,1,2,3,4,5].map(i=>[0,1,225+i*30,229,90]),
      [0,0,244,120,-32],[0,0,356,120,32],
      [3,3,286,252,90],[3,3,314,252,90],
      [1,4,300,158],[1,5,122,239],[1,0,474,238],
      [4,2,159,299],[4,2,449,299]
    ];
    return items.map(([m,c,x,y,a=0])=>at(x,y,a,piece(m,c))).join('');
  }

  games.cipta = (root,api) => {
    let m=0, c=0, picked=-1, hint=true, moving=false, done=false;
    const parts=[];
    root.innerHTML=`<div class="kb-game kb-create">${defs()}
      <div class="kb-kit">
        <div class="kb-materials" role="group" aria-label="Pilih bahan">
          ${gifts.map((g,i)=>`<button type="button" data-kind="${i}" class="kb-kind"><span></span>${g}</button>`).join('')}
        </div>
        <div class="kb-swatches" role="group" aria-label="Pilih warna">
          ${shades.map((s,i)=>`<button type="button" data-paint="${i}" style="--kc:${s[1]};--ki:${s[4]};--kl:${s[2]}" aria-label="${s[0]}" title="${s[0]}"></button>`).join('')}
        </div>
      </div>
      <div class="kb-desk">
        ${svg('0 0 600 360', `<rect width="600" height="360" fill="url(#kb-paper)"/>
         <g class="kb-sketch" opacity=".31" pointer-events="none">${example()}</g>
         <g class="kb-parts"></g>`, 'class="kb-paper" role="group" aria-label="Papan ciptaan. Tekan Enter untuk tambah bahan. Guna kekunci arah untuk mengalih." tabindex="0"')}
        <div class="kb-bar">
        ${button('Contoh',api.icon('eye'),'data-tool="example" aria-pressed="true"')}
        ${button('Alih',api.icon('move'),'data-tool="move" aria-pressed="false"')}
        ${button('Putar',api.icon('rotate-cw'),'data-tool="rotate"')}
        ${button('Buang',api.icon('trash-2'),'data-tool="remove"')}
        ${button('Siap!',api.icon('check'),'data-tool="finish"')}
        </div>
      </div>
    </div>`;
    const board=root.querySelector('.kb-paper');
    const holder=board.querySelector('.kb-parts');
    const kinds=Array.from(root.querySelectorAll('[data-kind]'));
    const paints=Array.from(root.querySelectorAll('[data-paint]'));
    const tool=id=>root.querySelector('[data-tool="'+id+'"]');
    const used=()=>new Set(parts.map(p=>p.m)).size;
    function prompt(){
      if(used()>=3) api.say('Cantiknya! Teruskan menghias atau tekan Siap!');
      else if(moving) api.say('Sentuh tempat baharu untuk mengalih bahan.');
      else if(!parts.length) api.say('Pilih bahan dan warna. Sentuh papan untuk membina rumah atau bentuk lain.');
      else api.say('Gabungkan 3 jenis bahan. Cuba tambah '+(3-used())+' jenis lagi.');
    }
    function controls(){
      kinds.forEach((b,i)=>{
        b.setAttribute('aria-pressed',i===m);
        b.firstElementChild.innerHTML=picture(i,i===m?c:sampleColors[i]);
        b.classList.toggle('kb-used',parts.some(p=>p.m===i));
      });
      paints.forEach((b,i)=>b.setAttribute('aria-pressed',i===c));
      tool('move').setAttribute('aria-pressed',moving);
      for(const id of ['rotate','move','remove']) tool(id).disabled=picked<0;
      api.progress(Math.min(used(),3),3);
    }
    function constrain(p) {
      const [w,h]=size[p.m], r=p.a*Math.PI/180;
      let dx=(Math.abs(w*Math.cos(r))+Math.abs(h*Math.sin(r)))/2+5;
      let dy=(Math.abs(h*Math.cos(r))+Math.abs(w*Math.sin(r)))/2+6;
      if(p.m===1 || p.m===2){dx=w/2+4;dy=h/2+5;}
      p.x=round(p.x,dx,600-dx);p.y=round(p.y,dy,360-dy);
      return p;
    }
    function draw(){
      holder.innerHTML=parts.map((p,i)=>{
        const [w,h]=size[p.m];
        const halo=`<rect class="kb-halo" x="${-w/2-4}" y="${-h/2-4}" width="${w+8}" height="${h+10}" rx="${h*.36}" fill="transparent" stroke-dasharray="5 5" stroke="${picked===i?'#633fbd':'transparent'}" stroke-width="3"/>`;
        return slot(gifts[p.m]+' '+name(p.c).toLowerCase()+' '+(i+1), 'data-part="'+i+'" aria-pressed="'+(picked===i)+'" transform="translate('+p.x+' '+p.y+') rotate('+p.a+')"',halo+piece(p.m,p.c));
      }).join('');
      controls();
    }
    function add(point,kind=m) {
      if(done) return;
      if(parts.length>=65){api.say('Papan sudah penuh. Buang satu bahan atau tekan Siap!');api.sound('oops');return;}
      const p=constrain({x:point.x,y:point.y,m:kind,c,a:0});
      parts.push(p);picked=parts.length-1;moving=false;
      draw();prompt();api.sound('pop');
    }
    function choose(i){
      if(i!==m)c=sampleColors[i];
      picked=-1;m=i;moving=false;draw();
      api.say('Sentuh papan untuk meletakkan '+gifts[i].toLowerCase()+' '+name(c).toLowerCase()+'.');
    }
    kinds.forEach((b,i)=>{
      b.onclick=()=>choose(i);
      dragTray(b,()=>picture(i,c),()=>choose(i),e=>{
        const pt=place(board,e);
        if(pt.x>=0&&pt.x<=600&&pt.y>=0&&pt.y<=360) add(pt,i);
      });
    });
    paints.forEach((b,i)=>{
      b.onclick=()=>{
        c=i; moving=false;
        if(picked>=0) {parts[picked].c=c; api.say('Warna ditukar. Pilih bahan untuk terus membina.');}
        else api.say('Sentuh papan untuk menambah bahan '+name(c).toLowerCase()+'.');
        draw();
      };
    });
    let drag=null;
    board.addEventListener('pointerdown',e=>{
      if(e.button!==0||drag||done) return;
      const pt=place(board,e), item=e.target.closest('[data-part]');
      const k=item?Number(item.dataset.part):-1;
      drag={id:e.pointerId,k,x:pt.x,y:pt.y,dx:k<0?0:pt.x-parts[k].x,dy:k<0?0:pt.y-parts[k].y};
      board.setPointerCapture(e.pointerId);
    });
    board.addEventListener('pointermove',e=>{
      if(!drag || drag.id!==e.pointerId || drag.k<0 || moving) return;
      const pt=place(board,e);
      if(!drag.did && Math.hypot(pt.x-drag.x,pt.y-drag.y)<5)return;
      if(!drag.did){drag.did=true;picked=drag.k;m=parts[picked].m;c=parts[picked].c;draw();}
      const p=parts[picked];
      p.x=pt.x-drag.dx;p.y=pt.y-drag.dy;constrain(p);
      holder.children[picked].setAttribute('transform','translate('+p.x+' '+p.y+') rotate('+p.a+')');
    });
    function select(i){
      picked=i;m=parts[i].m;c=parts[i].c;moving=false;
      draw();api.say('Seret bahan atau tekan Alih, Putar atau Buang.');
    }
    board.addEventListener('pointerup',e=>{
      if(!drag||drag.id!==e.pointerId) return;
      const {k,did}=drag, pt=place(board,e);drag=null;
      if(did){api.sound('pop');prompt();return;}
      if(pt.x<0||pt.y<0||pt.x>600||pt.y>360)return;
      if(moving && picked>=0){
        const p=parts[picked];p.x=pt.x;p.y=pt.y;constrain(p);
        moving=false;draw();prompt();api.sound('pop');
      }else if(k<0)add(pt);else select(k);
    });
    board.addEventListener('pointercancel',()=>{drag=null;});
    board.addEventListener('lostpointercapture',()=>{drag=null;});
    board.addEventListener('keydown',e=>{
      const part=e.target.closest('[data-part]');
      const i=part?Number(part.dataset.part):picked;
      if(e.key==='Enter'||e.key===' '){
        e.preventDefault();
        if(part){select(i);board.focus({preventScroll:true});}
        else add({x:300+(parts.length%4)*12,y:180+(parts.length%4)*14});
      }else if(i>=0 && /^Arrow(Left|Right|Up|Down)$/.test(e.key)){
        e.preventDefault();picked=i;
        const p=parts[i], step=e.shiftKey?3:12;
        p.x+=(Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft'))*step;
        p.y+=(Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp'))*step;
        constrain(p);draw();board.focus({preventScroll:true});
      }
    });
    tool('move').onclick=()=>{moving=!moving;controls(); if(moving)api.say('Sentuh tempat baharu untuk mengalih bahan.');else prompt();};
    tool('rotate').onclick=()=>{
      if(picked<0)return;
      const p=parts[picked];p.a=(p.a+30)%360;
      moving=false;constrain(p);draw();api.sound('pop');prompt();
    };
    tool('remove').onclick=()=>{
      if(picked<0)return;
      parts.splice(picked,1);picked=-1;moving=false;draw();prompt();api.sound('pop');
    };
    tool('example').onclick=()=>{
      hint=!hint;board.querySelector('.kb-sketch').style.display=hint?'':'none';
      tool('example').setAttribute('aria-pressed',hint);
      if(hint)api.say('Bina rumah seperti contoh atau cipta bentuk sendiri.');else prompt();
    };
    tool('finish').onclick=()=>{
      if(done)return;
      if(used()<3){
        api.say('Pilih '+(3-used())+' jenis bahan lagi. Cari bahan tanpa tanda ✓.');
        api.sound('oops');return;
      }
      picked=-1;moving=false;done=true;draw();
      board.querySelector('.kb-sketch').style.display='none';
      tool('example').setAttribute('aria-pressed',false);
      api.say('Hebat! Kamu berjaya menggabungkan pelbagai bahan.');api.win();
    };
    draw();prompt();
  };

  const shapes = [
    ['Rumah', [
      ...[0,1,2,3,4,5].map(i=>[i===2||i===3?3:1,180+i*48,218,90,174,45]),
      [0,223,93,-31,204,42],[0,377,93,31,204,42]
    ]],
    ['Pagar',[
      ...[0,1,2,3,4].map(i=>[i%2===0?1:0,110+i*95,177,90,220,49]),
      [3,196,126,0,198,37],[3,404,126,0,198,37],
      [3,196,217,0,198,37],[3,404,217,0,198,37]
    ]],
    ['Bintang', Array.from({length:10},(_,i)=>{
      const p=n=>{const r=n%2?78:152;return [300+r*Math.sin(n*Math.PI/5),179-r*Math.cos(n*Math.PI/5)]};
      const [x,y]=p(i),[u,v]=p(i+1);
      return [[1,3,0,1,3,0,1,3,0,3][i],(x+u)/2,(y+v)/2,Math.atan2(v-y,u-x)*180/Math.PI,110,34];
    })]
  ];
  function littleShape(list){
    return svg('0 0 600 360',list.map(([c,x,y,a,w,h])=>at(x,y,a,stick(c,w,h))).join(''));
  }
  const star=(x,y,r)=>at(x,y,0,'<path d="M0 -17 Q2 -2 14 0 Q2 3 0 17 Q-2 3 -14 0 Q-2 -3 0 -17" fill="#fdc947"/>',r);
  function scenery(i){
    const cloud='<path d="M-39 13a16 16 0 0 1 3-32q9-23 33-15q21-21 34 12a18 18 0 0 1 6 35Z" fill="#fff" stroke="#d5f1fe" stroke-width="2"/>';
    return i===2 ? star(85,86,.85)+star(508,50,1)+star(550,253,.6)+star(132,266,1.15)+star(78,167,.5)+star(463,135,.5) :
      at(76,58,1,cloud,.9)+at(502,80,0,cloud,1.12)+
      '<path d="M0 289 Q120 264 222 290 T600 276 V360 H0Z" fill="#ceed9a"/><path d="M0 303 Q119 325 298 302 T600 316 V360 H0Z" fill="#9ade98"/>'+
      [61,127,457,541].map((x,k)=>at(x,320-15*(k%2),k*9,'<path d="M-9 0l-5-8M0 0l-1-12M8 0l5-9" stroke="#53b982" stroke-width="5" stroke-linecap="round" fill="none"/>')).join('');
  }
  function trace(c,w,h){
    return `<rect width="${w}" height="${h}" x="${-w/2}" y="${-h/2}" rx="${h/2}" fill="#fff"/>
      <rect width="${w}" height="${h}" x="${-w/2}" y="${-h/2}" rx="${h/2}" fill="${color(c)}" fill-opacity=".2" stroke="${ink(c)}" stroke-dasharray="8 6" stroke-width="2.8"/>
      <circle r="11" fill="${color(c)}" stroke="${ink(c)}" stroke-width="2"/>`;
  }
  games.batang = (root,api)=>{
    let active=0,c=0,done=false;
    const marks=shapes.map(()=>new Set());
    root.innerHTML=`<div class="kb-game kb-stick">${defs()}
      <div class="kb-cards" role="group" aria-label="Kad contoh bentuk">
      ${shapes.map(([label,list],i)=>button(label,littleShape(list),'data-model="'+i+'"')).join('')}
      </div>
      ${svg('0 0 600 360','','class="kb-field" role="group" aria-label="Ruang binaan"')}
      <div class="kb-supply" role="group" aria-label="Pilih batang aiskrim">
      ${[0,1,3].map(i=>button(name(i),picture(0,i),'data-stick="'+i+'"')).join('')}
      </div></div>`;
    const board=root.querySelector('.kb-field');
    const cards=root.querySelectorAll('[data-model]'), tray=root.querySelectorAll('[data-stick]');
    const list=()=>shapes[active][1], filled=()=>marks[active];
    function update(){
      tray.forEach(b=>{
        const n=+b.dataset.stick;
        b.setAttribute('aria-pressed',n===c);
        b.disabled=!list().some(([k],i)=>k===n&&!filled().has(i));
      });
    }
    function choose(k){
      c=k; update();api.say('Sentuh ruang '+name(c).toLowerCase()+' pada gambar.');
    }
    function show(){
      board.dataset.scene=active;
      cards.forEach((b,i)=>b.setAttribute('aria-pressed',i===active));
      board.innerHTML=scenery(active)+list().map(([k,x,y,a,w,h],i)=>{
        if(filled().has(i))return at(x,y,a,stick(k,w,h));
        return slot('Ruang '+name(k).toLowerCase()+' '+(i+1),
          'data-slot="'+i+'" transform="translate('+x+' '+y+') rotate('+a+')"',trace(k,w,h));
      }).join('');
      api.progress(filled().size,list().length);
      update();
    }
    function put(i,keyboard=false){
      if(done||filled().has(i))return;
      const k=list()[i][0];
      if(c!==k){
        api.sound('oops');api.say('Ruang ini berwarna '+name(k).toLowerCase()+'. Cuba batang '+name(k).toLowerCase()+'.');
        const el=board.querySelector('[data-slot="'+i+'"]');
        if(el)el.classList.add('kb-nudge');
        return;
      }
      filled().add(i);
      const next=list().findIndex((s,j)=>!filled().has(j));
      if(next<0){
        done=true;show();api.say(shapes[active][0]+' sudah siap!');api.win();return;
      }
      api.sound('good');
      if(!list().some(([n],j)=>n===c&&!filled().has(j))) c=list()[next][0];
      show();
      if(keyboard)board.querySelector('[data-slot="'+next+'"]').focus({preventScroll:true});
      api.say('Bagus! Teruskan memadankan warna batang.');
    }
    keys(board);
    board.onclick=e=>{
      const target=e.target.closest('[data-slot]');
      if(target) put(+target.dataset.slot,e.detail===0);
    };
    cards.forEach((b,i)=>b.onclick=()=>{
      if(done)return;
      active=i;c=list().find((p,j)=>!filled().has(j))[0];show();
      api.say('Pilih batang dan sentuh ruang yang sama warnanya.');
    });
    tray.forEach(b=>{
      const n=+b.dataset.stick;
      b.onclick=()=>choose(n);
      dragTray(b,()=>picture(0,n),()=>choose(n),e=>{
        const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-slot]');
        if(target&&board.contains(target))put(+target.dataset.slot);
      });
    });
    show();api.say('Pilih batang dan sentuh ruang yang sama warnanya.');
  };

  const rope = path=>`<path d="${path}" fill="none" stroke="#7433b8" stroke-width="10" stroke-linecap="round"/><path d="${path}" fill="none" stroke="#ce92f7" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 7"/>`;
  const bow=()=>rope('M300 54 C210 -25 181 74 300 54 C419 74 390 -25 300 54 M300 54 Q283 83 262 94 M300 54 Q308 84 336 94')+'<circle cx="300" cy="54" r="12" fill="url(#kb-ball4)" stroke="#6e37a8" stroke-width="2"/>';
  games.rantai=(root,api)=>{
    let n=0,end=-1,done=false;
    const cuts=new Set();
    root.innerHTML=`<div class="kb-game kb-thread">${defs()}
      <div class="kb-cuttable">${svg('0 0 600 360','','class="kb-field" role="group" aria-label="Penyedut minuman dan tali"')}</div>
      <div class="kb-supply" role="group" aria-label="Potongan penyedut minuman" hidden>
       ${[0,1,2].map(i=>button(name(i),picture(3,i),'data-bead="'+i+'"')).join('')}
      </div></div>`;
    const table=root.querySelector('.kb-cuttable'),board=root.querySelector('.kb-field'),tray=root.querySelector('.kb-supply');
    const options=tray.querySelectorAll('[data-bead]');
    const count=()=>api.progress(cuts.size+n+(end>=0?1:0)+(done?1:0),17);
    function straws(){
      board.innerHTML=[0,1,2].map(c=>{
        const k=c*2, a=cuts.has(k), b=cuts.has(k+1), y=c*108+72;
        const seg=(x,w)=>at(x,y,0,straw(c,w,54));
        return a&&b?seg(127,154)+seg(300,154)+seg(473,154):
          a?seg(127,154)+seg(386,328):b?seg(214,328)+seg(473,154):seg(300,500);
      }).join('');
    }
    function string(){
      const ends=[0,1].map(i=>{
        const x=i?413:187;
        const label=i?'Hujung kanan':'Hujung kiri';
        if(done)return '';
        if(n<9) return at(x,68,0,'<circle r="9" fill="#ac65e5" stroke="#7338b3" stroke-width="3"/>');
        if(end===i)return at(x,68,0,'<circle r="27" fill="#56c289" stroke="white" stroke-width="4"/><path d="M-12 0L-4 9L14 -9" stroke="white" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="6"/>');
        return slot(label,'data-end="'+i+'" transform="translate('+x+' 68)"','<circle r="38" fill="transparent"/><circle class="kb-glow" r="28" stroke="#953dd4" stroke-dasharray="5 5" stroke-width="3" fill="#efdcff"/><circle r="14" fill="url(#kb-ball4)"/>');
      }).join('');
      const samples=n<9?
        [0,1,2].map(i=>at(237+i*63,174,0,straw(i,52,30))).join('')+
        at(237+(n%3)*63,209,0,'<path d="M0 -10 L11 5 H-11Z" fill="#6739a4"/>') :
        star(273,171,.75)+star(327,171,.75)+star(300,155,1.25);
      const beads=Array.from({length:9},(_,i)=>{
        const a=(210-i*30)*Math.PI/180,dx=182*Math.sin(a),dy=-131*Math.cos(a);
        const w=.473*Math.hypot(dx,dy);
        const body=i<n?straw(i%3,w,43):i===n?
          '<rect x="'+(-w/2)+'" y="-21" width="'+w+'" height="42" rx="10" fill="'+color(i%3)+'" fill-opacity=".22" stroke="'+ink(i%3)+'" stroke-width="3" stroke-dasharray="7 5"/>':'';
        return at(300+176*Math.cos(a),183+126.5*Math.sin(a),Math.atan2(dy,dx)*180/Math.PI,body);
      }).join('');
      const main=done?'M300 54 A182 131 0 1 0 300.01 54':'M187 68 Q162 84 171.3 90.4 A182 131 0 1 0 428.7 90.4 Q438 84 413 68';
      board.innerHTML=rope(main)+samples+beads+ends+(done?bow():'');
      tray.hidden=n>=9;
      options.forEach((b,i)=>{
        const left=3-Math.floor((n+2-i)/3);
        b.disabled=!left;
        b.querySelector('span').textContent=name(i)+' × '+left;
      });
      count();
    }
    function add(i) {
      if(n>=9)return;
      if(i!==n%3){
        api.sound('oops');api.say('Cuba warna '+name(n%3).toLowerCase()+'. Lihat contoh di tengah.');
        return;
      }
      n++;string();api.sound('good');
      api.say(n===9?'Sentuh kedua-dua hujung tali untuk mengikatnya.':'Bagus! Sekarang masukkan warna '+name(n%3).toLowerCase()+'.');
    }
    keys(board);
    board.onclick=e=>{
      const target=e.target.closest('[data-end]');
      if(!target||done||n!==9)return;
      const i=+target.dataset.end;
      if(end===-1){
        end=i;string();api.sound('pop');api.say('Sekarang sentuh hujung tali yang satu lagi.');
        if(!e.detail)board.querySelector('[data-end]').focus({preventScroll:true});
      }else if(end!==i){
        done=true;string();api.say('Rantai pelangi kamu sudah siap!');api.win();
      }
    };
    for(let i=0;i<6;i++){
      const b=document.createElement('button');
      b.type='button';b.className='kb-cut';b.innerHTML=api.icon('scissors');
      b.setAttribute('aria-label','Potong penyedut '+name(Math.floor(i/2)).toLowerCase()+' di sebelah '+(i%2?'kanan':'kiri'));
      b.style.left=(i%2?64.33:35.67)+'%';b.style.top=(20+30*Math.floor(i/2))+'%';
      b.onclick=e=>{
        const key=!e.detail;
        cuts.add(i);api.sound('snip');b.remove();
        if(cuts.size===6){
          string();api.say('Ikut pola merah, kuning, hijau. Sentuh warna merah dahulu.');
          if(key)options[0].focus({preventScroll:true});
        }else{
          straws();count();
          if(key)table.querySelector('.kb-cut').focus({preventScroll:true});
        }
      };
      table.append(b);
    }
    options.forEach((b,i)=>{
      b.onclick=()=>add(i);
      dragTray(b,()=>picture(3,i),()=>{},e=>{
        const pt=place(board,e);
        if(pt.x>=0&&pt.x<=600&&pt.y>=0&&pt.y<=360)add(i);
      });
    });
    straws();count();api.say('Sentuh setiap tanda gunting untuk memotong penyedut minuman.');
  };
})();
