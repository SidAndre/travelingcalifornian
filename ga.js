/* Google Analytics 4 for travelingcalifornian.com
   Loaded on every page. Paste the Measurement ID from Google Analytics
   (Admin > Data streams > your web stream) below. Until it is set, nothing is loaded.

   YouTube counts (the page is read live, so a newly swapped-in video needs no change here):
   - video_start, video_progress, video_complete: sent by Google's own enhanced measurement
     for players embedded on a page. It only sees players with enablejsapi=1, added below.
   - youtube_click: any link that opens YouTube, with the video and the page it was on.

   Not counted: previews and local copies, automated browsers, and any device that has
   opened travelingcalifornian.com/?mine=1 (undo with ?mine=0).
   To test on a preview, add ?ga_test=1 to the address (see ga-test.js). */
(function () {
  var GA_ID = 'G-W1DQFZ6JVN';
  if (!/^G-[A-Z0-9]+$/.test(GA_ID) || GA_ID === 'G-XXXXXXXXXX') return;

  var YT_HOST = /^(www\.|m\.)?(youtube\.com|youtube-nocookie\.com|youtu\.be)$/i;
  var live = /^(www\.)?travelingcalifornian\.com$/i.test(location.hostname);
  var here = document.currentScript && document.currentScript.src || location.origin + '/ga.js';
  var testing = !live && /[?&]ga_test=1(&|$)/.test(location.search);

  /* YouTube only credits the site as a traffic source when it can see the site's name,
     so links to YouTube keep "noopener" and lose "noreferrer". Only the domain is passed on. */
  function creditLink(a) {
    if (/\bnoreferrer\b/i.test(a.rel)) a.rel = a.rel.replace(/\bnoreferrer\b/ig, '').trim() || 'noopener';
  }

  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  function parse(href) {
    try { return new URL(href, location.href); } catch (e) { return null; }
  }

  function youtubeUrl(href) {
    var u = parse(href);
    return u && YT_HOST.test(u.hostname) ? u : null;
  }

  function videoId(u) {
    var m = /^youtu\.be$/i.test(u.hostname)
      ? u.pathname.match(/^\/([\w-]{11})/)
      : u.pathname.match(/^\/(?:embed|shorts|live)\/([\w-]{11})/);
    return m ? m[1] : (u.searchParams.get('v') || '');
  }

  function clean(text) {
    return (text || '').replace(/\s+/g, ' ').trim().slice(0, 100);
  }

  ready(function () {
    document.querySelectorAll('a[href*="youtu"]').forEach(function (a) {
      if (youtubeUrl(a.href)) creditLink(a);
    });
  });

  /* This device's choice to be left out of the numbers */
  var mine = (location.search.match(/[?&]mine=([01])(&|$)/) || [])[1];
  var skip = false;
  try {
    if (mine === '1') localStorage.setItem('tc_not_counted', '1');
    if (mine === '0') localStorage.removeItem('tc_not_counted');
    skip = localStorage.getItem('tc_not_counted') === '1';
  } catch (e) { /* storage blocked: count as a normal visit */ }
  if (mine) ready(function () {
    var note = document.createElement('div');
    note.setAttribute('role', 'status');
    note.style.cssText = 'position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;padding:14px 18px;border-radius:10px;background:#0b2239;color:#fff;font:600 16px/1.4 sans-serif;text-align:center';
    note.textContent = mine === '0' ? 'Visits from this browser are counted again.'
      : skip ? 'Done. Visits from this browser are no longer counted.'
      : 'This browser blocks saved settings, so its visits are still counted.';
    document.body.appendChild(note);
  });

  if (!testing && (skip || !live || navigator.webdriver)) return;

  /* Let Google's video counting see the embedded players */
  function openPlayer(f) {
    var u = youtubeUrl(f.src);
    if (!u || u.pathname.indexOf('/embed/') !== 0 || u.searchParams.get('enablejsapi') === '1') return;
    if (document.activeElement === f) return; /* already in use: don't restart it */
    f.setAttribute('data-video-title', f.title); /* YouTube's player overwrites the title later */
    u.searchParams.set('enablejsapi', '1');
    u.searchParams.set('origin', location.origin);
    f.src = u.href;
  }
  function openPlayers() {
    document.querySelectorAll('iframe[src*="youtube"]').forEach(openPlayer);
  }
  openPlayers();
  if (document.readyState === 'loading' && window.MutationObserver) {
    var watch = new MutationObserver(openPlayers);
    watch.observe(document.documentElement, { childList: true, subtree: true });
    ready(function () { openPlayers(); watch.disconnect(); });
  }

  /* Clicks that leave for YouTube */
  function clickTitle(a, id) {
    if (!id) return /sub_confirmation=1/.test(a.href) ? 'Subscribe link' : 'Channel page';
    var h = a.querySelector('h1,h2,h3,h4');
    if (h) return clean(h.textContent);
    var player = document.querySelector('iframe[src*="/embed/' + id + '"]');
    return clean(player && (player.getAttribute('data-video-title') || player.title) || a.textContent) || id;
  }
  function onClick(e) {
    if (e.type === 'auxclick' && e.button !== 1) return;
    var a = e.target.closest && e.target.closest('a[href]');
    var u = a && youtubeUrl(a.href);
    if (!u) return;
    creditLink(a);
    var id = videoId(u);
    window.gtag('event', 'youtube_click', {
      video_provider: 'youtube',
      video_title: clickTitle(a, id),
      video_url: id ? 'https://www.youtube.com/watch?v=' + id : 'https://www.youtube.com' + u.pathname,
      link_url: a.href,
      link_domain: u.hostname,
      link_text: clean(a.textContent) || clean(a.getAttribute('aria-label')),
      outbound: true
    });
  }
  document.addEventListener('click', onClick, true);
  document.addEventListener('auxclick', onClick, true);

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', GA_ID);

  function load(src, then) {
    var s = document.createElement('script');
    s.async = true;
    s.src = src;
    if (then) s.onload = then;
    document.head.appendChild(s);
  }
  function loadGoogle() { load('https://www.googletagmanager.com/gtag/js?id=' + GA_ID); }
  /* In a test, ga-test.js is in place first and catches every hit on the page */
  if (testing) load(new URL('ga-test.js', here).href, loadGoogle);
  else loadGoogle();
})();
