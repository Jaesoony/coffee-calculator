/* 그라인더 데이터와 분쇄도 변환 (공용).
   값은 제조사 사양과 여러 자료를 교차 확인한 참고값이에요. ok:true = 두 곳 이상 일치, false = 확인 중.
   kind: 'click'(한 클릭 ㎛를 아는 경우) · 'cal'(사용자가 두 점으로 보정) · 'needcal'(사양 자료가 없어 사용자 보정이 필요한 모델)
   img: images/grinders/<id>.jpg 에 사진을 올리면 카드에 표시돼요 (없으면 기본 이미지). */
(function(){
  const BUILT=[
    {id:'c40',   brand:'코만단테',  name:'코만단테 C40 (MK3 · MK4)',       um:30,  ok:true},
    {id:'c40r',  brand:'코만단테',  name:'코만단테 C40 + 레드 클릭스',     um:15,  ok:true, note:'레드 클릭스를 끼우면 한 클릭이 절반이에요.'},
    {id:'c60',   brand:'코만단테',  name:'코만단테 C60',                   um:41,  ok:false},
    {id:'jmax',  brand:'1Zpresso',  name:'1Zpresso J-Max',                 um:8.8, ok:true},
    {id:'jultra',brand:'1Zpresso',  name:'1Zpresso J-Ultra',               um:8,   ok:false},
    {id:'jxpro', brand:'1Zpresso',  name:'1Zpresso JX-Pro / JE-Plus',      um:12.5,ok:true},
    {id:'xpro',  brand:'1Zpresso',  name:'1Zpresso X-Pro',                 um:12.5,ok:false},
    {id:'kser',  brand:'1Zpresso',  name:'1Zpresso K-Pro / K-Max / K-Plus',um:22,  ok:false},
    {id:'kultra',brand:'1Zpresso',  name:'1Zpresso K-Ultra',               um:20,  ok:true},
    {id:'tc3',   brand:'타임모어',  name:'타임모어 C3 / C3S',              um:83,  ok:true},
    {id:'tc3esp',brand:'타임모어',  name:'타임모어 C3 ESP',                um:23,  ok:false},
    {id:'tc5',   brand:'타임모어',  name:'타임모어 C5 / C5 Pro',           um:31,  ok:true, perRev:48},
    {id:'tc5esp',brand:'타임모어',  name:'타임모어 C5 ESP Pro',            um:15,  ok:true},
    {id:'k6',    brand:'킹그라인더',name:'킹그라인더 K6',                  um:16,  ok:false,perRev:60},
    {id:'m47',   brand:'키누',      name:'키누 M47',                       um:5,   ok:true, note:'무단에 가까워 5㎛ 단위로 조절해요.'},
    {id:'ek43',  brand:'Mahlkönig', name:'Mahlkönig EK43',   kind:'needcal', burr:'flat', ok:false, note:'번호판 종류가 여러 가지라 사양을 정하지 못했어요. 직접 보정해서 등록해 주세요.'}
  ].map(g=>Object.assign({kind:'click',burr:'conical'},g));
  const KEY='cc:grinders';
  const RANGE=0.06;                               // 시작 범위: 환산한 크기의 ±6%

  function loadCustom(){try{const a=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(a)?a.filter(g=>g&&g.id&&g.name&&(g.kind==='click'?g.um>0:Array.isArray(g.pts)&&g.pts.length===2)):[]}catch(_){return[]}}
  function saveCustom(a){try{localStorage.setItem(KEY,JSON.stringify(a));return true}catch(_){return false}}
  const all=()=>BUILT.concat(loadCustom());
  const find=id=>all().find(g=>g.id===id)||null;
  const usable=g=>!!g&&g.kind!=='needcal';        // 환산에 쓸 수 있는 그라인더인가

  // 설정값 ↔ 분쇄 크기(㎛). 클릭형은 단계당 ㎛를 곱하고, 보정형은 사용자가 맞춘 두 점을 직선으로 잇는다.
  function toUm(g,v){if(g.kind==='cal'){const[a,b]=g.pts;return a[0]+(v-a[1])*(b[0]-a[0])/(b[1]-a[1])}return v*g.um}
  function fromUm(g,um){if(g.kind==='cal'){const[a,b]=g.pts;return a[1]+(um-a[0])*(b[1]-a[1])/(b[0]-a[0])}return um/g.um}
  function outOfCal(g,um){if(g.kind!=='cal')return false;const u=g.pts.map(p=>p[0]),lo=Math.min(...u),hi=Math.max(...u),m=(hi-lo)*0.15;return um<lo-m||um>hi+m}

  function convert(src,val,dst){
    const um=toUm(src,val),r=x=>dst.kind==='cal'?Math.round(x*10)/10:Math.round(x);
    const c=r(fromUm(dst,um)),a=r(fromUm(dst,um*(1-RANGE))),b=r(fromUm(dst,um*(1+RANGE)));
    const warn=[];
    if((!src.ok&&src.kind==='click')||(!dst.ok&&dst.kind==='click'))warn.push('pending');
    if(src.burr!==dst.burr)warn.push('burr');
    if(outOfCal(src,um)||outOfCal(dst,um))warn.push('range');
    if(dst.kind==='click'&&c<0)warn.push('neg');
    return{um,center:c,lo:Math.min(a,b),hi:Math.max(a,b),warn};
  }
  window.Grinders={BUILT,all,find,usable,loadCustom,saveCustom,toUm,fromUm,convert,RANGE};
})();
