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
  document.querySelector('.sheep')?.setAttribute('aria-label',lang==='it'?'Tocca la pecorella':'붉은 양 터치');
  document.title=lang==='ko'?'2027 · 새해 복 많이 받으세요':'2027 · Felice anno nuovo!';
  lines(document.getElementById('heading'),messages[lang].title);
  lines(document.getElementById('message'),copy.slice(1,-1));
  document.getElementById('signature').textContent=copy[copy.length-1];
  document.querySelectorAll('[data-lang]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.lang===lang)));
}
document.querySelectorAll('[data-lang]').forEach(button=>button.addEventListener('click',()=>setLanguage(button.dataset.lang)));
setLanguage(inferLanguage());

// Two transparent sprites, preloaded before the first reaction.
(function initSheepReaction(){
  const button=document.querySelector('.sheep');
  const image=document.querySelector('#sheep-frame');
  if(!button||!image)return;
  const paths=['sheep.png','sheep-surprised.png'];
  const sprites=paths.map(src=>{const img=new Image();img.src=src;return img});
  const ready=Promise.all(sprites.map(img=>img.decode?img.decode():new Promise((resolve,reject)=>{
    if(img.complete){img.naturalWidth?resolve():reject();return}
    img.onload=resolve;img.onerror=reject;
  }))).then(()=>true,()=>false);
  let running=false;
  button.addEventListener('click',async()=>{
    if(running)return;
    running=true;
    if(!await ready){running=false;return}
    button.classList.add('is-reacting');
    const start=performance.now();
    let current=-1;
    function tick(now){
      const elapsed=now-start;
      const frame=elapsed<100?0:elapsed<730?1:0;
      if(frame!==current){image.src=paths[frame];current=frame}
      if(elapsed<960){requestAnimationFrame(tick)}
      else{button.classList.remove('is-reacting');image.src=paths[0];running=false}
    }
    requestAnimationFrame(tick);
  });
})();
