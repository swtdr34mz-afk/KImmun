'use strict';
// KImmun – Lern-App gegen KI-Tricks. Keine Daten verlassen das Gerät.
const LANGS = { de: 'Deutsch', en: 'English', es: 'Español', fr: 'Français', it: 'Italiano', pt: 'Português', nl: 'Nederlands', pl: 'Polski', tr: 'Türkçe', uk: 'Українська', ru: 'Русский', ar: 'العربية' };
const RTL = ['ar'];
const LEVELS = [0, 30, 80, 150, 220];
const $ = (s) => document.querySelector(s);
const app = $('#app');

let T = {};
let S = load();
let view = { name: 'home' };

function load() {
  try { return JSON.parse(localStorage.getItem('kimmun')) || {}; } catch (e) { return {}; }
}
function save() {
  try { localStorage.setItem('kimmun', JSON.stringify(S)); } catch (e) { /* privat-Modus */ }
}
S.done = S.done || {}; S.tasks = S.tasks || {}; S.points = S.points || 0;

function pickLang() {
  if (S.lang && LANGS[S.lang]) return S.lang;
  const nav = (navigator.language || 'en').slice(0, 2);
  return LANGS[nav] ? nav : 'en';
}

async function setLang(l) {
  S.lang = l; save();
  T = await (await fetch('lang/' + l + '.json')).json();
  document.documentElement.lang = l;
  document.documentElement.dir = RTL.includes(l) ? 'rtl' : 'ltr';
  render();
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shareUrl = () => location.origin + location.pathname;
function addPoints(n) { S.points += n; save(); }
function levelIndex() { let i = 0; LEVELS.forEach((v, k) => { if (S.points >= v) i = k; }); return i; }

// ---------- Vorlesen ----------
function speak(text) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = S.lang;
  u.rate = 0.92;
  speechSynthesis.speak(u);
}
function readBtn(text) {
  if (!('speechSynthesis' in window)) return '';
  return `<button class="btn ghost" data-read="${esc(text)}">🔊 ${T.readAloud}</button>`;
}

// ---------- Ansichten ----------
function header() {
  const opts = Object.entries(LANGS).map(([k, v]) => `<option value="${k}" ${k === S.lang ? 'selected' : ''}>${v}</option>`).join('');
  return `<div class="top">
    <h1><span class="ki">KI</span>mmun</h1>
    <div class="tools">
      <button class="btn ghost" data-act="big" aria-pressed="${!!S.big}">Aa ${T.bigText}</button>
      <button class="btn ghost" data-act="qr">▦ ${T.qrButton}</button>
      <select aria-label="${T.language}" data-act="lang">${opts}</select>
    </div></div>
    <p class="muted">${T.tagline}</p>`;
}

function home() {
  const li = levelIndex();
  const next = LEVELS[li + 1];
  const pct = next ? Math.round(((S.points - LEVELS[li]) / (next - LEVELS[li])) * 100) : 100;
  const scoreText = S.score == null ? T.scoreNone : (S.score < 70 ? T.scoreWeak : T.scoreGood);
  const chaps = T.chapterList.map((c) => {
    const st = S.done[c.id] ? `<span class="tag" style="color:var(--green)">${T.statusDone}</span>` : `<span class="tag" style="color:var(--cyan)">${T.statusNew}</span>`;
    return `<button class="btn" data-chap="${c.id}"><span class="chap"><span>${esc(c.name)}</span>${st}</span></button>`;
  }).join('');
  const word = T.codeWords[Math.floor(Math.random() * T.codeWords.length)];
  return `${header()}
  <section class="card accent">
    ${S.score == null ? '' : `<p>${T.scoreTitle}</p><p class="score">${S.score} %</p><p>${T.scoreSuffix}</p>`}
    <p>${scoreText}</p>
    <button class="btn primary" data-act="check">${S.score == null ? T.startCheck : T.redoCheck}</button>
    ${S.lastAnswers && S.lastAnswers.length === T.quiz.length ? `<button class="btn" data-act="review">${T.seeReview}</button>` : ''}
  </section>
  <section class="card">
    <p class="label">🛡 ${T.shield}</p>
    <p><b>${T.level} ${li + 1}: ${T.levelNames[li]}</b> · ${S.points} ${T.points}</p>
    <div class="bar"><i style="width:${pct}%"></i></div>
  </section>
  <p class="label">${T.chapters}</p>
  ${chaps}
  <section class="share">
    <p class="label">${T.shareTitle}</p>
    <p class="big-q">${T.shareFact}</p>
    <button class="btn" data-act="share" style="background:#041016;color:#fff;border:0;text-align:center">${T.shareButton}</button>
  </section>
  <section class="card">
    <p class="label">${T.codeTitle}</p>
    <p>${T.codeText}</p>
    <p class="muted small">${T.codeIdea}:</p>
    <p class="big-q" id="word">${esc(word)}</p>
    <button class="btn ghost" data-act="word">↻ ${T.codeNew}</button>
    <p class="muted small">${T.codeNote}</p>
  </section>
  <p class="muted small" style="text-align:center">${T.footer}</p>`;
}

// Auswertung: jede riskante Antwort mit Begründung und besserem Weg
function review() {
  const ans = S.lastAnswers || [];
  if (ans.length !== T.quiz.length) { view = { name: 'home' }; return home(); }
  const items = T.quiz.map((q, i) => ({ q, bad: ans[i] }));
  const risky = items.filter((x) => x.bad);
  const good = items.filter((x) => !x.bad);
  const riskCards = risky.map(({ q }, n) => {
    const said = q.bad === 'yes' ? T.yes : T.no;
    const chap = q.ch ? T.chapterList.find((c) => c.id === q.ch) : null;
    return `<section class="card pop">
      <p class="label">${n + 1} / ${risky.length}</p>
      <p class="big-q">${esc(q.q)}</p>
      <p class="muted small">${T.yourAnswer}: <b>${said}</b></p>
      <div class="fb bad"><p class="label" style="color:var(--red)">${T.whyBad}</p><p>${esc(q.why)}</p></div>
      <div class="fb ok"><p class="label" style="color:var(--green)">${T.doInstead}</p><p>${esc(q.fix)}</p></div>
      ${readBtn(q.q + ' ' + T.whyBad + ': ' + q.why + ' ' + T.doInstead + ': ' + q.fix)}
      ${chap ? `<button class="btn" data-chap="${chap.id}">${esc(chap.name)} <span class="arr">→</span></button>` : ''}
    </section>`;
  }).join('');
  const goodList = good.map(({ q }) => `<li>${esc(q.q)}</li>`).join('');
  return `<h2>${T.reviewTitle}</h2>
  <section class="card accent"><p>${T.scoreTitle}</p><p class="score">${S.score} %</p><p>${T.scoreSuffix}</p><p>${T.reviewIntro}</p></section>
  ${risky.length ? `<p class="label">${T.riskTitle} (${risky.length})</p>${riskCards}` : ''}
  ${good.length ? `<section class="card"><p class="label">${T.goodTitle} (${good.length})</p><ul class="todo">${goodList}</ul></section>` : ''}
  <button class="btn primary" data-act="share">${T.shareButton}</button>
  <button class="btn" data-act="home"><span class="arr">←</span> ${T.toHome}</button>`;
}

function check() {
  const i = view.i;
  if (i >= T.quiz.length) {
    const bad = view.answers.filter(Boolean).length;
    S.score = Math.round(((T.quiz.length - bad) / T.quiz.length) * 100);
    if (!S.checked) { addPoints(20); S.checked = true; }
    S.lastAnswers = view.answers;
    save(); view = { name: 'review' }; return review();
  }
  const q = T.quiz[i];
  return `<p class="label">${T.question} ${i + 1} / ${T.quiz.length}</p>
  <div class="bar"><i style="width:${(i / T.quiz.length) * 100}%"></i></div>
  <section class="card pop"><p class="big-q">${esc(q.q)}</p>${readBtn(q.q)}</section>
  <div class="row"><button class="btn primary" data-ans="yes">${T.yes}</button><button class="btn primary" data-ans="no">${T.no}</button></div>
  <button class="btn ghost" data-act="home"><span class="arr">←</span> ${T.back}</button>`;
}

function chapter() {
  const c = T.chapterList.find((x) => x.id === view.id);
  const steps = c.cards.length + 2; // Geschichte + Karten + Aufgabe
  const s = view.step;
  const prog = `<p class="label">${esc(c.name)} · ${s + 1} / ${steps}</p><div class="bar"><i style="width:${((s + 1) / steps) * 100}%"></i></div>`;
  if (s === 0) {
    const st = c.story;
    let fb = '';
    if (view.pick != null) {
      const o = st.opts[view.pick];
      fb = `<div class="fb ${o.ok ? 'ok' : 'bad'} pop">${esc(o.fb)}</div>${readBtn(o.fb)}
      <button class="btn primary" data-step="1">${T.next} <span class="arr">→</span></button>`;
    } else {
      fb = st.opts.map((o, k) => `<button class="btn" data-pick="${k}">${esc(o.a)}</button>`).join('');
    }
    return `${prog}<section class="card pop"><p class="label">${T.whatWouldYouDo}</p>
      <p class="big-q">${esc(st.text)}</p><p><b>${esc(st.q)}</b></p>${readBtn(st.text + ' ' + st.q)}</section>${fb}
      <button class="btn ghost" data-act="home"><span class="arr">←</span> ${T.back}</button>`;
  }
  if (s <= c.cards.length) {
    const k = c.cards[s - 1];
    const meter = [1, 2, 3].map((n) => `<i class="${n <= k.real ? 'on' : ''}"></i>`).join('');
    const speakText = `${k.t}. ${k.danger} ${T.fromToday}: ${k.todo.join('. ')}.`;
    return `${prog}<section class="card pop">
      <h2>${esc(k.t)}</h2>${readBtn(speakText)}
      <p class="label">${T.danger}</p><p>${esc(k.danger)}</p>
      <p class="label">${T.howReal}</p><div class="meter">${meter}</div><p class="muted small">${T['real' + k.real]}</p>
      <div class="card accent"><p class="label">${T.fromToday}</p><ul class="todo">${k.todo.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>
      <p class="muted small">${T.source}: <a href="${esc(k.src.url)}" target="_blank" rel="noopener">${esc(k.src.name)}</a></p>
    </section>
    <div class="row"><button class="btn" data-step="${s - 1}"><span class="arr">←</span> ${T.back}</button><button class="btn primary" data-step="${s + 1}">${T.next} <span class="arr">→</span></button></div>`;
  }
  const done = !!S.tasks[c.id];
  return `${prog}<section class="card accent pop"><p class="label">💪 ${T.doItNow}</p>
    <p class="big-q">${esc(c.task)}</p>${readBtn(c.task)}
    <button class="btn primary" data-act="task" ${done ? 'disabled' : ''}>${done ? '✓ ' + T.taskDone : T.taskDone}</button></section>
    <div class="row"><button class="btn" data-step="${s - 1}"><span class="arr">←</span> ${T.back}</button><button class="btn primary" data-act="finish">${T.finish}</button></div>`;
}

function render() {
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  document.documentElement.classList.toggle('big', !!S.big);
  app.innerHTML = view.name === 'check' ? check() : view.name === 'chapter' ? chapter() : view.name === 'review' ? review() : home();
  window.scrollTo(0, 0);
}

// ---------- Teilen & QR ----------
async function share() {
  const text = S.score == null ? T.shareTextNoScore : T.shareText.replace('{score}', S.score);
  if (navigator.share) {
    try { await navigator.share({ title: 'KImmun', text, url: shareUrl() }); } catch (e) { /* abgebrochen */ }
  } else {
    window.open('https://wa.me/?text=' + encodeURIComponent(text + ' ' + shareUrl()), '_blank', 'noopener');
  }
}
function showQr() {
  const q = qrcode(0, 'M'); q.addData(shareUrl()); q.make();
  $('#qrCode').innerHTML = q.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
  $('#qrTitle').textContent = T.qrTitle; $('#qrText').textContent = T.qrText; $('#qrClose').textContent = T.close;
  $('#qr').showModal();
}
$('#qrClose').onclick = () => $('#qr').close();

// ---------- Klicks ----------
app.addEventListener('change', (e) => { if (e.target.dataset.act === 'lang') setLang(e.target.value); });
app.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.read != null) return b.dataset.speaking ? (speechSynthesis.cancel(), delete b.dataset.speaking) : (speak(d.read), b.dataset.speaking = 1);
  if (d.chap) { view = { name: 'chapter', id: d.chap, step: 0, pick: null }; return render(); }
  if (d.ans) { view.answers.push(T.quiz[view.i].bad === d.ans); view.i++; return render(); }
  if (d.pick != null) {
    view.pick = +d.pick;
    const c = T.chapterList.find((x) => x.id === view.id);
    const key = 'story_' + view.id;
    if (!S.done[key]) { addPoints(c.story.opts[view.pick].ok ? 10 : 5); S.done[key] = 1; save(); }
    return render();
  }
  if (d.step != null) {
    view.step = +d.step;
    const key = 'card_' + view.id + '_' + view.step;
    if (view.step > 0 && !S.done[key]) { addPoints(5); S.done[key] = 1; save(); }
    return render();
  }
  switch (d.act) {
    case 'check': view = { name: 'check', i: 0, answers: [] }; return render();
    case 'home': view = { name: 'home' }; return render();
    case 'review': view = { name: 'review' }; return render();
    case 'big': S.big = !S.big; save(); return render();
    case 'qr': return showQr();
    case 'share': return share();
    case 'word': $('#word').textContent = T.codeWords[Math.floor(Math.random() * T.codeWords.length)]; return;
    case 'task': if (!S.tasks[view.id]) { S.tasks[view.id] = 1; addPoints(20); } return render();
    case 'finish': S.done[view.id] = 1; save(); view = { name: 'home' }; return render();
  }
});

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
setLang(pickLang());
