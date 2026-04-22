/* ── Config: swap this URL when MongoDB backend is ready ────── */
const API_URL = 'http://localhost:3000/api';

/* ── State ─────────────────────────────────────────────────── */
let logs = JSON.parse(localStorage.getItem('ritesh_logs') || '[]');

/* ── On Page Load ───────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {

  /* Custom Cursor */
  const cursor = document.getElementById('cursor');
  const ring   = document.getElementById('cursor-ring');
  document.addEventListener('mousemove', e => {
    cursor.style.left = e.clientX + 'px';
    cursor.style.top  = e.clientY + 'px';
    ring.style.left   = e.clientX + 'px';
    ring.style.top    = e.clientY + 'px';
  });
  document.querySelectorAll('a,button,label').forEach(el => {
    el.addEventListener('mouseenter', () => { cursor.style.transform = 'translate(-50%,-50%) scale(2.5)'; });
    el.addEventListener('mouseleave', () => { cursor.style.transform = 'translate(-50%,-50%) scale(1)'; });
  });

  /* Scroll Reveal */
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

  /* Photo Upload */
  const savedPhoto = localStorage.getItem('ritesh_photo');
  if (savedPhoto) applyPhoto(savedPhoto);

  const photoInput = document.getElementById('photo-upload-input');
  if (photoInput) {
    photoInput.addEventListener('change', function () {
      const file = this.files[0];
      if (!file) return;
      if (file.size > 5 * 1024 * 1024) { toast('⚠ Photo must be under 5MB', false); return; }
      const reader = new FileReader();
      reader.onload = e => {
        localStorage.setItem('ritesh_photo', e.target.result);
        applyPhoto(e.target.result);
        toast('✦ Photo updated!', true);
      };
      reader.readAsDataURL(file);
    });
  }

  render();
});

/* ── Apply Photo ────────────────────────────────────────────── */
function applyPhoto(src) {
  /* Hero photo */
  const img         = document.getElementById('profile-img');
  const placeholder = document.getElementById('photo-placeholder');
  if (img) { img.src = src; img.style.display = 'block'; }
  if (placeholder) placeholder.style.display = 'none';

  /* About card photo — replaces the RB initials circle */
  const apWrap = document.querySelector('.ap-img-wrap');
  if (apWrap) {
    const existing = apWrap.querySelector('.ap-photo-img');
    if (!existing) {
      const apImg = document.createElement('img');
      apImg.className = 'ap-photo-img';
      apImg.src = src;
      apImg.style.cssText = 'width:70px;height:70px;border-radius:50%;object-fit:cover;border:2px solid var(--lime);';
      const initials = apWrap.querySelector('.ap-initials');
      if (initials) initials.replaceWith(apImg);
    } else {
      existing.src = src;
    }
  }
}
/* ── Save ───────────────────────────────────────────────────── */
function save() {
  localStorage.setItem('ritesh_logs', JSON.stringify(logs));
}

/* ── Add Log ────────────────────────────────────────────────── */
function addLog() {
  const t = document.getElementById('i-t').value.trim();
  const h = parseFloat(document.getElementById('i-h').value);
  const n = document.getElementById('i-n').value.trim();
  if (!t) { toast('⚠ Pick a topic!', false); return; }
  if (!h || h <= 0) { toast('⚠ Enter valid hours!', false); return; }
  const now = new Date();
  logs.unshift({
    id:    Date.now(),
    topic: t,
    hours: h,
    note:  n,
    date:  now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }),
    iso:   now.toISOString().split('T')[0]
  });
  save();
  document.getElementById('i-n').value = '';
  render();
  toast('✦ ' + h + 'h of ' + t + ' logged!', true);
}

/* ── Delete Log ─────────────────────────────────────────────── */
function delLog(id) {
  logs = logs.filter(l => l.id !== id);
  save();
  render();
  toast('Removed.', false);
}

/* ── Streak ─────────────────────────────────────────────────── */
function calcStreak() {
  const days = new Set(logs.map(l => l.iso));
  let s = 0;
  const t = new Date();
  for (let i = 0; i < 365; i++) {
    const d = new Date(t);
    d.setDate(d.getDate() - i);
    if (days.has(d.toISOString().split('T')[0])) s++;
    else break;
  }
  return s;
}

/* ── Levels ─────────────────────────────────────────────────── */
function getLevel(h) {
  if (h >= 30) return { l: 'Advanced',     bc: 'skb-a', fc: 'sfa', pct: 100 };
  if (h >= 10) return { l: 'Intermediate', bc: 'skb-i', fc: 'sfi', pct: Math.round(((h - 10) / 20) * 100) };
  return             { l: 'Beginner',      bc: 'skb-b', fc: 'sfb', pct: Math.round((h / 10) * 100) };
}
function nxt(h) {
  if (h >= 30) return '🏆 Advanced!';
  if (h >= 10) return (30 - h).toFixed(1) + 'h → Advanced';
  return (10 - h).toFixed(1) + 'h → Intermediate';
}
function getToolkitLevel(h) {
  if (h >= 60) return { label: 'Core Stack',  cls: 'badge-core' };
  if (h >= 30) return { label: 'Active Build', cls: 'badge-active' };
  if (h >= 10) return { label: 'Learning',     cls: 'badge-learning' };
  return             { label: 'Foundation',    cls: 'badge-foundation' };
}

/* ── Render ─────────────────────────────────────────────────── */
function render() {
  renderStats();
  renderFeed();
  renderSkills();
  renderHeatmap();
  renderBars();
  renderToolkit();
}

function renderStats() {
  const total  = logs.reduce((s, l) => s + l.hours, 0);
  const topics = new Set(logs.map(l => l.topic)).size;
  const streak = calcStreak();
  const fmt    = v => v % 1 === 0 ? v : v.toFixed(1);
  [
    ['st-h',    fmt(total)],
    ['st-s',    streak + (streak > 0 ? '🔥' : '')],
    ['st-t',    topics],
    ['st-n',    logs.length],
    ['h-hours', fmt(total)],
    ['h-streak',streak],
    ['h-topics',topics],
    ['ap-hours',fmt(total)],
    ['ap-streak',streak],
    ['ap-topics',topics]
  ].forEach(([id, val]) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  });
}

function renderFeed() {
  const feed  = document.getElementById('log-feed');
  const empty = document.getElementById('log-empty');
  feed.querySelectorAll('.le').forEach(e => e.remove());
  empty.style.display = logs.length ? 'none' : 'block';
  logs.forEach(l => {
    const el = document.createElement('div');
    el.className = 'le';
    el.innerHTML = `
      <span class="le-date">${l.date}</span>
      <span class="le-topic">${l.topic}</span>
      <span class="le-note">${l.note || '—'}</span>
      <span class="le-h">${l.hours}h</span>
      <button class="le-del" onclick="delLog(${l.id})">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>`;
    feed.appendChild(el);
  });
}

function renderSkills() {
  const grid = document.getElementById('skills-grid');
  const map  = {};
  logs.forEach(l => { map[l.topic] = (map[l.topic] || 0) + l.hours; });
  if (!Object.keys(map).length) {
    grid.innerHTML = '<div class="sk-empty">Log study sessions below → skill cards appear here automatically ✦</div>';
    return;
  }
  grid.innerHTML = '';
  Object.entries(map).sort((a, b) => b[1] - a[1]).forEach(([topic, h]) => {
    const lv   = getLevel(h);
    const card = document.createElement('div');
    card.className = 'sk-card';
    card.innerHTML = `
      <div class="sk-top">
        <span class="sk-name">${topic}</span>
        <span class="sk-badge ${lv.bc}">${lv.l}</span>
      </div>
      <div class="sk-track"><div class="sk-fill ${lv.fc}" style="width:${lv.pct}%"></div></div>
      <div class="sk-meta">${h % 1 === 0 ? h : h.toFixed(1)}h logged · ${nxt(h)}</div>`;
    grid.appendChild(card);
  });
}

function renderHeatmap() {
  const hm    = document.getElementById('heatmap');
  hm.innerHTML = '';
  const today = new Date();
  for (let i = 29; i >= 0; i--) {
    const d   = new Date(today);
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().split('T')[0];
    const hrs = logs.filter(l => l.iso === iso).reduce((s, l) => s + l.hours, 0);
    let lv = 0;
    if (hrs > 0 && hrs < 1.5) lv = 1;
    else if (hrs >= 1.5 && hrs < 3) lv = 2;
    else if (hrs >= 3) lv = 3;
    const cell = document.createElement('div');
    cell.className = `hcell h${lv}`;
    cell.title = `${d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}: ${hrs || 0}h`;
    hm.appendChild(cell);
  }
}

function renderBars() {
  const bars = document.getElementById('bars');
  const map  = {};
  logs.forEach(l => { map[l.topic] = (map[l.topic] || 0) + l.hours; });
  if (!Object.keys(map).length) {
    bars.innerHTML = '<span class="bars-empty">Log sessions to see your chart.</span>';
    return;
  }
  const sorted = Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const max    = Math.max(...sorted.map(e => e[1]));
  bars.innerHTML = '';
  sorted.forEach(([t, h]) => {
    const pct = (h / max) * 100;
    const w   = document.createElement('div');
    w.className = 'bw';
    w.innerHTML = `
      <span class="bval">${h % 1 === 0 ? h : h.toFixed(1)}</span>
      <div class="bbar" style="height:${pct}%" title="${t}: ${h}h"></div>
      <span class="blbl">${t.split(' ')[0]}</span>`;
    bars.appendChild(w);
  });
}

function renderToolkit() {
  const map = {};
  logs.forEach(l => { map[l.topic] = (map[l.topic] || 0) + l.hours; });
  document.querySelectorAll('.tk-card').forEach(card => {
    const nameEl = card.querySelector('.tk-name[data-topic]');
    if (!nameEl) return;
    const topic = nameEl.getAttribute('data-topic');
    const hours = map[topic] || 0;
    const lv    = getToolkitLevel(hours);
    const badge = card.querySelector('.tk-badge');
    if (badge) {
      badge.textContent = lv.label + (hours > 0 ? ' · ' + hours + 'h' : '');
      badge.className   = 'tk-badge ' + lv.cls;
    }
    card.style.borderColor = hours > 0 ? 'rgba(200,255,87,0.2)' : '';
  });
}

/* ── Contact ────────────────────────────────────────────────── */
function sendMsg() {
  const n = document.getElementById('c-name').value.trim();
  const e = document.getElementById('c-email').value.trim();
  const m = document.getElementById('c-msg').value.trim();
  if (!n || !e || !m) { toast('⚠ Fill all fields!', false); return; }
  window.location.href = `mailto:riteshrapal546@gmail.com?subject=Portfolio Contact from ${encodeURIComponent(n)}&body=${encodeURIComponent(m + '\n\nFrom: ' + n + '\nEmail: ' + e)}`;
  toast('✦ Opening email…', true);
}

/* ── Toast ──────────────────────────────────────────────────── */
function toast(msg, ok) {
  const t = document.getElementById('toast');
  document.getElementById('tm').textContent = msg;
  document.getElementById('td').style.background = ok ? 'var(--lime)' : 'var(--coral)';
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3000);
}