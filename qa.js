/* Calculus Fennicus II — questions and answers ("Kysymyksiä ja vastauksia").
 *
 * Data: enc/qa.json.enc (built by tools/qa-build.mjs from nide2/qa/), decrypted with the
 * same key as everything else. Routes (URL hash, survive sign-in like every other link):
 *   #qa                          all topics
 *   #qa=<topic>                  one topic: cover figure, introduction, its questions
 *   #qa=<topic>&q=<question>     one answer: figures, text, links into the book
 *   …&lang=en                    optional: open in English
 * Topic and question ids are stable words, so shared links survive reordering.
 * Every text exists in Finnish and English; the page shows one language at a time.
 */
let A = null;       // helpers from app.js
let data = null;
const L = () => (A.getLang() === 'en' ? 1 : 0);
const T = {
  heading: ['Kysymyksiä ja vastauksia', 'Questions and answers'],
  intro: ['Lukijoiden kysymyksiä kirjasta. Jokaiseen vastataan kuvalla ja lyhyellä tekstillä, ja jokaisella vastauksella on oma linkkinsä.',
    'Readers’ questions about the book. Each one is answered with a picture and a short text, and each answer has its own link.'],
  all: ['Kaikki aiheet', 'All topics'],
  questions: ['Kysymykset', 'Questions'],
  inBook: ['Kirjassa', 'In the book'],
  vol1: ['Nide 1', 'Volume 1'],
  prev: ['Edellinen', 'Previous'], next: ['Seuraava', 'Next'],
  keys: ['Vinkki: nuolinäppäimet ← → vaihtavat kysymystä. Kuvaa klikkaamalla saat kalvot suurina ja voit selata niitä nuolilla.', 'Tip: the arrow keys ← → change the question. Click a figure to see the slides large and browse them with the arrows.'],
  copy: ['Kopioi linkki', 'Copy link'], copied: ['Linkki kopioitu', 'Link copied'],
  back: ['Takaisin kysymyksiin', 'Back to the questions'],
  home: ['Kirjan etusivu', 'Book home'],
  missing: ['Tätä kysymystä ei löytynyt. Se on ehkä nimetty uudelleen.', 'This question was not found. It may have been renamed.'],
  none: ['Kysymyksiä ei ole vielä julkaistu.', 'No questions have been published yet.'],
  part: ['Osa', 'Part'], updated: ['päivitetty', 'updated'],
  enlarge: ['Suurenna kuva', 'Enlarge the picture'], close: ['Sulje', 'Close'],
  note: ['Huomio', 'Note'], count: [' kysymystä', ' questions'],
  ex: ['Esimerkki', 'Example'],
};
const t = (k) => T[k][L()];

export function initQa(helpers) { A = helpers; }

export async function loadQa() {
  if (data) return data;
  try { data = await A.loadQaData(); }
  catch (_) { data = { topics: [] }; }
  return data;
}

export function parseQa(hash) {
  const h = new URLSearchParams(String(hash || '').replace(/^#/, ''));
  if (!h.has('qa')) return null;
  return { topic: h.get('qa') || '', q: h.get('q') || '', lang: h.get('lang') };
}
/* Every Q&A link carries the current language, so the address bar is always a shareable link. */
export const qaHref = (topic, q) => '#qa' + (topic ? '=' + encodeURIComponent(topic) : '') + (q ? '&q=' + encodeURIComponent(q) : '')
  + '&lang=' + (A && A.getLang ? A.getLang() : 'fi');

/* ---------- figures: 1920×1080 slides scaled to their frame ---------- */
const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver((es) => {
  for (const e of es) { const s = e.target.firstChild; if (s) s.style.transform = 'scale(' + e.contentRect.width / 1920 + ')'; }
}) : null;
function figure(topic, i, onOpen) {
  const f = topic.figs[i];
  if (!f) return null;
  const lang = L();
  const html = Array.isArray(f.html) ? f.html[lang] : f.html.replace(/\{(\d+)\}/g, (m, k) => (f.t[k] ? f.t[k][lang] : ''));
  const slide = A.h('div', { class: 'qa-slide' + (f.dark ? ' dark' : '') + (Array.isArray(f.html) ? ' raw' : '') });
  slide.innerHTML = html;
  const frame = A.h('div', { class: 'qa-fig', role: 'button', tabindex: '0', title: t('enlarge'), 'aria-label': t('enlarge') }, slide);
  if (ro) ro.observe(frame); else requestAnimationFrame(() => { slide.style.transform = 'scale(' + frame.clientWidth / 1920 + ')'; });
  if (onOpen) {
    frame.addEventListener('click', () => onOpen(i));
    frame.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen(i); } });
  }
  return frame;
}
/* The whole topic as one deck: cover, then every question's figures in order. */
function deck(tp) {
  const d = [];
  if (tp.cover != null) d.push({ fig: tp.cover, qi: -1 });
  tp.questions.forEach((q, qi) => q.figs.forEach((fig) => d.push({ fig, qi })));
  return d;
}
let lightboxOpen = false;
/* Arrow keys browse the whole deck; closing lands on the question of the slide shown. */
function lightbox(tp, startFig, fromQi) {
  const D = deck(tp);
  let k = Math.max(0, D.findIndex((x) => x.fig === startFig && (x.qi === fromQi || fromQi == null)));
  const box = A.h('div', { class: 'qa-lightbox', role: 'dialog', 'aria-modal': 'true' });
  const close = () => {
    box.remove(); document.removeEventListener('keydown', onKey, true); lightboxOpen = false;
    const qi = D[k].qi;
    if (qi !== fromQi) location.hash = qi < 0 ? qaHref(tp.id) : qaHref(tp.id, tp.questions[qi].id);
  };
  const go = (d) => { const n = k + d; if (n >= 0 && n < D.length) { k = n; show(); } };
  const show = () => {
    box.innerHTML = '';
    const lang = L(), it = D[k];
    const f = figure(tp, it.fig, null);
    f.classList.add('big');
    const cap = it.qi < 0 ? tp.title[lang] : (it.qi + 1) + '. ' + tp.questions[it.qi].q[lang];
    box.append(
      A.h('div', { class: 'qa-lb-bar' },
        A.h('span', { class: 'qa-lb-cap' }, cap),
        A.h('span', { class: 'qa-lb-n' }, (k + 1) + ' / ' + D.length),
        A.h('button', { class: 'btn qa-close', type: 'button', onclick: close }, t('close'))),
      f,
      A.h('div', { class: 'qa-lb-nav' },
        A.h('button', { class: 'btn', type: 'button', disabled: k === 0 ? '' : null, onclick: () => go(-1), 'aria-label': t('prev') }, '← ' + t('prev')),
        A.h('button', { class: 'btn', type: 'button', disabled: k === D.length - 1 ? '' : null, onclick: () => go(1), 'aria-label': t('next') }, t('next') + ' →')));
    fit(f);
  };
  const fit = (f) => {
    const W = innerWidth - 24, H = innerHeight - 140, s = Math.min(W / 1920, H / 1080);
    f.style.width = 1920 * s + 'px';
  };
  const onKey = (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); go(1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); e.stopPropagation(); go(-1); }
  };
  let x0 = null;
  box.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); });
  box.addEventListener('click', (e) => { if (e.target === box) close(); });
  document.addEventListener('keydown', onKey, true);
  lightboxOpen = true;
  document.body.append(box);
  show();
}

/* Page-level arrows: ← / → move between questions (set by the topic and answer views). */
let keyNav = null;
document.addEventListener('keydown', (e) => {
  if (!keyNav || lightboxOpen || document.body.dataset.view !== 'qa') return;
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const tg = e.target;
  if (tg && (tg.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName))) return;
  const href = e.key === 'ArrowRight' ? keyNav.next : e.key === 'ArrowLeft' ? keyNav.prev : null;
  if (href) { e.preventDefault(); location.hash = href; }
});

/* ---------- views ---------- */
function topBar(el, rerender) {
  return A.h('header', { class: 'top' },
    A.h('a', { class: 'brand', href: '#' }, A.h('span', { class: 'mark sm' }, 'CF', A.h('sup', {}, 'II')), A.h('span', { class: 'hide-sm' }, A.title())),
    A.h('nav', { class: 'nav' },
      A.h('a', { href: '#' }, t('home')),
      A.h('a', { href: qaHref() }, t('heading'))),
    A.langSwitch(rerender), A.themeButton());
}
/* Book references: volume 2 opens in this site's reader, volume 1 on its own site. */
const vol1Href = (dest) => A.volume1Url() ? A.volume1Url().replace(/\/?$/, '/') + 'viewer.html#doc=' + (L() ? 'en' : 'fi') + '&dest=' + encodeURIComponent(dest) : null;
const REF_RE = /\b((?:[IVX]+|A)\.\d+(?:\.\d+)?)\b|(?<=\b(?:Part|Parts|part|parts|Osa|osa|Osassa|osassa|osan|osaan|osasta|osissa|osat|Osat)\s)([IVX]+)\b/g;
let links = {};
function refAnchor(text, x) {
  if (x.nide === 1) { const u = vol1Href(x.dest); return u ? A.h('a', { class: 'qa-xref', href: u, target: '_blank', rel: 'noopener', title: t('vol1') }, text) : text; }
  return A.h('a', { class: 'qa-xref', href: A.docHref('kirja', null, x.label) }, text);
}
function linkify(txt) {
  const out = []; let i = 0;
  for (const m of String(txt).matchAll(REF_RE)) {
    const x = links[m[1] || m[2]];
    if (!x) continue;
    out.push(txt.slice(i, m.index), refAnchor(m[0], x)); i = m.index + m[0].length;
  }
  out.push(txt.slice(i));
  return out;
}
function paras(arr) { return arr.map((p) => A.h('p', {}, linkify(p))); }
function refLink(r) {
  const lang = L();
  if (r.nide === 1) {
    return A.h('li', {}, A.h('span', { class: 'ref' }, t('vol1') + ' · ' + r.ref), ' ',
      A.volume1Url() ? A.h('a', { href: (r.dest && vol1Href(r.dest)) || A.volume1Url(), target: '_blank', rel: 'noopener' }, r[lang ? 'en' : 'fi'] + ' ↗') : r[lang ? 'en' : 'fi']);
  }
  const num = r.ex ? r.ex + ', ' + t('ex').toLowerCase() + ' ' + r.ref : r.ref;
  return A.h('li', {}, A.h('span', { class: 'ref' }, num), ' ',
    A.h('a', { href: A.docHref('kirja', null, r.label) }, r[lang ? 'en' : 'fi'] + ' →'));
}

function viewIndex(el, rerender) {
  const lang = L();
  const body = A.h('section', { class: 'section qa' },
    A.h('h1', {}, t('heading')),
    A.h('p', { class: 'muted' }, t('intro')),
    data.topics.length ? A.h('div', { class: 'cards qa-topics' }, data.topics.map((tp) => topicCard(tp, lang))) : A.h('p', {}, t('none')));
  el.append(topBar(el, rerender), body);
}
export function topicCard(tp, lang) {
  return A.h('a', { class: 'card qa-topic', href: qaHref(tp.id) },
    tp.part ? A.h('span', { class: 'kick' }, T.part[lang] + ' ' + tp.part) : null,
    A.h('h3', {}, tp.title[lang]),
    tp.ask ? A.h('p', {}, tp.ask[lang]) : null,
    A.h('p', { class: 'meta' }, tp.questions.length + T.count[lang]),
    A.h('span', { class: 'go' }, (lang ? 'Open' : 'Avaa') + ' →'));
}

function viewTopic(el, tp, rerender) {
  const lang = L();
  const body = A.h('section', { class: 'section qa' },
    A.h('p', { class: 'crumbs' }, A.h('a', { href: qaHref() }, t('heading')), ' / '),
    A.h('h1', {}, tp.title[lang]),
    tp.cover != null ? figure(tp, tp.cover, (i) => lightbox(tp, i, -1)) : null,
    A.h('div', { class: 'qa-text' }, paras(tp.intro[lang])),
    A.h('h2', {}, t('questions')),
    A.h('ol', { class: 'qa-list' }, tp.questions.map((q) => A.h('li', {}, A.h('a', { href: qaHref(tp.id, q.id) }, q.q[lang])))),
    tp.updated ? A.h('p', { class: 'muted small' }, t('updated') + ' ' + fmtDate(tp.updated)) : null,
    A.h('p', { class: 'muted small qa-keys' }, t('keys')));
  el.append(topBar(el, rerender), body);
  keyNav = { prev: null, next: tp.questions[0] ? qaHref(tp.id, tp.questions[0].id) : null };
}
const fmtDate = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s); return m ? `${+m[3]}.${+m[2]}.${m[1]}` : s; };

function viewAnswer(el, tp, qi, rerender) {
  const lang = L();
  const q = tp.questions[qi];
  const prev = tp.questions[qi - 1], next = tp.questions[qi + 1];
  const copyBtn = A.h('button', { class: 'btn', type: 'button' }, '🔗 ' + t('copy'));
  copyBtn.onclick = async () => {
    const url = location.origin + location.pathname + qaHref(tp.id, q.id);
    try { await navigator.clipboard.writeText(url); A.flash(t('copied')); } catch (_) { prompt(t('copy'), url); }
    A.track('qa_copy_link', { topic: tp.id, q: q.id });
  };
  const body = A.h('article', { class: 'section qa qa-answer' },
    A.h('p', { class: 'crumbs' }, A.h('a', { href: qaHref() }, t('heading')), ' / ', A.h('a', { href: qaHref(tp.id) }, tp.title[lang]),
      ' · ', (qi + 1) + ' / ' + tp.questions.length),
    A.h('h1', {}, q.q[lang]),
    q.figs.map((i) => figure(tp, i, (j) => lightbox(tp, j, qi))),
    q.note ? A.h('aside', { class: 'qa-note', role: 'note' }, A.h('b', {}, t('note') + ': '), linkify(q.note[lang])) : null,
    A.h('div', { class: 'qa-text' }, paras(q.a[lang])),
    q.refs.length ? A.h('div', { class: 'qa-refs' }, A.h('h2', {}, t('inBook')), A.h('ul', {}, q.refs.map(refLink))) : null,
    A.h('div', { class: 'qa-actions' }, copyBtn, A.h('a', { class: 'btn', href: qaHref(tp.id) }, t('back'))),
    A.h('nav', { class: 'qa-pager' },
      prev ? A.h('a', { class: 'prev', href: qaHref(tp.id, prev.id) }, A.h('small', {}, '← ' + t('prev')), A.h('span', {}, prev.q[lang])) : A.h('span', {}),
      next ? A.h('a', { class: 'next', href: qaHref(tp.id, next.id) }, A.h('small', {}, t('next') + ' →'), A.h('span', {}, next.q[lang])) : A.h('span', {})),
    A.h('p', { class: 'muted small qa-keys' }, t('keys')));
  el.append(topBar(el, rerender), body);
  document.title = q.q[lang] + ' — ' + A.title();
  keyNav = { prev: prev ? qaHref(tp.id, prev.id) : qaHref(tp.id), next: next ? qaHref(tp.id, next.id) : null };
}

export async function renderQa(el, route) {
  await loadQa();
  if (route.lang === 'en' || route.lang === 'fi') A.setLang(route.lang);
  const rerender = () => renderQa(el, Object.assign({}, route, { lang: null }));
  el.innerHTML = '';
  document.title = t('heading') + ' — ' + A.title();
  const tp = route.topic ? data.topics.find((x) => x.id === route.topic) : null;
  keyNav = null;
  links = (tp && tp.links) || {};
  if (!route.topic) viewIndex(el, rerender);
  else if (!tp) { viewIndex(el, rerender); el.querySelector('.qa').prepend(A.h('p', { class: 'qa-note' }, t('missing'))); }
  else if (!route.q) viewTopic(el, tp, rerender);
  else {
    const qi = tp.questions.findIndex((x) => x.id === route.q);
    if (qi < 0) { viewTopic(el, tp, rerender); el.querySelector('.qa').prepend(A.h('p', { class: 'qa-note' }, t('missing'))); }
    else viewAnswer(el, tp, qi, rerender);
  }
  // Canonical address: what is shown, in the language shown (no new history entry).
  const qOk = tp && route.q && tp.questions.some((x) => x.id === route.q);
  const canon = qaHref(tp ? tp.id : null, qOk ? route.q : null);
  if (location.hash !== canon) history.replaceState(history.state, '', location.pathname + location.search + canon);
  window.scrollTo(0, 0);
  A.track('qa_view', { topic: route.topic || '', q: route.q || '' });
}
