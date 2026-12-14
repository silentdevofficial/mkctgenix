(function () {
  var ALLOWED_IDS = ['contactName', 'contactEmail', 'contactMessage', 'chatInput'];
  var timer = null;

  function ensureGuard() {
    if (!document.getElementById('mkctNotice')) {
      var n = document.createElement('div');
      n.id = 'mkctNotice';
      n.className = 'shield-notice';
      n.textContent = 'MKCT GENIX SHIELD: ACTION RESTRICTED';
      document.body.appendChild(n);
    }
    if (!document.getElementById('mkctWall')) {
      var w = document.createElement('div');
      w.id = 'mkctWall';
      w.className = 'shield-wall';
      w.innerHTML = '<h2>MKCT GENIX SECURITY SHIELD</h2><p>Source inspection and developer tools are protected on this website. Please close developer tools to resume browsing MKCT Genix Software Solutions.</p>';
      document.body.appendChild(w);
    }
  }

  function alertBlock(msg) {
    ensureGuard();
    var n = document.getElementById('mkctNotice');
    n.textContent = msg;
    n.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(function () {
      n.classList.remove('show');
    }, 1700);
  }

  function isMessageField(el) {
    return !!(el && el.id && ALLOWED_IDS.indexOf(el.id) !== -1);
  }

  function isInspectShortcut(e) {
    var k = (e.key || '').toLowerCase();
    var c = e.keyCode || e.which;
    if (c === 123 || k === 'f12') return true;
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && ['i', 'j', 'c', 'k', 'm'].indexOf(k) !== -1) return true;
    if ((e.ctrlKey || e.metaKey) && e.altKey && ['i', 'j', 'c', 'u'].indexOf(k) !== -1) return true;
    if ((e.ctrlKey || e.metaKey) && ['u', 's', 'p'].indexOf(k) !== -1) return true;
    return false;
  }

  document.addEventListener('contextmenu', function (e) {
    e.preventDefault();
    alertBlock('RIGHT-CLICK PROTECTED BY MKCT GENIX');
    return false;
  }, true);

  document.addEventListener('dragstart', function (e) {
    e.preventDefault();
  }, true);

  document.addEventListener('copy', function (e) {
    if (!isMessageField(document.activeElement)) {
      e.preventDefault();
      alertBlock('COPYING PROTECTED BY MKCT GENIX');
    }
  }, true);

  document.addEventListener('cut', function (e) {
    if (!isMessageField(document.activeElement)) {
      e.preventDefault();
    }
  }, true);

  function blockKeys(e) {
    if (isInspectShortcut(e)) {
      e.preventDefault();
      e.stopPropagation();
      alertBlock('INSPECT & DEVTOOLS BLOCKED BY MKCT GENIX');
      return false;
    }
    if (!isMessageField(document.activeElement) && !isMessageField(e.target)) {
      e.preventDefault();
      e.stopPropagation();
      if (e.type === 'keydown') {
        alertBlock('KEYBOARD LOCKED OUTSIDE MESSAGE FIELDS');
      }
      return false;
    }
  }

  window.addEventListener('keydown', blockKeys, true);
  window.addEventListener('keypress', blockKeys, true);
  window.addEventListener('keyup', blockKeys, true);

  function checkInspector() {
    ensureGuard();
    var w = document.getElementById('mkctWall');
    if (window.outerWidth - window.innerWidth > 180 || window.outerHeight - window.innerHeight > 180) {
      w.classList.add('active');
    } else {
      w.classList.remove('active');
    }
  }

  window.addEventListener('resize', checkInspector);
  document.addEventListener('DOMContentLoaded', function () {
    ensureGuard();
    setInterval(checkInspector, 1200);
  });
})();
