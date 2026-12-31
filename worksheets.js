(() => {
  'use strict';
  const sheets=window.sheets||(window.sheets={});
  const title=(x,y,t,size=23)=>`<text x="${x}" y="${y}" font-family="Nunito, Arial, sans-serif" font-size="${size}" font-weight="800" text-anchor="middle" fill="#242139" stroke="none">${t}</text>`;
  const group=(x,y,r,body,s=1)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${body}</g>`;
  const page=(label,body)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 740" role="img" aria-label="${label}" fill="#fff" stroke="#242139" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
  const stick=(x,y,a,w,h)=>group(x,y,a,`<rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="${h/2}"/>`);
  const straw=(x,y,a,w,h)=>{
    const p=w/2-7;
    return group(x,y,a,`<path d="M${-p} ${-h/2} H${p} a7 ${h/2} 0 0 1 0 ${h} H${-p} a7 ${h/2} 0 0 1 0 -${h}Z"/><ellipse cx="${p}" cy="0" rx="7" ry="${h/2}"/>`);
  };
  const disc=(x,y,r,holes)=>group(x,y,0,`<circle r="${r}"/><circle r="${r-7}" stroke-width="2.5"/>`+
    (holes?[-6,6].flatMap(a=>[-6,6].map(b=>`<circle cx="${a}" cy="${b}" r="2.5" fill="#242139" stroke="none"/>`)).join(''):''));
  const clay=(x,y)=>group(x,y,0,'<path d="M-36 0 Q-36 -12 -25 -15 Q-15 -32 0 -20 Q23 -28 28 -10 Q44 -2 32 16 Q27 25 11 21 Q-8 28 -19 20 Q-42 20 -36 0Z"/>');
  const home=Array.from({length:6},(_,i)=>stick(192.5+i*63,331,90,270,61)).join('')+
    stick(233,132,-31,321,61)+stick(467,132,31,321,61)+
    '<circle cx="333" cy="374" r="6"/><circle cx="367" cy="374" r="6"/>';
  const fence=Array.from({length:5},(_,i)=>stick(-101+50.5*i,0,90,133,27)).join('')+
    [-27,27].map(y=>stick(-64,y,0,126,23)+stick(64,y,0,126,23)).join('');
  const star=Array.from({length:10},(_,i)=>{
    const p=n=>{const r=n%2?43:86;return [r*Math.sin(n*Math.PI/5),-r*Math.cos(n*Math.PI/5)]};
    const [x,y]=p(i),[u,v]=p(i+1);
    return stick((x+u)/2,(y+v)/2,Math.atan2(v-y,u-x)*180/Math.PI,61,17);
  }).join('');
  sheets.batang={
    instruction:'Warnakan bumbung merah, dinding kuning dan pintu biru. Susun batang aiskrim di atas meja mengikut gambar.',
    svg:page('Rumah daripada batang aiskrim serta contoh pagar dan bintang',
      home+'<path d="M24 502 H676" stroke-dasharray="6 9" stroke-width="2" stroke="#9c99aa"/>'+
      group(180,606,0,fence)+group(520,613,0,star)+title(180,721,'Pagar')+title(520,721,'Bintang'))
  };

  const sample=group(98,12,0,'<g stroke-width="9">'+group(-105,0,0,home,.3)+'</g>'+
    group(-9,123,90,straw(0,0,0,37,15),.94)+group(9,123,90,straw(0,0,0,37,15),.94)+
    disc(0,52,14,true)+disc(70,16,13,false)+group(-68,125,0,clay(0,0),.52)+group(68,125,0,clay(0,0),.52));
  const kit=[['Batang',stick(0,0,-42,81,19)],['Butang',disc(0,0,29,true)],['Penutup',disc(0,0,31,false)],['Penyedut',straw(0,0,-40,76,22)],['Doh',clay(0,0)]];
  sheets.cipta={
    instruction:'Pilih sekurang-kurangnya tiga jenis bahan. Susun bahan di dalam bingkai untuk menghasilkan ciptaan kamu.',
    svg:page('Contoh binaan, lima jenis bahan dan ruang kosong untuk mencipta',
      sample+title(98,188,'Contoh',20)+'<path d="M202 17 V182" stroke="#a6a2b3" stroke-width="2" stroke-dasharray="5 7"/>'+
      kit.map(([t,s],i)=>group(253+97*i,84,0,s)+title(253+97*i,157,t,19)).join('')+
      '<rect x="10" y="213" width="680" height="513" rx="28" stroke-width="3"/><rect x="22" y="225" width="656" height="489" rx="18" stroke-width="2" stroke="#a6a2b3" stroke-dasharray="7 8"/>')
  };

  const samples=['Merah','Kuning','Hijau'].map((n,i)=>straw(137+213*i,51,0,135,47)+title(137+213*i,112,n)).join('');
  const beads=Array.from({length:9},(_,i)=>{
    const a=(218-32*i)*Math.PI/180;
    return straw(350+234*Math.cos(a),441+234*Math.sin(a),180*a/Math.PI-90,105,64);
  }).join('');
  const bow='<path d="M350 197 C225 104 216 225 350 197 C484 225 475 104 350 197 M350 197 Q331 233 302 245 M350 197 Q368 235 393 247" stroke-width="7" fill="none"/><circle cx="350" cy="197" r="15"/>';
  sheets.rantai={
    instruction:'Warnakan rantai mengikut pola merah, kuning dan hijau. Kemudian, masukkan tali melalui potongan penyedut minuman mengikut pola itu.',
    svg:page('Contoh pola tiga warna dan sembilan potongan penyedut minuman pada rantai',
      samples+'<circle cx="350" cy="441" r="244" fill="none" stroke-width="5"/>'+bow+beads+
      title(78,196,'Mula',22)+'<path d="M79 211 Q93 244 123 256" stroke-width="2.5" stroke-dasharray="5 6" fill="none"/><circle cx="123" cy="256" r="3" fill="#242139"/>')
  };
})();
(() => {
  const sheets=window.sheets=window.sheets||{};
  const svg=markup=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 740" style="display:block;width:100%;height:auto" stroke="#25242d" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" font-family="Arial,sans-serif" font-size="20">${markup}</svg>`;
  const label=(x,y,text,anchor='middle')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-weight="bold" fill="#25242d" stroke="none">${text}</text>`;
  sheets.gunting={
    instruction:'Gunting ikut tiga garisan putus-putus. Gunting bentuk segi empat sama dan lipat pada garisan bertitik.',
    svg:svg(`${label(10,28,'1. Lurus','start')}${label(10,116,'2. Beralun','start')}${label(10,236,'3. Zigzag','start')}
      <g stroke-dasharray="12 9" stroke-width="3.5">
        <path d="M8 68H692"/>
        <path d="M8 168Q50.75 109 93.5 168T179 168T264.5 168T350 168T435.5 168T521 168T606.5 168T692 168"/>
        <path d="M8 311L65 259L122 311L179 259L236 311L293 259L350 311L407 259L464 311L521 259L578 311L635 259L692 311"/>
      </g>
      ${label(10,352,'4. Lipat menjadi segi tiga','start')}
      <rect x="175" y="378" width="350" height="350"/>
      <path d="M175 728L525 378" stroke-dasharray="1 9"/>
      <circle cx="201" cy="404" r="10"/><circle cx="499" cy="702" r="10"/>
      <g stroke-width="2.5"><path d="M216 413Q350 450 473 677" stroke-dasharray="6 6" stroke="#777"/><path d="M451 667L475 681L476 655"/></g>`)
  };
  sheets.epal={
    instruction:'Koyak dan ramas kertas merah. Tampal bebola kertas di dalam bentuk epal. Warnakan daun dan tangkainya.',
    svg:svg(`<g stroke-width="5">
      <path d="M336 185 Q335 96 286 54 L314 30 Q368 85 364 185Z"/>
      <path d="M354 137 Q383 -3 570 17 Q545 155 354 137Z"/>
      <path d="M354 137 Q430 75 527 39 M414 95 L426 57 M455 72 L502 82" stroke-width="3"/>
      <path d="M350 177 C198 92 17 181 34 406 C47 581 156 771 307 704 Q350 687 393 704 C544 771 653 581 666 406 C683 181 502 92 350 177Z" fill="white"/>
      <path d="M292 168 Q350 216 408 168" fill="white" stroke-width="3"/>
    </g>`)
  };
  sheets.doh={
    instruction:'Uli dan gentel doh. Susun jalur mengikut nombor pada pelangi. Tambah doh putih pada awan.',
    svg:svg(`<g stroke-width="3.5">
      ${Array.from({length:6},(_,i)=>{const r=315-47*i;return `<path d="M${350-r} 462V422A${r} ${r} 0 0 1 ${350+r} 422V462"/>`}).join('')}
      ${[145,555].map(x=>`<path transform="translate(${x} 464) scale(${x>350?-1:1} 1)" d="M-82 60 C-149 59 -154 -37 -89 -36 C-88 -126 49 -132 55 -70 C144 -86 165 54 80 60Z" fill="white"/>`).join('')}
      ${['Merah','Kuning','Hijau','Biru','Ungu'].map((name,i)=>{
        const x=78+136*i;
        return label(350,138+47*i,i+1)+`<circle cx="${x}" cy="633" r="32" stroke-width="2"/>`+label(x,640,i+1)+label(x,702,name);
      }).join('')}
    </g>`)
  };
})();
(() => {
  'use strict';
  const ink = '#282435';
  const paint = {
    red: ['Merah','#ff7776'], yellow: ['Kuning','#ffe367'],
    green: ['Hijau','#80d982'], blue: ['Biru','#6dc9f8'],
    orange: ['Jingga','#ffae67'], pink: ['Merah jambu','#ff9ac7'],
    purple: ['Ungu','#caabff']
  };
  const svg = content => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 740" fill="white" stroke="'+ink+'" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' + content + '</svg>';
  const label = (x,y,txt,size=19) => '<text x="'+x+'" y="'+y+'" stroke="none" fill="'+ink+'" font-family="Nunito, Arial, sans-serif" font-size="'+size+'" font-weight="800" text-anchor="middle">'+txt+'</text>';
  const circle = (x,y,r,fill='white') => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>';
  const path = (d,fill='none') => '<path d="'+d+'" fill="'+fill+'"/>';
  const group = (x,y,content) => '<g transform="translate('+x+' '+y+')">'+content+'</g>';

  const sequences = [['red','yellow'],['blue','green'],['pink','purple'],['blue','yellow']];
  window.sheets.pola = {
    instruction:'Warnakan dua bentuk kosong pada setiap baris untuk menyambung pola.',
    svg:svg(sequences.map((seq,s) => group(0,s*184+77,
      Array.from({length:6},(_,i) => {
        const [name,color]=paint[seq[i%2]], fill=i<4?color:'white';
        const pic=s<2?circle(0,0,42,fill):
          '<rect x="-48" y="-21" width="96" height="42" rx="10" fill="'+fill+'"/>'+
          '<ellipse cx="-39" cy="0" rx="8" ry="20" fill="'+fill+'" stroke-width="3"/>';
        return group(70+112*i,0,pic+(i<4?label(0,72,name,name.length>8?16:18):''));
      }).join('')+
      (s<3?'<path d="M24 106H676" stroke="#bbb7c1" stroke-width="2" stroke-dasharray="6 8"/>':''))).join(''))
  };

  const beanTypes = [
    ['Kacang dal','yellow','M-17 1C-17-17 17-19 17 1 17 19-17 19-17 1Z'],
    ['Kacang hijau','green','M-18 4C-17-10 5-16 14-10 27 1 9 14-7 13Q-18 13-18 4Z'],
    ['Kacang merah','red','M-20 3C-15-17 18-19 19-3 21 9 12 10 5 6Q-1 2-5 10C-10 18-23 15-20 3Z']
  ];
  window.sheets.kacang = {
    instruction:'Asingkan kekacang mengikut jenis. Tampal setiap jenis kacang di dalam mangkuk yang betul.',
    svg:svg(beanTypes.map(([name,c,d],i)=>group(350,i*245+9,
      '<g stroke-width="2.8">'+group(-115,18,path(d,paint[c][1]))+'</g>'+label(7,26,name,25)+
      path('M-259 114Q-244 185-169 208C-92 232 92 232 169 208Q244 185 259 114Z',paint[c][1])+
      '<ellipse cx="0" cy="114" rx="259" ry="69"/><ellipse cx="0" cy="114" rx="244" ry="57" stroke-width="2.5"/>'+
      circle(-25,200,3,ink)+circle(25,200,3,ink)+path('M-10 202Q0 214 10 202'))).join(''))
  };

  const wing = path('M331 360C311 213 164 13 65 116C-17 200 30 353 121 387C27 425 52 610 168 620C249 627 295 566 331 513Z')+
    path('M121 387Q171 375 192 393M275 412Q301 421 312 443')+
    [[94,218],[174,176],[144,305],[244,262],[228,368],[144,482],[237,488]].map(([x,y])=>circle(x,y,38)).join('');
  window.sheets.pelekat = {
    instruction:'Tampal pelekat bulat pada badan dan sayap rama-rama. Padankan warna di kiri dan kanan.',
    svg:svg(group(0,35,
      wing+'<g transform="translate(700 0) scale(-1 1)">'+wing+'</g>'+
      path('M317 110Q277 13 232 37Q211 47 225 62Q238 73 247 54M383 110Q423 13 468 37Q489 47 475 62Q462 73 453 54')+
      '<rect x="299" y="183" width="102" height="367" rx="51"/>'+
      [288,386,484].map(y=>circle(350,y,38)).join('')+
      circle(350,160,70)+circle(323,158,9,ink)+circle(377,158,9,ink)+
      circle(320,155,3)+circle(374,155,3)+
      path('M331 181Q350 207 369 181M304 174L299 181M313 175L308 182M387 175L392 182M396 174L401 181')))
  };
  const polar = (angle,r) => [Math.round(r*Math.sin(angle)),Math.round(-r*Math.cos(angle))];
  const mane = 'M'+polar(-Math.PI/18,279).join(' ')+Array.from({length:18},(_,i)=>
    'Q'+polar(i*Math.PI/9,343).join(' ')+' '+polar((i+.5)*Math.PI/9,279).join(' ')).join('')+'Z';
  window.sheets.sepit = {
    instruction:'Warnakan muka singa. Gunting keliling surai dengan bantuan guru. Sepitkan penyepit yang sewarna pada setiap bulatan.',
    svg:svg(group(350,370,
      path(mane,'white')+
      [-1,1].map(k=>circle(110*k,-111,44)+circle(110*k,-111,27)).join('')+
      circle(0,0,164)+path('M-31-152Q-42-132-21-119L1-140Q-2-130 12-119L28-149')+
      [-1,1].map(k=>circle(65*k,-24,17,ink)+circle(65*k-5,-29,5)).join('')+
      path('M-78-60Q-67-72-50-65M78-60Q67-72 50-65')+
      path('M0 5C-63-18-104 55-39 87Q0 127 39 87C104 55 63-18 0 5Z')+
      path('M-25 9C-27-2 27-2 25 9Q0 53-25 9Z',ink)+
      path('M0 24V43Q-23 74-45 43M0 43Q23 74 45 43M-23 56Q0 99 23 56')+
      path('M-64 27-121 19M-64 42-121 53M64 27 121 19M64 42 121 53')+
      ['red','yellow','orange','green','blue','purple'].map((c,i)=>{
        const [x,y]=polar(i*Math.PI/3,228);
        return circle(x,y,44,paint[c][1])+label(x,y+6,paint[c][0],18);
      }).join('')))
  };
})();
