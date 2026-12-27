const messages={
  ko: {
    title:['새해 복','많이 받으세요'],
    default:['사랑하는 가족에게','붉은 양의 해, 따뜻한 기운과 희망이 가득한 새해가 밝았습니다.','우리 가족 모두 건강하고 행복한 한 해를 보내길 바랍니다.','진우 드림'],
    parents:['사랑하는 아버지, 어머니께','늘 건강하시고 웃음이 가득한 한 해를 보내시길 바라요.','언제나 곁에서 응원해 주셔서 감사합니다. 사랑합니다.','아들 진우 올림'],
    love:['사랑하는 나의 아내에게','새해에도 너와 함께 웃고, 새로운 추억을 만들고 싶어.','우리 다시 만날 날을 기다리며, 언제나 사랑해.','진우가'],
    family:['사랑하는 가족 여러분께','새해에도 건강과 행복이 가득하시기를 바랍니다.','늘 따뜻하게 맞아 주셔서 감사합니다. 곧 다시 만나요.','진우 드림']
  },
  it: {
    title:['Buon','Anno!'],
    default:['Alla mia cara famiglia','Che il nuovo anno porti tanta salute, serenità e gioia.','Vi auguro un meraviglioso 2027, ricco di sorrisi e bei momenti.','Con affetto, Jinwoo'],
    parents:['Ai miei cari genitori','Vi auguro un anno pieno di salute e felicità.','Grazie per essermi sempre vicini. Vi voglio bene.','Con amore, vostro figlio Jinwoo'],
    love:['A mia moglie, amore mio','Nel nuovo anno voglio ridere con te e creare tanti nuovi ricordi insieme.','Non vedo l’ora di riabbracciarti. Ti amo, sempre.','Con tutto il mio amore, Jinwoo'],
    family:['Alla mia cara famiglia','Che il nuovo anno vi porti salute, serenità e tanta gioia.','Grazie per avermi accolto con tanto affetto. Spero di rivedervi presto!','Con affetto, Jinwoo']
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
  document.title=lang==='ko'?'2027 · 새해 복 많이 받으세요':'2027 · Buon Anno!';
  document.getElementById('salutation').textContent=copy[0];
  lines(document.getElementById('heading'),messages[lang].title);
  lines(document.getElementById('message'),copy.slice(1,3));
  document.getElementById('signature').textContent=copy[3];
  document.querySelectorAll('[data-lang]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.lang===lang)));
}
document.querySelectorAll('[data-lang]').forEach(button=>button.addEventListener('click',()=>setLanguage(button.dataset.lang)));
setLanguage(inferLanguage());
