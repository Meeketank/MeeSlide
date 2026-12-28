// Just after an update the old page can ask for files that are gone. Then the page loads once more, with the new files.
(function () {
  function again() { try { var t = Number(sessionStorage.getItem('meeslide.again') || 0); if (Date.now() - t < 20000) return; sessionStorage.setItem('meeslide.again', String(Date.now())); } catch (e) { return; } setTimeout(function () { location.reload(); }, 1200); }
  addEventListener('error', function (e) { var n = e.target; if (n && n.tagName === 'SCRIPT' && !document.querySelector('#app > *')) again(); }, true);
})();
