const ui = 'name role intro explore projects all apps engineering learning language auto theme dark light source preview release visit research guide back commit downloads mock interface privacy next nc local notes warning'.split(' ');
const projectNames = [
  'Local Account Manager', 'ScanWorkshop', 'TelePulse OSS', 'ZhiXu AI Museum',
  'ChronoBridge', 'Colab GPU Guardian', 'ClipNest', 'AI Privacy Switches', 'SOMA', 'Dual Quotient Manual'
];
const localized = {
  'zh-CN': {0:'本地账号管理器', 1:'扫描工坊', 3:'知序 AI 科技馆', 7:'AI 隐私开关', 9:'双商训练手册'},
  'zh-TW': {0:'本機帳號管理器', 1:'掃描工坊', 3:'知序 AI 科技館', 7:'AI 隱私設定', 9:'雙商訓練手冊'},
  ja: {0:'ローカルアカウント管理', 3:'知序 AI 科学館', 7:'AI プライバシー設定', 9:'思考と感情のトレーニング'}
};
const stacks = ['Flutter · Argon2id','Rust · PP-OCRv5','Rust · Tauri','JavaScript · HTML','Rust · C++','Python · vLLM','Web · Android','HTML · Office','WebGL · Three.js','TypeScript · Next.js'];
const statusKeys = ['source','nc','source','visit','research','source','preview','guide','local','release'];
const categories = ['apps','apps','apps','learning','engineering','engineering','engineering','learning','learning','learning'];
const icons = {
  arrow:'M4 12h16m-7-7 7 7-7 7', down:'M12 4v16m-7-7 7 7 7-7', out:'M5 19 19 5M6 5h13v13',
  left:'M20 12H4m7-7-7 7 7 7', globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2q-9 10 0 20 9-10 0-20Z',
  auto:'M3 4h18v13H3ZM8 21h8m-4-4v4', dark:'M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z',
  light:'M17 12a5 5 0 1 0-10 0 5 5 0 1 0 10 0ZM12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
  chevron:'m6 9 6 6 6-6', code:'m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16'
};
const svg = id => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[id]}"/></svg>`;
const root = document.body.dataset.root;
const index = Number(document.body.dataset.project);
const file = location.protocol === 'file:' ? 'index.html' : '';
const home = 'https://github.com/CrazySop';
const displayName = 'CrazySo';
const pref = (key, value) => {
  try {
    if (value === undefined) return localStorage.getItem(`cs-v3-${key}`);
    if (value === 'auto') localStorage.removeItem(`cs-v3-${key}`);
    else localStorage.setItem(`cs-v3-${key}`,value);
  } catch { return null; }
};
function resolveLanguage(candidates) {
  for (const tag of candidates) {
    if (!tag) continue;
    try {
      const {language,script,region} = new Intl.Locale(tag.replaceAll('_','-'));
      if (language === 'zh') {
        const traditional = script ? script === 'Hant' : ['TW','HK','MO'].includes(region);
        return traditional ? 'zh-TW' : 'zh-CN';
      }
      if (Object.hasOwn(locales,language)) return language;
    } catch { /* Ignore an invalid language tag in a shared link. */ }
  }
  return 'en';
}
const query = new URLSearchParams(location.search);
let manual = pref('lang');
if (!Object.hasOwn(locales,manual)) manual=null;
let lang = resolveLanguage([manual,query.get('lang'),...navigator.languages,navigator.language]);
let theme = pref('theme') || 'auto';
if (!['auto','dark','light'].includes(theme)) theme='auto';
const lightMode = matchMedia('(prefers-color-scheme:light)');
function applyTheme() {
  document.documentElement.dataset.theme=theme==='auto'?(lightMode.matches?'light':'dark'):theme;
}
lightMode.addEventListener('change',applyTheme);
const escapeText = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
let filter = 'all';
const t = key => locales[lang][0].split('|')[ui.indexOf(key)];
const nameOf = i => localized[lang]?.[i] || projectNames[i];
const notes = i => locales[lang][i+1].split('|');
const route = i => root+(i<0?'':`projects/${catalog[i].slug}/`)+file+(query.has('lang')||manual?'?lang='+lang:'');
const button = (url,label,kind='out',type='') => `<a class="btn ${type}" href="${url}">${label} ${svg(kind)}</a>`;
function switcher(key,icon,current,items) {
  return `<label class="picker" title="${t(key)}">${svg(icon)}<span>${current}</span>${svg('chevron')}
    <select id="${key}" aria-label="${t(key)}">${items.map(([value,label,selected]) =>
      `<option value="${value}" ${selected?'selected':''}>${label}</option>`).join('')}</select></label>`;
}
function header(){
  const languages = Object.entries(locales).map(([k,v])=>[k,v[0].split('|')[0],manual===k]);
  const modes = ['auto','dark','light'].map(m=>[m,t(m),m===theme]);
  return `<header><nav class="wrap"><a class="logo" href="${route(-1)}"><img width="35" height="35" src="${root}art/mark.svg" alt="">${displayName}</a>
    <div class="controls"><a class="github" href="${home}">GitHub ${svg('out')}</a>
    ${switcher('language','globe',t('name'),[['auto',`${t('auto')} · ${t('name')}`,!manual],...languages])}
    ${switcher('theme',theme,t(theme),modes)}</div></nav></header>`;
}
function card(p,i) {
  return `<a class="tile" href="${route(i)}">
    <div class="art"><img src="${root}art/${i}.webp" alt="" width="820" height="430" ${i>3?'loading="lazy"':''}><small>${String(i+1).padStart(2,'0')}</small></div>
    <div class="info"><h3>${nameOf(i)}${svg('out')}</h3><p>${notes(i)[0]}</p>
    <div class="tags">${stacks[i].split(' · ').map(x=>`<span>${x}</span>`).join('')}</div></div></a>`;
}
function collection(){
  const buttons=['all','apps','engineering','learning'].map(c=>`<button data-filter="${c}" aria-pressed="${filter===c}">${t(c)}</button>`).join('');
  const museum = catalog.findIndex(p=>p.slug==='zhixu-ai-museum');
  const intro = escapeText(t('intro')).replace(/\[([^\]]+)\]/,`<a href="${route(museum)}">$1</a>`);
  return `<main class="wrap"><section class="hero"><div class="hero-art" aria-hidden="true"></div>
    <div class="pitch"><h1><span class="role">${t('role')}</span> <span class="signature">${displayName}</span></h1>
    <p>${intro}</p>${button('#projects',t('explore'),'down','primary')}${button(home,'GitHub')}</div></section>
    <section id="projects"><div class="toolbar"><h2>${t('projects')} <sup id="count">10</sup></h2><div class="filters">${buttons}</div></div>
    <div id="tiles"></div></section></main>`;
}
function project(i) {
  const p=catalog[i], [description,note]=notes(i);
  const repo=`${home}/${p.slug}`;
  const pages=`https://xialuyu5-oss.github.io/${p.slug}/`;
  const siteLang=lang.startsWith('zh')?'zh':lang==='ja'?'ja':'en';
  const urls={3:pages,7:pages+(siteLang==='zh'?'':`index-${siteLang}.html`),9:pages+(siteLang==='zh'?'':`${siteLang}/`)};
  const state=p.release?(p.release.preview?'preview':'release'):statusKeys[i];
  const downloads=p.release?.assets.map(a=>`<a class="asset" href="${escapeText(a.url)}">${escapeText(a.name)}${svg('down')}</a>`).join('');
  const advisory=i===1?button(`${repo}/blob/main/docs/security/advisory-2026-001-crop-text-layer.md`,t('warning')):'';
  return `<main class="wrap detail"><a class="back" href="${route(-1)}#projects">${svg('left')}${t('back')}</a>
    <section class="split"><div><div class="eyebrow">${t(categories[i])} / ${t(state)} ${p.release?.tag||''}</div>
    <h1>${nameOf(i)}</h1><p>${description}</p><div class="meta">${stacks[i]}<br>${t('commit')} · ${new Intl.DateTimeFormat(lang,{dateStyle:'medium'}).format(new Date(p.date))}</div>
    ${urls[i]?button(urls[i],t('visit'),'out','primary'):''}${button(repo,t('source'),'code',urls[i]?'':'primary')}
    ${p.release?button(escapeText(p.release.url),t(state)+' '+p.release.tag):''}</div><img class="cover" src="${root}art/${i}.webp" alt=""></section>
    <div class="content"><h2>${t('notes')}</h2><p>${note}</p>${advisory}
    ${downloads?`<h2>${t('downloads')}</h2>${downloads}`:''}
    ${[1,2,3,6,8,9].includes(i)?`<h2>${t(i===1?'mock':'interface')}</h2><a href="${root}art/view-${i}.webp"><img class="shot" alt="${nameOf(i)}" src="${root}art/view-${i}.webp"></a>`:''}
    <a class="next" href="${route((i+1)%10)}">${t('next')} · ${nameOf((i+1)%10)} ${svg('arrow')}</a></div></main>`;
}
function updateFilter() {
  document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===filter));
  const cards=catalog.map((p,i)=>filter==='all'||categories[i]===filter?card(p,i):'').filter(Boolean);
  document.querySelector('#count').textContent=String(cards.length).padStart(2,'0');
  document.querySelector('#tiles').innerHTML=cards.join('');
}
function render() {
  document.documentElement.lang=lang;
  applyTheme();
  document.title=(index<0?t('projects'):nameOf(index))+' · '+displayName;
  document.body.innerHTML=header()+(index<0?collection():project(index))+
    `<footer class="wrap"><span>© ${displayName}</span><span>${t('privacy')}</span></footer>`;
  if (index<0) updateFilter();
}
document.addEventListener('change',e=>{
  if(e.target.id==='language'){
    const value=e.target.value;
    manual=value==='auto'?null:value;
    pref('lang',value);
    query.delete('lang');
    lang=resolveLanguage([manual,...navigator.languages,navigator.language]);
    if (!file) history.replaceState(null,'',location.pathname+location.hash);
  } else if(e.target.id==='theme'){
    theme=e.target.value;
    pref('theme',theme);
  } else return;
  const id=e.target.id;
  render();
  document.getElementById(id).focus({preventScroll:true});
});
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-filter]');
  if(button){filter=button.dataset.filter;updateFilter();}
});
render();
