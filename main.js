/* ============================================================
   30 TAGE ABENTEUER – main.js
   Lenis · GSAP · ScrollTrigger
   ============================================================ */
(function () {
  'use strict';

  const qs  = (s, ctx = document) => ctx.querySelector(s);
  const qsa = (s, ctx = document) => [...ctx.querySelectorAll(s)];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── 1. LENIS SMOOTH SCROLL ──────────────────────────── */
  let lenis;
  function initLenis() {
    if (reduced || typeof Lenis === 'undefined') return;
    lenis = new Lenis({ duration: 0.9, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    if (window.ScrollTrigger) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      function raf(t) { lenis.raf(t); requestAnimationFrame(raf); }
      requestAnimationFrame(raf);
    }
  }

  /* ── 2. CUSTOM CURSOR ────────────────────────────────── */
  function initCursor() {
    const dot  = qs('#cursor-dot');
    const ring = qs('#cursor-ring');
    if (!dot || !ring || 'ontouchstart' in window) {
      if (dot)  dot.style.display  = 'none';
      if (ring) ring.style.display = 'none';
      document.body.style.cursor = 'auto';
      qsa('a,button,[class*="magnetic"]').forEach(el => el.style.cursor = 'pointer');
      return;
    }
    let mx = 0, my = 0, rx = 0, ry = 0;
    document.addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      gsap.to(dot, { x: mx, y: my, duration: 0.05, ease: 'none' });
    });
    gsap.ticker.add(() => {
      rx += (mx - rx) * 0.1; ry += (my - ry) * 0.1;
      gsap.set(ring, { x: rx, y: ry });
    });
    qsa('a,button,.dest-card,.station-card,.tipp-card,.magnetic').forEach(el => {
      el.addEventListener('mouseenter', () => ring.classList.add('hovering'));
      el.addEventListener('mouseleave', () => ring.classList.remove('hovering'));
    });
    document.addEventListener('mousedown', () => ring.classList.add('clicking'));
    document.addEventListener('mouseup',   () => ring.classList.remove('clicking'));
    document.addEventListener('mouseleave', () => gsap.to([dot,ring], { opacity: 0, duration: .3 }));
    document.addEventListener('mouseenter', () => gsap.to([dot,ring], { opacity: 1, duration: .3 }));
  }

  /* ── 3. MAGNETIC BUTTONS ─────────────────────────────── */
  function initMagnetic() {
    qsa('.magnetic').forEach(el => {
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - r.left - r.width  / 2) * 0.35;
        const dy = (e.clientY - r.top  - r.height / 2) * 0.35;
        gsap.to(el, { x: dx, y: dy, duration: .4, ease: 'power2.out' });
      });
      el.addEventListener('mouseleave', () =>
        gsap.to(el, { x: 0, y: 0, duration: .6, ease: 'elastic.out(1,0.4)' }));
    });
  }

  /* ── 4. PRELOADER ────────────────────────────────────── */
  function initPreloader() {
    const pre   = qs('#preloader');
    const logo  = qs('#preloader-logo');
    const count = qs('#preloader-count');
    if (!pre) return;

    const tl = gsap.timeline({ onComplete: () => {
      gsap.to(pre, { opacity: 0, duration: .5, ease: 'power2.inOut', onComplete: () => {
        pre.style.display = 'none';
        animateHeroEntrance();
      }});
    }});

    tl.to(logo, { clipPath: 'inset(0 0% 0 0)', duration: .8, ease: 'power4.out' });
    const obj = { v: 0 };
    tl.to(obj, { v: 100, duration: 1.5, ease: 'power2.inOut',
      onUpdate() { if (count) count.textContent = Math.round(obj.v) + '%'; }
    }, 0.2);
    tl.to({}, { duration: .25 });
  }

  /* ── 5. HERO ENTRANCE ────────────────────────────────── */
  function animateHeroEntrance() {
    if (reduced) {
      qsa('#hero-eyebrow,#hero-logo-big,.hero-title span,#hero-desc,#hero-actions,#scroll-indicator')
        .forEach(el => { el.style.opacity = 1; el.style.transform = 'none'; });
      return;
    }
    const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    tl.to('#hero-eyebrow',  { opacity: 1, duration: .6 })
      .to('#hero-logo-big', { opacity: 1, y: 0, duration: .7 }, '-=.3')
      .to('.hero-title span', { y: 0, duration: 1.0, stagger: .1 }, '-=.4')
      .to('#hero-desc',    { opacity: 1, duration: .6 }, '-=.4')
      .to('#hero-actions', { opacity: 1, duration: .6 }, '-=.4')
      .to('#scroll-indicator', { opacity: 1, duration: .4 }, '-=.2');
  }

  /* ── 6. NAV ON SCROLL + MOBILE HAMBURGER ────────────── */
  function initNav() {
    const nav       = qs('#nav');
    const hamburger = qs('.nav-hamburger');
    if (!nav) return;

    // Scroll state
    ScrollTrigger.create({
      start: 'top -50px',
      onEnter:     () => nav.classList.add('scrolled'),
      onLeaveBack: () => nav.classList.remove('scrolled'),
    });

    // Hamburger toggle
    if (hamburger) {
      hamburger.addEventListener('click', () => {
        const isOpen = nav.classList.toggle('nav-open');
        hamburger.setAttribute('aria-label', isOpen ? 'Menü schließen' : 'Menü öffnen');
        hamburger.setAttribute('aria-expanded', isOpen);
        document.body.style.overflow = isOpen ? 'hidden' : '';
      });
    }

    // Dropdown toggle on click (desktop + mobile)
    qsa('.nav-links > li.has-dropdown > a').forEach(link => {
      link.addEventListener('click', e => {
        e.preventDefault();
        const li = link.parentElement;
        const wasOpen = li.classList.contains('open');
        qsa('.nav-links > li.has-dropdown').forEach(el => el.classList.remove('open'));
        if (!wasOpen) li.classList.add('open');
      });
    });

    // Sub-menu toggles (Bali, Thailand …) via data-target attribute
    qsa('.dropdown-toggle[data-target]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const group = qs('#' + btn.dataset.target);
        if (!group) return;
        const isOpen = group.classList.contains('open');
        qsa('.dropdown-sub-group').forEach(g => g.classList.remove('open'));
        qsa('.dropdown-toggle').forEach(b => b.classList.remove('active'));
        if (!isOpen) { group.classList.add('open'); btn.classList.add('active'); }
      });
    });

    // Close dropdown on outside click
    document.addEventListener('click', e => {
      if (!e.target.closest('.has-dropdown')) {
        qsa('.nav-links > li.has-dropdown').forEach(el => el.classList.remove('open'));
      }
    });

    // Close menu when a leaf link is tapped
    qsa('.nav-links a:not(.has-dropdown > a)').forEach(link => {
      link.addEventListener('click', () => {
        nav.classList.remove('nav-open');
        document.body.style.overflow = '';
        if (hamburger) hamburger.setAttribute('aria-label', 'Menü öffnen');
      });
    });

    // Close on outside click
    document.addEventListener('click', e => {
      if (nav.classList.contains('nav-open') && !nav.contains(e.target)) {
        nav.classList.remove('nav-open');
        document.body.style.overflow = '';
        if (hamburger) hamburger.setAttribute('aria-label', 'Menü öffnen');
      }
    });
  }

  /* ── 7. HERO PARALLAX ────────────────────────────────── */
  function initHeroParallax() {
    if (reduced) return;
    const bg = qs('#hero-bg');
    if (bg) {
      gsap.to(bg, { yPercent: 20, ease: 'none',
        scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true }
      });
    }
    const content = qs('.hero-content');
    if (content) {
      gsap.to(content, { yPercent: 25, ease: 'none',
        scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true }
      });
    }
  }

  /* ── 8. STATS COUNTER ────────────────────────────────── */
  function initStats() {
    qsa('[data-count]').forEach(el => {
      const target = parseInt(el.dataset.count, 10);
      const obj = { v: 0 };
      ScrollTrigger.create({
        trigger: el, start: 'top 82%', once: true,
        onEnter() {
          gsap.to(obj, { v: target, duration: 1.8, ease: 'power2.out',
            onUpdate() { el.textContent = Math.round(obj.v).toLocaleString('de-DE'); }
          });
        }
      });
    });
  }

  /* ── 9. SCROLL REVEAL ────────────────────────────────── */
  function initReveal() {
    qsa('.reveal-hidden').forEach(el => {
      gsap.fromTo(el, { opacity: 0, y: 36 }, {
        opacity: 1, y: 0, duration: .85, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 87%', once: true }
      });
    });

    // Destination cards stagger
    gsap.fromTo('.dest-card', { opacity: 0, y: 48, scale: .98 }, {
      opacity: 1, y: 0, scale: 1, duration: .65, stagger: .1, ease: 'power3.out',
      scrollTrigger: { trigger: '.dest-grid', start: 'top 82%', once: true }
    });

    // Station cards
    qsa('.station-grid').forEach(grid => {
      gsap.fromTo(grid.querySelectorAll('.station-card'), { opacity: 0, y: 32 }, {
        opacity: 1, y: 0, duration: .5, stagger: .07, ease: 'power2.out',
        scrollTrigger: { trigger: grid, start: 'top 85%', once: true }
      });
    });

    // Timeline entries from sides
    qsa('.timeline-entry').forEach((entry, i) => {
      gsap.fromTo(entry, { opacity: 0, x: i % 2 === 0 ? -48 : 48 }, {
        opacity: 1, x: 0, duration: .75, ease: 'power3.out',
        scrollTrigger: { trigger: entry, start: 'top 85%', once: true }
      });
    });
  }

  /* ── 10. PHOTO STRIP (single-copy marquee) ───────────── */
  function initPhotoStrip() {
    const track = qs('#strip-track');
    if (!track) return;

    // Measure original width BEFORE cloning
    const originalWidth = track.scrollWidth;

    if (!reduced) {
      // Clone just once for seamless loop
      const clone = track.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      track.parentElement.appendChild(clone);

      gsap.to([track, clone], {
        x: () => `-${originalWidth}px`,
        duration: 55,
        ease: 'none',
        repeat: -1,
        modifiers: {
          x: gsap.utils.unitize(x => parseFloat(x) % originalWidth)
        }
      });
    }
  }

  /* ── 11. TIMELINE LINE GROW ──────────────────────────── */
  function initTimelineLine() {
    const line = qs('.timeline-line');
    if (!line || reduced) return;
    gsap.fromTo(line, { scaleY: 0, transformOrigin: 'top center' }, {
      scaleY: 1, ease: 'none',
      scrollTrigger: {
        trigger: '.timeline-wrap',
        start: 'top 65%', end: 'bottom 35%',
        scrub: 1
      }
    });
  }

  /* ── 12. CARD TILT ───────────────────────────────────── */
  function initCardTilt() {
    if (reduced || window.innerWidth < 768) return;
    qsa('.dest-card,.tipp-card').forEach(card => {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width  - .5;
        const y = (e.clientY - r.top)  / r.height - .5;
        gsap.to(card, { rotateY: x * 10, rotateX: -y * 7,
          transformPerspective: 900, duration: .4, ease: 'power2.out' });
      });
      card.addEventListener('mouseleave', () =>
        gsap.to(card, { rotateY: 0, rotateX: 0, duration: .7, ease: 'elastic.out(1,.4)' }));
    });
  }

  /* ── 13. ANCHOR LINKS ────────────────────────────────── */
  function initAnchors() {
    qsa('a[href^="#"]').forEach(link => {
      link.addEventListener('click', e => {
        const target = qs(link.getAttribute('href'));
        if (!target) return;
        e.preventDefault();
        const offset = -90;
        if (lenis) lenis.scrollTo(target, { offset, duration: 1.3 });
        else target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  /* ── 14. TRIP PAGE MAP (Leaflet) ─────────────────────── */
  function initTripMap() {
    const mapEl = qs('#trip-map');
    if (!mapEl || typeof L === 'undefined' || !window.TRIP_ROUTE) return;

    const route = window.TRIP_ROUTE; // array of {lat, lng, name, hotel?}
    const center = route[Math.floor(route.length / 2)];
    const zoom = window.TRIP_MAP_ZOOM || 5; // pages can override, e.g. for a single-city Kurztrip

    const map = L.map('trip-map', { zoomControl: true, scrollWheelZoom: false, zoomSnap: window.TRIP_MAP_MODE === 'sights' ? .25 : 1 })
      .setView([center.lat, center.lng], zoom);

    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
      attribution: 'Tiles © <a href="https://www.esri.com">Esri</a>',
      maxZoom: 18
    }).addTo(map);

    // Städtetrips: window.TRIP_MAP_MODE = 'sights' → nummerierte Sehenswürdigkeiten
    // ohne Routenlinie, Legende wird automatisch in #trip-map-legend erzeugt.
    // Punkte mit far:true (z. B. Disneyland, Sopot) liegen außerhalb des Startausschnitts
    // und sind über den Button "Umgebung" bzw. die Legende erreichbar.
    const sights = window.TRIP_MAP_MODE === 'sights';
    const latlngs = route.map(p => [p.lat, p.lng]);
    if (!sights) {
      L.polyline(latlngs, {
        color: '#4F8070', weight: 3, opacity: .75,
        dashArray: '8 6'
      }).addTo(map);
    }

    const size = sights ? 26 : 30;
    const markers = [];
    route.forEach((p, i) => {
      const icon = L.divIcon({
        html: `<div style="width:${size}px;height:${size}px;background:${p.far ? '#C9A46A' : '#4F8070'};border:3px solid white;
               border-radius:50%;box-shadow:0 2px 10px rgba(79,128,112,.5);
               display:flex;align-items:center;justify-content:center;
               color:#fff;font-size:${sights ? 11 : 12}px;font-weight:700;cursor:pointer">${i+1}</div>`,
        iconSize: [size, size], iconAnchor: [size / 2, size / 2], className: ''
      });
      const marker = L.marker([p.lat, p.lng], { icon, riseOnHover: true }).addTo(map);
      markers.push(marker);

      // Tooltip on hover
      marker.bindTooltip(
        `<strong style="color:#3D6E60;font-size:.9rem">${sights ? (i + 1) + '. ' : ''}${p.name}</strong>` +
        (p.hotel ? `<br><span style="font-size:.78rem;color:#666">${p.hotel}</span>` : '') +
        (p.day ? `<br><span style="font-size:.78rem;color:#666">${p.day}</span>` : '') +
        (p.anchor ? `<br><span style="font-size:.72rem;color:#4F8070;margin-top:3px;display:block">→ Zum Bericht</span>` : ''),
        { direction: 'top', offset: [0, -10], opacity: 1, className: 'map-tooltip' }
      );

      // Click → scroll to report section
      if (p.anchor) {
        marker.on('click', () => {
          const el = document.getElementById(p.anchor);
          if (el) {
            const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 80;
            const top = el.getBoundingClientRect().top + window.scrollY - navH - 16;
            window.scrollTo({ top, behavior: 'smooth' });
          }
        });
        marker.getElement && marker.once('add', () => {
          if (marker.getElement()) marker.getElement().style.cursor = 'pointer';
        });
      }
    });

    // Fit to route (bei Städtetrips nur auf die Punkte im Stadtgebiet)
    const core = sights ? route.filter(p => !p.far).map(p => [p.lat, p.lng]) : latlngs;
    const fitCore = () => map.fitBounds(core.length ? core : latlngs, { padding: [36, 36] });
    fitCore();

    // Umschalter Stadtzentrum / Umgebung, sobald es weiter entfernte Punkte gibt
    if (sights && route.some(p => p.far)) {
      const Toggle = L.Control.extend({
        options: { position: 'topright' },
        onAdd() {
          const wrap = L.DomUtil.create('div', 'leaflet-bar map-view-toggle');
          wrap.innerHTML = `<button type="button" class="active" data-v="core">${window.TRIP_MAP_CORE_LABEL || 'Stadtzentrum'}</button>` +
                           `<button type="button" data-v="all">${window.TRIP_MAP_ALL_LABEL || 'Mit Umgebung'}</button>`;
          L.DomEvent.disableClickPropagation(wrap);
          wrap.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
            wrap.querySelectorAll('button').forEach(x => x.classList.toggle('active', x === b));
            if (b.dataset.v === 'all') map.flyToBounds(latlngs, { padding: [36, 36], duration: .8 });
            else map.flyToBounds(core, { padding: [36, 36], duration: .8 });
          }));
          return wrap;
        }
      });
      map.addControl(new Toggle());
    }

    // Nummerierte Liste unter der Karte – Klick zoomt auf den Punkt
    // (nur Nummer + Name – reine Übersicht, Details stehen im Tooltip/Bericht)
    const legend = qs('#trip-map-legend');
    if (legend) {
      legend.innerHTML = route.map((p, i) =>
        `<li><button type="button" class="sight-item${p.far ? ' is-far' : ''}" data-i="${i}">` +
        `<span class="map-legend-num">${i + 1}</span>` +
        `<span class="sight-text"><span class="sight-name">${p.name}</span></span></button></li>`
      ).join('');
      legend.querySelectorAll('.sight-item').forEach(btn => btn.addEventListener('click', () => {
        const i = +btn.dataset.i, p = route[i];
        mapEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const z = sights ? (p.far ? 14 : 16) : 9;
        map.flyTo([p.lat, p.lng], Math.max(map.getZoom(), z), { duration: .8 });
        markers[i].openTooltip();
      }));
    }
  }

  /* ── 14b. ORTE-KARTE JE STATION ───────────────────────
     <div class="map-wrap map-sights orte-karte" data-orte='[{gruppe,lat,lng,name,art}, …]'></div>
     direkt gefolgt von <ol class="sight-legend"></ol> (wird automatisch gefüllt).
     Orte mit gleicher "gruppe" liegen nah beieinander und werden erst beim Reinzoomen einzeln gezeigt. */
  function initOrteKarten() {
    if (typeof L === 'undefined') return;
    document.querySelectorAll('.orte-karte').forEach(el => {
      const orte = JSON.parse(el.dataset.orte);
      const alle = orte.map(o => [o.lat, o.lng]);
      const karte = L.map(el, { scrollWheelZoom: false, zoomSnap: .25 });
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
        attribution: 'Tiles © <a href="https://www.esri.com">Esri</a>', maxZoom: 18
      }).addTo(karte);

      const punkt = (text, breit) => L.divIcon({
        className: '', iconSize: [breit, 28], iconAnchor: [breit / 2, 14],
        html: `<div style="width:${breit}px;height:28px;background:#4F8070;border:3px solid #fff;border-radius:14px;
               box-shadow:0 2px 10px rgba(79,128,112,.5);display:flex;align-items:center;justify-content:center;
               color:#fff;font-size:11px;font-weight:700;cursor:pointer">${text}</div>`
      });
      const hinweis = { direction: 'top', offset: [0, -10], opacity: 1, className: 'map-tooltip' };
      const zeile = i => `<strong style="color:#3D6E60;font-size:.9rem">${i + 1}. ${orte[i].name}</strong>`;

      const einzeln = L.layerGroup(), gruppen = L.layerGroup();
      const marker = orte.map((o, i) => L.marker(alle[i], { icon: punkt(i + 1, 28), riseOnHover: true })
        .bindTooltip(`${zeile(i)}<br><span style="font-size:.78rem;color:#666">${o.art}</span>`, hinweis).addTo(einzeln));
      [...new Set(orte.map(o => o.gruppe))].forEach(g => {
        const nr = orte.map((o, i) => i).filter(i => orte[i].gruppe === g);
        const grenzen = L.latLngBounds(nr.map(i => alle[i]));
        const mehrere = nr.length > 1;
        L.marker(grenzen.getCenter(), { icon: punkt(mehrere ? `${nr[0] + 1}–${nr[nr.length - 1] + 1}` : nr[0] + 1, mehrere ? 44 : 28) })
          .bindTooltip(nr.map(zeile).join('<br>'), hinweis)
          .on('click', () => karte.flyToBounds(grenzen, { padding: [70, 70], maxZoom: 16, duration: .8 }))
          .addTo(gruppen);
      });
      const wechsel = () => {
        const nah = karte.getZoom() >= 14;
        karte.addLayer(nah ? einzeln : gruppen);
        karte.removeLayer(nah ? gruppen : einzeln);
      };
      karte.on('zoomend', wechsel);
      karte.fitBounds(alle, { padding: [36, 36] });
      wechsel();

      const Knopf = L.Control.extend({
        options: { position: 'topright' },
        onAdd() {
          const w = L.DomUtil.create('div', 'leaflet-bar map-view-toggle');
          w.innerHTML = '<button type="button">Alles zeigen</button>';
          L.DomEvent.disableClickPropagation(w);
          w.firstChild.addEventListener('click', () => karte.flyToBounds(alle, { padding: [36, 36], duration: .8 }));
          return w;
        }
      });
      karte.addControl(new Knopf());

      const legende = el.nextElementSibling;
      if (!legende || !legende.classList.contains('sight-legend')) return;
      legende.innerHTML = orte.map((o, i) =>
        `<li><button type="button" class="sight-item" data-i="${i}"><span class="map-legend-num">${i + 1}</span>` +
        `<span class="sight-text"><span class="sight-name">${o.name}</span><span class="sight-day">${o.art}</span></span></button></li>`).join('');
      legende.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
        const i = +b.dataset.i;
        karte.once('moveend', () => { if (karte.hasLayer(marker[i])) marker[i].openTooltip(); });
        karte.flyTo(alle[i], 16, { duration: .8 });
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }));
    });
  }

  /* ── 15. SECTION TITLE REVEAL ────────────────────────── */
  function initTitleReveal() {
    if (reduced) return;
    qsa('.trip-hero-title').forEach(el => {
      gsap.fromTo(el,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: .9, ease: 'power3.out', delay: .3 }
      );
    });
  }

  /* ── 16. LIGHTBOX ───────────────────────────────────── */
  function initLightbox() {
    const overlay = document.createElement('div');
    overlay.id = 'lightbox-overlay';
    overlay.innerHTML =
      '<button id="lightbox-close" aria-label="Schließen">&times;</button>' +
      '<img id="lightbox-img" src="" alt="">' +
      '<p id="lightbox-caption"></p>';
    document.body.appendChild(overlay);

    const lbImg = qs('#lightbox-img');
    const lbCap = qs('#lightbox-caption');

    function open(src, alt, cap) {
      lbImg.src = src;
      lbImg.alt = alt || '';
      lbCap.textContent = cap || '';
      overlay.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
    function close() {
      overlay.classList.remove('active');
      document.body.style.overflow = '';
      setTimeout(() => { lbImg.src = ''; }, 300);
    }

    const sel = '.dest-img, .stop-photo img, .station-card-img img, .about-img-wrap img, .photo-row-3 img, .photo-row-2 img, .photo-row-2-1 img, .photo-full img, .day-split img, .day-content figure img';
    qsa(sel).forEach(el => {
      el.style.cursor = 'zoom-in';
      el.addEventListener('click', () => {
        const cap = el.closest('figure')?.querySelector('figcaption')?.textContent || '';
        open(el.src, el.alt, cap);
      });
    });

    overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
    qs('#lightbox-close').addEventListener('click', close);
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && overlay.classList.contains('active')) close();
    });
  }

  /* ── BACK TO TOP ─────────────────────────────────────── */
  function initBackToTop() {
    const btn = document.createElement('button');
    btn.id = 'back-to-top';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Nach oben scrollen');
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
    document.body.appendChild(btn);

    let visible = false;
    function toggle() {
      const show = window.scrollY > window.innerHeight * 0.6;
      if (show !== visible) {
        visible = show;
        btn.classList.toggle('visible', show);
      }
    }
    window.addEventListener('scroll', toggle, { passive: true });
    toggle();

    btn.addEventListener('click', () => {
      if (lenis) lenis.scrollTo(0, { duration: 1.1 });
      else window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    });
  }

  /* ── BOOT ────────────────────────────────────────────── */
  function boot() {
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
    }

    initCursor();
    initPreloader();
    initLenis();
    initNav();
    initHeroParallax();
    initStats();
    initReveal();
    initPhotoStrip();
    initTimelineLine();
    initCardTilt();
    initAnchors();
    initMagnetic();
    initTripMap();
    initOrteKarten();
    initTitleReveal();
    initLightbox();
    initBackToTop();

    window.addEventListener('load', () => {
      if (window.ScrollTrigger) ScrollTrigger.refresh();
      if (lenis) lenis.resize();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
