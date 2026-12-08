/* 브루잉 컨트롤 차트 두 가지 (SVG).
   - '135' (1.35 차트): 현장에서 쓰는 차트. 이상 구간 TDS 1.15~1.35%. 사선은 물 1 L당 원두 g (g/L).
       사선 기울기 = D ÷ (1000 − 2D)  (물 1 L = 1000 g, 원두 1 g당 물 2 g 흡수)
   - '145' (1.45 차트): SCA Coffee Brewing Control Chart Version 3. 이상 구간 TDS 1.15~1.45%. 사선은 커피:물 비율(무게).
       사선 기울기 = 0.9655 ÷ (R − 2)  (PDF 벡터의 11개 사선 좌표에서 구한 값, 오차 0.1% 이내)
   표기(제목 · 영역 이름 · 축 이름)는 각각의 원본 자료를 따른다. */
(function(){
  const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const T=(x,y,t,o)=>{o=o||{};return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${(o.s||10).toFixed(1)}" font-weight="${o.w||400}" fill="${o.c||'#222'}"${o.a?` text-anchor="${o.a}"`:''}${o.r?` transform="rotate(${o.r} ${x.toFixed(1)} ${y.toFixed(1)})"`:''}>${o.raw?t:esc(t)}</text>`};
  const L=(x1,y1,x2,y2,c,w,extra)=>`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${c}" stroke-width="${w}"${extra||''}/>`;
  const frame=(W,H,label,bg)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}" font-family="inherit"><rect width="${W}" height="${H}" fill="${bg}"/>`;
  function dot(s,ey,t,sx,sy,r,ml,mt,ph){      // 현재 위치 (범위를 벗어나면 가장자리에 표시)
    if(!(ey>0&&t>0))return s;
    const cx=sx(clamp(ey,r.x0,r.x1)),cy=sy(clamp(t,r.y0,r.y1));
    s+=L(cx,cy,cx,mt+ph,'#111',1,' stroke-opacity=".4" stroke-dasharray="3 3"')+L(cx,cy,ml,cy,'#111',1,' stroke-opacity=".4" stroke-dasharray="3 3"');
    return s+`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="7.5" fill="#111" stroke="#fff" stroke-width="3"/>`;
  }
  const RANGE={'135':{x0:14,x1:26,y0:0.8,y1:1.6},'145':{x0:14,x1:26,y0:0.9,y1:1.8}};

  /* ================= 1.35 차트 (현장 차트) ================= */
  function c135(W,H,ey,t){
    const r=RANGE['135'],X0=r.x0,X1=r.x1,Y0=r.y0,Y1=r.y1;
    const fT=Math.min(19,W*0.05),mt=Math.round(fT*2.5+22),ml=48,mr=34,mb=48,pw=W-ml-mr,ph=H-mt-mb;
    const sx=x=>ml+(x-X0)/(X1-X0)*pw,sy=y=>mt+(Y1-y)/(Y1-Y0)*ph;
    const fA=Math.min(11,W*0.03),fL=Math.min(11,W*0.03),colw=pw/3,fR=Math.min(11.5,(colw-6)/9.8);
    let s=frame(W,H,'Coffee Brewing Control Chart (1.35)','#fff');
    s+=T(W/2,fT+4,'COFFEE BREWING CONTROL CHART',{s:fT,w:900,a:'middle',c:'#111'});
    s+=T(W/2,fT*1.95+6,'Brewing Ratio: Grams per Liter',{s:fT*0.78,w:700,a:'middle',c:'#222'});
    const tan='#cdbd8e',gold='#e8b21a';
    s+=`<rect x="${sx(18).toFixed(1)}" y="${mt}" width="${(sx(22)-sx(18)).toFixed(1)}" height="${ph.toFixed(1)}" fill="${tan}"/>`;
    s+=`<rect x="${ml}" y="${sy(1.35).toFixed(1)}" width="${pw.toFixed(1)}" height="${(sy(1.15)-sy(1.35)).toFixed(1)}" fill="${tan}"/>`;
    s+=`<rect x="${sx(18).toFixed(1)}" y="${sy(1.35).toFixed(1)}" width="${(sx(22)-sx(18)).toFixed(1)}" height="${(sy(1.15)-sy(1.35)).toFixed(1)}" fill="${gold}"/>`;
    for(let x=X0;x<=X1;x++)s+=L(sx(x),mt,sx(x),mt+ph,'#2b2630',(x===X0||x===X1)?1.3:.8);
    for(let i=0;i<=16;i++){const y=Y0+i*0.05;s+=L(ml,sy(y),ml+pw,sy(y),'#2b2630',(i===0||i===16)?1.3:.8)}
    [70,65,60,55,50,45,40].forEach(D=>{
      const k=D/(1000-2*D),x0=Math.max(X0,Y0/k),x1=Math.min(X1,Y1/k);
      s+=L(sx(x0),sy(k*x0),sx(x1),sy(k*x1),'#b13a3a',1.2);
      if(Y1/k<=X1)s+=T(sx(x1)+6,mt-6,D+'g',{s:fL,w:700,c:'#111',a:'middle'});
      else s+=T(ml+pw+4,sy(k*X1)+3.5,D+'g',{s:fL,w:700,c:'#111'});
    });
    const R=(x,y,lines,big)=>{const f=big?fR*1.35:fR,gap=f*1.18,y0=sy(y)-(lines.length-1)*gap/2+f*0.35;lines.forEach((l,i)=>{s+=T(sx(x),y0+i*gap,l,{s:f,w:800,c:'#111',a:'middle'})})};
    R(16,1.50,['STRONG','UNDERDEVELOPED']);R(20,1.50,['STRONG']);R(24,1.50,['STRONG','BITTER']);
    R(16,1.25,['UNDERDEVELOPED']);R(20,1.25,['IDEAL'],true);R(24,1.25,['BITTER']);
    R(16,0.97,['WEAK','UNDERDEVELOPED']);R(20,0.97,['WEAK']);R(24,0.97,['WEAK','BITTER']);
    for(let x=X0;x<=X1;x++)s+=T(sx(x),mt+ph+fA+5,String(x),{s:fA,a:'middle',c:'#111'});
    for(let j=0;j<=8;j++){const y=Y0+j*0.1;s+=T(ml-6,sy(y)+fA*0.35,y.toFixed(2),{s:fA,a:'end',c:'#111'})}
    const fX=Math.min(12,W*0.032);
    s+=T(ml+pw/2,H-10,'<tspan font-weight="900">EXTRACTION</tspan><tspan> | Solubles Yield | Percent</tspan>',{s:fX,a:'middle',c:'#111',raw:true});
    s+=T(13,mt+ph/2,'<tspan font-weight="900">STRENGTH</tspan><tspan> | Solubles Concentration | Percent</tspan>',{s:fX*0.92,a:'middle',c:'#111',r:-90,raw:true});
    s+=`<rect x="${ml}" y="${mt}" width="${pw.toFixed(1)}" height="${ph.toFixed(1)}" fill="none" stroke="#2b2630" stroke-width="1.3"/>`;
    return dot(s,ey,t,sx,sy,r,ml,mt,ph)+'</svg>';
  }

  /* ================= 1.45 차트 (SCA Version 3) ================= */
  function c145(W,H,ey,t){
    const r=RANGE['145'],X0=r.x0,X1=r.x1,Y0=r.y0,Y1=r.y1;
    const mt=96,ml=60,mr=40,mb=64,pw=W-ml-mr,ph=H-mt-mb;
    const sx=x=>ml+(x-X0)/(X1-X0)*pw,sy=y=>mt+(Y1-y)/(Y1-Y0)*ph;
    const ink='#4a5b6d',colw=pw/3,fE=Math.min(10.5,(colw-4)/7.4),fK=fE*0.92;
    let s=frame(W,H,'Coffee Brewing Control Chart (1.45, SCA Version 3)','#eef0f2');
    s+='<defs><linearGradient id="bandG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fbce8" stop-opacity=".95"/><stop offset=".54" stop-color="#4fbce8" stop-opacity=".85"/><stop offset=".8" stop-color="#4fbce8" stop-opacity=".16"/><stop offset="1" stop-color="#4fbce8" stop-opacity=".04"/></linearGradient></defs>';
    s+=T(W/2,19,'Coffee Brewing Control Chart',{s:15,a:'middle',c:ink});
    s+=T(W/2,37,'커피 브루잉 컨트롤 차트',{s:13,a:'middle',c:ink});
    s+=T(W/2,54,'Coffee to Water Ratio, by Weight · 커피와 물의 비율 (용량에 따름)',{s:8.2,a:'middle',c:'#7b8794'});
    s+=T(W/2,65,'(oz:oz or g:g; 1 L = 963g at 93ºC)',{s:8.2,a:'middle',c:'#7b8794'});
    s+=`<rect x="${ml}" y="${mt}" width="${pw.toFixed(1)}" height="${ph.toFixed(1)}" fill="#f4f5f7"/>`;
    for(let x=X0+0.5;x<X1;x+=1)s+=L(sx(x),mt,sx(x),mt+ph,'#e3e6ea',.5);
    for(let y=Y0+0.025;y<Y1;y+=0.05)s+=L(ml,sy(y),ml+pw,sy(y),'#e3e6ea',.5);
    for(let x=X0;x<=X1;x++)s+=L(sx(x),mt,sx(x),mt+ph,'#cdd2d8',.8);
    for(let i=0;i<=18;i++){const y=Y0+i*0.05;s+=L(ml,sy(y),ml+pw,sy(y),'#cdd2d8',.8)}
    s+=`<rect x="${sx(18).toFixed(1)}" y="${mt}" width="${(sx(22)-sx(18)).toFixed(1)}" height="${(sy(1.15)-mt).toFixed(1)}" fill="url(#bandG)"/>`;
    for(let x=18.25;x<22;x+=0.25)s+=L(sx(x),mt,sx(x),sy(1.45),'#fff',.7,' stroke-opacity=".75"');
    for(let y=1.475;y<Y1;y+=0.025)s+=L(sx(18),sy(y),sx(22),sy(y),'#fff',.7,' stroke-opacity=".75"');
    for(let q=12;q<=22;q++){
      const k=0.9655/(q-2),x0=Math.max(X0,Y0/k),x1=Math.min(X1,Y1/k);
      s+=L(sx(x0),sy(k*x0),sx(x1),sy(k*x1),'#5ec3e6',2.6,' stroke-opacity=".5"');
      if(Y1/k<=X1+0.01&&q<=15)s+=T(sx(x1),mt-6,'1:'+q,{s:8.8,a:'middle',c:ink});
      else s+=T(ml+pw+4,sy(clamp(k*X1,Y0,Y1))+3,'1:'+q,{s:8.8,c:ink});
    }
    s+=L(sx(18),mt,sx(18),mt+ph,'#111',1)+L(sx(22),mt,sx(22),mt+ph,'#111',1);
    s+=L(sx(18),sy(1.45),sx(22),sy(1.45),'#111',1,' stroke-dasharray="4 3"')+L(sx(18),sy(1.15),sx(22),sy(1.15),'#111',1,' stroke-dasharray="4 3"');
    const Z=(x,y,en,ko,c1,c2)=>{const n=en.length+ko.length,gap=fE*1.3,y0=sy(y)-(n-1)*gap/2+fE*0.35;en.forEach((l,i)=>{s+=T(sx(x),y0+i*gap,l,{s:fE,a:'middle',c:c1||ink})});ko.forEach((l,i)=>{s+=T(sx(x),y0+(en.length+i)*gap,l,{s:fK,a:'middle',c:c2||'#6d7b8a'})})};
    Z(16,1.67,['Strong &','Underextracted'],['강함 & 과소추출']);Z(20,1.70,['Strong'],['강함']);Z(24,1.67,['Strong &','Overextracted'],['강함 & 과다추출']);
    Z(16,1.37,['Underextracted'],['과소추출']);Z(24,1.37,['Overextracted'],['과다추출']);
    Z(20,1.30,['SCA','Ideal'],['이상적'],'#a3adb8','#5f6f80');
    Z(16,1.0,['Weak &','Underextracted'],['약함 & 과소추출']);Z(20,1.0,['Weak'],['약함']);Z(24,1.0,['Weak &','Overextracted'],['약함 & 과다추출']);
    const narrowX=pw/12<30;
    for(let x=X0;x<=X1;x++)s+=T(sx(x),mt+ph+13,narrowX?String(x):x+'%',{s:8.8,a:'middle',c:ink});
    for(let i=0;i<=18;i++){const y=Y0+i*0.05;s+=T(ml-5,sy(y)+3,y.toFixed(2)+'%',{s:8.8,a:'end',c:ink})}
    s+=T(ml+pw/2,mt+ph+33,narrowX?'Extraction – Solubles Yield (%)':'Extraction – Solubles Yield',{s:11,a:'middle',c:ink});
    s+=T(ml+pw/2,mt+ph+47,'추출 – 수용성 성분의 산출량',{s:9.5,a:'middle',c:'#6d7b8a'});
    s+=T(11,mt+ph/2,'강도 – 수용성 성분의 농도',{s:9.5,a:'middle',c:'#6d7b8a',r:-90});
    s+=T(25,mt+ph/2,'Strength – Solubles Concentration',{s:11,a:'middle',c:ink,r:-90});
    s+=T(W/2,H-5,'© Specialty Coffee Association · Version 3 · sca.coffee',{s:7.5,a:'middle',c:'#9aa5b1'});
    s+=`<rect x="${ml}" y="${mt}" width="${pw.toFixed(1)}" height="${ph.toFixed(1)}" fill="none" stroke="#9aa3ad" stroke-width="1.2"/>`;
    return dot(s,ey,t,sx,sy,r,ml,mt,ph)+'</svg>';
  }

  window.Charts={
    range:kind=>RANGE[kind==='145'?'145':'135'],
    make:(kind,W,H,ey,t)=>kind==='145'?c145(W,H,ey,t):c135(W,H,ey,t),
    height:(kind,W,wide,landscapePhone,vh)=>{
      if(kind==='145')return Math.round(W<480?W*1.5:W*1.25);                                   // 세로로 긴 차트
      if(wide)return Math.round(W<480?W*1.0:W*0.85);
      if(landscapePhone)return Math.round(Math.max(220,Math.min(W*0.5,vh-110)));
      return Math.round(W<480?W*1.1:W*0.85);
    },
    title:kind=>kind==='145'?'컨트롤 차트 · 1.45':'컨트롤 차트 · 1.35',
    longTitle:kind=>kind==='145'?'브루잉 컨트롤 차트 · 1.45 (SCA Version 3)':'브루잉 컨트롤 차트 · 1.35',
    note:kind=>kind==='145'
      ?'사선은 커피:물 비율(무게 기준, g:g)이에요. 이상 구간은 추출수율 18~22%, TDS 1.15~1.45%예요. (SCA Version 3 차트)'
      :'사선은 물 1 L당 원두 사용량(g/L)이에요. 이상 구간은 추출수율 18~22%, TDS 1.15~1.35%예요.'
  };
})();
