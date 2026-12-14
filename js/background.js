(function () {
  var canvas = document.getElementById('vanguardBg');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  var w = 0;
  var h = 0;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var stars = [];
  var dust = [];
  var meteors = [];
  var mouse = { x: -9999, y: -9999 };
  var time = 0;

  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    populate();
  }

  function populate() {
    stars = [];
    var sCount = Math.min(180, Math.floor((w * h) / 7600));
    for (var i = 0; i < sCount; i++) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.5 + 0.3,
        ph: Math.random() * Math.PI * 2,
        sp: Math.random() * 0.018 + 0.004,
        vy: Math.random() * 0.1 + 0.02
      });
    }

    dust = [];
    var dCount = Math.min(54, Math.floor((w * h) / 24000));
    for (var j = 0; j < dCount; j++) {
      dust.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42,
        r: Math.random() * 2 + 0.8,
        col: Math.random() > 0.22 ? '#ffb347' : '#00e676'
      });
    }
  }

  function drawSilkWaves() {
    for (var l = 0; l < 3; l++) {
      ctx.beginPath();
      var baseY = h * (0.28 + l * 0.24);
      for (var x = 0; x <= w; x += 24) {
        var y = baseY +
          Math.sin(x * 0.0028 + time * (0.65 + l * 0.2) + l * 1.7) * 44 +
          Math.cos(x * 0.0016 - time * 0.45 + l) * 26;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      var grad = ctx.createLinearGradient(0, baseY - 60, w, baseY + 60);
      grad.addColorStop(0, 'rgba(255, 106, 43, 0)');
      grad.addColorStop(0.35, l === 1 ? 'rgba(255, 179, 71, 0.12)' : 'rgba(255, 106, 43, 0.09)');
      grad.addColorStop(0.7, 'rgba(0, 230, 118, 0.06)');
      grad.addColorStop(1, 'rgba(255, 179, 71, 0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }

  function render() {
    ctx.clearRect(0, 0, w, h);
    time += 0.012;

    drawSilkWaves();

    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      s.ph += s.sp;
      s.y += s.vy;
      if (s.y > h) {
        s.y = -4;
        s.x = Math.random() * w;
      }
      var a = 0.2 + Math.abs(Math.sin(s.ph)) * 0.65;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 232, 198, ' + a.toFixed(2) + ')';
      ctx.fill();
    }

    for (var aIdx = 0; aIdx < dust.length; aIdx++) {
      var p = dust[aIdx];
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;

      var mdx = mouse.x - p.x;
      var mdy = mouse.y - p.y;
      var md = Math.sqrt(mdx * mdx + mdy * mdy);
      if (md < 185 && md > 0) {
        p.x -= (mdx / md) * 0.35;
        p.y -= (mdy / md) * 0.35;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.strokeStyle = 'rgba(255, 179, 71, ' + (0.3 * (1 - md / 185)).toFixed(3) + ')';
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }

      for (var bIdx = aIdx + 1; bIdx < dust.length; bIdx++) {
        var q = dust[bIdx];
        var dx = p.x - q.x;
        var dy = p.y - q.y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 140) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = 'rgba(255, 179, 71, ' + (0.14 * (1 - dist / 140)).toFixed(3) + ')';
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.col;
      ctx.shadowBlur = 10;
      ctx.shadowColor = p.col;
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    if (Math.random() < 0.015 && meteors.length < 3) {
      meteors.push({
        x: Math.random() * w * 1.15,
        y: Math.random() * h * 0.34,
        len: Math.random() * 130 + 70,
        speed: Math.random() * 9 + 9,
        life: 1
      });
    }

    for (var m = meteors.length - 1; m >= 0; m--) {
      var mt = meteors[m];
      mt.x -= mt.speed;
      mt.y += mt.speed * 0.48;
      mt.life -= 0.02;
      var mg = ctx.createLinearGradient(mt.x, mt.y, mt.x + mt.len, mt.y - mt.len * 0.48);
      mg.addColorStop(0, 'rgba(255, 179, 71, ' + Math.max(0, mt.life) + ')');
      mg.addColorStop(1, 'rgba(255, 106, 43, 0)');
      ctx.beginPath();
      ctx.moveTo(mt.x, mt.y);
      ctx.lineTo(mt.x + mt.len, mt.y - mt.len * 0.48);
      ctx.strokeStyle = mg;
      ctx.lineWidth = 2;
      ctx.stroke();
      if (mt.life <= 0) meteors.splice(m, 1);
    }

    requestAnimationFrame(render);
  }

  function clickEffect(x, y) {
    var h1 = document.createElement('span');
    h1.className = 'click-halo';
    h1.style.left = x + 'px';
    h1.style.top = y + 'px';
    document.body.appendChild(h1);

    var h2 = document.createElement('span');
    h2.className = 'click-halo inner';
    h2.style.left = x + 'px';
    h2.style.top = y + 'px';
    document.body.appendChild(h2);

    var cols = ['#ff6a2b', '#ffb347', '#ffe3b8', '#00e676', '#ffffff'];
    for (var i = 0; i < 14; i++) {
      var em = document.createElement('span');
      em.className = 'click-ember';
      var ang = (Math.PI * 2 * i) / 14 + Math.random() * 0.25;
      var dist = 36 + Math.random() * 48;
      em.style.left = x + 'px';
      em.style.top = y + 'px';
      em.style.color = cols[i % cols.length];
      em.style.background = cols[i % cols.length];
      em.style.setProperty('--dx', (Math.cos(ang) * dist).toFixed(1) + 'px');
      em.style.setProperty('--dy', (Math.sin(ang) * dist).toFixed(1) + 'px');
      document.body.appendChild(em);
      (function (node) {
        setTimeout(function () { node.remove(); }, 700);
      })(em);
    }

    setTimeout(function () {
      h1.remove();
      h2.remove();
    }, 860);
  }

  window.addEventListener('mousemove', function (e) {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  window.addEventListener('pointerdown', function (e) {
    clickEffect(e.clientX, e.clientY);
  });

  window.addEventListener('resize', resize);
  resize();
  render();
})();
