const $=id=>document.getElementById(id);

/* ---------- 차트 선택: 1.35 차트(기본, 현장 차트) / 1.45 차트(SCA Version 3) — 그리는 코드는 charts.js ---------- */
let chartKind='135';

let current=null; // 마지막 계산 결과 {ey,t}

function readInputs(){return{d:parseFloat($('dose').value),w:parseFloat($('water').value),b:parseFloat($('beverage').value),t:parseFloat($('tds').value)}}

/* ---------- 차트 그리기 ---------- */
const isWide=()=>window.innerWidth>=720;
const isLandscapePhone=()=>window.matchMedia('(orientation:landscape) and (max-height:520px)').matches;

function setKind(k){
  chartKind=(k==='145')?'145':'135';
  $('ch135').setAttribute('aria-pressed',chartKind==='135');$('ch145').setAttribute('aria-pressed',chartKind==='145');
  $('chartTitle').textContent=window.Charts.title(chartKind);$('chartNote2').textContent=window.Charts.note(chartKind);
  updateChartNote();drawChart();
}
function updateChartNote(){
  if(!current)return;
  const r=window.Charts.range(chartKind);
  let note=`현재 위치: TDS ${current.t.toFixed(2)}% · 추출수율 ${current.ey.toFixed(2)}%`;
  if(current.ey<r.x0||current.ey>r.x1||current.t<r.y0||current.t>r.y1)note+=' (차트 범위를 벗어나 가장자리에 표시됩니다)';
  $('chartNote').textContent=note;
  const z=window.Charts.zone(chartKind,current.ey,current.t),box=$('zoneResult');
  box.textContent='';box.style.background=z.fill;
  const lab=document.createElement('span');lab.className='zl';lab.textContent='내 결과';
  const nm=document.createElement('b');nm.textContent=z.en;box.append(lab,nm);
  if(z.ko){const k=document.createElement('span');k.className='zk';k.textContent=z.ko;box.appendChild(k)}
}
function drawChart(){
  if(!current)return;
  const box=$('chart'),W=Math.floor(box.clientWidth);
  if(W<100)return; // 숨겨져 있을 때는 그리지 않음
  box.innerHTML=window.Charts.make(chartKind,W,window.Charts.height(chartKind,W,isWide(),isLandscapePhone(),window.innerHeight),current.ey,current.t);
}

/* ---------- 결과보기 ---------- */
function showResults(){
  const{d,w,b,t}=readInputs(),missing=[];
  Work.missing().forEach(m=>{missing.push(m.name);$(m.id).classList.add('miss')});
  if(!(d>0))missing.push('원두 무게');if(!(w>0))missing.push('투입 물 무게');
  if(!(b>0))missing.push('실제 추출된 커피 무게');if(!(t>0))missing.push('TDS');
  const msg=$('msg');
  if(missing.length){msg.textContent=missing.join(', ')+' 값을 입력해 주세요.';msg.hidden=false;msg.scrollIntoView({block:'center',behavior:'smooth'});return}
  const ov=window.BrewPrep?window.BrewPrep.overflowMsg():'';
  if(ov){msg.textContent=ov+' 레시피를 수정해 주세요.';msg.hidden=false;msg.scrollIntoView({block:'center',behavior:'smooth'});return}
  msg.hidden=true;
  Work.renderHeads();
  const ey=b*t/d,ratio=w/d;
  current={ey,t};
  $('ey').textContent=ey.toFixed(2)+'%';
  $('ratioResult').textContent='1 : '+ratio.toFixed(2);
  $('inputView').hidden=true;$('resultView').hidden=false;
  setKind('135');                       // 결과보기를 열 때마다 기본값은 1.35 차트
  setMode(mode);
  window.scrollTo(0,0);
}
function showInput(){$('resultView').hidden=true;$('inputView').hidden=false;window.scrollTo(0,0)}

/* ---------- 보기 방식: 세로 스크롤 / 가로 넘기기 ---------- */
let mode='scroll';
const pages=()=>Array.from(document.querySelectorAll('#pages .page'));

function setMode(m){
  mode=m;
  $('pages').className='pages '+m;
  $('modeScroll').setAttribute('aria-pressed',m==='scroll');
  $('modeSwipe').setAttribute('aria-pressed',m==='swipe');
  $('pager').hidden=(m!=='swipe');
  $('pages').scrollLeft=0;
  updateDots();
  drawChart();
}
function updateDots(){
  const box=$('pages'),n=pages().length;
  const idx=mode==='swipe'?Math.round(box.scrollLeft/Math.max(1,box.clientWidth)):0;
  $('dots').innerHTML=Array.from({length:n},(_,i)=>`<span class="dot${i===idx?' on':''}"></span>`).join('');
  $('prevBtn').disabled=idx<=0;$('nextBtn').disabled=idx>=n-1;
}
function step(dir){const box=$('pages');box.scrollBy({left:dir*box.clientWidth,behavior:'smooth'})}

/* ---------- 이벤트 ---------- */
$('ch135').addEventListener('click',()=>setKind('135'));
$('ch145').addEventListener('click',()=>setKind('145'));
$('calcBtn').addEventListener('click',showResults);
$('backBtn').addEventListener('click',showInput);
$('modeScroll').addEventListener('click',()=>setMode('scroll'));
$('modeSwipe').addEventListener('click',()=>setMode('swipe'));
$('prevBtn').addEventListener('click',()=>step(-1));
$('nextBtn').addEventListener('click',()=>step(1));
$('pages').addEventListener('scroll',updateDots);
if('ResizeObserver' in window)new ResizeObserver(drawChart).observe($('chart'));
window.addEventListener('resize',drawChart);

/* 공유: 결과 요약 문구 (common.js가 호출) */
window.ShareHook=function(){
  const{d,w,b,t}=readInputs();if(!(d>0&&b>0&&t>0))return[];
  return[`추출수율 ${(b*t/d).toFixed(2)}% · Brew Ratio 1 : ${(w/d).toFixed(2)}`,`원두 ${d}g · 물 ${w}g · 추출량 ${b}g · TDS ${t}%`];
};

/* 결과지 이미지: 이미지에 담을 내용 (sheet.js가 그림) */
window.SheetHook=function(){
  const{d,w,b,t}=readInputs();if(!(d>0&&b>0&&t>0))return[];
  const ey=b*t/d;
  return[[{t:'metrics',items:[{label:'추출수율',value:ey.toFixed(2)+'%'},{label:'Brew Ratio',value:'1 : '+(w/d).toFixed(2)},{label:'TDS',value:t.toFixed(2)+'%'}]},
          {t:'lines',lines:[{text:`원두 ${d} g · 물 ${w} g · 추출량 ${b} g`}]}],
         [{t:'chart',title:window.Charts.longTitle(chartKind),svg:window.Charts.make(chartKind,400,window.Charts.height(chartKind,400),ey,t),w:400,h:window.Charts.height(chartKind,400)}]];
};
