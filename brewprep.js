/* 브루잉 추출 전 입력: 원두 · 물 · Brew Ratio 연동, ± 길게 누르기, 레시피(붓기 단계) */
(function(){
  const $=id=>document.getElementById(id);
  if(!$('preCard'))return;
  const num=el=>{const n=parseFloat(el.value);return isFinite(n)?n:NaN};
  const fmtN=(n,d)=>String(+n.toFixed(d));
  const mmss=s=>Math.floor(s/60)+':'+String(Math.round(s%60)).padStart(2,'0');
  const D=$('dose'),W=$('water'),R=$('ratio'),list=$('rcpList'),BP=$('bypass');
  let anchor='water',wasOver=false,msgOver='';          // anchor: 마지막으로 직접 입력한 쪽(물 / 비율)

  /* ---------- 원두 · 물 · Brew Ratio 연동 ---------- */
  function relink(){
    const d=num(D),w=num(W),r=num(R);
    if(anchor==='ratio'){if(d>0&&r>0)W.value=fmtN(d*r,1);else if(!(r>0))W.value=''}
    else{if(d>0&&w>0)R.value=fmtN(w/d,2);else if(!(w>0))R.value=''}
    recipe();
  }
  D.addEventListener('input',relink);
  W.addEventListener('input',()=>{anchor='water';relink()});
  R.addEventListener('input',()=>{anchor='ratio';relink()});

  /* ---------- ± 버튼: 누르면 한 칸, 길게 누르면 계속(오래 누르면 빨라짐) ---------- */
  document.querySelectorAll('.stp-b').forEach(b=>{
    const el=$(b.dataset.t),dir=+b.dataset.d,base={dose:.1,water:1,ratio:.1}[b.dataset.t],dec={dose:1,water:1,ratio:2}[b.dataset.t];
    let t1=0,t2=0,t0=0;
    const go=()=>{
      const mult=Date.now()-t0>1400?5:1;let v=Math.max(0,(num(el)||0)+dir*base*mult);
      v=Math.round(v/base)*base;el.value=fmtN(v,dec);el.dispatchEvent(new Event('input',{bubbles:true}));
      el.classList.add('flash');setTimeout(()=>el.classList.remove('flash'),120);
    };
    const stop=()=>{clearTimeout(t1);clearInterval(t2);b.classList.remove('hold')};
    b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}t0=Date.now();go();b.classList.add('hold');t1=setTimeout(()=>{t2=setInterval(go,90)},420)});
    ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,stop));
    b.addEventListener('contextmenu',e=>e.preventDefault());
    b.addEventListener('click',e=>{if(e.detail===0){t0=Date.now();go()}});       // 키보드(Enter/Space)
  });

  /* ---------- 레시피: 1차(블루밍) + 추가 단계 ---------- */
  const rows=()=>Array.from(list.children);
  function renumber(){rows().forEach((r,i)=>{r.querySelector('.pn b').textContent=(i+1)+'차'+(i===0?' (블루밍)':'');r.querySelector('.xbtn').hidden=(i===0)})}
  function addPour(focus){
    if(rows().length>=12)return;
    const d=document.createElement('div');d.className='pour';
    d.innerHTML='<div class="pn"><b></b><button class="xbtn" type="button" tabindex="-1" aria-label="이 단계 삭제">✕</button></div>'+
      '<div class="pg"><div class="pf"><label>시간 (초)</label><input class="p-t" type="number" inputmode="numeric" step="1" placeholder="예: 40"></div>'+
      '<div class="pf"><label>투입 물량 (g)</label><input class="p-a" type="number" inputmode="decimal" step="0.1" placeholder="예: 45"></div>'+
      '<div class="pf"><label>총 투입량</label><div class="p-c">—</div></div></div>';
    list.appendChild(d);renumber();if(focus)d.querySelector('.p-t').focus();
  }
  let ac=null;
  function alarm(){                                          // 목표 물 양 초과: 진동 + 짧은 경고음 (기기가 지원하는 경우)
    try{navigator.vibrate&&navigator.vibrate([90,50,90])}catch(_){}
    try{
      const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
      ac=ac||new AC();if(ac.state==='suspended')ac.resume();
      [0,0.22].forEach(off=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+off;
        o.type='square';o.frequency.value=880;o.connect(g);g.connect(ac.destination);
        g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.1,t+0.01);g.gain.exponentialRampToValueAtTime(0.0001,t+0.16);o.start(t);o.stop(t+0.17)});
    }catch(_){}
  }
  function recipe(silent){
    const w=num(W);let cum=0,sec=0,done=0,over=false;
    rows().forEach(r=>{
      const a=num(r.querySelector('.p-a')),t=num(r.querySelector('.p-t'));
      if(a>0){cum+=a;done++}if(t>0)sec+=t;
      r.querySelector('.p-c').textContent=a>0?fmtN(cum,1)+' g':'—';
      const ov=w>0&&a>0&&cum>w+0.001;r.classList.toggle('over',ov);if(ov)over=true;
    });
    const parts=[];if(done)parts.push(done+'단계');
    if(w>0&&cum>0)parts.push(over?'초과 '+fmtN(cum-w,1)+' g':'남은 물 '+fmtN(w-cum,1)+' g');
    if(sec>0)parts.push('총 '+mmss(sec));
    $('rcpSum').textContent=parts.join(' · ');
    const warn=$('rcpWarn');
    msgOver=over?`레시피 총 투입량(${fmtN(cum,1)} g)이 목표 물 양(${fmtN(w,1)} g)보다 ${fmtN(cum-w,1)} g 많아요.`:'';
    warn.textContent=msgOver;warn.hidden=!over;
    $('rcpNote').hidden=!(done&&!(w>0));                     // 물 무게가 없으면 초과 확인을 못 한다는 안내
    if(over&&!wasOver&&!silent)alarm();                      // 초과가 새로 생겼을 때만 한 번
    // 바이패스: 추출 후에 더하는 물이라 목표 물 양과 비교하지 않는다(초과해도 경고하지 않음). 총 투입량 = 레시피 합계 + 바이패스
    const bp=num(BP);$('bypassTotal').textContent=bp>0?fmtN(cum+bp,1)+' g':'—';
    wasOver=over;
  }
  list.addEventListener('input',()=>recipe());
  BP.addEventListener('input',()=>recipe(true));
  list.addEventListener('click',e=>{const x=e.target.closest('.xbtn');if(x){x.closest('.pour').remove();renumber();recipe(true)}});
  $('rcpAdd').addEventListener('click',()=>{addPour(true);recipe(true)});
  addPour(false);recipe(true);

  /* ---------- 다른 스크립트가 쓰는 부분 ---------- */
  window.BrewPrep={overflowMsg:()=>msgOver};
  window.DraftHooks={                                        // 임시저장: 레시피 줄과 연동 기준까지 저장
    collect(){return{anchor,water:W.value,ratio:R.value,bypass:BP.value,pours:rows().map(r=>[r.querySelector('.p-t').value,r.querySelector('.p-a').value])}},
    apply(x){
      anchor=x.anchor==='ratio'?'ratio':'water';list.innerHTML='';
      (x.pours&&x.pours.length?x.pours:[['','']]).forEach(p=>{addPour(false);const r=list.lastElementChild;r.querySelector('.p-t').value=p[0];r.querySelector('.p-a').value=p[1]});
      W.value=x.water||'';R.value=x.ratio||'';BP.value=x.bypass||'';recipe(true);
    }
  };
})();
