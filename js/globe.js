(function () {
  var SL = { lat: 7.2906, lon: 80.6337, label: 'SRI LANKA · KANDY HQ' };
  var JP = { lat: 35.6762, lon: 139.6503, label: 'JAPAN · TOKYO SOON' };

  function toRad(d) {
    return (d * Math.PI) / 180;
  }

  function llToXYZ(lat, lon, r) {
    var phi = toRad(90 - lat);
    var theta = toRad(lon + 180);
    return {
      x: -r * Math.sin(phi) * Math.cos(theta),
      y: r * Math.cos(phi),
      z: r * Math.sin(phi) * Math.sin(theta)
    };
  }

  function makeGlowDot() {
    var c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    var g = c.getContext('2d');
    var gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.35, 'rgba(255,255,255,0.85)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    return c;
  }

  function buildWebGLGlobe(mount, pinsLayer) {
    var T = window.THREE;
    var w = mount.clientWidth || 500;
    var h = mount.clientHeight || 500;

    var scene = new T.Scene();
    var camera = new T.PerspectiveCamera(42, w / h, 0.1, 100);
    camera.position.set(0, 0.22, 4.7);

    var renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    mount.innerHTML = '';
    mount.appendChild(renderer.domElement);

    scene.add(new T.AmbientLight(0xfff1dc, 1.3));

    var sun = new T.DirectionalLight(0xffb347, 1.9);
    sun.position.set(5, 3, 5);
    scene.add(sun);

    var backLight = new T.DirectionalLight(0x00e676, 0.9);
    backLight.position.set(-5, -2, -4);
    scene.add(backLight);

    var globeGroup = new T.Group();
    globeGroup.rotation.y = 2.72;
    globeGroup.rotation.x = 0.25;
    scene.add(globeGroup);

    var R = 1.54;
    var tex = new T.TextureLoader().load(window.MKCT_GLOBE_TEX || '');
    tex.anisotropy = 8;

    var earthMat = new T.MeshPhongMaterial({
      map: tex,
      emissiveMap: tex,
      emissive: new T.Color(0x523118),
      emissiveIntensity: 0.78,
      specular: new T.Color(0xffb347),
      shininess: 26
    });
    globeGroup.add(new T.Mesh(new T.SphereGeometry(R, 72, 72), earthMat));

    globeGroup.add(new T.Mesh(
      new T.SphereGeometry(R * 1.006, 36, 24),
      new T.MeshBasicMaterial({ color: 0xffb347, wireframe: true, transparent: true, opacity: 0.05 })
    ));

    var rawDots = window.MKCT_GLOBE_DOTS || [];
    var posArr = new Float32Array(rawDots.length * 3);
    var colArr = new Float32Array(rawDots.length * 3);
    var cLand = new T.Color(0xffb347);
    var cSL = new T.Color(0x00ff88);
    var cJP = new T.Color(0xff6a2b);

    for (var i = 0; i < rawDots.length; i++) {
      var d = rawDots[i];
      var lift = d[2] === 0 ? R * 1.012 : R * 1.024;
      var pt = llToXYZ(d[0], d[1], lift);
      posArr[i * 3] = pt.x;
      posArr[i * 3 + 1] = pt.y;
      posArr[i * 3 + 2] = pt.z;
      var cc = d[2] === 1 ? cSL : (d[2] === 2 ? cJP : cLand);
      colArr[i * 3] = cc.r;
      colArr[i * 3 + 1] = cc.g;
      colArr[i * 3 + 2] = cc.b;
    }

    var dotGeo = new T.BufferGeometry();
    dotGeo.setAttribute('position', new T.BufferAttribute(posArr, 3));
    dotGeo.setAttribute('color', new T.BufferAttribute(colArr, 3));

    globeGroup.add(new T.Points(
      dotGeo,
      new T.PointsMaterial({
        size: 0.04,
        map: new T.CanvasTexture(makeGlowDot()),
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: T.AdditiveBlending
      })
    ));

    var atmosMat = new T.ShaderMaterial({
      vertexShader: 'varying vec3 vNormal; void main() { vNormal = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying vec3 vNormal; void main() { float intensity = pow(0.68 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.1); gl_FragColor = vec4(1.0, 0.56, 0.22, 1.0) * intensity * 1.15; }',
      blending: T.AdditiveBlending,
      side: T.BackSide,
      transparent: true,
      depthWrite: false
    });
    scene.add(new T.Mesh(new T.SphereGeometry(R * 1.18, 64, 64), atmosMat));

    var pSL = llToXYZ(SL.lat, SL.lon, R * 1.018);
    var pJP = llToXYZ(JP.lat, JP.lon, R * 1.018);
    var vSL = new T.Vector3(pSL.x, pSL.y, pSL.z);
    var vJP = new T.Vector3(pJP.x, pJP.y, pJP.z);

    function createBeacon(vec, hex) {
      var core = new T.Mesh(new T.SphereGeometry(0.045, 16, 16), new T.MeshBasicMaterial({ color: hex }));
      core.position.copy(vec);
      globeGroup.add(core);

      var dir = vec.clone().normalize();
      var spire = new T.Mesh(
        new T.CylinderGeometry(0.008, 0.022, 0.25, 12),
        new T.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.88 })
      );
      spire.position.copy(dir.clone().multiplyScalar(R + 0.125));
      spire.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir);
      globeGroup.add(spire);

      var ring = new T.Mesh(
        new T.RingGeometry(0.056, 0.078, 32),
        new T.MeshBasicMaterial({ color: hex, side: T.DoubleSide, transparent: true, opacity: 0.92 })
      );
      ring.position.copy(dir.clone().multiplyScalar(R + 0.026));
      ring.lookAt(dir.clone().multiplyScalar(R * 2));
      globeGroup.add(ring);
      return ring;
    }

    var slRing = createBeacon(vSL, 0x00e676);
    var jpRing = createBeacon(vJP, 0xff6a2b);

    var mid = vSL.clone().add(vJP).multiplyScalar(0.5).normalize().multiplyScalar(R * 1.5);
    var curve = new T.QuadraticBezierCurve3(vSL, mid, vJP);
    globeGroup.add(new T.Mesh(
      new T.TubeGeometry(curve, 64, 0.013, 10, false),
      new T.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.94 })
    ));
    globeGroup.add(new T.Mesh(
      new T.TubeGeometry(curve, 64, 0.032, 10, false),
      new T.MeshBasicMaterial({ color: 0xff6a2b, transparent: true, opacity: 0.22, blending: T.AdditiveBlending })
    ));

    var comets = [];
    for (var c = 0; c < 4; c++) {
      var orb = new T.Mesh(
        new T.SphereGeometry(0.034, 12, 12),
        new T.MeshBasicMaterial({ color: c % 2 === 0 ? 0xffffff : 0x00e676 })
      );
      globeGroup.add(orb);
      comets.push({ mesh: orb, t: c * 0.25 });
    }

    function addRingOrbit(rad, tx, tz, hex) {
      var g = new T.Group();
      g.rotation.x = tx;
      g.rotation.z = tz;
      var pts = [];
      for (var s = 0; s <= 96; s++) {
        var ang = (s / 96) * Math.PI * 2;
        pts.push(new T.Vector3(Math.cos(ang) * rad, 0, Math.sin(ang) * rad));
      }
      g.add(new T.Line(
        new T.BufferGeometry().setFromPoints(pts),
        new T.LineBasicMaterial({ color: hex, transparent: true, opacity: 0.24 })
      ));
      var sat = new T.Mesh(new T.SphereGeometry(0.03, 12, 12), new T.MeshBasicMaterial({ color: hex }));
      g.add(sat);
      scene.add(g);
      return { sat: sat, r: rad };
    }

    var o1 = addRingOrbit(R * 1.32, 0.5, -0.32, 0xffb347);
    var o2 = addRingOrbit(R * 1.43, -0.58, 0.44, 0x00e676);

    pinsLayer.innerHTML = '';
    var slPin = document.createElement('div');
    slPin.className = 'globe-pin';
    slPin.innerHTML = '<span class="live-dot"></span>' + SL.label;
    pinsLayer.appendChild(slPin);

    var jpPin = document.createElement('div');
    jpPin.className = 'globe-pin japan';
    jpPin.innerHTML = '<span class="live-dot solar"></span>' + JP.label;
    pinsLayer.appendChild(jpPin);

    var dragging = false;
    var px = 0;
    var py = 0;
    var velY = 0.0025;
    var clk = 0;

    mount.addEventListener('pointerdown', function (e) {
      dragging = true;
      px = e.clientX;
      py = e.clientY;
    });

    window.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - px;
      var dy = e.clientY - py;
      velY = dx * 0.0065;
      globeGroup.rotation.y += velY;
      globeGroup.rotation.x = Math.max(-0.88, Math.min(0.88, globeGroup.rotation.x + dy * 0.0045));
      px = e.clientX;
      py = e.clientY;
    });

    window.addEventListener('pointerup', function () {
      dragging = false;
    });

    function placePin(vec, el) {
      var world = vec.clone().applyMatrix4(globeGroup.matrixWorld);
      var facing = world.clone().normalize().dot(camera.position.clone().sub(world).normalize());
      if (facing < 0.06) {
        el.style.opacity = '0';
        return;
      }
      var pr = world.clone().project(camera);
      el.style.left = ((pr.x * 0.5 + 0.5) * mount.clientWidth).toFixed(1) + 'px';
      el.style.top = ((-pr.y * 0.5 + 0.5) * mount.clientHeight).toFixed(1) + 'px';
      el.style.opacity = Math.min(1, (facing - 0.06) * 3).toFixed(2);
    }

    window.addEventListener('resize', function () {
      var nw = mount.clientWidth || 380;
      var nh = mount.clientHeight || 380;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });

    function tick() {
      clk += 0.016;
      if (!dragging) {
        velY += (0.0025 - velY) * 0.04;
        globeGroup.rotation.y += velY;
      }

      var s1 = 1 + ((clk * 1.4) % 1) * 1.65;
      slRing.scale.set(s1, s1, 1);
      slRing.material.opacity = (1 - ((clk * 1.4) % 1)) * 0.9;

      var s2 = 1 + (((clk * 1.4) + 0.5) % 1) * 1.65;
      jpRing.scale.set(s2, s2, 1);
      jpRing.material.opacity = (1 - (((clk * 1.4) + 0.5) % 1)) * 0.9;

      for (var k = 0; k < comets.length; k++) {
        comets[k].t = (comets[k].t + 0.0065) % 1;
        comets[k].mesh.position.copy(curve.getPoint(comets[k].t));
      }

      o1.sat.position.set(Math.cos(clk * 0.85) * o1.r, 0, Math.sin(clk * 0.85) * o1.r);
      o2.sat.position.set(Math.cos(-clk * 0.6) * o2.r, 0, Math.sin(-clk * 0.6) * o2.r);

      globeGroup.updateMatrixWorld();
      placePin(vSL.clone().normalize().multiplyScalar(R + 0.25), slPin);
      placePin(vJP.clone().normalize().multiplyScalar(R + 0.25), jpPin);

      renderer.render(scene, camera);
      requestAnimationFrame(tick);
    }

    tick();
  }

  function buildCanvasFallback(mount, pinsLayer) {
    var canvas = document.createElement('canvas');
    mount.innerHTML = '';
    mount.appendChild(canvas);
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var dots = window.MKCT_GLOBE_DOTS || [];
    var rotY = 2.72;
    var rotX = 0.25;
    var dragging = false;
    var lx = 0;
    var ly = 0;

    pinsLayer.innerHTML = '';
    var slPin = document.createElement('div');
    slPin.className = 'globe-pin';
    slPin.innerHTML = '<span class="live-dot"></span>' + SL.label;
    pinsLayer.appendChild(slPin);

    var jpPin = document.createElement('div');
    jpPin.className = 'globe-pin japan';
    jpPin.innerHTML = '<span class="live-dot solar"></span>' + JP.label;
    pinsLayer.appendChild(jpPin);

    function rot(p) {
      var cy = Math.cos(rotY);
      var sy = Math.sin(rotY);
      var x1 = p.x * cy + p.z * sy;
      var z1 = -p.x * sy + p.z * cy;
      var cx = Math.cos(rotX);
      var sx = Math.sin(rotX);
      return { x: x1, y: p.y * cx - z1 * sx, z: p.y * sx + z1 * cx };
    }

    function resize() {
      canvas.width = (mount.clientWidth || 380) * dpr;
      canvas.height = (mount.clientHeight || 380) * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    mount.addEventListener('pointerdown', function (e) {
      dragging = true;
      lx = e.clientX;
      ly = e.clientY;
    });
    window.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      rotY += (e.clientX - lx) * 0.007;
      rotX = Math.max(-0.85, Math.min(0.85, rotX + (e.clientY - ly) * 0.005));
      lx = e.clientX;
      ly = e.clientY;
    });
    window.addEventListener('pointerup', function () {
      dragging = false;
    });

    function draw() {
      var cw = canvas.width / dpr;
      var ch = canvas.height / dpr;
      var cx = cw / 2;
      var cy = ch / 2;
      var r = Math.min(cw, ch) * 0.37;
      ctx.clearRect(0, 0, cw, ch);
      if (!dragging) rotY += 0.003;

      var halo = ctx.createRadialGradient(cx, cy, r * 0.85, cx, cy, r * 1.4);
      halo.addColorStop(0, 'rgba(255, 140, 50, 0.25)');
      halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.4, 0, Math.PI * 2);
      ctx.fill();

      var sphere = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
      sphere.addColorStop(0, '#261b14');
      sphere.addColorStop(0.65, '#100d10');
      sphere.addColorStop(1, '#060608');
      ctx.fillStyle = sphere;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      for (var i = 0; i < dots.length; i++) {
        var d = dots[i];
        var p = rot(llToXYZ(d[0], d[1], r));
        if (p.z > -r * 0.1) {
          var dep = (p.z + r) / (2 * r);
          ctx.beginPath();
          ctx.arc(cx + p.x, cy - p.y, d[2] ? 2.5 : (0.9 + dep * 1.15), 0, Math.PI * 2);
          ctx.fillStyle = d[2] === 1 ? '#00e676' : (d[2] === 2 ? '#ff6a2b' : 'rgba(255, 179, 71, ' + (0.2 + dep * 0.72).toFixed(2) + ')');
          ctx.fill();
        }
      }

      var rSL = rot(llToXYZ(SL.lat, SL.lon, r));
      var rJP = rot(llToXYZ(JP.lat, JP.lon, r));
      slPin.style.opacity = rSL.z > 0 ? '1' : '0';
      slPin.style.left = (cx + rSL.x) + 'px';
      slPin.style.top = (cy - rSL.y) + 'px';
      jpPin.style.opacity = rJP.z > 0 ? '1' : '0';
      jpPin.style.left = (cx + rJP.x) + 'px';
      jpPin.style.top = (cy - rJP.y) + 'px';

      requestAnimationFrame(draw);
    }

    window.addEventListener('resize', resize);
    resize();
    draw();
  }

  document.addEventListener('DOMContentLoaded', function () {
    var vps = document.querySelectorAll('.globe-viewport');
    for (var i = 0; i < vps.length; i++) {
      var mount = vps[i].querySelector('.globe-mount');
      var pins = vps[i].querySelector('.globe-pins-layer');
      if (!mount || !pins) continue;
      try {
        if (window.THREE) buildWebGLGlobe(mount, pins);
        else buildCanvasFallback(mount, pins);
      } catch (err) {
        buildCanvasFallback(mount, pins);
      }
    }
  });
})();
