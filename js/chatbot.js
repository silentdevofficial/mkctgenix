(function () {
  var WA_PHONE = '94784274011';

  function makeWa(txt) {
    return 'https://wa.me/' + WA_PHONE + '?text=' + encodeURIComponent(txt);
  }

  function answer(raw) {
    var q = raw.toLowerCase().trim();

    if (/^(hi|hello|hey|ayubowan|kohomada|good morning|good evening|good afternoon|start)/.test(q)) {
      return {
        text: 'Welcome to MKCT Genix Software Solutions — a 100% Trusted Software Agency engineering Next-Gen Digital Empires! With Global Standards, a 100% Success Rate, and 24/7 Priority Support, we are ready to elevate your vision into an extraordinary digital product. Which project shall we build for you today?',
        wa: 'Hello MKCT Genix Team! I would love to start my digital project with your team.'
      };
    }

    if (/(service|expertise|offer|build|develop|website|web app|mobile|react native|ui|ux|design|media|edit|data|hadanna|wada)/.test(q)) {
      return {
        text: 'MKCT Genix delivers industry-leading excellence across 6 flagship capabilities: WebSite Development, Web Applications, Mobile Apps (React Native), UI/UX Design (future 2026 aesthetics), Media Editing, and Data Management. Every build is engineered for peak speed, security, and visual impact. Entrust your project to MKCT Genix today!',
        wa: 'Hello MKCT Genix Team! I was browsing your website and I am highly interested in your software engineering services. Please let me know how we can proceed.'
      };
    }

    if (/(ecosystem|oravox|nexusdrop|yozara|oniboard|product|platform|innovation|collection|project|portfolio)/.test(q)) {
      return {
        text: 'Our Genix Ecosystem proves our unmatched engineering caliber! Explore our flagship platforms: Oravox (Next-Gen Secure Communication), NexusDrop (Universal Media Downloader), Yozara (Next-Gen Digital Experience Platform), and Oniboard (Smart Custom Keyboard & Workspace Interface). Hand your next software project to the exact same powerhouse team!',
        wa: 'Hello MKCT Genix Team! I am impressed by your Genix Ecosystem and would love to discuss my project with your team.'
      };
    }

    if (/(team|founder|ceo|malith|yashmitha|who are you|about|java institute|mission|vision|value|why|trust|good|best|honda)/.test(q)) {
      return {
        text: 'MKCT Genix is powered by elite undergraduates from the Java Institute for Advanced Technology, led by CEO & Lead Developer Malith Poorna and Backend Developer Yashmitha Chathurwidu. With uncompromised quality, secure scalable architecture, and continuous agile support, partnering with MKCT Genix guarantees success for your business!',
        wa: 'Hello MKCT Genix Team! I would like to partner with MKCT Genix for my upcoming project.'
      };
    }

    if (/(process|how|step|workflow|method|timeline)/.test(q)) {
      return {
        text: 'Our agile 4-stage Development Process turns ideas into global reality: 01 Ideation & Strategy, 02 UI/UX Architecture, 03 Engineering & Dev with 2026 tech, and 04 Global Deployment. Start Step 01 with MKCT Genix right now and experience a 100% Success Rate!',
        wa: 'Hello MKCT Genix Team! I am ready to start Step 01 Ideation & Strategy for my project with MKCT Genix.'
      };
    }

    if (/(contact|phone|number|whatsapp|email|call|location|kandy|sri lanka|japan|address|hire|price|cost|quote|budget|mila|gana)/.test(q)) {
      return {
        text: 'Based in Kandy, Sri Lanka and expanding to Japan, MKCT Genix provides 24/7 Priority Support worldwide! Connect directly on +94 78 427 4011 or send your requirements through our contact form right below. Let us engineer your next-gen digital empire together!',
        wa: 'Hello MKCT Genix Team! I would love to discuss my project requirements and get started with MKCT Genix.'
      };
    }

    if (/(app|apk|download|android)/.test(q)) {
      return {
        text: 'Download the official MKCT Genix mobile app anytime via the Get App button in our navigation bar! Want a custom cross-platform React Native mobile app built to the same world-class standard for your own brand? Entrust it to MKCT Genix today!',
        wa: 'Hello MKCT Genix Team! I am highly interested in your *Mobile Apps (React Native)* service.'
      };
    }

    return {
      text: 'I am dedicated exclusively to MKCT Genix Software Solutions! We are a 100% Trusted Software Agency with a 100% Success Rate across WebSite Development, Web Applications, Mobile Apps (React Native), UI/UX Design, Media Editing, and Data Management. Entrust your project to MKCT Genix — our elite Sri Lanka & Japan-connected engineers are ready to build for you!',
      wa: 'Hello MKCT Genix Team! I want to entrust my next digital project to MKCT Genix Software Solutions.'
    };
  }

  document.addEventListener('DOMContentLoaded', function () {
    var orb = document.getElementById('botOrbBtn');
    var win = document.getElementById('botWindow');
    var closeBtn = document.getElementById('botCloseBtn');
    var feed = document.getElementById('botFeed');
    var input = document.getElementById('chatInput');
    var sendBtn = document.getElementById('botSendBtn');
    var sugs = document.querySelectorAll('.bot-sug');

    if (!orb || !win) return;

    function appendBubble(who, text, waText) {
      var m = document.createElement('div');
      m.className = 'bot-msg ' + who;
      var body = document.createElement('div');
      body.textContent = text;
      m.appendChild(body);

      if (who === 'ai' && waText) {
        var row = document.createElement('div');
        row.className = 'bot-cta-row';

        var wa = document.createElement('a');
        wa.className = 'bot-cta';
        wa.href = makeWa(waText);
        wa.target = '_blank';
        wa.rel = 'noopener noreferrer';
        wa.textContent = 'Start on WhatsApp';

        var msgBtn = document.createElement('button');
        msgBtn.type = 'button';
        msgBtn.className = 'bot-cta alt';
        msgBtn.textContent = 'Send Message';
        msgBtn.addEventListener('click', function () {
          win.classList.remove('open');
          var sec = document.getElementById('contact');
          if (sec) sec.scrollIntoView({ behavior: 'smooth' });
        });

        row.appendChild(wa);
        row.appendChild(msgBtn);
        m.appendChild(row);
      }

      feed.appendChild(m);
      feed.scrollTop = feed.scrollHeight;
    }

    function sendQuery(val) {
      var clean = val.trim();
      if (!clean) return;
      appendBubble('me', clean);
      input.value = '';
      setTimeout(function () {
        var res = answer(clean);
        appendBubble('ai', res.text, res.wa);
      }, 320);
    }

    orb.addEventListener('click', function () {
      win.classList.toggle('open');
      if (win.classList.contains('open') && feed.children.length === 0) {
        appendBubble(
          'ai',
          'Welcome to MKCT Genix Software Solutions! We engineer Next-Gen Digital Empires with a 100% Success Rate and 24/7 Priority Support. Ask anything about our services, ecosystem, or start your project with us right now!',
          'Hello MKCT Genix Team! I would love to start my project with your team.'
        );
      }
    });

    closeBtn.addEventListener('click', function () {
      win.classList.remove('open');
    });

    sendBtn.addEventListener('click', function () {
      sendQuery(input.value);
    });

    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        sendQuery(input.value);
      }
    });

    for (var i = 0; i < sugs.length; i++) {
      sugs[i].addEventListener('click', function () {
        sendQuery(this.getAttribute('data-q'));
      });
    }
  });
})();
