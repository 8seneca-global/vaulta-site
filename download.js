/* Download section and /get/. Reads stores.js. Without scripts both say "coming soon" and link to no store. */
(() => {
  const S = window.VAULTA_STORES || {}, root = document.documentElement, ua = navigator.userAgent;
  const HOST = { ios: 'https://apps.apple.com/', android: 'https://play.google.com/' };
  const open = (k) => !!(S[k] && S[k].live && String(S[k].url).startsWith(HOST[k]));
  const ios = open('ios'), android = open('android');
  // iPads say they are Macs, but a Mac has no touch screen.
  const phone = /Android/i.test(ua) ? 'android' : /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'ios' : '';
  root.dataset.device = phone || 'computer';

  const state = ios && android ? 'both' : ios ? 'ios' : android ? 'android' : 'none';
  for (const el of document.querySelectorAll('[data-when]')) el.hidden = !el.dataset.when.split(' ').includes(state);
  for (const a of document.querySelectorAll('[data-store]')) {
    const on = open(a.dataset.store); if (!on) continue;
    a.href = S[a.dataset.store].url; a.classList.add('on'); a.lastElementChild.textContent = a.dataset.on;
  }
  for (const box of document.querySelectorAll('.stores')) { const mine = box.querySelector(`[data-store="${phone}"]`); if (mine) box.prepend(mine); }

  /* /get/ only: phones go straight to their store. The buttons stay on the page in case that is blocked. */
  const go = document.getElementById('going');
  if (!go) return;
  if (phone && open(phone)) { go.textContent = go.dataset[phone]; go.hidden = false; location.replace(S[phone].url); return; }
  // The printed code opens the English page. Someone whose phone speaks Vietnamese gets theirs, unless they chose English (#en).
  if (root.lang === 'en' && /^vi\b/i.test(navigator.language) && location.hash !== '#en') location.replace('../vi/get/');
})();
