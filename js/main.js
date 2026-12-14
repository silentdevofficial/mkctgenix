(function () {
  var WA_PHONE = '94784274011';

  function updateClocks() {
    var lkEls = document.querySelectorAll('.clock-lk');
    var jpEls = document.querySelectorAll('.clock-jp');
    if (!lkEls.length && !jpEls.length) return;
    var now = new Date();
    var lkStr = now.toLocaleTimeString('en-GB', { timeZone: 'Asia/Colombo', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
    var jpStr = now.toLocaleTimeString('en-GB', { timeZone: 'Asia/Tokyo', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
    for (var i = 0; i < lkEls.length; i++) lkEls[i].textContent = lkStr;
    for (var j = 0; j < jpEls.length; j++) jpEls[j].textContent = jpStr;
  }

  document.addEventListener('DOMContentLoaded', function () {
    updateClocks();
    setInterval(updateClocks, 1000);

    var startBtn = document.getElementById('getStartedBtn');
    var shutter = document.getElementById('shutterCurtain');
    if (startBtn && shutter) {
      startBtn.addEventListener('click', function (e) {
        e.preventDefault();
        shutter.classList.add('active');
        setTimeout(function () {
          window.location.href = 'home.html';
        }, 700);
      });
    }

    var progressFill = document.getElementById('scrollProgress');
    var railLinks = document.querySelectorAll('.rail-nav a');
    var sections = [];
    for (var i = 0; i < railLinks.length; i++) {
      var target = document.querySelector(railLinks[i].getAttribute('href'));
      if (target) sections.push({ link: railLinks[i], sec: target });
    }

    window.addEventListener('scroll', function () {
      var maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (progressFill && maxScroll > 0) {
        progressFill.style.width = ((window.scrollY / maxScroll) * 100).toFixed(1) + '%';
      }
      var curY = window.scrollY + 260;
      for (var s = 0; s < sections.length; s++) {
        var top = sections[s].sec.offsetTop;
        var bottom = top + sections[s].sec.offsetHeight;
        if (curY >= top && curY < bottom) {
          for (var k = 0; k < sections.length; k++) sections[k].link.classList.remove('active');
          sections[s].link.classList.add('active');
          break;
        }
      }
    });

    var slides = document.querySelectorAll('.deck-slide');
    var dots = document.querySelectorAll('.deck-dot');
    var prevBtn = document.getElementById('deckPrev');
    var nextBtn = document.getElementById('deckNext');
    var curSlide = 0;

    function setSlide(idx) {
      if (!slides.length) return;
      curSlide = (idx + slides.length) % slides.length;
      for (var a = 0; a < slides.length; a++) {
        slides[a].classList.toggle('active', a === curSlide);
        if (dots[a]) dots[a].classList.toggle('active', a === curSlide);
      }
    }

    if (slides.length > 1) {
      for (var d = 0; d < dots.length; d++) {
        (function (index) {
          dots[index].addEventListener('click', function () {
            setSlide(index);
          });
        })(d);
      }
      if (prevBtn) prevBtn.addEventListener('click', function () { setSlide(curSlide - 1); });
      if (nextBtn) nextBtn.addEventListener('click', function () { setSlide(curSlide + 1); });
      setInterval(function () { setSlide(curSlide + 1); }, 4800);
    }

    var discoverBtns = document.querySelectorAll('.btn-discover');
    for (var b = 0; b < discoverBtns.length; b++) {
      discoverBtns[b].addEventListener('click', function () {
        var svc = this.getAttribute('data-service') || 'Mobile Apps (React Native)';
        var msg = 'Hello MKCT Genix Team! \uD83D\uDC4B I was browsing your website and I am highly interested in your *' + svc + '* service. I would love to discuss my project requirements with you. Please let me know how we can proceed.';
        window.open('https://wa.me/' + WA_PHONE + '?text=' + encodeURIComponent(msg), '_blank', 'noopener,noreferrer');
      });
    }

    var blades = document.querySelectorAll('.blade-link');
    var holoTag = document.getElementById('holoTag');
    var holoTitle = document.getElementById('holoTitle');
    var holoDesc = document.getElementById('holoDesc');

    for (var p = 0; p < blades.length; p++) {
      blades[p].addEventListener('mouseenter', function () {
        for (var q = 0; q < blades.length; q++) blades[q].classList.remove('highlighted');
        this.classList.add('highlighted');
        if (holoTag) holoTag.textContent = this.getAttribute('data-tag') || 'FLAGSHIP PLATFORM';
        if (holoTitle) holoTitle.textContent = this.getAttribute('data-title') || '';
        if (holoDesc) holoDesc.textContent = this.getAttribute('data-desc') || '';
      });
    }

    var yashCard = document.getElementById('yashmithaCard');
    var modal = document.getElementById('soonModal');
    var closeBtn = document.getElementById('closeSoonBtn');
    if (yashCard && modal) {
      yashCard.addEventListener('click', function (e) {
        e.preventDefault();
        modal.classList.add('open');
      });
      if (closeBtn) closeBtn.addEventListener('click', function () { modal.classList.remove('open'); });
      modal.addEventListener('click', function (e) {
        if (e.target === modal) modal.classList.remove('open');
      });
    }

    var reveals = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        for (var eIdx = 0; eIdx < entries.length; eIdx++) {
          if (entries[eIdx].isIntersecting) {
            entries[eIdx].target.classList.add('visible');
            io.unobserve(entries[eIdx].target);
          }
        }
      }, { threshold: 0.1 });
      for (var r = 0; r < reveals.length; r++) io.observe(reveals[r]);
    } else {
      for (var f = 0; f < reveals.length; f++) reveals[f].classList.add('visible');
    }
  });
})();
