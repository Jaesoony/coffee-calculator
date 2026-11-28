/* 분쇄도 변환: 내 그라인더와 레퍼런스 그라인더를 카드로 고르고 [변환하기]로 가이드 설정을 보여준다. 데이터·계산은 grinders.js */
(function(){
  const G=window.Grinders,$=id=>document.getElementById(id);if(!G||!$('carMine'))return;
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const BURR={conical:'코니컬',flat:'플랫'};
  const K_MINE='cc:grindmine',K_REF='cc:grindref';
  const store={get(k){try{return localStorage.getItem(k)}catch(_){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(_){}}};
  const FALLBACK='data:image/svg+xml;utf8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450" viewBox="0 0 600 450"><rect width="600" height="450" fill="#f1ede6"/><g transform="translate(300 215)" fill="none" stroke="#9a8b78" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"><path d="M-70 -120h140l22 52h-184z" fill="#e4dccf"/><path d="M-92 -68h184v150a22 22 0 0 1-22 22h-140a22 22 0 0 1-22-22z" fill="#efe9de"/><circle cx="0" cy="8" r="38" fill="#e4dccf"/></g></svg>');
  let mineId=store.get(K_MINE)||'',refId=store.get(K_REF)||'c40',addFor='mine';
  const okId=id=>!!(id&&G.find(id));
  if(!okId(mineId))mineId='';if(!okId(refId))refId='c40';

  /* ---------- 카드 ---------- */
  // 사진은 images/grinders/<id>.jpg → 없으면 default.svg → 그래도 없으면 내장 기본 이미지 (엑박이 뜨지 않게)
  function setImg(img,g){
    let step=0;img.onerror=()=>{step++;if(step===1)img.src='images/grinders/default.svg';else{img.onerror=null;img.src=FALLBACK}};
    img.src=g.custom?'images/grinders/default.svg':'images/grinders/'+g.id+'.jpg';
  }
  const tagOf=g=>g.kind==='needcal'?['cal','보정 필요']:g.custom?['mine','내가 추가']:g.ok?['ok','확인됨']:['pending','확인 중'];
  const specOf=g=>g.kind==='click'?'한 클릭 '+g.um+'㎛':g.kind==='cal'?'보정으로 환산':'사양 자료 없음';
  function makeCard(g){
    const b=document.createElement('button'),t=tagOf(g);b.type='button';b.className='gcard';b.dataset.id=g.id;b.setAttribute('role','option');
    b.innerHTML='<div class="gimg"><img alt="" loading="lazy" draggable="false"></div><div class="gname"></div><div class="gmeta"></div><span class="gtag '+t[0]+'">'+t[1]+'</span><span class="gchk" aria-hidden="true">✓</span>';
    b.querySelector('.gname').textContent=g.name;b.querySelector('.gmeta').textContent=specOf(g)+' · '+(BURR[g.burr]||'');
    setImg(b.querySelector('img'),g);return b;
  }
  function addCard(){const b=document.createElement('button');b.type='button';b.className='gcard gadd';b.dataset.add='1';b.innerHTML='<div><b>＋</b><br>내 그라인더<br>추가 · 보정</div>';return b}
  function build(which){
    const tr=$(which==='mine'?'carMine':'carRef'),sel=which==='mine'?mineId:refId;tr.innerHTML='';
    G.all().forEach(g=>{const c=makeCard(g);c.setAttribute('aria-selected',String(g.id===sel));tr.appendChild(c)});
    tr.appendChild(addCard());
  }
  function info(which){
    const id=which==='mine'?mineId:refId,g=G.find(id),el=$(which==='mine'?'selMine':'selRef');
    if(!g){el.innerHTML='<span class="gnone">아직 선택하지 않았어요.</span>';return}
    el.innerHTML='<span><b>'+esc(g.name)+'</b> · '+esc(specOf(g))+' · '+esc(BURR[g.burr]||'')+'</span>'+(g.custom?'<button type="button" class="gdel" data-del="'+esc(g.id)+'">삭제</button>':'');
    if(which==='ref'){
      const lab=g.kind==='cal'?(g.unit?('설정 값 ('+g.unit+')'):'설정 값'):'클릭 수';$('refLbl').textContent=lab;
    }
  }
  function mark(which){
    const tr=$(which==='mine'?'carMine':'carRef'),sel=which==='mine'?mineId:refId;
    tr.querySelectorAll('.gcard[data-id]').forEach(c=>c.setAttribute('aria-selected',String(c.dataset.id===sel)));
  }
  function center(which){
    const tr=$(which==='mine'?'carMine':'carRef'),c=tr.querySelector('.gcard[aria-selected="true"]');
    if(c)tr.scrollTo({left:c.offsetLeft-(tr.clientWidth-c.offsetWidth)/2,behavior:'smooth'});
  }
  function pick(which,id){
    if(which==='mine'){mineId=id;store.set(K_MINE,id)}else{refId=id;store.set(K_REF,id)}
    mark(which);info(which);center(which);$('resCard').hidden=true;$('cvMsg').hidden=true;
  }
  ['mine','ref'].forEach(w=>{
    $(w==='mine'?'carMine':'carRef').addEventListener('click',e=>{
      const c=e.target.closest('.gcard');if(!c)return;
      if(c.dataset.add){addFor=w;const f=$('gForm');f.open=true;f.scrollIntoView({block:'center',behavior:'smooth'});$('gName').focus();return}
      pick(w,c.dataset.id);
    });
  });
  document.querySelectorAll('.car-btn').forEach(b=>b.addEventListener('click',()=>{
    const tr=$(b.dataset.car==='mine'?'carMine':'carRef');tr.scrollBy({left:(+b.dataset.dir)*(tr.clientWidth*0.8),behavior:'smooth'});
  }));
  function refresh(){['mine','ref'].forEach(w=>{build(w);info(w)});['mine','ref'].forEach(w=>setTimeout(()=>center(w),50))}
  refresh();

  /* ---------- 변환하기 ---------- */
  const unit=g=>g.kind==='click'?'클릭':(g.unit||'');
  function msg(el,t){el.textContent=t;el.hidden=!t}
  $('refVal').addEventListener('input',()=>{$('resCard').hidden=true;$('cvMsg').hidden=true});
  $('convBtn').addEventListener('click',()=>{
    const m=$('cvMsg'),dg=G.find(mineId),sg=G.find(refId),v=parseFloat($('refVal').value);
    if(!dg)return msg(m,'내 그라인더를 선택해 주세요.');
    if(!G.usable(dg))return msg(m,'내 그라인더(' + dg.name + ')는 사양 자료가 없어서 보정이 필요해요. 아래 "내 그라인더 추가 · 보정"에서 등록해 주세요.');
    if(!G.usable(sg))return msg(m,'레퍼런스 그라인더(' + sg.name + ')는 사양 자료가 없어서 환산할 수 없어요. 다른 레퍼런스를 고르거나 보정해서 등록해 주세요.');
    if(!(v>=0))return msg(m,'레퍼런스 설정 값을 입력해 주세요.');
    msg(m,'');
    const r=G.convert(sg,v,dg),u=unit(dg),um=Math.round(r.um/5)*5;
    let h='<div class="gout"><div class="gmain">약 <b>'+r.center+'</b> '+esc(u)+'</div><div class="grange">시작 범위 '+r.lo+' ~ '+r.hi+' '+esc(u)+' · 대략 '+um+'㎛</div>';
    let sub='레퍼런스: '+esc(sg.name)+' '+v+' '+esc(unit(sg))+' ≈ '+um+'㎛';
    if(dg.perRev&&r.center>=dg.perRev)sub+=' · 내 그라인더 '+Math.floor(r.center/dg.perRev)+'회전 + '+(r.center%dg.perRev)+'클릭';
    h+='<div class="gsub">'+sub+'</div>';
    const N=[];
    if(r.warn.includes('neg'))N.push('이 분쇄도는 내 그라인더로 만들기 어려울 수 있어요. (너무 고운 값)');
    if(r.warn.includes('range'))N.push('보정한 범위 밖이라 오차가 커질 수 있어요. 다른 설정으로 보정점을 하나 더 맞춰 보세요.');
    if(r.warn.includes('burr'))N.push('버 형태(코니컬 · 플랫)가 다르면 같은 크기여도 맛이 달라질 수 있어요.');
    if(r.warn.includes('pending'))N.push('확인 중인 사양이 포함돼 있어요.');
    if(dg.note)N.push(dg.note);
    if(N.length)h+='<ul class="gnotes">'+N.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';
    $('resBody').innerHTML=h+'</div>';$('resCard').hidden=false;$('resCard').scrollIntoView({block:'center',behavior:'smooth'});
  });

  /* ---------- 내 그라인더 추가 · 보정 · 삭제 ---------- */
  const kindUI=()=>{const c=$('gKind').value==='click';$('gClickBox').hidden=!c;$('gCalBox').hidden=c};
  $('gKind').addEventListener('change',kindUI);kindUI();
  function gmsg(t){const m=$('gMsg');m.textContent=t;m.hidden=!t}
  $('gSave').addEventListener('click',()=>{
    const name=$('gName').value.trim(),kind=$('gKind').value,burr=$('gBurr').value,n=x=>parseFloat($(x).value);
    if(!name)return gmsg('이름을 입력해 주세요.');
    const g={id:'u'+Date.now().toString(36),name,burr,kind,custom:true,ok:true,brand:'내 그라인더'};
    if(kind==='click'){if(!(n('gUm')>0))return gmsg('한 클릭 크기(㎛)를 입력해 주세요.');g.um=n('gUm')}
    else{
      const c1=n('gC1'),s1=n('gS1'),c2=n('gC2'),s2=n('gS2');
      if(![c1,s1,c2,s2].every(Number.isFinite)||c1<=0||c2<=0)return gmsg('코만단테 클릭 수와 내 설정 값을 두 곳 모두 입력해 주세요.');
      if(c1===c2||s1===s2)return gmsg('두 곳은 서로 다른 값이어야 해요.');
      g.pts=[[c1*30,s1],[c2*30,s2]].sort((a,b)=>a[0]-b[0]);g.unit=$('gUnit').value.trim();
    }
    const list=G.loadCustom();list.push(g);
    if(!G.saveCustom(list))return gmsg('저장하지 못했어요. 브라우저 저장 공간을 확인해 주세요.');
    gmsg('');['gName','gUm','gC1','gS1','gC2','gS2','gUnit'].forEach(i=>$(i).value='');$('gForm').open=false;
    if(addFor==='mine'){mineId=g.id;store.set(K_MINE,g.id)}else{refId=g.id;store.set(K_REF,g.id)}
    refresh();$('resCard').hidden=true;
  });
  document.addEventListener('click',e=>{
    const d=e.target.closest('.gdel');if(!d)return;
    const g=G.find(d.dataset.del);if(!g||!g.custom)return;
    if(!confirm("'"+g.name+"'을(를) 삭제할까요?"))return;
    G.saveCustom(G.loadCustom().filter(x=>x.id!==g.id));
    if(mineId===g.id){mineId='';store.set(K_MINE,'')}if(refId===g.id){refId='c40';store.set(K_REF,'c40')}
    refresh();$('resCard').hidden=true;
  });
})();
