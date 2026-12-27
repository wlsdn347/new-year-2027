// Try the KakaoTalk external-browser scheme once, without blocking the card.
(function openInDefaultBrowser() {
  const ua = navigator.userAgent || '';
  if (!/KAKAOTALK/i.test(ua) || !/Android|iPhone|iPad|iPod/i.test(ua)) return;
  if (location.protocol !== 'https:') return;
  const target = new URL(location.href);
  if (target.searchParams.get('ext') === '1') return;
  try {
    const key = 'new-year-external:' + target.pathname + target.search;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, '1');
  } catch (_) { /* The URL marker still protects the redirected page. */ }
  target.searchParams.set('ext', '1');
  try {
    location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(target.href);
  } catch (_) { /* The greeting remains usable in KakaoTalk. */ }
})();

const messages={
  ko: {
    title:['새해 복','많이 받으세요'],
    default:['사랑하는 가족에게','붉은 양의 해가 밝았습니다.','새해에는 건강과 행복이 가득하고','모든 소망이 이루어지길 바랍니다.','이진우 드림'],
    parents:['사랑하는 아버지, 어머니께','새해에도 늘 건강하시고','웃음과 행복이 가득하길 바랍니다.','언제나 감사하고 사랑합니다.','아들 진우 올림'],
    love:['사랑하는 나의 아내에게','새해에도 너와 함께 웃고','아름다운 추억을 만들어 가고 싶어.','언제나 사랑해.','진우가'],
    family:['사랑하는 가족 여러분께','새해에도 건강과 행복이 가득하고','모든 소망이 이루어지길 바랍니다.','늘 따뜻하게 맞아 주셔서 감사합니다.','이진우 드림']
  },
  it: {
    title:['Felice','anno nuovo!'],
    default:['Alla mia cara famiglia','Che il nuovo anno porti','salute, gioia e serenità','e realizzi ogni vostro desiderio.','Con affetto, Jinwoo'],
    parents:['Ai miei cari genitori','Vi auguro salute e felicità','e un anno ricco di sorrisi.','Grazie di tutto. Vi voglio bene.','Con amore, vostro figlio Jinwoo'],
    love:['A mia moglie, amore mio','Nel nuovo anno voglio ridere con te','e creare nuovi ricordi insieme.','Ti amo, sempre.','Con tutto il mio amore, Jinwoo'],
    family:['Alla mia cara famiglia','Vi auguro salute, gioia e serenità.','Grazie per il vostro affetto.','Spero di rivedervi presto!','Con affetto, Jinwoo']
  }
};
const params=new URLSearchParams(location.search);
const audience=['parents','love','family'].includes(params.get('to'))?params.get('to'):'default';
function inferLanguage(){
  if(['ko','it'].includes(params.get('lang'))) return params.get('lang');
  const timeZone=Intl.DateTimeFormat().resolvedOptions().timeZone;
  if(timeZone==='Europe/Rome') return 'it';
  if(timeZone==='Asia/Seoul') return 'ko';
  const available=navigator.languages||[navigator.language];
  for(const lang of available){if(lang.startsWith('it'))return 'it';if(lang.startsWith('ko'))return 'ko'}
  return audience==='love'||audience==='family'?'it':'ko';
}
function lines(node,values){node.replaceChildren();values.forEach((s,i)=>{if(i)node.append(document.createElement('br'));node.append(document.createTextNode(s))})}
function setLanguage(lang){
  const copy=messages[lang][audience];
  document.documentElement.lang=lang;
  document.querySelector('.sheep')?.setAttribute('aria-label',lang==='it'?'Tocca la pecorella':'양 터치');
  document.title=lang==='ko'?'2027 · 새해 복 많이 받으세요':'2027 · Felice anno nuovo!';
  lines(document.getElementById('heading'),messages[lang].title);
  lines(document.getElementById('message'),copy.slice(1,-1));
  document.getElementById('signature').textContent=copy[copy.length-1];
  document.querySelectorAll('[data-lang]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.lang===lang)));
}
document.querySelectorAll('[data-lang]').forEach(button=>button.addEventListener('click',()=>setLanguage(button.dataset.lang)));
setLanguage(inferLanguage());

// Two preloaded expression frames per skin.
(function initSheepReaction(){
  const button=document.querySelector('.sheep');
  if(!button)return;
  const EASTER_EGG_TAPS=27; // Hidden New Year Easter egg.
  let tapCount=0;
  let unlockRequested=false;
  let devilLoaded=false;
  let transformed=false;
  let lastTouchAt=-Infinity;
  function preloadSprites(sprites){
    if(sprites.length!==2)return Promise.resolve(false);
    return Promise.all(Array.from(sprites).map(img=>new Promise((resolve,reject)=>{
    if(img.complete){img.naturalWidth?resolve():reject();return}
    img.addEventListener('load',resolve,{once:true});
    img.addEventListener('error',reject,{once:true});
  }).then(()=>img.decode?img.decode().catch(()=>{}):undefined))).then(()=>true,()=>false);
  }
  const ready=preloadSprites(button.querySelectorAll('.sheep-red'));
  const devilReady=preloadSprites(button.querySelectorAll('.sheep-devil-normal,.sheep-devil-surprised'));
  let running=false;
  devilReady.then(loaded=>{
    devilLoaded=loaded;
    if(loaded&&unlockRequested&&!transformed&&!running)react();
  });
  function handleTap(){
    tapCount++;
    if(tapCount>=EASTER_EGG_TAPS)unlockRequested=true;
    react();
  }
  async function react(){
    if(running)return;
    running=true;
    if(!await ready){running=false;return}
    button.classList.add('is-reacting');
    const start=performance.now();
    let current=-1;
    let surprisedSince=0;
    let dissolveStartedAt=null;
    function tick(now){
      const elapsed=now-start;
      const frame=elapsed<100?0:elapsed<730?1:0;
      if(frame!==current){
        button.classList.toggle('is-surprised',frame===1);
        if(frame===1)surprisedSince=now;
        current=frame;
      }
      // Keep red frame 2 opaque until devil frame 2 has fully faded in.
      if(frame===1&&now-surprisedSince>=100&&elapsed<=480&&unlockRequested&&devilLoaded&&!transformed){
        button.classList.add('is-devil');
        dissolveStartedAt=now;
        transformed=true;
      }
      if(dissolveStartedAt!==null&&now-dissolveStartedAt>=180){
        button.classList.add('is-devil-settled');
        dissolveStartedAt=null;
      }
      if(elapsed<960){requestAnimationFrame(tick)}
      else{
        if(transformed)button.classList.add('is-devil-settled');
        button.classList.remove('is-reacting','is-surprised');
        running=false;
        // If the threshold was reached during recovery, use the next surprised phase.
        if(unlockRequested&&devilLoaded&&!transformed)react();
      }
    }
    requestAnimationFrame(tick);
  }
  button.addEventListener('click',event=>{
    // Native touchend can be followed by a synthetic click: count it once.
    if(event.detail!==0&&performance.now()-lastTouchAt<700)return;
    handleTap();
  });
  // Honor real touch taps independently of synthetic click and CSS hit testing.
  const card=button.closest('.card');
  let touchStart=null;
  function insideSheep(x,y){
    const r=button.getBoundingClientRect();
    return x>=r.left+r.width*.21&&x<=r.right-r.width*.21&&
      y>=r.top+r.height*.54&&y<=r.bottom;
  }
  card.addEventListener('touchstart',event=>{
    const t=event.changedTouches[0];
    touchStart=event.touches.length===1&&t&&insideSheep(t.clientX,t.clientY)&&!event.target.closest('.languages')
      ?{id:t.identifier,x:t.clientX,y:t.clientY}:null;
  },{capture:true,passive:true});
  card.addEventListener('touchend',event=>{
    const start=touchStart;touchStart=null;
    if(!start)return;
    const t=Array.from(event.changedTouches).find(t=>t.identifier===start.id);
    if(t&&Math.hypot(t.clientX-start.x,t.clientY-start.y)<=16&&insideSheep(t.clientX,t.clientY)){
      lastTouchAt=performance.now();
      handleTap();
    }
  },{capture:true,passive:true});
  card.addEventListener('touchcancel',()=>{touchStart=null},{capture:true,passive:true});
})();
