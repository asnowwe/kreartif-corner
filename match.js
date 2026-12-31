(() => {
  'use strict';
  // Each colour has a second visual cue so matching does not depend on colour alone.
  const colors = {
    red: ['merah','#ff5a57','#c63348','#ffe4e3','heart'],
    yellow: ['kuning','#ffdb3c','#de8b0c','#fff5b9','star'],
    green: ['hijau','#77d757','#319348','#e4f8c9','leaf'],
    blue: ['biru','#49bdff','#267ccb','#ddf5ff','drop'],
    pink: ['merah jambu','#ff78b3','#d03980','#ffe6f2','heart'],
    purple: ['ungu','#b98bff','#7c46cb','#eee2ff','diamond'],
    orange: ['jingga','#ff994c','#d7621b','#ffead4','sun']
  };
  const label = c => colors[c][0];
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const tint = c => '--km-hi:' + colors[c][1] + ';--km-lo:' + colors[c][2] + ';--km-soft:' + colors[c][3] + ';';
  const sym = {
    star: 'M12 1 15 8 23 9 17 14 18.7 22 12 18 5.3 22 7 14 1 9 9 8Z',
    heart: 'M12 22C7 18 1 14 1 8A5.9 5.9 0 0 1 12 5.5 5.9 5.9 0 0 1 23 8C23 14 17 18 12 22Z',
    drop: 'M12 1C10 5 3 11 3 15A9 8 0 0 0 21 15C21 11 14 5 12 1Z',
    leaf: 'M2 22C2 10 5 4 22 2 21 18 14 22 6 20L17 7Z',
    diamond: 'M12 0Q14 9 23 12 14 15 12 24 10 15 1 12 10 9 12 0Z',
    sun: 'M12 0 15 5 20 4 19 9 24 12 19 15 20 20 15 19 12 24 9 19 4 20 5 15 0 12 5 9 4 4 9 5Z'
  };
  const mark = c => '<svg class="km-mark" aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" d="' + sym[colors[c][4]] + '"/></svg>';
  const tick = '<svg class="km-tick" aria-hidden="true" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round" d="M4 12l5 5L20 6"/></svg>';
  const ball = c => '<span class="km-ball" style="' + tint(c) + '">' + mark(c) + '</span>';
  const at = (x,y,w,h) => 'left:' + x/w*100 + '%;top:' + y/h*100 + '%;';
  function board(root, name) {
    root.innerHTML = '<div class="km-game km-' + name + '"></div>';
    return root.firstElementChild;
  }
  function later(host, fn, delay=800) {
    setTimeout(() => { if (host.isConnected) fn(); }, delay);
  }
  function nope(api, el, text) {
    api.say(text); api.sound('oops');
    el.classList.remove('km-oops');
    void el.offsetWidth;
    el.classList.add('km-oops');
  }
  // Tap a tool and a destination, or drag it there in one gesture.
  function controls(host, choose, place) {
    let drag = null, suppress = null;
    function source(e) { return e.target.closest('button[data-src]:enabled'); }
    function destination(el) { return el?.closest('button[data-dst]:enabled'); }
    host.addEventListener('click', e => {
      const from = source(e), to = destination(e.target);
      if (e.detail && suppress && (e.target.closest('button') === suppress)) { suppress=null; return; }
      if (from) choose(from.dataset.src, from);
      else if (to) place(to.dataset.dst, to);
    });
    host.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.button !== 0 || drag) return;
      suppress = null;
      const el = source(e);
      if (!el) return;
      drag = {x:e.clientX, y:e.clientY, id:e.pointerId, el, fly:null, over:null};
      el.setPointerCapture?.(e.pointerId);
    });
    function find(e) {
      const hit = destination(document.elementFromPoint(e.clientX, e.clientY));
      return hit && host.contains(hit) ? hit : null;
    }
    host.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.fly) {
        if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y)<7) return;
        const fly = document.createElement('div');
        fly.className = 'km-fly';
        fly.setAttribute('aria-hidden','true');
        fly.innerHTML = drag.el.querySelector('.km-art').innerHTML;
        drag.fly = fly;
        document.body.append(fly);
      }
      drag.fly.style.left = e.clientX + 'px';
      drag.fly.style.top = e.clientY + 'px';
      const hit = find(e);
      if (hit !== drag.over) {
        drag.over?.classList.remove('km-over');
        hit?.classList.add('km-over'); drag.over=hit;
      }
    });
    function end(e) {
      if (!drag || drag.id !== e.pointerId) return;
      const d=drag; drag=null;
      if (!d.fly) return;
      d.fly.remove();
      d.over?.classList.remove('km-over');
      suppress=d.el;
      if (e.type !== 'pointerup' || d.el.disabled) return;
      const hit=find(e);
      if (hit) place(hit.dataset.dst, hit, d.el.dataset.src);
      else if (host.dataset.auto !== 'yes') choose(d.el.dataset.src, d.el);
    }
    ['pointerup','pointercancel','lostpointercapture'].forEach(type => host.addEventListener(type,end));
    // Remove the drag preview even if keyboard navigation unmounts the game mid-gesture.
    const watch = new MutationObserver(() => {
      if (!host.isConnected) { drag?.fly?.remove(); watch.disconnect(); }
    });
    watch.observe(host.parentNode,{childList:true});
  }
  function setChoice(host, src) {
    host.querySelectorAll('[data-src]').forEach(el => el.setAttribute('aria-pressed',String(el.dataset.src===src)));
  }
  function row(colors, render, noun) {
    return '<div class="km-tools" role="group" aria-label="'+noun+'">' + colors.map(c =>
      '<button type="button" class="km-pick" style="'+ tint(c) + '" data-src="' + c + '" aria-label="'+noun+' '+label(c)+'"><span class="km-art">'+render(c)+'</span><span>'+ cap(label(c)) + '</span>'+tick+'</button>'
    ).join('')+'</div>';
  }
  // Rolling dough balls and short straws.
  const straw = c => '<span class="km-straw" style="'+tint(c)+'">'+mark(c)+'</span>';
  window.games.pola = function(root, api) {
    const host = board(root,'patterns');
    const cards = [['red','yellow','blue'],['blue','green','red'],['pink','purple','yellow'],['blue','yellow','green']];
    host.dataset.auto = 'yes';
    let stage=0, count=0, busy=false;
    function draw() {
      const seq=cards[stage];
      const item=stage<2?ball:straw;
      const choices=[[0,2,1],[1,0,2],[2,1,0],[1,2,0]][stage].map(n=>seq[n]);
      host.innerHTML = '<div class="km-surface km-pattern-card"><div class="km-stage">Pola ' + (stage + 1) + ' daripada 4</div>' +
        '<div class="km-pattern-line" role="group" aria-label="Pola warna">' +
        Array.from({length:6},(_,i) => {
          if (i<count+4) return '<div class="km-dot'+((i===count+3 && count)?' km-in':'')+'" role="img" aria-label="'+(i+1)+'. '+label(seq[i%2])+'">'+item(seq[i%2])+'</div>';
          return '<button type="button" class="km-dot km-empty'+(i===count+4?' km-next':'')+'" data-dst="'+i+'" aria-label="Ruang '+(i+1)+'">'+(i===count+4?'?':'')+'</button>';
        }).join('') + '</div></div>' + row(choices,item,stage<2?'Bebola doh':'Penyedut minuman');
    }
    function start() {
      draw(); api.say(stage<2?'Pilih bebola untuk menyambung pola.':'Pilih penyedut minuman yang seterusnya.');
    }
    function answer(c) {
      if (busy || count>=2) return;
      const seq=cards[stage], expected=seq[count];
      if (expected!==c) {
        nope(api,host.querySelector('[data-src="'+c+'"]'),cap(label(seq[0]))+', '+label(seq[1])+'… Cari warna '+label(expected)+'.');
        return;
      }
      const keyboard=host.querySelector('.km-tools')?.contains(document.activeElement);
      count++; api.sound('good'); api.progress(stage*2+count,8); draw();
      if (keyboard) host.querySelector('[data-src="'+c+'"]')?.focus({preventScroll:true});
      if (count===2) {
        busy=true;
        api.say(stage===3?'Hebat! Semua pola lengkap!':'Bagus! Pola ini lengkap.');
        later(host,()=>{
          if (stage===3) { api.win(); return; }
          stage++; count=0; busy=false; start();
          if (keyboard) host.querySelector('[data-src]')?.focus({preventScroll:true});
        },850);
      } else api.say('Betul! Apakah warna seterusnya?');
    }
    controls(host,answer,(id,target,src)=>{
      if (!src) { api.say('Pilih warna di bawah.'); return; }
      if (+id!==count+4) { api.say('Isi ruang bertanda soal dahulu.'); return; }
      answer(src);
    });
    api.progress(0,8); start();
  };
  const beans = {
    yellow: ['Kacang dal','#ffde53','#f9ac1c','#d48716','M9 30C9 11 27 6 43 9 60 13 65 31 54 44 47 54 24 53 15 45 10 41 9 35 9 30Z','M18 25Q27 11 42 19','M40 45Q54 41 52 28'],
    green: ['Kacang hijau','#9bd84e','#68b637','#458427','M7 35C6 18 18 10 34 9 49 7 60 11 61 24 64 39 47 48 32 50 17 52 8 46 7 35Z','M15 29Q22 15 38 16','M26 41Q37 44 46 36'],
    red: ['Kacang merah','#fa6570','#d82e43','#aa203a','M5 29C8 12 28 5 45 8Q65 10 63 29C61 44 49 46 40 39Q33 32 27 44C18 60 1 47 5 29Z','M13 29Q20 12 42 15','M30 34Q37 28 45 35']
  };
  let serial=0;
  function bean(c,turn=0) {
    const [,light,mid,dark,path,shine,crease]=beans[c];
    const id='km-bean-'+(++serial);
    return '<svg viewBox="0 0 68 58" aria-hidden="true" class="km-bean" style="transform:rotate('+turn+'deg)"><defs>'+
      '<radialGradient id="'+id+'" cx=".36" cy=".22" r=".79"><stop stop-color="'+light+'"/><stop offset=".75" stop-color="'+mid+'"/><stop offset="1" stop-color="'+dark+'"/></radialGradient></defs>'+
      '<path d="'+path+'" fill="url(#'+id+')" stroke="'+dark+'" stroke-width="2"/><path d="'+shine+'" stroke="#fff" opacity=".47" stroke-width="5" stroke-linecap="round" fill="none"/>'+
      '<path d="'+crease+'" stroke="'+(c==='yellow'?dark:'#fff1c7')+'" opacity="'+(c==='yellow'?'.36':'.83')+'" stroke-width="4" stroke-linecap="round" fill="none"/></svg>';
  }
  function bowl(c,n) {
    const [,a,b,d]=beans[c],uid='km-bowl-'+c;
    return '<svg aria-hidden="true" viewBox="0 0 200 126" class="km-bowl-art"><defs>'+
      '<linearGradient id="'+uid+'" x1="0" y1="0" x2=".15" y2="1"><stop stop-color="white"/><stop offset=".31" stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient></defs>'+
      '<ellipse cx="100" cy="113" rx="68" ry="9" fill="#5c3158" opacity=".1"/>'+
      '<path d="M10 38Q15 113 100 115 184 113 190 38Z" fill="url(#'+uid+')" stroke="'+d+'" stroke-width="3"/>'+
      '<path d="M28 64Q34 83 57 91" fill="none" stroke="white" stroke-linecap="round" stroke-width="8" opacity=".6"/>'+
      '<ellipse cx="100" cy="38" rx="90" ry="31" fill="white" stroke="'+d+'" stroke-width="3"/>'+
      '<ellipse cx="100" cy="39" rx="82" ry="24" fill="'+a+'" opacity=".7"/>'+
      '<path d="M18 40A82 24 0 0 1 182 40Q96 13 18 40" fill="'+d+'" opacity=".35"/>'+
      Array.from({length:n},(_,i)=>'<g class="km-in"><g transform="translate('+[68,26,108][i]+' '+[8,13,11][i]+') scale(.92)">'+bean(c,[8,-14,12][i]).replace('viewBox="0 0 68 58"','width="68" height="58" viewBox="0 0 68 58"').replace(/style="transform:[^"]+"/,'')+'</g></g>').join('')+
      '<path d="M10 38Q20 69 100 69T190 38Q184 70 100 70T10 38" stroke="white" fill="none" stroke-width="4"/>'+
      '</svg>';
  }
  window.games.kacang = function(root,api) {
    const host=board(root,'sorter');
    const seq=['red','green','yellow','green','red','yellow','red','yellow','green'];
    const counts={yellow:0,green:0,red:0};
    let picked=null, score=0;
    host.innerHTML='<div class="km-tray" role="group" aria-label="Dulang kekacang">'+
      seq.map((c,i)=>'<button type="button" class="km-seed" data-src="'+i+'" aria-pressed="false" aria-label="'+beans[c][0]+' '+(i+1)+'"><span class="km-art">'+bean(c,[-27,17,7,-20,23,-7,14,12,-25][i])+'</span></button>').join('')+
      '</div><div class="km-bowls" role="group" aria-label="Bekas kekacang">'+
      Object.keys(beans).map(c=>'<button type="button" class="km-bowl" data-dst="'+c+'" style="'+tint(c)+'"><span class="km-vessel">'+bowl(c,0)+'</span><span class="km-caption">'+beans[c][0]+'</span><span class="km-tally">0 / 3</span></button>').join('')+'</div>';
    function choose(id) {
      picked=id; setChoice(host,id); api.sound('pop');
      api.say(cap(beans[seq[id]][0])+'. Pilih bekas yang sepadan.');
    }
    function place(c,dst,id=picked) {
      if (score===seq.length) return;
      if (id===null) { api.say('Pilih sebiji kacang di atas dahulu.'); return; }
      const source=host.querySelector('[data-src="'+id+'"]');
      if (source.disabled) return;
      if (seq[id]!==c) {
        picked=id; setChoice(host,id);
        nope(api,dst,'Cuba bekas '+label(seq[id])+' untuk '+beans[seq[id]][0].toLowerCase()+'.'); return;
      }
      source.disabled=true; source.classList.add('km-used'); picked=null; setChoice(host,null);
      counts[c]++; score++; api.sound('good');
      dst.querySelector('.km-vessel').innerHTML=bowl(c,counts[c]);
      dst.querySelector('.km-tally').innerHTML=counts[c]===3?tick+' 3 / 3':counts[c]+' / 3';
      api.progress(score,seq.length);
      if (score===seq.length) {
        api.say('Bagus! Semua kacang sudah diasingkan.'); later(host,()=>api.win());
      } else api.say(counts[c]===3?'Tiga biji! Pilih kacang yang lain.':'Betul! Pilih kacang seterusnya.');
    }
    api.progress(0,seq.length); api.say('Pilih kacang, kemudian pilih bekas yang sewarna.');
    controls(host,choose,place);
  };
  // Place each matching sticker or peg on an illustrated, interactive template.
  function butterfly() {
    const wing='<path d="M268 196C234 92 157 2 74 34 7 55 3 145 49 191Q76 221 122 224L254 236Z" fill="url(#km-topwing)" stroke="#985184" stroke-width="6"/>'+
      '<path d="M261 207Q154 186 93 229C31 271 78 368 161 346Q230 331 266 249Z" fill="url(#km-lowwing)" stroke="#7658ac" stroke-width="6"/>'+
      '<path d="M48 169C5 75 112-31 211 105M90 251Q56 318 132 333" stroke="#fff" stroke-width="10" opacity=".68" fill="none" stroke-linecap="round"/>'+
      '<path d="M141 207Q226 236 245 206" stroke="#985184" opacity=".2" stroke-width="5" fill="none"/>'+
      '<path d="M194 312q5-14 10-17 4 12 16 13-11 7-11 18-7-11-15-14M62 64q2-11 9-16 3 9 10 12-10 4-10 13-5-7-9-9" fill="#fff" opacity=".78"/>';
    return '<svg aria-hidden="true" viewBox="0 0 540 360" class="km-picture"><defs>'+
      '<linearGradient id="km-topwing" x1="0" y1="0" x2=".5" y2="1"><stop stop-color="#fff0f6"/><stop offset="1" stop-color="#ffacd5"/></linearGradient>'+
      '<linearGradient id="km-lowwing" x1="0" y1="0" x2=".4" y2="1"><stop stop-color="#b7f7ff"/><stop offset="1" stop-color="#90bcff"/></linearGradient>'+
      '<radialGradient id="km-butterface" cx=".38" cy=".26" r=".75"><stop stop-color="#fffdaf"/><stop offset=".78" stop-color="#ffdc5b"/><stop offset="1" stop-color="#ffb746"/></radialGradient></defs>'+
      wing+'<g transform="translate(540 0) scale(-1 1)">'+wing+'</g>'+
      '<path d="M249 61Q231 9 203 17M291 61Q309 9 337 17" fill="none" stroke="#533966" stroke-width="7" stroke-linecap="round"/>'+
      '<g fill="#ac7eed" stroke="#533966" stroke-width="5"><circle cx="201" cy="17" r="10"/><circle cx="339" cy="17" r="10"/></g>'+
      '<rect x="231" y="115" width="78" height="232" rx="39" fill="#d4b3ff" stroke="#7658ac" stroke-width="6"/>'+
      '<circle cx="270" cy="89" r="53" stroke="#805077" stroke-width="6" fill="url(#km-butterface)"/>'+
      '<path d="M234 73Q241 51 268 47" fill="none" stroke="#fff" opacity=".63" stroke-width="7" stroke-linecap="round"/>'+
      '<g fill="#523554"><ellipse cx="251" cy="87" rx="6.5" ry="9"/><ellipse cx="289" cy="87" rx="6.5" ry="9"/></g>'+
      '<g fill="#fff"><circle cx="249" cy="84" r="2.3"/><circle cx="287" cy="84" r="2.3"/></g>'+
      '<g fill="#ff857d"><ellipse cx="236" cy="102" rx="10" ry="6"/><ellipse cx="304" cy="102" rx="10" ry="6"/></g>'+
      '<path d="M259 105Q270 121 281 105" fill="none" stroke="#613757" stroke-linecap="round" stroke-width="5"/></svg>';
  }
  function lion() {
    function ring(r,k) {
      const p=i=>{ const t=i*Math.PI/9; return [(220+r*Math.sin(t)).toFixed(1),(210-r*Math.cos(t)).toFixed(1)].join(' '); };
      return 'M'+p(-.5)+Array.from({length:18},(_,i)=>'Q'+[220+k*Math.sin(i*Math.PI/9),210-k*Math.cos(i*Math.PI/9)].join(' ')+' '+p(i+.5)).join('')+'Z';
    }
    return '<svg aria-hidden="true" viewBox="0 0 440 420" class="km-picture"><defs>'+
      '<radialGradient id="km-mane" cx=".5" cy=".44" r=".6"><stop stop-color="#d36728"/><stop offset=".78" stop-color="#ff9438"/><stop offset="1" stop-color="#ec692e"/></radialGradient>'+
      '<radialGradient id="km-lionface" cx=".41" cy=".28" r=".74"><stop stop-color="#fff89d"/><stop offset=".75" stop-color="#ffda5b"/><stop offset="1" stop-color="#ffb537"/></radialGradient></defs>'+
      '<path d="'+ring(167,201)+'" fill="url(#km-mane)" stroke="#a9512b" stroke-width="5"/>'+
      '<path d="'+ring(157,190)+'" fill="none" stroke="#ffc072" stroke-width="5" opacity=".8"/>'+
      '<path d="'+ring(114,145)+'" fill="#ce532a" opacity=".6"/>'+
      [142,298].map(x=>'<circle cx="'+x+'" cy="133" r="29" fill="#ffdb68" stroke="#a9512b" stroke-width="5"/><circle cx="'+x+'" cy="133" r="17" fill="#f89c71"/>').join('')+
      '<circle cx="220" cy="210" r="103" fill="url(#km-lionface)" stroke="#aa552b" stroke-width="5"/>'+
      '<path d="M201 120Q197 132 207 143L221 125Q217 135 227 143L237 121" fill="#e79531" opacity=".65"/>'+
      '<path d="M162 174Q173 163 183 169M258 169Q270 163 278 174" fill="none" stroke-linecap="round" stroke="#a9512b" stroke-width="5"/>'+
      [178,262].map(x=>'<ellipse cx="'+x+'" cy="197" rx="12.5" ry="16" fill="#502f34"/><circle cx="'+(x-3)+'" cy="192" r="4.5" fill="white"/><circle cx="'+(x+5)+'" cy="203" r="2" fill="white"/>').join('')+
      '<g fill="#ff9283"><ellipse cx="155" cy="224" rx="19" ry="12"/><ellipse cx="285" cy="224" rx="19" ry="12"/></g>'+
      '<path d="M220 214C180 194 155 246 195 264Q220 287 245 264C285 246 260 194 220 214" fill="#fff2c9"/>'+
      '<path d="M203 248Q220 261 237 248Q220 282 203 248" fill="#fa7270" stroke="#693c38" stroke-width="3"/>'+
      '<path d="M220 221V237Q206 259 191 239M220 237Q234 259 249 239" fill="none" stroke="#552e34" stroke-width="5" stroke-linecap="round"/>'+
      '<path d="M202 218C200 210 240 210 238 218Q220 246 202 218" fill="#512e37"/>'+
      '<path d="M207 218Q213 215 218 217" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".65" fill="none"/>'+
      '<g stroke="#8e5541" stroke-width="3.6" stroke-linecap="round" fill="none"><path d="M177 239 150 244M179 249 154 260M263 239 290 244M261 249 286 260"/></g></svg>';
  }
  function peg(c) {
    const [,a,b]=colors[c];
    return '<svg aria-hidden="true" viewBox="0 0 60 116" class="km-peg" style="'+tint(c)+'">'+
      '<path d="M6 14Q6 5 16 5H44Q54 5 54 14L47 102Q46 112 39 112H21Q14 112 13 102Z" fill="'+b+'"/>'+
      '<path d="M8 13Q8 5 15 5H45Q51 5 51 13L43 100Q43 106 38 106H22Q17 106 17 100Z" fill="'+a+'" stroke="'+b+'" stroke-width="3"/>'+
      '<path d="M15 40 13 15Q13 11 18 11H38M17 70 20 96" fill="none" stroke="#fff" stroke-width="5" opacity=".52" stroke-linecap="round"/>'+
      '<path d="M19 90H42M20 96H41" stroke="'+b+'" stroke-width="3" stroke-linecap="round"/>'+
      '<path d="M12 59H48" stroke="#704e62" stroke-width="7" stroke-linecap="round"/>'+
      '<path d="M12 57H48" stroke="#ffefe3" stroke-width="2" stroke-linecap="round"/>'+
      '<circle cx="30" cy="59" r="10" stroke="#594756" fill="#f5ce87" stroke-width="3"/><circle cx="30" cy="59" r="4" fill="#795757"/>'+
      '<path d="'+sym[colors[c][4]]+'" transform="translate(17 16) scale(1.08)" fill="white" opacity=".95"/></svg>';
  }
  function match(root,api,clips) {
    const host=board(root,clips?'clips':'stickers');
    const order=clips?['red','purple','yellow','blue','green','orange']:['pink','yellow','blue','purple'];
    const places=[];
    const noun=clips?'penyepit':'pelekat';
    const width=clips?440:540, height=clips?420:360;
    if (clips) {
      ['red','yellow','orange','green','blue','purple'].forEach((c,i)=>{
        const angle=i*Math.PI/3;
        places.push([220+146*Math.sin(angle),210-146*Math.cos(angle),c,i*60]);
      });
    } else {
      [[73,106,'pink'],[139,82,'pink'],[102,166,'pink'],[192,132,'yellow'],[168,196,'yellow'],[124,275,'blue'],[192,267,'blue']].forEach(([x,y,c])=>places.push([x,y,c],[540-x,y,c]));
      [176,241,306].forEach(y=>places.push([270,y,'purple']));
    }
    let chosen=clips?null:order[0], n=0;
    const left=Object.fromEntries(order.map(c=>[c,places.filter(p=>p[2]===c).length]));
    host.innerHTML='<div class="km-surface"><div class="km-sheet" role="group" aria-label="'+(clips?'Surai singa':'Sayap dan badan rama-rama')+'">'+
      (clips?lion():butterfly())+
      places.map(([x,y,c,deg],i)=>'<button class="km-target" type="button" style="'+at(x,y,width,height)+tint(c)+'--km-rot:'+(deg||0)+'deg;" data-dst="'+i+'" aria-label="Bulatan '+label(c)+' '+(i+1)+'">'+mark(c)+'</button>').join('')+
      '</div></div>'+row(order,clips?peg:ball,cap(noun));
    function instruction() {
      return chosen ? (clips?'Sepit':'Tampal')+' pada bulatan '+label(chosen)+'.' : 'Pilih penyepit, kemudian pilih bulatan sewarna.';
    }
    function choose(c) {
      if (!left[c]) return;
      chosen=c; setChoice(host,c); api.sound('pop'); api.say(instruction());
    }
    function place(id,dst,c=chosen) {
      if (!c) { api.say('Pilih '+noun+' di bawah dahulu.'); return; }
      if (dst.disabled || !left[c]) return;
      const want=places[id][2];
      if (want!==c) {
        chosen=c; setChoice(host,c);
        nope(api,dst,'Cari bulatan '+label(c)+' yang sepadan.');
        return;
      }
      dst.disabled=true;
      dst.classList.add('km-filled');
      dst.innerHTML='<span class="km-in">'+(clips?peg(c):ball(c))+'</span>';
      dst.setAttribute('aria-label',cap(noun)+' '+label(c)+' sudah dipasang');
      api.sound('good');
      n++; left[c]--;
      if (!left[c]) host.querySelector('[data-src="'+c+'"]').disabled=true;
      chosen=clips?null:left[c]?c:order.find(k=>left[k]);
      setChoice(host,chosen);
      api.progress(n,places.length);
      if (n===places.length) {
        api.say(clips?'Hebat! Surai singa berwarna-warni!':'Cantiknya rama-rama kamu!');
        host.classList.add('km-finished');
        later(host,()=>api.win(),1050);
      } else if (!left[c] || !chosen) api.say('Bagus! '+instruction());
      else api.say(instruction());
    }
    api.progress(0,places.length);
    setChoice(host,chosen);
    api.say(clips?instruction():'Tampal pelekat pada bulatan merah jambu.');
    controls(host,choose,place);
  }
  window.games.pelekat=(root,api)=>match(root,api,false);
  window.games.sepit=(root,api)=>match(root,api,true);
})();
