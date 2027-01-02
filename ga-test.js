/* Test panel for Google Analytics. ga.js loads it only on a preview opened with ?ga_test=1,
   never on the live site. It lists each event Google's code tries to send; nothing leaves the preview. */
(function () {
  var box = document.createElement('pre');
  box.id = 'ga-test-panel';
  box.style.cssText = 'position:fixed;left:0;bottom:0;z-index:99999;margin:0;padding:10px;width:min(560px,100%);max-height:45vh;overflow:auto;background:#111;color:#7CFC98;font:12px/1.5 monospace;white-space:pre-wrap;word-break:break-word';
  box.textContent = 'GA test: nothing is sent to Google\n';
  (document.body || document.documentElement).appendChild(box);

  function list(url, body) {
    url = String(url);
    if (!/\/g\/collect/.test(url)) return;
    var shared = new URL(url, location.href).searchParams;
    (body ? String(body).split('\n') : ['']).forEach(function (line) {
      var p = new URLSearchParams(line);
      var name = p.get('en') || shared.get('en');
      if (!name) return;
      var out = [];
      [shared, p].forEach(function (q) {
        q.forEach(function (v, k) { if (/^epn?\./.test(k)) out.push('  ' + k.replace(/^epn?\./, '') + ': ' + v); });
      });
      var to = new URL(url, location.href).hostname === location.hostname ? 'kept here' : 'SENT TO ' + url.split('?')[0];
      box.textContent += '\n' + name + ' [' + to + '] ' + shared.get('dl') + '\n' + out.join('\n') + '\n';
      box.scrollTop = box.scrollHeight;
    });
  }

  var realFetch = window.fetch;
  window.fetch = function (input, init) {
    list(input && input.url || input, init && init.body);
    return realFetch.apply(this, arguments);
  };
  var realBeacon = navigator.sendBeacon;
  navigator.sendBeacon = function (url, body) {
    list(url, body);
    return realBeacon.call(navigator, url, body);
  };
  var realOpen = XMLHttpRequest.prototype.open, realSend = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (m, url) { this._gaUrl = url; return realOpen.apply(this, arguments); };
  XMLHttpRequest.prototype.send = function (body) { list(this._gaUrl, body); return realSend.apply(this, arguments); };
})();
