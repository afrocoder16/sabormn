/* Sabor — shared client script */

const HOURS: Record<number, { open: string; close: string } | null> = {
  0: null,
  1: { open: '11:00', close: '19:00' },
  2: { open: '11:00', close: '19:00' },
  3: { open: '11:00', close: '19:00' },
  4: { open: '11:00', close: '19:00' },
  5: { open: '11:00', close: '20:00' },
  6: { open: '11:00', close: '19:00' },
};
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function toMinutes(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}
function fmt12(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number);
  const h12 = h % 12 || 12;
  const ampm = h < 12 ? 'am' : 'pm';
  return `${h12}${m ? ':' + String(m).padStart(2, '0') : ''}${ampm}`;
}

function getStatus(now = new Date()) {
  const dow = now.getDay();
  const today = HOURS[dow];
  const minsNow = now.getHours() * 60 + now.getMinutes();
  if (today) {
    const open = toMinutes(today.open);
    const close = toMinutes(today.close);
    if (minsNow >= open && minsNow < close) {
      const closeSoon = close - minsNow <= 45;
      return {
        state: 'open',
        label: closeSoon ? `Closing at ${fmt12(today.close)}` : `Open · until ${fmt12(today.close)}`,
      };
    }
    if (minsNow < open) return { state: 'closed', label: `Opens ${fmt12(today.open)}` };
  }
  for (let i = 1; i <= 7; i++) {
    const d = (dow + i) % 7;
    if (HOURS[d]) {
      const dayName = i === 1 ? 'tomorrow' : DAY_NAMES[d];
      return { state: 'closed', label: `Closed · opens ${dayName} ${fmt12(HOURS[d]!.open)}` };
    }
  }
  return { state: 'closed', label: 'Closed' };
}

function paintStatusBadges() {
  const badges = document.querySelectorAll<HTMLElement>('[data-status-badge]');
  if (!badges.length) return;
  const s = getStatus();
  badges.forEach((el) => {
    el.dataset.state = s.state;
    const text = el.querySelector('.status-badge__text');
    if (text) text.textContent = s.label;
  });
}

function highlightToday() {
  const row = document.querySelector<HTMLElement>(`[data-day='${new Date().getDay()}']`);
  row?.classList.add('today');
}

const TWEAK_KEY = 'sabor.tweaks.v1';
function readTweaks(): Record<string, string> {
  try { return JSON.parse(localStorage.getItem(TWEAK_KEY) ?? '{}') || {}; }
  catch { return {}; }
}
function writeTweaks(t: Record<string, string>) {
  localStorage.setItem(TWEAK_KEY, JSON.stringify(t));
}
function applyTweaks(t: Record<string, string>) {
  if (t.palette) document.documentElement.setAttribute('data-palette', t.palette);
  else document.documentElement.removeAttribute('data-palette');
  const hero = document.querySelector<HTMLElement>('.hero');
  if (hero && t.hero) hero.setAttribute('data-variant', t.hero);
  else hero?.removeAttribute('data-variant');
}

(window as any).Sabor = { getStatus, readTweaks, writeTweaks, applyTweaks };

function bindScrollTaco() {
  const visual = document.querySelector<HTMLElement>('.hero__visual');
  const hero = document.querySelector<HTMLElement>('.hero');
  if (!visual || !hero) return;
  function update() {
    const rect = hero!.getBoundingClientRect();
    const total = rect.height + window.innerHeight * 0.4;
    let t = (window.innerHeight - rect.top) / total;
    t = Math.max(0, Math.min(1, t));
    visual!.style.setProperty('--scroll', t.toFixed(3));
  }
  update();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
}

function boot() {
  applyTweaks(readTweaks());
  paintStatusBadges();
  highlightToday();
  bindScrollTaco();
  setInterval(paintStatusBadges, 60_000);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
