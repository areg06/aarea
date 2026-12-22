'use strict';
const $=id=>document.getElementById(id),art=$('art'),movie=$('movie'),stage=$('stage'),form=$('form'),editor=$('editor');
// The cue numbers on the printed sheet stay fixed for either opening.
const params=new URLSearchParams(location.search);
const variants={v1:EVENT.cues,v2:EVENT.cues.map(c=>EVENT.alternatives[c.id]||c)};
let lineup=params.get('lineup')==='v2'?'v2':'v1',presets=variants[lineup];
const sourceFiles=new Map(),project=structuredClone(presets);
const alternateEdits={};
const isSkipped=i=>lineup==='v2'&&project[i]?.id==='babken';
const alternateSlots=[3,12];
let as03=false;
function nextCue(d){
 let i=current+d;
 if(isSkipped(i))i+=d;
 return i;
}
function changeLineup(value){
 if(value===lineup)return;
 alternateEdits[lineup]=alternateSlots.map(i=>project[i]);
 lineup=value;
 presets=variants[value];
 alternateSlots.forEach((i,n)=>{project[i]=alternateEdits[value]?.[n]??structuredClone(presets[i])});
 as03=false;
}
function selectLineup(value){
 if(value===lineup)return;
 changeLineup(value);
 const url=new URL(location.href);
 url.searchParams.set('lineup',value);
 history.replaceState(null,'',url);
 if([2,3,12].includes(current))go(isSkipped(current)?3:current);
 else displayList();
}
function showLineup(){
 document.querySelectorAll('[data-lineup]').forEach(b=>{
   b.setAttribute('aria-pressed',String(b.dataset.lineup===lineup));
   b.onclick=()=>selectLineup(b.dataset.lineup);
 });
}

// Each cue has a camera source and optionally a ready-to-play main LED composition.
const BUNDLED_VIDEOS={mnatsakanyan:{url:'visuals/05-usa.mp4',landscape:'visuals/05-usa.mp4',book:'visuals/05-usa-book.mp4',camera:[84,32,612,1088],name:'05-usa.mp4'},london:{url:'visuals/06-london-source.mp4',landscape:'visuals/06-london.mp4',book:'visuals/06-london-book.mp4',name:'06-london.mp4'}};
const video=document.createElement('video');
video.playsInline=true;video.preload='metadata';video.loop=false;video.muted=false;
let filmPainted=false;
const camera=document.createElement('canvas');
let format='landscape',mode='rotation',slide=0,photos=[],revision=0,raf=0,current=0,dirty=false,toastTimer;
let ads=[],replaceRotation=false,adIndex=0;
// Keep the L5–L7 output selected when switching between networking and party cues.
let leftWall=false;
const onWall=()=>format==='portrait' && leftWall;
let bookMix='rotation';
const mix=()=>format==='book'?bookMix:'rotation';
const logosOnly=()=>format==='landscape'||onWall()||mix()==='logos';
// Website order, Armenian and English tier, animation length in 30 fps frames.
// A zero selects the five-second logo card only in the mixed loop.
const partners=[
 ["Ameriabank", "Գլխավոր հովանավոր", "General Sponsor", 1349],
 ["Toon Expo", "Գլխավոր գործընկեր", "General Partner", 900],
 ["Կառուցապատողների միություն / Builders Association", "Պաշտոնական գործընկեր", "Official Partner", 0],
 ["ALEX-R", "Հիմնական գործընկերներ", "Key Partner", 300],
 ["ARGO Realty Company", "Հիմնական գործընկերներ", "Key Partner", 360],
 ["Banali", "Հիմնական գործընկերներ", "Key Partner", 900],
 ["RED Invest Group", "Հիմնական գործընկերներ", "Key Partner", 0],
 ["Silver REA", "Հիմնական գործընկերներ", "Key Partner", 900],
 ["DEMAR", "Ստրատեգիական գործընկերներ", "Strategic Partner", 450],
 ["MERI MOVS", "Ստրատեգիական գործընկերներ", "Strategic Partner", 210]
];
function chapterPicker(){
 const picker=el('select','chapters');
 const logos=logosOnly(),films=mix()==='animation';
 const title=logos?'Անցնել լոգոյին':films?'Անցնել հոլովակին':'Անցնել կադրին';
 picker.setAttribute('aria-label',title);
 picker.append(new Option(title+'…',''));
 let frame=0;
 function append(name,frames,role=''){
  const time=Math.round(frame/30);
  const stamp=[Math.floor(time/60),time%60].map(n=>String(n).padStart(2,'0')).join(':');
  const option=new Option(stamp+'  ·  '+name,String(frame/30));
  if(role)option.title=role;
  picker.append(option);
  frame+=frames;
 }
 if(format==='landscape'||(!logos&&!films))append('AAREA',360);
 for(const [name,hy,en,frames] of partners){
  if(films&&name==='RED Invest Group'){append(name,600,hy+' · '+en);continue}
  if(films&&!frames)continue;
  append(name+(!logos&&!frames?'  ·  լոգո':''),logos?150:frames||150,hy+' · '+en);
 }
 picker.onchange=()=>{
  if(picker.value==='')return;
  const at=Number(picker.value);picker.selectedIndex=0;
  if(adIndex!==0)runAd(0);
  movie.currentTime=at;
  movie.play().catch(control);
 };
 return picker;
}
const active=()=>project[current];
const materials=id=>sourceFiles.get(id)||BUNDLED_DECKS[id]||(BUNDLED_VIDEOS[id]?[BUNDLED_VIDEOS[id]]:[]);
const clips=()=>materials(active().id);
const readyFilm=()=>active().kind==='video'&&clips().length>0;
const framedFilm=()=>format==='book'?clips()[0]?.book:format==='landscape'&&clips()[0]?.landscape;
// The speaker card is rendered from the live cue. Keep it out of the source deck.
const pageCount=c=>c.kind==='talk'&&materials(c.id).length ? 1+materials(c.id).length : 0;
const pageNumber=()=>mode==='file'?slide+2:1;
function showPage(page){
 const total=pageCount(active());
 if(page<1||page>total||page===pageNumber())return;
 mode=page===1?'card':'file';
 slide=Math.max(0,page-2);
 refresh();
}
function showPager(){
 const total=pageCount(active());
 $('pages').hidden=!total;
 if(!total)return;
 const page=pageNumber();
 $('pageLabel').textContent='Էջ '+page+' / '+total;
 $('prevPage').disabled=page===1;
 $('nextPage').disabled=page===total;
}
function preloadNext(){
 if(active().kind!=='talk'||!clips().length)return;
 const next=clips()[mode==='file'?slide+1:0];
 if(next)asset(next.url);
}
const hasPhoto=p=>p.photo && (Object.hasOwn(PORTRAITS,p.photo)||/^data:image\/(?:png|jpeg|webp);base64,/.test(p.photo));
const displayName=c=>c.kind==='loop'&&c.label==='AAREA և հովանավորներ'?'AAREA և գործընկերներ':(c.kind!=='panel'&&c.people?.[0]?.name)||c.label;
const section=id=>project.findIndex(c=>c.id===id);
const isPost=()=>autoVideo()&&mode==='rotation'&&mix()==='animation';
const currentSize=()=>isPost()?[4840,2160]:FORMATS[format];
const dims=()=>currentSize().join(' × ');
const autoVideo=()=>active().kind==='loop';
function el(tag,cls='',text=''){
 const node=document.createElement(tag);node.className=cls;node.textContent=text;return node;
}
function button(title,fn){const b=el('button','',title);b.type='button';b.onclick=fn;return b}
function toast(txt){$('toast').hidden=false;$('toast').textContent=txt;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,4300)}
function download(url,name){
 const a=el('a');a.download=name;a.href=url;document.body.append(a);a.click();a.remove();
}
function blobDownload(blob,name){
 const u=URL.createObjectURL(blob);download(u,name);setTimeout(()=>URL.revokeObjectURL(u),60000);
}
function pick(text,types,each,multiple=false){
 const b=button(text,()=>{const input=el('input');input.type='file';input.accept=types;input.multiple=multiple;input.onchange=async()=>{
   if(input.files.length)try{await each(Array.from(input.files))}catch(e){console.error(e);toast('Ֆայլը չբացվեց։ Ստուգիր ձևաչափը։')}
 };input.click()});
 return b;
}
function displayList(){
 $('list').replaceChildren();showLineup();$('count').textContent=project.length-(lineup==='v2'?1:0);
 for(const [i,group] of EVENT.groups.entries()){
  const box=el('div','chapter'),head=el('h3');head.append(el('time','',EVENT.times[i]),group);box.append(head);
  project.forEach((c,n)=>{
   if(c.group!==i||isSkipped(n))return;
   const b=button('',()=>go(n,true));b.className='cue';b.dataset.id=c.id;
   b.append(el('span','',c.group===6?'+':as03&&n===3?'03Բ':String(n+1).padStart(2,'0')),displayName(c));
   if(c.kind==='video')b.append(el('em','','VIDEO'));
   if(pageCount(c))b.append(el('em','',pageCount(c)+' էջ'));
   if(c.kind==='panel' && !c.people.some(p=>p.name))b.append(el('em','','Կազմ'));
   if(c.id==='ameria'&&!c.people[0].name)b.append(el('em','','Լրացնել'));
   b.setAttribute('aria-current',String(n===current));box.append(b);
  });$('list').append(box)
 }
}
function go(index,scroll=false){
 if(index<0||index>=project.length)return;
 if(isSkipped(index))index=3;
 as03=false;
 current=index;slide=0;mode=autoVideo()?'rotation':'card';
 const url=new URL(location.href);
 url.searchParams.set('lineup',lineup);url.hash=active().id;
 history.replaceState(null,'',url);
 displayList();refresh();
 if(scroll&&innerWidth<=830)$('phase').parentElement.scrollIntoView({block:'start'});
}
function updateMode(next){
 if(next===mode)return;
 mode=next;
 if(autoVideo())history.replaceState(null,'','#'+(mode==='sponsor'?(active().id==='party'?'party-sponsor':'main'):active().id));
 refresh();
}
function clearAds(){
 ads.forEach(f=>URL.revokeObjectURL(f.url));ads=[];replaceRotation=false;
}
function setAds(files){
 clearAds();
 ads=files.sort((a,b)=>a.name.localeCompare(b.name,'en',{numeric:true})).map(f=>({url:URL.createObjectURL(f),name:f.name}));
 mode='rotation';refresh();
}
// Play local sponsor files in both advertising blocks. Keep the source aspect ratio on each book face.
function runAd(index){
 cancelAnimationFrame(raf);adIndex=index;
 const custom=mode==='rotation'&&!logosOnly()&&mix()==='rotation'&&ads.length>0;
 const base=custom&&replaceRotation?'association':mode==='rotation'?mix():mode;
 const file=custom?ads[index-1]:null;
 const book=!!file&&format==='book';
 const wall=mode==='rotation'&&onWall();
 const wallPath=EVENT.online?'../media/sponsors.mp4?v=roles22b':'../Hall LEDs/Sponsor spotlight 1152x2048.mp4';
 const versionTag=isPost()?'?v=arsen22red':format==='book'?'?v=books4k':base==='association'?'':'?v=roles22b';
 const src=file?file.url:wall?wallPath:'visuals/'+base+'-'+format+'.mp4'+(EVENT.online?versionTag:'');
 const version=revision;
 $('mp4').hidden=custom;
 $('mp4').textContent=format==='book'?'MP4 · '+dims()+' ↓':'Ներբեռնել MP4 ↓';
 if(!custom)$('mp4').href=EVENT.online&&isPost()?'https://github.com/areg06/aarea/releases/download/books-4k-2026-12-22/AAREA-B1-B2-POST-RED-Invest-4840x2160.mp4':src;
 movie.hidden=book;art.hidden=!book;
 if(file||wall||base==='logos'||base==='animation')movie.removeAttribute('poster');
 else movie.poster='visuals/association-'+format+'.jpg'+(EVENT.online&&format==='landscape'?'?v=led2304-1':'');
 movie.loop=!custom;movie.muted=true;movie.src=src;
 movie.onended=custom?()=>{if(revision===version)runAd((index+1)%(ads.length+1))}:null;
 if(book){
   [art.width,art.height]=FORMATS.book;
   const ctx=art.getContext('2d',{alpha:false});
   function paint(){
     if(version!==revision||index!==adIndex)return;
     if(movie.readyState>=2){
       const s=Math.min(2280/movie.videoWidth,2400/movie.videoHeight),w=movie.videoWidth*s,h=movie.videoHeight*s;
       ctx.fillStyle='#081d26';ctx.fillRect(0,0,4560,2400);
       for(const x of [0,2280])ctx.drawImage(movie,x+(2280-w)/2,(2400-h)/2,w,h);
     }
     if(!movie.ended&&!movie.paused)raf=requestAnimationFrame(paint);
   }
   movie.onplaying=()=>{control();cancelAnimationFrame(raf);paint()};
 }else movie.onplaying=control;
 movie.play().catch(control);
}
function showModes(){
 const bar=$('modes');bar.replaceChildren();
 showPager();
 const selections=autoVideo()?[['rotation','Հերթագայություն'],['association','Միայն AAREA'],['sponsor','Գլխավոր հովանավոր']]:clips().length?[['card','Խոսնակի կադր'],['file',active().kind==='video'?'Տեսաուղերձ':'Սահիկներ']]:[];
 bar.hidden=selections.length===0;
 if(autoVideo()&&format==='portrait'){
  for(const [value,label] of [[false,'L1–L4'],[true,'L5–L7 · Լոգոներ']]){
   const b=button(label,()=>{leftWall=value;if(mode==='rotation')refresh();else updateMode('rotation')});
   b.setAttribute('aria-pressed',String(mode==='rotation'&&leftWall===value));bar.append(b);
  }
  selections.shift();
 }
 if(autoVideo()&&format==='book'){
  for(const [value,label] of [['rotation','Հերթագայություն'],['animation','Միայն հոլովակներ'],['logos','Միայն լոգոներ']]){
   const b=button(label,()=>{bookMix=value;if(mode==='rotation')refresh();else updateMode('rotation')});
   b.setAttribute('aria-pressed',String(mode==='rotation'&&bookMix===value));bar.append(b);
  }
  selections.shift();
 }
 selections.forEach(([m,t])=>{
  const b=button(t,()=>m==='file'&&readyFilm()&&mode==='card'?toggle():updateMode(m));
  b.setAttribute('aria-pressed',String(m===mode));bar.append(b)
 })
}
function updateNotes(){
 const c=active(), notes=$('comment'),add=$('attachments'),msg=$('notice');
 notes.replaceChildren();add.replaceChildren();msg.textContent='';
 if(format==='book'&&!isPost()&&(autoVideo()||c.kind==='video')){
  const pack=el('a','filename','B1–B2 · 4K ZIP ↓');
  pack.href='https://github.com/areg06/aarea/releases/download/books-4k-2026-12-22/AAREA-Books-B1-B2-4560x2400-4K.zip';add.append(pack);
 }
 let main='',sub='',warn='';
 if(mode==='sponsor'){
  main='Գլխավոր հովանավոր · Ameriabank + MyHome';
  sub='Այս կադրը կմնա էկրանին մինչև հաջորդ ընտրությունը։ Շարքը վերսկսելու համար ընտրիր էկրանի համապատասխան կոճակը։';
 }else if(autoVideo()&&mode==='rotation'&&logosOnly()){
  main=format==='landscape'?'Գլխավոր էկրան · AAREA և 10 լոգո · 1 ր 02 վրկ':(onWall()?'L5–L7':'B1–B2')+' · 10 լոգո · 50 վրկ';
  sub=(onWall()?'Ձախ պատի երեք էկրաններին ցուցադրվում է նույն շարքը։ ':format==='landscape'?'Սկզբում ցուցադրվում է AAREA-ի 12 վրկ անիմացիան։ ':'')+'Յուրաքանչյուր լոգոն ու գործընկերոջ կարգավիճակը ցուցադրվում են 5 վրկ։';
  add.append(chapterPicker());
 }else if(autoVideo()&&mode==='rotation'&&mix()==='animation'){
  main='B1–B2 · 9 հոլովակ · 3 ր 19 վրկ';
  sub='Հոլովակները հաջորդում են իրար առանց առանձին լոգոների։';

  add.append(chapterPicker());
 }else if(autoVideo()){
  main=mode==='association'?'12 վրկ  /  AAREA':'AAREA · 8 հոլովակ և 2 լոգո · 3 ր 21 վրկ';
  sub=(c.id==='network'?'19։00–20։00':'22։00-ից')+' · '+(mode==='association'?'':format==='book'?'B1–B2 · ':'L1–L4 · ')+(mode==='association'?'Կրկնվող անիմացիա՝ առանց ձայնի։':'Հոլովակները սկսվում են անմիջապես։ Միայն Կառուցապատողների միության և RED Invest Group-ի լոգոներն են ցուցադրվում առանձին՝ 5-ական վրկ։');
  if(mode==='rotation'){
   if(!replaceRotation)add.append(chapterPicker());

   add.append(pick(ads.length?'Փոխել հոլովակները':'Կցել այլ հոլովակներ','video/mp4,video/webm,video/quicktime',setAds,true));
   if(ads.length){
    if(replaceRotation)main='12 վրկ  AAREA';
    main+='   +   '+ads.length+' հոլովակ';
    sub='Նեթվորքինգի և փարթիի համար։ Հոլովակները ցուցադրվում են առանց ձայնի, ըստ ֆայլերի անվան հերթականության։';
    const option=el('label','filename'),check=el('input');check.type='checkbox';check.checked=replaceRotation;
    check.onchange=()=>{replaceRotation=check.checked;refresh()};
    option.append(check,' Փոխարինել ներկառուցված գովազդային շարքը');
    add.append(button('Հեռացնել կցվածները',()=>{clearAds();refresh()}),option,el('span','filename',ads.map(a=>a.name).join('  →  ')));
    warn='Կցված հոլովակները գործարկվում են այս սարքում։ Նոր հերթագայությունը MP4 ֆայլով չի պահպանվում։';
   }
  }
 }else if(c.kind==='flag'){
  main='Բոլոր էկրաններին՝ ՀՀ դրոշը';sub='Օրհներգի սկզբից մինչև վերջին նոտան։ Ձայնը միացրեք առանձին։';
 }else if(c.kind==='video'){
  main='Տեսաուղերձ'+(c.topic?' · '+c.topic:'');
  sub=clips().length?'Սեղմիր «Նվագարկել» կամ Enter՝ տեսաուղերձը ձայնով սկսելու համար։ Բացատով դադարեցրու կամ շարունակիր։ Ավարտին էկրանին կվերադառնա խոսնակի կադրը։':'Մինչև հոլովակը ստանալը հասանելի է բացման կադրը։';
  if(format==='book'&&clips().length)sub='B1–B2 · 4560 × 2400 · Առանց ձայնի։ Սկսիր գլխավոր էկրանի հետ միաժամանակ։ Ձայնը միացրու միայն գլխավոր էկրանից։';
 }else if(c.kind==='welcome'){
  main=c.people[0].role;sub='Ողջույնի խոսք · Բոլոր էկրաններին պահեք խոսնակի կադրը։';
  if(c.id==='babken'){
   const alt=button('03 · Նանե Ղազարյան',()=>{location.hash='nane03'});
   add.append(alt);
  }
  if(as03)sub='Նանեի կադրը երկրորդ անգամ մի ցուցադրեք։ Հաջորդը 05 տեսաուղերձն է։';
 }else if(c.kind==='talk'){
  main=c.topic||'Լրացվում է հաստատումից հետո';
  sub=c.people[0].role||'Անունը, պաշտոնը և թեման լրացրու «Խմբագրել» բաժնում։';
  if(pageCount(c))sub+=' · Առաջին էջում խոսնակի կադրն է։ Էջերը փոխիր ← / → կամ Page Up / Page Down ստեղներով։ Հաջորդ ելույթին անցիր Shift + → համադրությամբ։';
  if(c.id==='ameria')warn='Ելույթի հերթը դեռ որոշված չէ։';
 }else if(c.kind==='panel'){
  main=c.topic;
  const names=c.people.slice(1).filter(p=>p.name).map(p=>p.name);
  sub=(c.people[0].name?'Վարող՝ '+c.people[0].name+'։ ':'')+names.join(' · ');
  if(!c.people[0].name)warn='Վարողը նշված չէ։ Կարող եք ավելացնել «Խմբագրել» բաժնում։';
  const missing=c.people.filter(p=>p.name&&!hasPhoto(p)).map(p=>p.name);
  if(missing.length)warn+=(warn?' ':'')+'Սկզբնատառերով՝ '+missing.join(', ')+'։';
 }else{main=c.topic;sub='Համաձայնագրերի ստորագրման ընթացքում պահեք այս կադրը բոլոր էկրաններին։'}
 if(main)notes.append(el('strong','',main));notes.append(document.createTextNode(sub));msg.textContent=warn;
 if(c.kind==='video'){
  add.append(pick(clips().length?'Փոխել տեսանյութը':'Կցել տեսանյութ','video/mp4,video/webm,video/quicktime',files=>setClips(c,files)));
  add.append(pick('Կցել ենթագրեր','.srt,.vtt',async files=>{
    const parsed=parseCaptions(await files[0].text());
    if(!parsed.length)throw Error('captions');c.captions=parsed;dirty=true;updateNotes();if(mode==='file')paintVideo();
  }));
  if(c.captions?.length)add.append(button('Հեռացնել ենթագրերը ('+c.captions.length+')',()=>{c.captions=[];dirty=true;updateNotes();if(mode==='file')paintVideo()}));
 }else if(c.kind==='talk'){
  add.append(pick(clips().length?'Փոխել սահիկները':'Կցել սահիկներ · PNG / JPG','image/png,image/jpeg,image/webp',f=>setClips(c,f),true));
 }
 if(clips().length){
  if(c.kind==='video'&&BUNDLED_VIDEOS[c.id]&&!sourceFiles.has(c.id)){
   const f=BUNDLED_VIDEOS[c.id],isBook=format==='book';
   const a=el('a','filename',isBook?'Ներբեռնել B1–B2 · 4560 × 2400 MP4 ↓':'Ներբեռնել տեսաուղերձը · MP4 ↓');
   a.href=isBook?f.book:f.landscape;
   a.download=isBook?f.book.split('/').pop():f.name;
   add.prepend(a);
  }
  if(mode==='file'&&c.kind==='video'){
    add.append(button('Սկզբից',()=>{video.currentTime=0;video.play().catch(()=>{})}));
  }
  if(c.kind!=='talk'||mode==='file')add.append(el('span','filename',clips()[slide].name));
  if(sourceFiles.has(c.id))add.append(button(BUNDLED_VIDEOS[c.id]?'Վերականգնել տեսաուղերձը':BUNDLED_DECKS[c.id]?'Վերականգնել սկզբնական սահիկները':'Անջատել',()=>{release(c.id);mode='card';slide=0;displayList();refresh()}));
 }
 if(c.kind==='talk'&&BUNDLED_DECKS[c.id]&&!sourceFiles.has(c.id)){
  const pdf=el('a','filename','Բացել ներկայացումը · PDF ↗');
  pdf.href='decks/'+c.id+'.pdf?v=arsen22red';pdf.target='_blank';pdf.rel='noopener';add.prepend(pdf);
 }
 if(c.kind==='panel'){
  const links=el('details','credits');
  links.append(el('summary','','Լուսանկարների աղբյուրները'));
  for(const who of c.people.filter(p=>p.name&&CREDITS[p.photo])){
   const a=el('a','filename',who.name+' ↗');a.href=CREDITS[who.photo];a.target='_blank';a.rel='noopener';links.append(a);
  }
  if(links.children.length>1)add.append(links);
 }else if(c.people?.[0]?.photo&&CREDITS[c.people[0].photo]){
  const a=el('a','filename','Լուսանկարի աղբյուրը ↗');a.href=CREDITS[c.people[0].photo];a.target='_blank';a.rel='noopener';add.append(a);
 }
}
function release(id){
 for(const f of sourceFiles.get(id)||[]){URL.revokeObjectURL(f.url);buffer.delete(f.url)}
 sourceFiles.delete(id)
}
function setClips(c,files){
 if(active()!==c)return;
 release(c.id);sourceFiles.set(c.id,files.sort((a,b)=>a.name.localeCompare(b.name,'en',{numeric:true})).map(f=>({name:f.name,url:URL.createObjectURL(f)})));
 slide=0;mode=c.kind==='talk'?'card':'file';displayList();refresh();
}
function parseCaptions(s){
 function seconds(t){return t.replace(',','.').split(':').reduce((a,v)=>60*a+Number(v),0)}
 const caps=[];
 for(const block of s.replace(/\r/g,'').split(/\n\s*\n/)){
  const lines=block.trim().split('\n');
  const i=lines.findIndex(t=>t.includes('-->'));if(i<0)continue;
  const [a,b]=lines[i].trim().split(/\s*-->\s*/).map(t=>seconds(t.trim().split(/\s/)[0]));
  const text=lines.slice(i+1).join(' ').replace(/<[^>]*>/g,'').trim();
  if(Number.isFinite(a)&&Number.isFinite(b)&&b>a&&text)caps.push({start:a,end:b,text});
 }
 return caps;
}
function paintVideo(){
 if(video.readyState<2||mode!=='file'||active().kind!=='video')return;
 if(video.ended||(video.paused&&video.currentTime===0)){drawFrame(art,format,active(),photos);return}
 const t=video.currentTime,cap=active().captions?.find(q=>t>=q.start&&t<q.end);
 filmPainted=true;
 if(!framedFilm()){
  const box=clips()[0]?.camera;
  if(box){
   const [x,y,w,h]=box;
   if(camera.width!==w){camera.width=w;camera.height=h;camera.naturalWidth=w;camera.naturalHeight=h}
   camera.getContext('2d',{alpha:false}).drawImage(video,x,y,w,h,0,0,w,h);
  }
  drawFrame(art,format,active(),photos,box?camera:video,cap?.text||'');
  return;
 }
 const g=art.getContext('2d',{alpha:false});
 g.drawImage(video,0,0,art.width,art.height);
 if(cap){
  if(format==='book'){
   for(const dx of [0,2280]){
    g.save();g.translate(dx,0);paintSubtitle(g,cap.text,2280,active().id==='london'?1510:1810);g.restore();
   }
  }else paintSubtitle(g,cap.text);
 }
}
function paintSubtitle(g,text,w=art.width,bottom=art.height*.87){
 // Keep captions inside the camera area, above the speaker name.
 const band=1368,width=band*.93,rows=[];
 g.save();
 g.font='620 39px Space,Noto,sans-serif';g.textAlign='center';g.textBaseline='middle';
 let line='';
 for(const word of text.trim().split(/\s+/)){
  const next=line?line+' '+word:word;
  if(line&&g.measureText(next).width>width){rows.push(line);line=word}else line=next;
 }
 if(line)rows.push(line);
 const step=Math.min(49,art.height*.46/rows.length);
 const y=bottom-step*rows.length;
 g.fillStyle='#081822e6';g.fillRect((w-band)/2,y-10,band,step*rows.length+20);
 g.fillStyle='#fff';g.font='620 '+Math.floor(step*.8)+'px Space,Noto,sans-serif';
 rows.forEach((r,i)=>g.fillText(r,w/2,y+(i+.5)*step,width));
 g.restore();
}
function playAnimation(){
 cancelAnimationFrame(raf);
 function update(){paintVideo();if(!video.paused&&!video.ended)raf=requestAnimationFrame(update)}
 update();
}
function control(){
 const player=autoVideo()?movie:video;
 $('play').textContent=player.paused?'Նվագարկել':'Դադար';
}
function toggle(){
 if($('play').hidden)return;
 if(readyFilm()&&mode==='card'){
  mode='file';$('png').hidden=true;
  showModes();updateNotes();
 }
 const player=autoVideo()?movie:video;
 if(player.paused)player.play().catch(e=>{if(e.name!=='AbortError')toast('Ստուգիր տեսանյութի ձևաչափը։')});else player.pause();
}
movie.onpause=control;movie.onerror=()=>{
 if(!autoVideo()||!movie.hasAttribute('src'))return;
 if(adIndex>0&&ads[adIndex-1]){
  $('notice').textContent='Հոլովակը չբացվեց և բաց թողնվեց՝ '+ads[adIndex-1].name;
  runAd((adIndex+1)%(ads.length+1));
 }else $('notice').textContent='Հոլովակը չի բացվում։ Ստուգիր տեղական visuals պանակը կամ կապը։';
};
video.onpause=control;video.onplaying=()=>{playAnimation();control()};
video.onseeked=paintVideo;
video.onended=()=>{if(video.ended&&readyFilm()&&mode==='file')updateMode('card')};
video.onerror=()=>{if(video.hasAttribute('src')){$('notice').textContent='Տեսանյութը չի բացվում։ Ընտրիր H.264 MP4։';}};
async function refresh(){
 const version=++revision,c=active(),loop=autoVideo(),isFilm=c.kind==='video'&&mode==='file';
 cancelAnimationFrame(raf);
 for(const v of [video,movie]){v.pause();v.removeAttribute('src');v.load()}
 const still=loop&&mode==='sponsor';
 $('name').textContent=loop&&mode==='rotation'&&onWall()?'L5–L7 · Գործընկերների լոգոներ':still?'Ameriabank + MyHome':displayName(c);
 $('phase').textContent=as03?'03Բ · Պահուստային կադր':(c.group===6?'':EVENT.times[c.group]+'   /   ')+EVENT.groups[c.group];
 $('edit').hidden=loop||c.kind==='flag';
 $('next').disabled=!project[current+1]||project[current+1].group===6;$('prev').disabled=current===0;
 $('mp4').hidden=!loop||still;$('png').hidden=(loop&&!still)||isFilm;$('play').hidden=still||!(loop||readyFilm());
 $('size').textContent=dims();$('spec').textContent=dims()+' px  /  '+({landscape:'Գլխավոր LED էկրան',portrait:'Մեկ ուղղահայաց էկրան',book:isPost()?'Երկու երես՝ յուրաքանչյուրը 2420 × 2160':'Երկու երես՝ յուրաքանչյուրը 2280 × 2400'})[format];
 document.querySelectorAll('[data-f]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.f===format)));
 stage.classList.toggle('tall',format==='portrait');stage.style.aspectRatio=format==='portrait'?'auto':currentSize().join(' / ');
 showModes();updateNotes();movie.hidden=!loop||still;art.hidden=loop;
 const sponsor=$('sponsor');
 sponsor.hidden=!still;
 if(still){
  $('png').disabled=true;
  sponsor.src='Main Sponsor/Ameriabank + MyHome '+FORMATS[format].join('x')+'.png';
  try{
   await sponsor.decode();
   if(version===revision)$('png').disabled=false;
  }catch{
   if(version===revision)$('notice').textContent='Կադրը չի բացվում։ Ստուգիր Main Sponsor պանակը կամ կապը։';
  }
  return;
 }
 if(loop){
  runAd(0);return;
 }
 if(readyFilm()){
  video.muted=format==='book';
  video.src=framedFilm()||clips()[0].url;
  video.load();control();
 }
 $('png').disabled=true;
 const pics=await Promise.all((c.people||[]).map(p=>asset(hasPhoto(p)?p.photo:'')));
 if(version!==revision)return;
 photos=pics;
 let src=null;
 if(mode==='file'&&c.kind==='talk'){
   src=await asset(clips()[slide].url);if(version!==revision)return;
   if(!src)$('notice').textContent='Նկարը չի բացվում։ Կցիր այլ սահիկ։'
 }
 // A file:// movie can taint the canvas. Restore a clean bitmap before PNG export.
 if(filmPainted){art.width=art.width;filmPainted=false}
 drawFrame(art,format,c,photos,src);preloadNext();
 $('png').disabled=false;
}
function shift(d,skipPages=false){
 if(!skipPages&&pageCount(active()))return showPage(pageNumber()+d);
 const target=nextCue(d);
 if(project[target]&&project[target].group!==6)go(target);
}
$('play').onclick=toggle;
$('full').onclick=async()=>{try{if(!document.fullscreenElement)await stage.requestFullscreen();else await document.exitFullscreen()}catch{toast('Լիաէկրան ռեժիմն այս դիտարկիչում հասանելի չէ։')}};
stage.onclick=()=>{if(document.fullscreenElement)toggle()};
$('prev').onclick=()=>shift(-1,true);$('next').onclick=()=>shift(1,true);
$('prevPage').onclick=()=>shift(-1);$('nextPage').onclick=()=>shift(1);
$('format').onclick=e=>{const f=e.target.closest('button')?.dataset.f;if(f&&f!==format){format=f;refresh()}};
$('png').onclick=()=>{
 if(mode==='sponsor'){download($('sponsor').src,'Ameriabank + MyHome '+FORMATS[format].join('x')+'.png');return}
 const suffix=pageCount(active())?'-'+String(pageNumber()).padStart(2,'0'):'';
 const name='AAREA-'+(as03?'03-alt-':'')+active().id+(active().id==='panel1'?'-'+lineup:'')+'-'+format+suffix+'.png';
 art.toBlob(blob=>blob&&blobDownload(blob,name));
};
document.addEventListener('keydown',e=>{
 if(e.target.closest('select,input,textarea,[contenteditable=true]')||editor.open||e.metaKey||e.altKey||e.ctrlKey)return;
 if(e.key==='Enter'&&readyFilm()&&(document.fullscreenElement||!e.target.closest('button:not(.cue),a,summary'))){
  e.preventDefault();
  if(!e.repeat){if(video.paused)toggle();else updateMode('card')}
  return;
 }
 if(e.key==='Enter'&&document.fullscreenElement&&clips().length){e.preventDefault();updateMode(mode==='file'?'card':'file');return}
 if(['ArrowRight','ArrowLeft','PageDown','PageUp'].includes(e.key)){
  e.preventDefault();
  shift(e.key==='ArrowRight'||e.key==='PageDown'?1:-1,e.shiftKey);
 }
 if(e.code==='Space'&&(document.fullscreenElement||!e.target.closest('button,a,input'))){e.preventDefault();toggle()}
});
let draft;
function field(label,object,property,limit=86,multi=false){
 const wrap=el('label','field',label),input=el(multi?'textarea':'input');
 if(!multi)input.type='text';input.value=object[property]||'';input.maxLength=limit;input.oninput=()=>object[property]=input.value;
 input.dataset.field=property;wrap.append(input);return wrap;
}
const PANEL_SLOTS=8; // One moderator and up to seven guests.
function editForm(){
 const f=$('fields');f.replaceChildren();
 const panel=draft.kind==='panel';
 if(draft.kind==='video')f.append(field('Միացման վայր',draft,'topic',42));
 else if(draft.kind!=='welcome')f.append(field('Թեմա',draft,'topic',185,true));
 (draft.people||[]).forEach((p,i)=>{
  const box=el('section','person'),controls=el('div','row');
  box.append(el('h3','',panel?(i===0?'Վարող':'Մասնակից '+i):'Խոսնակ'));
  box.append(field('Անուն Ազգանուն',p,'name',57),field('Պաշտոն և կազմակերպություն',p,'role',118));
  const pic=el('img');pic.alt=p.name;
  if(hasPhoto(p)){pic.src=PORTRAITS[p.photo]||p.photo;controls.append(pic)}
  controls.append(pick(p.photo?'Փոխել նկարը':'Կցել նկար','image/png,image/jpeg,image/webp',async ([file])=>{
    if(file.size>12e6)throw Error('12MB');
    const reader=new FileReader();
    reader.onload=async()=>{if(await asset(reader.result)){p.photo=reader.result;p.focus=.3;p.x=.5;editForm()}else toast('Ընտրիր JPG կամ PNG նկար։')};
    reader.readAsDataURL(file)
  }));
  if(p.photo){
   controls.append(button('Հանել նկարը',()=>{p.photo='';editForm()}));
   const focal=el('input');focal.type='range';focal.min='0';focal.max='100';focal.value=p.focus*100;
   const change=()=>{p.focus=Number(focal.value)/100;pic.style.objectPosition='center '+focal.value+'%'};focal.oninput=change;change();
   const cap=el('label','','↕ ');cap.append(focal);controls.append(cap);
  }
  if(panel&&i>0)controls.append(button('Հանել մասնակցին',()=>{draft.people.splice(i,1);editForm()}));
  box.append(controls);f.append(box);
 });
 if(panel&&draft.people.length<PANEL_SLOTS)f.append(button('+ Ավելացնել մասնակից',()=>{draft.people.push({name:'',role:'',photo:'',focus:.3});editForm();f.scrollTop=f.scrollHeight}));
}
$('edit').onclick=()=>{
 draft=structuredClone(active());$('edtitle').textContent=displayName(draft);editForm();editor.showModal();$('fields').scrollTop=0;
};
$('close').onclick=()=>editor.close();
$('reset').onclick=()=>{draft=structuredClone(presets[current]);editForm()};
form.onsubmit=e=>{
 e.preventDefault();
 for(const p of draft.people||[]){p.name=p.name.trim();p.role=p.role.trim()}
 if(draft.topic)draft.topic=draft.topic.trim();
 project[current]=draft;dirty=true;editor.close();displayList();refresh();
 toast('Փոփոխությունը կիրառվեց։ Պահիր նախագիծը՝ այն հետո բացելու համար։')
};
$('save').onclick=()=>{
 blobDownload(new Blob([JSON.stringify({version:1,lineup,cues:project})],{type:'application/json'}),'AAREA-show-'+new Date().toISOString().slice(0,10)+'.json');
 dirty=false;toast('Նախագիծը պահպանվեց։ Տեսանյութերն ու սահիկները պահիր առանձին։')
};
$('load').onclick=()=>$('import').click();
$('import').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 try{
  const obj=JSON.parse(await file.text());
  if(obj.version!==1||obj.cues?.length!==presets.length)throw Error();
  const targetLineup=obj.lineup==='v2'||(!obj.lineup&&obj.cues[3]?.id==='suren')?'v2':'v1';
  const clean=variants[targetLineup].map((c,i)=>{
   const p=obj.cues[i];if(p.id!==c.id)throw Error();
   const row=structuredClone(c);
   if(typeof p.label==='string'&&p.label.trim())row.label=p.label.trim().slice(0,86);
   if(typeof p.topic==='string')row.topic=p.topic.slice(0,185);
   if(c.people){
    if(!Array.isArray(p.people)||p.people.length<1||p.people.length>(c.kind==='panel'?PANEL_SLOTS:1))throw Error();
    row.people=p.people.map(x=>({name:String(x.name||'').slice(0,57),role:String(x.role||'').slice(0,118),photo:hasPhoto(x)?x.photo:'',focus:Number.isFinite(x.focus)?Math.min(1,Math.max(0,x.focus)):.3}));
   }
   if(c.kind==='video'&&Array.isArray(p.captions))row.captions=p.captions.filter(t=>typeof t.text==='string'&&Number.isFinite(t.start)&&Number.isFinite(t.end));
   return row;
  });
  if(dirty&&!confirm('Բացե՞լ նախագիծը՝ փոխարինելով չպահված փոփոխությունները։'))return;
  clearAds();sourceFiles.forEach((_,k)=>release(k));changeLineup(targetLineup);
  for(const k of Object.keys(alternateEdits))delete alternateEdits[k];
  project.splice(0,project.length,...clean);dirty=false;go(current);toast('Նախագիծը բացվեց։ Հոլովակներն ու սահիկները կցիր առանձին։');
 }catch{toast('Նախագիծը չի բացվում։ Ընտրիր այս ծրագրից պահպանված JSON ֆայլը։')}
};
window.onbeforeunload=e=>{if(dirty){e.preventDefault();e.returnValue=true}};
function openLinkedCue(){
 const hash=location.hash.slice(1);
 const bookKey=hash.match(/^book-(pre|post|05|06)$/);
 const key=bookKey?({pre:'network',post:'party','05':'mnatsakanyan','06':'london'})[bookKey[1]]:hash;
 const requested=new URLSearchParams(location.search).get('lineup');
 changeLineup(key==='suren'?'v2':['babken','nane03'].includes(key)?'v1':requested==='v2'?'v2':'v1');
 as03=key==='nane03';
 const sponsor=key==='main'||key==='party-sponsor';
 const n=section(sponsor?(key==='main'?'network':'party'):key==='book'?'network':as03||key==='suren'?'nane':key);
 current=n<0?0:n;slide=0;
 if(key==='main')format='landscape';
 if(key==='book'||bookKey){format='book';bookMix=hash==='book-post'?'animation':'rotation'}
 mode=sponsor?'sponsor':hash==='book-pre'?'association':autoVideo()?'rotation':'card';
 displayList();return refresh();
}
const ready=Promise.all([document.fonts.load('650 40px Noto','Հայերեն'),document.fonts.load('bold 40px Space','AAREA')]).then(openLinkedCue);
window.addEventListener('hashchange',openLinkedCue);
