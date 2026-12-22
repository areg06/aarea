'use strict';
const FORMATS={landscape:[2304,1152],portrait:[1152,2048],book:[4560,2400]};
const BRAND=new Path2D(ASSOCIATION);
const white='#fbfaf4',mint='#c1dfdd',gold='#f0cd8a';
const buffer=new Map();
async function asset(name){
  if(!name)return null;
  const uri=PORTRAITS[name] || name;
  if(!buffer.has(uri)){
    const img=new Image();
    img.src=uri;
    buffer.set(uri,img.decode().then(()=>img).catch(()=>null));
  }
  return buffer.get(uri);
}
function drawFrame(canvas, format, item, photos=[], source=null, subtitle=''){
  const [width,height]=FORMATS[format];
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
  const g=canvas.getContext('2d',{alpha:false});
  const P=format==='portrait',B=format==='book',L=format==='landscape';
  const W=B?1140:width,H=B?1200:height;
  g.save();
  g.setTransform(B?2:1,0,0,B?2:1,0,0);
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  const margin=L?128:72, usable=W-2*margin;
  const fill=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
  function rule(x1,y1,x2,y2,color,w=2){g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()}
  function logo(x,y,w,color=white){
    g.save();g.translate(x,y);g.scale(w/1302,w/1302);g.fillStyle=color;g.fill(BRAND,'evenodd');g.restore();
  }
  const font=(s,wt)=>g.font=wt+' '+s+'px Space,Noto,sans-serif';
  // Treat Armenian and Latin words as single units. Balance titles across their available lines.
  function split(s,max){
    const words=s.trim().split(/\s+/),ans=[];
    let line='';
    for(const w of words){
      const test=line?line+' '+w:w;
      if(line&&g.measureText(test).width>max){ans.push(line);line=w}else line=test;
    }
    if(line)ans.push(line);
    return ans;
  }
  function measure(s,w,h,sz,weight,lh=1.22,lines=6){
    if(!s)return {rows:[],fs:sz,height:0,step:0,weight};
    let rows,fs=sz;
    for(;fs>=12;fs--){
      font(fs,weight);rows=split(s,w);
      if(rows.length<=lines && rows.length*fs*lh<=h && rows.every(t=>g.measureText(t).width<=w))break;
    }
    for(let target=.96;target>.60&&rows.length>1;target-=.04){
      let next=split(s,w*target);
      if(next.length>rows.length)break;
      rows=next;
    }
    return {rows,fs,weight,height:fs*lh*rows.length,step:lh*fs};
  }
  function printBlock(b,x,top,col=white,align='left'){
    font(b.fs,b.weight);g.fillStyle=col;g.textAlign=align;g.textBaseline='alphabetic';
    b.rows.forEach((line,n)=>g.fillText(line,x,top+b.step*n+b.fs*.92));
    return top+b.height;
  }
  function tx(s,x,y,w,h,fs,weight,col=white,align='left',lines=4){
    return printBlock(measure(s,w,h,fs,weight,1.23,lines),x,y,col,align);
  }
  function background(){
    const grad=g.createLinearGradient(0,0,W*.91,H);
    grad.addColorStop(0,'#0b2635');grad.addColorStop(.55,'#104354');grad.addColorStop(1,'#082937');
    fill(0,0,W,H,grad);
    const wash=g.createRadialGradient(W*.95,H*.55,0,W*.95,H*.55,W*.62);
    wash.addColorStop(0,'#287b823d');wash.addColorStop(1,'#23798000');fill(0,0,W,H,wash);
    for(let k=0;k<5;k++){
      const r=(B?166:228)+k*26;
      g.beginPath();g.arc(0,H,r,-Math.PI/2,0);g.strokeStyle=k===2?'#dcbd792e':'#77bbbe24';g.lineWidth=2;g.stroke();
      g.beginPath();g.arc(W,0,r,Math.PI/2,Math.PI);g.strokeStyle='#8bc4cb1c';g.stroke();
    }
  }
  function header(){
    const sw=L?270:B?191:280, y=L?64:B?50:76;
    logo(margin,y,sw);
    const x=W-margin;
    tx('AAREA ՀԱՄԱԺՈՂՈՎ',x,y+sw*.055,usable-sw-30,sw*.22,L?40:B?29:38,680,white,'right',1);
    tx('22.12.2026',x,y+sw*.28,usable-sw-30,sw*.16,L?30:B?24:30,520,mint,'right',1);
    rule(margin,y+sw*.48+36,W-margin,y+sw*.48+36,'#91c0bf52');
  }
  function photo(im,who,x,y,w,h,r){
    if(!im)return;
    const rect=(d)=>{g.beginPath();g.roundRect(x-d,y-d,w+2*d,h+2*d,[r+d,4+d,r+d,4+d])};
    rect(12);g.strokeStyle='#ebcb89';g.lineWidth=2.4;g.stroke();
    g.save();rect(0);g.clip();
    fill(x,y,w,h,'#e7edea');
    const sc=Math.max(w/im.naturalWidth,h/im.naturalHeight);
    const iw=im.naturalWidth*sc,ih=im.naturalHeight*sc;
    g.drawImage(im,x-(iw-w)*(who.x??(who.photo==='meri'?.56:.5)),y-(ih-h)*(who.focus??.30),iw,ih);g.restore();
  }
  function heading(badge,topic,y,room,size){
    const sub=measure(badge,usable,85,L?44:P?39:31,610);
    const title=measure(topic,usable-32,room-sub.height-45,size,660,1.23,6);
    let a=y+(room-title.height-sub.height-40)/2;
    printBlock(sub,W/2,a,gold,'center');
    printBlock(title,W/2,a+sub.height+40,white,'center');
  }
  function speaker(){
    const who=item.people[0],im=photos[0];
    const talk=item.kind==='talk';
    const tag=item.kind==='video'?'Տեսաուղերձ'+(item.topic?'   /   '+item.topic:''):talk?'Զեկուցում':'Ողջույնի խոսք';
    if(!who.name&&!item.topic){logo(W*.25,H*.5-W*.12,W*.50);return}
    let x=margin,y=L?270:P?305:210,w=usable,bottom=H-(P?125:74);
    if(im&&L){photo(im,who,margin+12,315,702,713,189);x=959;w=W-x-margin}
    else if(im){
      const pw=P?732:talk?330:438;
      photo(im,who,W/2-pw/2,y+20,pw,pw,P?175:94);
      y+=pw+(P?101:69);
    }
    const align=L?'left':'center',at=L?x:W/2;
    const room=bottom-y;
    const body=[];
    const row=(s,h,sz,wt,col,gap,lines=3)=>{if(s)body.push({block:measure(s,w,h,sz,wt,1.2,lines),col,gap})};
    const full=!!item.topic&&talk;
    if(!full) row(tag,88,L?46:P?48:34,580,gold,L?40:26,2);
    if(full) row(item.topic,room*.52,L?82:P?74:52,660,white,L?56:P?54:33,5);
    row(who.name,room*(full?.27:.5),L?(full?71:101):P?(full?70:86):full?52:63,710,full?gold:white,P?26:19,2);
    row(who.role,room*(full?.22:.31),L?46:P?44:33,510,mint,0,3);
    let total=body.reduce((a,b)=>a+b.block.height+b.gap,0);
    y+=Math.max(0,(room-total)/2);
    for(const b of body){y=printBlock(b.block,at,y,b.col,align)+b.gap}
  }
  function panel(){
    // The editor reserves slot 0 for the moderator. Draw that card at the end.
    const people=item.people.map((p,i)=>[p,i]).filter(([p])=>p.name);
    if(!people.length){heading('Պանելային քննարկում',item.topic,L?278:P?365:208,L?758:P?1450:870,L?108:P?83:66);return}
    if(people[0][1]===0)people.push(people.shift());
    const y=L?264:P?292:200;
    const subject=measure(item.topic,usable,L?194:P?336:158,L?69:P?62:47,660,1.19,4);
    const top=printBlock(subject,W/2,y,white,'center')+(L?66:P?58:44);
    // Keep all landscape guests on one line. Seven portraits fit as 3+2+2 or 4+3.
    const count=people.length;
    const cols=L?count:Math.min(count,(P?2:3)+(count>6?1:0)),rows=Math.ceil(count/cols);
    const seats=[];
    for(let r=0;r<rows;r++){
      const n=Math.floor(count/rows)+(r<count%rows?1:0);
      for(let c=0;c<n;c++)seats.push({row:r,cx:margin+(c+.5)*usable/n,roleW:usable*.92/n});
    }
    const box=usable/cols, band=(H-top-(L?36:P?38:15))/rows;
    const d=Math.floor(Math.min(box*.8,band*(L ? .54 : P ? .44 : .44),L?344:P?362:241));
    const nameH=L?117:P?95:64, nameSize=L?45:P?39:27;
    const first=top+d+(L?57:P?32:26);
    const textW=box*.92;
    const nameFont=Math.min(...people.map(([who])=>measure(who.name,textW,nameH,nameSize,710,1.17,2).fs));
    const names=people.map(([who])=>measure(who.name,textW,nameH,nameFont,710,1.17,2));
    const titleY=names.map((name,i)=>first+(L?2*nameFont*1.17:name.height)+(L?15:P?12:9)+(!L&&people[i][1]===0?(P?12:9):0));
    const titleH=titleY.map(y=>band-(y-top)-(L?20:P?37:30));
    // Keep the company name together on its own line in each speaker caption.
    function caption(who,i,limit){
      const w=seats[i].roleW,h=titleH[i];
      const [role,...org]=who.role.split(' – '),company=org.join(' – ');
      if(!company||!role)return measure(who.role,w,h,limit,530,1.22,5);
      const size=measure(company,w,h,limit,530,1.22,1).fs;
      // Keep a board title separate from the guest's company role.
      if(role.includes(' · ')){
        for(let fs=size;fs>=12;fs--){
          const parts=role.split(' · ').map(t=>measure(t,w,h,fs,530,1.22,3));
          const rows=parts.flatMap(t=>t.rows).concat(company);
          if(parts.every(p=>p.fs===fs)&&rows.length<=5&&rows.length*fs*1.22<=h)
            return {...parts[0],rows,height:rows.length*fs*1.22};
        }
      }
      for(let fs=size;fs>=12;fs--){
        const b=measure(role,w,h,fs,530,1.22,4);
        if(b.fs===fs&&b.height+b.step<=h){
          b.rows.push(company);b.height+=b.step;return b;
        }
      }
      return measure(who.role,w,h,limit,530,1.22,5);
    }
    const roleFont=Math.min(...people.map(([who],i)=>caption(who,i,L?32:P?30:23).fs));
    people.forEach(([who,i],idx)=>{
      const {row,cx}=seats[idx];
      const at=top+row*band;
      if(photos[i])photo(photos[i],who,cx-d/2,at,d,d,d*.24);
      else{
        g.save();
        const x=cx-d/2;
        g.beginPath();g.roundRect(x-12,at-12,d+24,d+24,[d*.24+12,16,d*.24+12,16]);
        g.strokeStyle=gold;g.lineWidth=2.4;g.stroke();
        g.beginPath();g.roundRect(x,at,d,d,[d*.24,4,d*.24,4]);g.clip();
        const gradient=g.createLinearGradient(x,at,x+d,at+d);
        gradient.addColorStop(0,'#286879');gradient.addColorStop(1,'#133948');
        fill(x,at,d,d,gradient);
        for(let k=0;k<6;k++){
          g.beginPath();g.arc(x+d,at+d,d*(.39+k*.07),Math.PI,Math.PI*1.5);g.lineWidth=1.4;g.strokeStyle='#bee3e23d';g.stroke();
        }
        const letters=who.name.split(/\s+/).slice(0,2).map(x=>x[0]).join('');
        tx(letters,cx,at+d*.29,d*.84,d*.49,d*.34,630,white,'center',1);
        g.restore();
      }
      if(i===0){
        const w=L?176:P?166:116,h=L?52:P?48:35;
        g.beginPath();g.roundRect(cx-w/2,at+d+6-h/2,w,h,h/2);g.fillStyle=gold;g.fill();
        tx('ՎԱՐՈՂ',cx,at+d+6-h*.34,w*.83,h*.74,h*.55,720,'#102f3b','center',1);
      }
      const name=names[idx];
      printBlock(name,cx,first+row*band+(L?(2*nameFont*1.17-name.height)/2:i===0?(P?12:9):0),white,'center');
      printBlock(caption(who,idx,roleFont),cx,titleY[idx]+row*band,mint,'center');
    });
  }
  function frame(){
    const who=item.people?.[0];
    const w=usable, sh=Math.min(w*9/16,L?770:B?610:930);
    const y=L?265:B?222:495;
    const sw=source.videoWidth||source.naturalWidth,hh=source.videoHeight||source.naturalHeight;
    if(!sw||!hh)return;
    if(item.kind==='talk' && sw>=hh && L){
      const scale=Math.min(W/sw,H/hh), iw=Math.round(sw*scale),ih=Math.round(hh*scale);
      const x=(W-iw)/2,y=(H-ih)/2;
      background();
      for(const k of [16,27,38,49]){
        rule(x-k,0,x-k,H,'#9dcac94a',2);
        rule(W-x+k,0,W-x+k,H,'#9dcac94a',2);
      }
      g.drawImage(source,x,y,iw,ih);
      return;
    }
    const vertical=hh>sw*1.1;
    const fh=vertical?(L?750:P?1310:714):sh, fy=vertical?(P?315:L?265:208):y;
    const scale=Math.min(w/sw,fh/hh);
    const iw=sw*scale,ih=hh*scale;
    fill((W-iw)/2-2,fy+(fh-ih)/2-2,iw+4,ih+4,'#c5dcd5');
    g.drawImage(source,(W-iw)/2,fy+(fh-ih)/2,iw,ih);
    if(subtitle){
      const sub=measure(subtitle,w*.9,ih*.26,Math.min(ih/12,P?46:39),620,1.23,3);
      const sy=fy+fh/2+ih/2-sub.height-30;
      fill((W-iw)/2,sy-8,iw,sub.height+20,'#081822e6');
      printBlock(measure(subtitle,iw*.93,sub.height+8,sub.fs,620,1.23,3),W/2,sy,'white','center');
    }
    const footY=fy+fh+(P?53:27);
    tx(who?.name||'',W/2,footY,w,P?138:72,P?72:L?49:41,680,white,'center',2);
    if(P||B)tx(item.kind==='talk'?item.topic:who.role,W/2,footY+(P?157:77),w,H-footY-(P?230:105),P?52:33,550,mint,'center');
  }
  if(item.kind==='flag'){
    fill(0,0,W,H,'#030506');
    const fw=Math.min(W,H*2),fh=fw/2;
    ['#D90012','#0033A0','#F2A800'].forEach((color,i)=>{
      const y=Math.round((H-fh)/2+i*fh/3);
      fill((W-fw)/2,y,fw,Math.round((H-fh)/2+(i+1)*fh/3)-y,color);
    });
  }else if(item.kind==='loop'){
    fill(0,0,W,H,'#0d3342');logo(W*.18,H*.5-W*.1525,W*.64);
  }else{
    background();header();
    if(source)frame();
    else if(item.kind==='panel')panel();
    else if(item.kind==='title')heading('AAREA',item.topic,L?251:P?360:215,L?755:P?1400:833,L?110:P?86:73);
    else speaker();
  }
  g.restore();
  if(B)g.drawImage(canvas,0,0,width/2,height,width/2,0,width/2,height);
}
