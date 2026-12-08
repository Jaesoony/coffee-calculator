/* 브루잉 컨트롤 차트 두 가지 (SVG). 두 차트는 같은 디자인 체계(THEMES)와 같은 틀(9구역)로 그린다.

   구역 번호:  1 2 3
               4 5 6      ← 2·4·5·6·8이 십자(음영), 5가 권장(이상) 구역
               7 8 9
   - '135' (1.35 차트): 현장에서 쓰는 차트. 이상 구간 TDS 1.15~1.35%. 사선은 물 1 L당 원두 g (g/L).
       사선 기울기 = D ÷ (1000 − 2D)  (물 1 L = 1000 g, 원두 1 g당 물 2 g 흡수). 사진 격자로 원근을 보정해 측정: 1.6% 이내.
   - '145' (1.45 차트): SCA Coffee Brewing Control Chart Version 3. 이상 구간 TDS 1.15~1.45%. 사선은 커피:물 비율(무게).
       사선 기울기 = 0.9655 ÷ (R − 2)  (PDF 벡터의 11개 사선 좌표에서 구함, 오차 0.1% 이내)
   제목 · 영역 이름 · 눈금 · 축 이름의 내용은 각 원본 자료를 따르고, 모양(색 · 선 · 글꼴)은 THEMES 하나로 통일한다.

   ▶ 색을 바꾸려면: 아래 THEMES에 새 이름으로 색 묶음을 추가하고 Charts.setTheme('이름') 을 부르거나,
     Charts.setTheme({cross:'#...', ideal:'#...'}) 처럼 바꿀 색만 넘기면 된다. (결과 화면 · 결과 이미지 모두 같이 바뀐다) */
(function(){
  const THEMES={
    default:{
      paper:'#ffffff',      // 차트 바탕
      plot:'#ffffff',       // 격자 안쪽 바탕 (1 · 3 · 7 · 9구역)
      cross:'#f4eddc',      // 십자 영역 음영 (2 · 4 · 5 · 6 · 8구역) — 연하게
      ideal:'#f7cf4f',      // 5구역(권장) — 눈에 잘 띄는 색
      grid:'#dcdfe4',       // 보조 격자 (추출 1%, TDS 0.05마다)
      zoneLine:'#b6ab92',   // 9구역 경계선 — 구분만 되게 연하게
      zoneW:1,              // 경계선 굵기
      zoneDash:'4 3',       // 경계선 점선 모양 (빈 값이면 실선)
      border:'#3d4654',     // 바깥 테두리
      diag:'#b5524a',       // 사선 (g/L 또는 비율)
      text:'#27303b',       // 제목 · 영역 이름
      sub:'#6b7785',        // 보조 글씨 (한글 이름, 안내)
      tick:'#3d4654',       // 눈금 숫자
      dot:'#111111',        // 내 결과 점
      dotRing:'#ffffff'
    }
  };
  let TH=Object.assign({},THEMES.default);

  const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const T=(x,y,t,o)=>{o=o||{};return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${(o.s||10).toFixed(1)}" font-weight="${o.w||400}" fill="${o.c||TH.text}"${o.a?` text-anchor="${o.a}"`:''}${o.r?` transform="rotate(${o.r} ${x.toFixed(1)} ${y.toFixed(1)})"`:''}${o.ls?` letter-spacing="${o.ls}"`:''}${o.h?` stroke="${o.h}" stroke-width="3" stroke-linejoin="round" paint-order="stroke"`:''}>${o.raw?t:esc(t)}</text>`};
  const L=(x1,y1,x2,y2,c,w,extra)=>`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${c}" stroke-width="${w}"${extra||''}/>`;
  const R=(x,y,w,h,c)=>`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${c}"/>`;

  /* ---------- 차트별 내용 (표기는 첨부 자료 그대로) ---------- */
  const SPEC={
    '135':{
      range:{x0:14,x1:26,y0:0.8,y1:1.6},yHi:1.35,
      header:{title:'COFFEE BREWING CONTROL CHART',sub:'Brewing Ratio: Grams per Liter',notes:[]},
      lines:[70,65,60,55,50,45,40].map(D=>({k:D/(1000-2*D),label:D+'g'})),
      zones:[[['STRONG','UNDERDEVELOPED'],[]],[['STRONG'],[]],[['STRONG','BITTER'],[]],
             [['UNDERDEVELOPED'],[]],[['IDEAL'],[]],[['BITTER'],[]],
             [['WEAK','UNDERDEVELOPED'],[]],[['WEAK'],[]],[['WEAK','BITTER'],[]]],
      xTick:(v,narrow)=>String(v),yStep:0.1,yTick:(v,narrow)=>v.toFixed(2),
      axisX:(ctx)=>T(ctx.cx,ctx.y1+33,'<tspan font-weight="800">EXTRACTION</tspan><tspan> | Solubles Yield | Percent</tspan>',{s:11,a:'middle',c:TH.text,raw:true}),
      axisY:(ctx)=>T(14,ctx.cy,'<tspan font-weight="800">STRENGTH</tspan><tspan> | Solubles Concentration | Percent</tspan>',{s:10.5,a:'middle',c:TH.text,r:-90,raw:true}),
      names:[['Strong Underdeveloped',''],['Strong',''],['Strong Bitter',''],['Underdeveloped',''],['Ideal',''],['Bitter',''],['Weak Underdeveloped',''],['Weak',''],['Weak Bitter','']],
      credit:''
    },
    '145':{
      range:{x0:14,x1:26,y0:0.9,y1:1.8},yHi:1.45,
      header:{title:'Coffee Brewing Control Chart',sub:'커피 브루잉 컨트롤 차트',notes:['Coffee to Water Ratio, by Weight · 커피와 물의 비율 (용량에 따름)','(oz:oz or g:g; 1 L = 963g at 93ºC)']},
      lines:[12,13,14,15,16,17,18,19,20,21,22].map(q=>({k:0.9655/(q-2),label:'1:'+q})),
      zones:[[['Strong &','Underextracted'],['강함 & 과소추출']],[['Strong'],['강함']],[['Strong &','Overextracted'],['강함 & 과다추출']],
             [['Underextracted'],['과소추출']],[['SCA','Ideal'],['이상적']],[['Overextracted'],['과다추출']],
             [['Weak &','Underextracted'],['약함 & 과소추출']],[['Weak'],['약함']],[['Weak &','Overextracted'],['약함 & 과다추출']]],
      xTick:(v,narrow)=>narrow?String(v):v+'%',yStep:0.05,yTick:(v,narrow)=>narrow?v.toFixed(2):v.toFixed(2)+'%',
      axisX:(ctx)=>T(ctx.cx,ctx.y1+33,'Extraction – Solubles Yield'+(ctx.narrow?' (%)':''),{s:11,w:700,a:'middle',c:TH.text})+T(ctx.cx,ctx.y1+46,'추출 – 수용성 성분의 산출량',{s:9.5,a:'middle',c:TH.sub}),
      axisY:(ctx)=>T(21,ctx.cy,'Strength – Solubles Concentration'+(ctx.narrow?' (%)':''),{s:10.5,w:700,a:'middle',c:TH.text,r:-90})+T(8,ctx.cy,'강도 – 수용성 성분의 농도',{s:9.2,a:'middle',c:TH.sub,r:-90}),
      names:[['Strong & Underextracted','강함 & 과소추출'],['Strong','강함'],['Strong & Overextracted','강함 & 과다추출'],['Underextracted','과소추출'],['SCA Ideal','이상적'],['Overextracted','과다추출'],['Weak & Underextracted','약함 & 과소추출'],['Weak','약함'],['Weak & Overextracted','약함 & 과다추출']],
      credit:'© Specialty Coffee Association · Version 3 · sca.coffee'
    }
  };

  /* ---------- 공통 렌더러 ---------- */
  function render(kind,W,H,ey,t){
    const S=SPEC[kind==='145'?'145':'135'],rg=S.range,X0=rg.x0,X1=rg.x1,Y0=rg.y0,Y1=rg.y1,XL=18,XH=22,YL=1.15,YH=S.yHi;
    const mt=88,ml=54,mr=36,mb=64,pw=W-ml-mr,ph=H-mt-mb;                // 두 차트의 격자 위치와 크기를 똑같이 맞춘다
    const sx=x=>ml+(x-X0)/(X1-X0)*pw,sy=y=>mt+(Y1-y)/(Y1-Y0)*ph;
    const narrow=pw/12<30,colw=pw/3,fz=clamp((colw-1)/(14*0.64),8,11),fk=fz*0.92;   // 영역 이름 글자 크기 (두 차트 공통)
    let s=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(S.header.title)}" font-family="inherit">${R(0,0,W,H,TH.paper)}`;
    // 머리글
    const hs=S.header;s+=T(W/2,hs.notes.length?21:30,hs.title,{s:16,w:800,a:'middle'});s+=T(W/2,hs.notes.length?39:50,hs.sub,{s:12.5,w:700,a:'middle',c:TH.text});
    hs.notes.forEach((n,i)=>{s+=T(W/2,55+i*11,n,{s:8.2,a:'middle',c:TH.sub})});
    // 바탕 · 십자 음영(2·4·5·6·8) · 5구역
    s+=R(ml,mt,pw,ph,TH.plot);
    s+=R(sx(XL),mt,sx(XH)-sx(XL),ph,TH.cross);
    s+=R(ml,sy(YH),pw,sy(YL)-sy(YH),TH.cross);
    s+=R(sx(XL),sy(YH),sx(XH)-sx(XL),sy(YL)-sy(YH),TH.ideal);
    // 보조 격자: 추출 1%마다, TDS 0.05마다
    for(let x=X0;x<=X1;x++)s+=L(sx(x),mt,sx(x),mt+ph,TH.grid,.8);
    for(let i=0;Y0+i*0.05<=Y1+1e-9;i++){const y=Y0+i*0.05;s+=L(ml,sy(y),ml+pw,sy(y),TH.grid,.8)}
    // 9구역 경계선
    const zd=TH.zoneDash?` stroke-dasharray="${TH.zoneDash}"`:'';
    [XL,XH].forEach(x=>{s+=L(sx(x),mt,sx(x),mt+ph,TH.zoneLine,TH.zoneW,zd)});
    [YL,YH].forEach(y=>{s+=L(ml,sy(y),ml+pw,sy(y),TH.zoneLine,TH.zoneW,zd)});
    // 사선과 사선 이름
    S.lines.forEach(ln=>{
      const k=ln.k,x0=Math.max(X0,Y0/k),x1=Math.min(X1,Y1/k);
      s+=L(sx(x0),sy(k*x0),sx(x1),sy(k*x1),TH.diag,1.3);
      if(Y1/k<=X1+0.01)s+=T(sx(x1),mt-7,ln.label,{s:9.5,w:700,a:'middle',c:TH.diag});
      else s+=T(ml+pw+5,sy(clamp(k*X1,Y0,Y1))+3.3,ln.label,{s:9.5,w:700,c:TH.diag});
    });
    // 영역 이름: 각 구역의 한가운데(가로 · 세로 모두)에 맞춘다
    const cx=[(X0+XL)/2,(XL+XH)/2,(XH+X1)/2],cy=[(Y1+YH)/2,(YH+YL)/2,(YL+Y0)/2];
    const halo=[TH.plot,TH.cross,TH.plot, TH.cross,TH.ideal,TH.cross, TH.plot,TH.cross,TH.plot];
    S.zones.forEach((z,i)=>{
      const col=i%3,row=Math.floor(i/3),en=z[0],ko=z[1],ideal=(i===4),f=ideal?fz*1.25:fz,g=f*1.3,n=en.length+ko.length;
      const y0=sy(cy[row])-(n-1)*g/2+f*0.34;
      en.forEach((l,j)=>{s+=T(sx(cx[col]),y0+j*g,l,{s:f,w:ideal?800:600,a:'middle',c:TH.text,h:halo[i],ls:-0.25})});
      ko.forEach((l,j)=>{s+=T(sx(cx[col]),y0+(en.length+j)*g,l,{s:fk,w:500,a:'middle',c:TH.sub,h:halo[i]})});
    });
    // 눈금과 축 이름
    for(let x=X0;x<=X1;x++)s+=T(sx(x),mt+ph+13,S.xTick(x,narrow),{s:8.8,a:'middle',c:TH.tick});
    for(let i=0;Y0+i*S.yStep<=Y1+1e-9;i++){const y=Y0+i*S.yStep;s+=T(ml-6,sy(y)+3,S.yTick(y,narrow),{s:8.8,a:'end',c:TH.tick})}
    const ctx={cx:ml+pw/2,cy:mt+ph/2,y1:mt+ph,narrow};
    s+=S.axisX(ctx)+S.axisY(ctx);
    if(S.credit)s+=T(W/2,H-5,S.credit,{s:7.5,a:'middle',c:TH.sub});
    s+=`<rect x="${ml}" y="${mt}" width="${pw.toFixed(1)}" height="${ph.toFixed(1)}" fill="none" stroke="${TH.border}" stroke-width="1.4"/>`;
    // 내 결과 점 (범위를 벗어나면 가장자리에 표시)
    if(ey>0&&t>0){
      const px=sx(clamp(ey,X0,X1)),py=sy(clamp(t,Y0,Y1));
      s+=L(px,py,px,mt+ph,TH.dot,1,' stroke-opacity=".4" stroke-dasharray="3 3"')+L(px,py,ml,py,TH.dot,1,' stroke-opacity=".4" stroke-dasharray="3 3"');
      s+=`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="7.5" fill="${TH.dot}" stroke="${TH.dotRing}" stroke-width="3"/>`;
    }
    return s+'</svg>';
  }

  // 내 결과(추출수율, TDS)가 속한 구역: 1 2 3 / 4 5 6 / 7 8 9. 경계(18 · 22%, TDS 1.15 · 상한)는 이상 구간에 포함한다.
  function zoneOf(kind,ey,t){
    const S=SPEC[kind==='145'?'145':'135'],e=Math.round(ey*100)/100,d=Math.round(t*100)/100;
    const col=e<18?0:(e<=22?1:2),row=d>S.yHi?0:(d>=1.15?1:2),n=row*3+col,nm=S.names[n];
    return{n:n+1,en:nm[0],ko:nm[1],fill:n===4?TH.ideal:(col===1||row===1)?TH.cross:TH.plot};
  }
  window.Charts={
    zone:zoneOf,
    themes:THEMES,                                                  // 색 묶음 목록 (새 이름으로 추가 가능)
    setTheme:t=>{TH=Object.assign({},THEMES.default,typeof t==='string'?(THEMES[t]||{}):t)},
    theme:()=>Object.assign({},TH),
    range:kind=>SPEC[kind==='145'?'145':'135'].range,
    make:(kind,W,H,ey,t)=>render(kind,W,H,ey,t),
    height:(kind,W)=>Math.round(W<480?W*1.4:W*1.15),                // 두 차트가 같은 크기
    title:kind=>kind==='145'?'컨트롤 차트 · 1.45':'컨트롤 차트 · 1.35',
    longTitle:kind=>kind==='145'?'브루잉 컨트롤 차트 · 1.45 (SCA Version 3)':'브루잉 컨트롤 차트 · 1.35',
    note:kind=>kind==='145'
      ?'사선은 커피:물 비율(무게 기준, g:g)이에요. 이상 구간은 추출수율 18~22%, TDS 1.15~1.45%예요. (SCA Version 3 차트)'
      :'사선은 물 1 L당 원두 사용량(g/L)이에요. 이상 구간은 추출수율 18~22%, TDS 1.15~1.35%예요.'
  };
})();
