'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const pop=$('#popup'), panel=$('#panel'), song=$('#song');
const prefs='kreartif-v1';
let active=null, currentCat=0, number=0, playId=0, initialScroll=0, lastGuide=0, didWin=false, toastId;
let saved={}, canStore=true;
try{saved=JSON.parse(localStorage.getItem(prefs)||'{}')||{}}catch{canStore=false}
let completed=new Set(lessons.filter(l=>saved.completed?.includes(l.id)).map(l=>l.id));
let music=saved.music!==false, fx=saved.fx!==false, started=false;
function save(){try{localStorage.setItem(prefs,JSON.stringify({completed:[...completed],music,fx}));canStore=true}catch{canStore=false}}
function notice(t){clearTimeout(toastId);$('#notice').textContent=t;$('#notice').hidden=false;toastId=setTimeout(()=>$('#notice').hidden=true,3300)}
const sounds={};
for(const name of ['good','oops','snip','pop','reward']){
 const a=new Audio('assets/'+name+'.mp3');a.preload='auto';a.volume={pop:.27,good:.49,snip:.58,oops:.31,reward:.59}[name];sounds[name]=a;
}
song.volume=.22;
function effect(name='pop'){
 if(!fx||document.hidden)return;
 const a=sounds[name]||sounds.pop;
 try{a.currentTime=0;a.play().catch(()=>{})}catch{}
}
function playMusic(){
 if(!music||document.hidden||!song.paused)return;
 song.play().catch(e=>{if(e.name==='AbortError')return; music=false;audioState();notice('Tekan ikon nota untuk memulakan muzik.')});
}
function audioState(){
 for(let [button,on,n] of [[$('#music'),music,'muzik latar'],[$('#sound'),fx,'kesan bunyi']]){
  button.setAttribute('aria-pressed',String(on));
  button.title=(on?'Matikan ':'Hidupkan ')+n;
  button.setAttribute('aria-label',button.title);
 }
 $('#sound').innerHTML=icon(fx?'volume-2':'volume-x');
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('button');
 if(!started){started=true;if(btn?.id!=='music')playMusic()}
 if(btn&&!btn.closest('#playArea')&&!['music','sound'].includes(btn.id))effect('pop');
},true);
$('#music').onclick=()=>{music=!music;audioState();if(music)playMusic();else song.pause();save();notice(music?'Muzik dihidupkan':'Muzik dimatikan')};
$('#sound').onclick=()=>{fx=!fx;audioState();effect();save();notice(fx?'Kesan bunyi dihidupkan':'Kesan bunyi dimatikan')};
document.addEventListener('visibilitychange',()=>{if(document.hidden){song.pause();Object.values(sounds).forEach(a=>a.pause())}else if(started)playMusic()});
function colorArt(el,n){el.style.backgroundImage='url("assets/set'+(n>=6?'B':'A')+'.webp")';el.style.backgroundPosition=(n%3)*50+'% '+(Math.floor(n/3)%2)*100+'%'}
function fixArt(scope){scope.querySelectorAll('[data-art]').forEach(a=>colorArt(a,+a.dataset.art))}
function updateStars(){
 $('#total').textContent=completed.size+'/10';
 $('#stars').setAttribute('aria-label','Bintang Saya, '+completed.size+' daripada 10');
}
const dots='<svg class="twinkles" aria-hidden="true" viewBox="0 0 220 160" preserveAspectRatio="none" fill="white"><path opacity=".85" d="M31 20Q32 32 42 33Q32 35 31 46Q29 35 19 33Q29 32 31 20M192 95Q194 106 203 108Q194 109 192 120Q190 109 182 108Q190 106 192 95"/><g opacity=".72"><circle cx="15" cy="84" r="3"/><circle cx="184" cy="29" r="4"/><circle cx="45" cy="135" r="3"/><circle cx="204" cy="45" r="2.75"/></g></svg>';
function menu(){
 const cards=$('#cards');
 cards.innerHTML=lessons.map((l,i)=>currentCat&&currentCat!==l.category?'':'<button class="tile" data-id="'+l.id+'" aria-label="'+l.title+(completed.has(l.id)?', selesai':'')+'" style="--tint:'+l.tint+';--accent:'+l.accent+'"><span class="picture">'+dots+'<i class="art" data-art="'+i+'"></i>'+(completed.has(l.id)?'<span class="earned">'+icon('star')+'</span>':'')+'</span><span class="tile-title"><span>'+(l.short||l.title)+'</span><span class="startIcon">'+icon('play')+'</span></span></button>').join('');
 fixArt(cards);
 $$('.filter').forEach((b,i)=>b.setAttribute('aria-pressed',String(currentCat===i)));
 updateStars();
}
$$('[data-icon]').forEach(s=>{if(s.classList.contains('mini'))s.innerHTML=icon(s.dataset.icon);else s.outerHTML=icon(s.dataset.icon)});
const logo=[['#ff587e','#db3665',-6,2],['#ff8839','#e15c23',-4,0],['#ffbd19','#e79716',4,0],['#21be99','#099d87',-3,-3],['#449ef6','#2675d7',3,-2],['#9261ea','#6940bd',4,-2],['#ff5f96','#e53e72',-3,1],['#ff9140','#e36c24',6,1]];
let brand=[...'KreARTif'].map((l,i)=>'<span style="--letter:'+logo[i][0]+';--shade:'+logo[i][1]+';--tilt:'+logo[i][2]+'deg;--rise:'+logo[i][3]+'px">'+l+'</span>').join('');
$('#letters').innerHTML='<span class="back">'+brand+'</span>'+brand;
$('#filters').innerHTML=categories.map(([tag,ic],i)=>'<button class="filter" data-cat="'+i+'">'+icon(ic)+tag+'</button>').join('');
fixArt(document);audioState();menu();
$('#filters').onclick=e=>{
 const btn=e.target.closest('[data-cat]');if(!btn)return;
 currentCat=+btn.dataset.cat;menu();btn.scrollIntoView({inline:'nearest',block:'nearest'});
};
$('#cards').onclick=e=>{const b=e.target.closest('button');if(b)openGame(b.dataset.id)};
function openGame(id){
 if(pop.open)pop.close();
 if(!active)initialScroll=window.scrollY;
 if(location.hash==='#'+id){enter(id);return}
 if(active)history.replaceState({play:true},'','#'+id);
 else history.pushState({play:true},'','#'+id);
 enter(id);
}
function home(){
 if(pop.open)pop.close();
 if(history.state?.play&&location.hash)history.back();
 else{history.replaceState(null,'',location.pathname+location.search);enter()}
}
function enter(id){
 const l=lessons.find(x=>x.id===id);
 const origin=active;
 if(pop.open)pop.close();
 playId++;
 $('#playArea').replaceChildren();
 active=l;didWin=false;
 $('#home').hidden=$('#studio').hidden=!l;
 $('#stars').hidden=$('#gallery').hidden=!!l;
 document.body.classList.toggle('playing',!!l);
 if(!l){
  document.title='KreARTif Corner by Mr.Asnawi Romly';
  menu();
  if(origin)$('#cards [data-id="'+origin.id+'"]')?.focus({preventScroll:true});
  window.scrollTo(0,initialScroll);
  return;
 }
 number=lessons.indexOf(l);lastGuide=number;
 document.title=l.title+' · KreARTif Corner';
 $('#currentTitle').textContent=l.title;
 $('#currentTitle').focus({preventScroll:true});
 colorArt($('#currentArt'),number);
 $('#after').hidden=true;
 window.scrollTo(0,0);
 const session=playId;
 const api={
  icon, say(t){if(session===playId)$('#prompt').textContent=t},
  progress(v,total){if(session!==playId)return;$('#meter').max=total;$('#meter').value=v;$('#score').textContent=v+' / '+total;$('#meter').setAttribute('aria-label','Kemajuan aktiviti, '+v+' daripada '+total)},
  sound(n){if(session===playId)effect(n)},
  win(){if(session!==playId||didWin)return;didWin=true;
   const prior=completed.has(id);completed.add(id);save();updateStars();
   $('#after').innerHTML='<button class="primary" data-action="result">'+icon('star')+'Lihat bintang</button>';$('#after').hidden=false;
   $('#after button').onclick=()=>reward(true);
   if(!pop.open){effect('reward');reward(prior)}else pop.addEventListener('close',()=>{if(session===playId&&didWin&&!pop.open)reward(prior)},{once:true});
  }
 };
 api.progress(0,1);api.say('');window.games[id]($('#playArea'),api);
}
if('scrollRestoration' in history)history.scrollRestoration='manual';
window.addEventListener('popstate',()=>enter(location.hash.slice(1)));
$('#home').onclick=home;
function dialog(type,html){
 pop.className=type;panel.innerHTML=html;fixArt(panel);
 if(!pop.open)pop.showModal();
 pop.scrollTop=0;
 $('#close').focus({preventScroll:true});
}
$('#close').onclick=()=>pop.close();
pop.onclick=e=>{if(e.target===pop){const r=pop.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)pop.close()}};
function action(tag,label,ic,main=false){return '<button class="'+(main?'primary':'secondary')+'" data-action="'+tag+'">'+icon(ic)+label+'</button>'}
function reward(prior){
 const all=completed.size===10;
 let text=all?'Lengkap 10 bintang! Kamu sudah mencuba semua aktiviti seni.':prior?'Kamu berjaya menyiapkan aktiviti ini lagi!':'Kamu dapat satu bintang untuk '+active.title.replace('!','')+'!';
 dialog('win','<i class="art winArt" data-art="11"></i><h2 id="popup-title">'+(all?'Hebatnya kamu!':'Syabas!')+'</h2><p>'+text+'</p><div class="won">'+icon('star')+completed.size+' / 10 bintang</div><div class="actions">'+action('home','Menu','house')+action(all?'stars':'next',all?'Bintang Saya':'Aktiviti seterusnya',all?'star':'play',true)+'</div><button data-action="stay" class="textBtn">'+icon('eye')+'Lihat hasil saya</button>');
}
function confirmStart(over){
 dialog('reset','<h2 id="popup-title">'+(over?'Kosongkan koleksi?':'Mula semula?')+'</h2><p>'+(over?'Semua bintang yang dikumpul pada pelayar ini akan dipadam.':'Hasil semasa akan dikosongkan. Bintang yang diperoleh akan kekal.')+'</p><div class="actions">'+action('stay','Batal','x')+action(over?'clear':'replay',over?'Padam bintang':'Mula semula','rotate-ccw',true)+'</div>');
}
function starsView(){
 dialog('starsView','<h2 id="popup-title"><i class="art" data-art="11"></i>Bintang Saya</h2><p><strong>'+completed.size+' daripada 10 bintang.</strong> '+(completed.size===10?'Semua aktiviti sudah siap!':'Siapkan setiap aktiviti untuk mengumpul satu bintang.')+'</p><progress max="10" value="'+completed.size+'" aria-label="Bintang terkumpul"></progress><div class="stars-grid">'+lessons.map((l,i)=>'<button data-game="'+l.id+'" class="'+(completed.has(l.id)?'complete':'')+'" aria-label="'+l.title+(completed.has(l.id)?', selesai':'')+'"><i class="art" data-art="'+i+'"></i>'+(l.short||l.title)+'</button>').join('')+'</div><p>'+(canStore?'Bintang disimpan dalam pelayar ini.':'Bintang hanya tersedia sepanjang sesi ini.')+'</p>'+(completed.size?'<button data-action="reset" class="textBtn">'+icon('rotate-ccw')+'Kosongkan koleksi</button>':''));
}
$('#stars').onclick=starsView;
$('#restart').onclick=()=>didWin?enter(active.id):confirmStart(false);
$('#guide').onclick=()=>guide(active?number:lastGuide);
$('#worksheet').onclick=()=>sheetView(number);
function guide(i){
 lastGuide=i;const l=lessons[i];
 dialog('guide','<h2 id="popup-title">'+icon('book-open')+'Panduan Guru</h2><label class="guide-select"><select aria-label="Pilih tajuk aktiviti" id="topic">'+lessons.map((d,n)=>'<option value="'+n+'" '+(i===n?'selected':'')+'>'+d.title+'</option>').join('')+'</select>'+icon('chevron-down')+'</label><div class="guide-layout"><div><h3>Objektif pembelajaran</h3><p>'+l.aim+'</p><h3>Aktiviti pada skrin</h3><p>'+l.digital+'</p><h3>Bahan di kelas</h3><p>'+l.materials+'</p><h3>Langkah di kelas</h3><ol>'+l.steps.map(s=>'<li>'+s+'</li>').join('')+'</ol><h3>Soalan untuk murid</h3><p>'+l.check+'</p></div><aside><button class="posterThumb" data-action="poster"><img alt="Poster asal '+l.title+' oleh CikguANR" src="poster/'+l.id+'.webp"><span>'+icon('expand')+'Besarkan poster</span></button><p>Jari Beraksi · CikguANR</p><div class="tip">Awasi penggunaan gunting, tali dan bahan kecil. Gunakan bahan yang sesuai dengan umur murid dan semak alahan sebelum menggunakan kekacang.</div></aside></div><div class="actions">'+action('start',active===l?'Sambung aktiviti':'Mula aktiviti','play',true)+action('sheet','Lembaran aktiviti','printer')+'</div>');
 const guideButtons=panel.querySelector('.actions');panel.querySelector('.guide-layout>div').append(guideButtons);
 $('#topic').onchange=e=>{guide(+e.target.value);$('#topic').focus({preventScroll:true})};
}
function poster(){
 const l=lessons[lastGuide];dialog('poster','<h2 id="popup-title">'+l.title+'</h2><img src="poster/'+l.id+'.webp" alt="Langkah bergambar untuk '+l.title+'"><div class="actions">'+action('guide','Panduan Guru','book-open')+'</div>');
}
function sheetView(i){
 lastGuide=i;const l=lessons[i],s=window.sheets[l.id];
 const markup='<article class="sheet"><h2>'+l.title+'</h2><div class="metaLine"><span>Nama</span><span>Tarikh</span></div><p><strong>Bahan</strong> · '+l.materials+'</p><p>'+s.instruction+'</p>'+s.svg+'<div class="sheetCredit"><strong>KreARTif Corner by Mr.Asnawi Romly</strong><span>Idea aktiviti daripada Jari Beraksi oleh CikguANR</span></div></article>';
 dialog('worksheet','<h2 id="popup-title">'+icon('file-text')+'Lembaran aktiviti</h2><div class="actions">'+action('print','Cetak / Simpan PDF','printer',true)+action('guide','Panduan Guru','book-open')+'</div>'+markup);
}
function printSheet(){
 const target=$('#printing');target.replaceChildren(panel.querySelector('.sheet').cloneNode(true));
 window.print()
}
panel.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.game)return openGame(b.dataset.game);
 const cmd=b.dataset.action;
 if(cmd==='next'){const next=Array.from({length:9},(_,i)=>lessons[(number+i+1)%10]).find(l=>!completed.has(l.id));if(next)openGame(next.id);else starsView()}
 else if(cmd==='stay')pop.close();
 else if(cmd==='home')home();
 else if(cmd==='stars')starsView();
 else if(cmd==='clear'){completed.clear();save();updateStars();if(active)home();else {menu();starsView()}}
 else if(cmd==='reset')confirmStart(true);
 else if(cmd==='poster')poster();
 else if(cmd==='sheet')sheetView(lastGuide);
 else if(cmd==='guide')guide(lastGuide);
 else if(cmd==='print')printSheet();
 else if(cmd==='replay')enter(active.id);
 else if(cmd==='start'){if(active===lessons[lastGuide])pop.close();else openGame(lessons[lastGuide].id)}
});
if(location.hash)enter(location.hash.slice(1));
