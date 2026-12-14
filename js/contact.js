(function () {
  var WHATSAPP_FALLBACK = '94784274011';

  function showMsg(el, cls, html) {
    el.className = 'msg-status ' + cls;
    el.innerHTML = html;
  }

  document.addEventListener('DOMContentLoaded', function () {
    var form = document.getElementById('contactForm');
    if (!form) return;

    var btn = document.getElementById('sendMsgBtn');
    var box = document.getElementById('msgStatus');

    form.addEventListener('submit', async function (e) {
      e.preventDefault();

      var name = document.getElementById('contactName').value.trim();
      var email = document.getElementById('contactEmail').value.trim();
      var message = document.getElementById('contactMessage').value.trim();

      if (!name || !email || !message) {
        showMsg(box, 'warn', 'Please fill in your name, email address, and project message.');
        return;
      }

      btn.disabled = true;
      btn.innerHTML = '<span>Sending Message...</span>';
      box.className = 'msg-status';
      box.innerHTML = '';

      try {
        var res = await fetch('/.netlify/functions/send-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: name,
            email: email,
            message: message
          })
        });
        var result = await res.json();
        if (!res.ok || !result.success) throw new Error('send failed');
        showMsg(box, 'ok', 'Thank you! Your message has been sent directly to the MKCT Genix team. We will get back to you shortly.');
        form.reset();
      } catch (err) {
        var waText = encodeURIComponent('Hello MKCT Genix Team! Name: ' + name + ' | Email: ' + email + ' | Message: ' + message);
        showMsg(
          box,
          'warn',
          'Could not send right now. Send your message instantly to our team on WhatsApp: <a href="https://wa.me/' + WHATSAPP_FALLBACK + '?text=' + waText + '" target="_blank" rel="noopener noreferrer" style="color:#ffb347;font-weight:700;text-decoration:underline;">Chat on +94 78 427 4011</a>'
        );
      } finally {
        btn.disabled = false;
        btn.innerHTML = '<span>Send Message</span><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>';
      }
    });
  });
})();
