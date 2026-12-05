document.documentElement.classList.add('js');
// Nur in der Jarvis-Vorschau: Skriptfehler an den Server melden, damit sie ohne Browser auffallen
(function () {
  if (location.pathname.indexOf('/vorschau/') !== 0) return;
  var gemeldet = 0;
  function melde(text) {
    if (gemeldet++ > 5) return;
    try {
      fetch('/api/fehler', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: 'Vorschau ' + location.pathname + ' ' + navigator.userAgent.slice(0, 80) + ' ' + text }) });
    } catch (e) {}
  }
  window.addEventListener('error', function (e) { melde((e.message || 'Fehler') + ' ' + (e.filename || '').split('/').pop() + ':' + e.lineno); });
  window.addEventListener('unhandledrejection', function (e) { melde('Promise ' + String(e.reason).slice(0, 120)); });
})();
