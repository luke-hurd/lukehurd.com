/* ═══════════════════════════════════════════════════════════
   lukehurd.com — site interactions
   ═══════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  /* ── Scroll-reveal (IntersectionObserver) ── */
  const revealSelectors = '.reveal, .reveal-slide-left, .reveal-slide-right';

  function initReveal() {
    const targets = document.querySelectorAll(revealSelectors);
    if (!targets.length) return;

    if (!('IntersectionObserver' in window)) {
      targets.forEach(el => el.classList.add('is-visible'));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    targets.forEach(el => io.observe(el));
  }

  /* ── Header shrink on scroll ── */
  function initHeader() {
    const header = document.querySelector('.site-header');
    if (!header) return;
    var mobileQuery = window.matchMedia('(max-width: 48rem)');

    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          var isMobile = mobileQuery.matches;
          var expanded = isMobile ? '0.6rem' : '1rem';
          header.style.paddingBlock = window.scrollY > 60 ? '0.6rem' : expanded;
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  /* ── Smooth-scroll nav (clicks) ── */
  function initSmoothNav() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', e => {
        const id = anchor.getAttribute('href');
        if (id === '#') return;
        const target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  /* ── Contact form (Web3Forms) ── */
  function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    form.addEventListener('submit', async e => {
      e.preventDefault();

      const status = form.querySelector('.form-status');
      const btn = form.querySelector('button[type="submit"]');
      const originalLabel = btn.textContent;

      btn.disabled = true;
      btn.textContent = 'Sending…';
      if (status) { status.textContent = ''; status.className = 'form-status'; }

      try {
        const data = new FormData(form);
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          body: data
        });
        const json = await res.json();

        if (json.success) {
          form.reset();
          if (status) {
            status.textContent = 'Message sent — thanks!';
            status.classList.add('form-status--success');
          }
        } else {
          throw new Error(json.message || 'Something went wrong');
        }
      } catch (err) {
        if (status) {
          status.textContent = err.message || 'Failed to send. Try social instead.';
          status.classList.add('form-status--error');
        }
      } finally {
        btn.disabled = false;
        btn.textContent = originalLabel;
      }
    });
  }

  /* ── Parallax on full-bleed section video backgrounds (hero + press) ── */
  function initHeroParallax() {
    const heroBg = document.querySelector('.hero__bg');
    const pressBg = document.querySelector('.press__bg');
    const pressSection = document.getElementById('press');
    if ((!heroBg && !pressBg) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const y = window.scrollY;
          if (heroBg && y < window.innerHeight) {
            heroBg.style.transform = `translateY(${y * 0.3}px)`;
          }
          if (pressBg && pressSection) {
            const pressTop = pressSection.offsetTop;
            const pressBottom = pressTop + pressSection.offsetHeight;
            if (y + window.innerHeight > pressTop && y < pressBottom) {
              pressBg.style.transform = `translateY(${(y - pressTop) * 0.3}px)`;
            } else {
              pressBg.style.transform = '';
            }
          }
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  /* ── Current year in footer ── */
  function initYear() {
    const el = document.getElementById('year');
    if (el) el.textContent = new Date().getFullYear();
  }

  /* ── Live Data ── */
  function initLiveData() {
    var grid = document.getElementById('live-grid');
    if (!grid) return;

    var POLL_MS = 15000;
    var el = function(id) { return document.getElementById(id); };

    function timeAgo(seconds) {
      if (seconds == null) return '';
      if (seconds < 60) return 'just now';
      if (seconds < 3600) return Math.floor(seconds / 60) + 'm ago';
      if (seconds < 86400) return Math.floor(seconds / 3600) + 'h ago';
      return Math.floor(seconds / 86400) + 'd ago';
    }

    function fmtTemp(f) {
      if (f == null) return '—';
      return Math.round(f) + '°F';
    }

    function cap(s) {
      return s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
    }

    function bat(pct, charging) {
      if (pct == null) return '—';
      var v = pct > 1 ? Math.round(pct) : Math.round(pct * 100);
      return v + '%' + (charging ? ' ⚡' : '');
    }

    function msToTime(ms) {
      if (!ms) return '0:00';
      var s = Math.floor(ms / 1000);
      var m = Math.floor(s / 60);
      s = s % 60;
      return m + ':' + (s < 10 ? '0' : '') + s;
    }

    function updateLiveData(data) {
      var online = data.online === true;
      var age = data.age || 0;
      var AWAY_THRESHOLD = 3600;

      // Status — Online / Away / Offline
      var dot = el('live-dot');
      var city = data.context && data.context.nearestCity;
      if (online) {
        dot.className = 'live-dot live-dot--online';
        el('lv-status').textContent = 'Online';
        el('lv-location').textContent = city || '';
      } else if (age < AWAY_THRESHOLD) {
        dot.className = 'live-dot live-dot--away';
        el('lv-status').textContent = 'Away';
        el('lv-location').textContent = city
          ? city + ' · ' + timeAgo(age)
          : 'Last seen ' + timeAgo(age);
      } else {
        dot.className = 'live-dot';
        el('lv-status').textContent = 'Offline';
        el('lv-location').textContent = city
          ? city + ' · ' + timeAgo(age)
          : 'Last seen ' + timeAgo(age);
      }
      grid.classList.toggle('live-grid--offline', !online && age >= AWAY_THRESHOLD);

      // Heart Rate
      var w = data.watch || {};
      var h = data.health || {};
      var hr = w.heartRate || h.heartRate;
      el('lv-hr').textContent = hr || '—';
      var restHR = w.restingHeartRate || h.restingHeartRate;
      el('lv-hr-sub').textContent = restHR ? 'Resting ' + restHR : '';
      var hrCard = document.getElementById('lc-hr');
      if (hr && online) { hrCard.classList.add('has-pulse'); }
      else { hrCard.classList.remove('has-pulse'); }

      // Activity
      var m = data.motion || {};
      el('lv-activity-type').textContent = cap(m.activity) || '—';
      var steps = w.steps || h.steps;
      var cal = w.activeCalories || h.activeCalories;
      var dist = h.distance;
      el('lv-steps').textContent = steps != null ? Number(steps).toLocaleString() + ' steps' : '';
      el('lv-calories').textContent = cal != null ? Math.round(cal) + ' cal' : '';
      el('lv-distance').textContent = dist != null ? (dist * 0.000621371).toFixed(1) + ' mi' : '';

      // Weather
      var wx = data.weather || {};
      el('lv-temp').textContent = fmtTemp(wx.temperature);
      var details = [];
      if (wx.condition) details.push(cap(wx.condition));
      if (wx.humidity != null) details.push(Math.round(wx.humidity) + '% humidity');
      if (wx.windSpeed != null) details.push(Math.round(wx.windSpeed) + ' mph wind');
      el('lv-weather-detail').textContent = details.join(' · ');

      // Now playing: Spotify API only (see fetchSpotify) — avoids flicker when livedata + Spotify disagree

      // Focus / Schedule
      var ctx = data.context || {};
      var focusStatus = el('lv-focus-status');
      var focusDetail = el('lv-focus-detail');
      if (ctx.inMeeting) {
        setTextIfChanged(focusStatus, 'In a meeting');
        var endIn = ctx.currentEventEndIn;
        setTextIfChanged(focusDetail, endIn ? 'Ends in ' + Math.round(endIn) + 'm' : '');
      } else if (ctx.nextEventIn != null && ctx.nextEventIn > 0) {
        var mins = Math.round(ctx.nextEventIn);
        if (mins < 60) {
          setTextIfChanged(focusStatus, 'Free');
          setTextIfChanged(focusDetail, 'Next event in ' + mins + 'm');
        } else {
          var hrs = Math.floor(mins / 60);
          var rm = mins % 60;
          setTextIfChanged(focusStatus, 'Free');
          setTextIfChanged(focusDetail, 'Next event in ' + hrs + 'h' + (rm ? ' ' + rm + 'm' : ''));
        }
      } else {
        var events = ctx.eventsToday;
        setTextIfChanged(focusStatus, events ? events + ' event' + (events > 1 ? 's' : '') + ' today' : 'Clear');
        var reminders = (ctx.pendingReminders || 0) + (ctx.overdueReminders || 0);
        setTextIfChanged(focusDetail, reminders ? reminders + ' reminder' + (reminders > 1 ? 's' : '') : 'Nothing scheduled');
      }

      // Devices
      var acc = data.accessories || {};
      el('lv-phone-battery').textContent = bat(
        data.device && data.device.battery,
        data.device && data.device.isCharging
      );
      el('lv-watch-battery').textContent = bat(
        acc.watchBattery || w.watchBattery,
        w.isWatchCharging
      );
      var apBat = acc.airpodsBattery;
      var apL = acc.airpodsLeftBattery;
      var apR = acc.airpodsRightBattery;
      if (apBat != null) {
        el('lv-airpods-battery').textContent = bat(apBat);
      } else if (apL != null && apR != null) {
        el('lv-airpods-battery').textContent = 'L ' + Math.round(apL) + '% · R ' + Math.round(apR) + '%';
      } else {
        el('lv-airpods-battery').textContent = acc.airpodsConnected ? 'Connected' : '—';
      }
    }

    function setTextIfChanged(id, text) {
      var node = el(id);
      if (!node) return;
      var s = text == null ? '' : String(text);
      if (node.textContent !== s) node.textContent = s;
    }

    /** Preload album art so the placeholder does not flash between polls. */
    function applyAlbumArt(imgEl, url, alt) {
      if (!imgEl) return;
      if (!url) {
        imgEl.removeAttribute('src');
        delete imgEl.dataset.currentArt;
        imgEl.classList.remove('is-loaded');
        return;
      }
      if (imgEl.dataset.currentArt === url) return;
      var pre = new Image();
      pre.onload = function () {
        imgEl.src = url;
        imgEl.alt = alt || '';
        imgEl.classList.add('is-loaded');
        imgEl.dataset.currentArt = url;
      };
      pre.onerror = function () {
        delete imgEl.dataset.currentArt;
        imgEl.classList.remove('is-loaded');
      };
      pre.src = url;
    }

    /* ── Hero Spotify player (custom, API-driven) ── */

    var hspState = { drawerMode: null, stripDrawerMode: null, queueData: [], deviceId: null };

    function hspEl(id) { return document.getElementById(id); }

    function hspEscape(text) {
      var d = document.createElement('div');
      d.textContent = text;
      return d.innerHTML;
    }

    function hspToast(msg) {
      var wrap = hspEl('hero-spotify');
      if (!wrap) return;
      var old = wrap.querySelector('.hsp__toast');
      if (old) old.remove();
      var t = document.createElement('div');
      t.className = 'hsp__toast';
      t.textContent = msg;
      wrap.appendChild(t);
      t.addEventListener('animationend', function () { t.remove(); });
    }

    function syncHeroSpotify(track, eyebrowText) {
      var wrap = hspEl('hero-spotify');
      if (!wrap) return;

      if (!track || (!track.name && !track.id)) return;

      setTextIfChanged('hsp-track', track.name || 'Unknown');
      setTextIfChanged('hsp-artist', (track.artists || []).join(', '));
      if (eyebrowText) setTextIfChanged('hsp-eyebrow', eyebrowText);

      applyAlbumArt(hspEl('hsp-art'), track.album_art || track.album_art_small, track.album || '');

      // External link
      var link = hspEl('hsp-link');
      if (link) {
        var ext = track.external_url || '';
        if (ext) { link.href = ext; link.hidden = false; }
        else { link.hidden = true; }
      }

      // Progress
      var progressWrap = hspEl('hsp-progress');
      var pct = 0;
      if (track.duration_ms > 0) {
        progressWrap.hidden = false;
        pct = Math.min(100, (track.progress_ms / track.duration_ms) * 100);
        hspEl('hsp-fill').style.width = pct + '%';
        setTextIfChanged('hsp-elapsed', msToTime(track.progress_ms));
        setTextIfChanged('hsp-duration', msToTime(track.duration_ms));
      } else {
        progressWrap.hidden = true;
      }

      // Mirror into mobile strip
      setTextIfChanged('hsp-strip-track', track.name || '—');
      setTextIfChanged('hsp-strip-artist', (track.artists || []).join(', '));
      var stripArt = document.getElementById('hsp-strip-art');
      if (stripArt) {
        var src = track.album_art_small || track.album_art || '';
        if (src) {
          if (stripArt.getAttribute('src') !== src) stripArt.setAttribute('src', src);
        } else {
          stripArt.removeAttribute('src');
        }
      }
      var stripFill = document.getElementById('hsp-strip-fill');
      if (stripFill) stripFill.style.width = pct + '%';
    }

    async function hspFetchQueue(stripOnly) {
      try {
        var res = await fetch('/spotify-api.php?action=queue');
        var data = await res.json();
        hspState.queueData = (data && data.queue) ? data.queue : [];
        if (!stripOnly) hspRenderQueue(data);
        hspRenderStripQueue(data);
      } catch (e) {
        hspState.queueData = [];
      }
    }

    function hspRenderQueue(data) {
      var qEl = hspEl('hsp-queue');
      if (!qEl) return;
      if (!data || (!data.currently_playing && (!data.queue || data.queue.length === 0))) {
        qEl.innerHTML = '<p class="hsp__queue-empty">No tracks in queue</p>';
        return;
      }
      var html = '';
      if (data.currently_playing) {
        html += hspQueueItemHtml(data.currently_playing, true);
      }
      (data.queue || []).forEach(function (t) { html += hspQueueItemHtml(t, false); });
      qEl.innerHTML = html;
    }

    function hspQueueItemHtml(t, isCurrent) {
      var cls = isCurrent ? 'hsp__q-item hsp__q-item--now' : 'hsp__q-item';
      return '<div class="' + cls + '">' +
        '<div class="hsp__q-art">' + (t.album_art_small ? '<img src="' + hspEscape(t.album_art_small) + '" alt="">' : '') + '</div>' +
        '<div class="hsp__q-info">' +
          '<div class="hsp__q-name">' + hspEscape(t.name) + '</div>' +
          '<div class="hsp__q-artist">' + hspEscape(t.artists.join(', ')) + '</div>' +
        '</div>' +
        (isCurrent ? '<span class="hsp__q-badge">NOW</span>' : '') +
      '</div>';
    }

    function hspShowDrawer(mode) {
      var drawer = hspEl('hsp-drawer');
      var queue = hspEl('hsp-queue');
      var search = hspEl('hsp-search');
      var toggle = hspEl('hsp-queue-toggle');
      if (!drawer || !queue || !search) return;

      if (hspState.drawerMode === mode) {
        drawer.classList.remove('is-open');
        hspState.drawerMode = null;
        if (toggle) toggle.setAttribute('aria-expanded', 'false');
        return;
      }

      hspState.drawerMode = mode;
      drawer.classList.add('is-open');

      if (mode === 'search') {
        queue.hidden = true;
        search.hidden = false;
        if (toggle) toggle.setAttribute('aria-expanded', 'false');
        setTimeout(function () { var inp = hspEl('hsp-search-input'); if (inp) inp.focus(); }, 300);
      } else {
        queue.hidden = false;
        search.hidden = true;
        if (toggle) toggle.setAttribute('aria-expanded', 'true');
        hspFetchQueue();
      }
    }

    async function hspSearch(query, resultsId) {
      if (!query || !query.trim()) return;
      var results = document.getElementById(resultsId || 'hsp-search-results');
      if (!results) return;
      results.innerHTML = '<p style="font-size:0.6875rem;color:#555;text-align:center;">Searching…</p>';
      try {
        var res = await fetch('/spotify-api.php?action=search&q=' + encodeURIComponent(query));
        var data = await res.json();
        if (data.error || !data.results || data.results.length === 0) {
          results.innerHTML = '<p style="font-size:0.6875rem;color:#555;text-align:center;">No results</p>';
          return;
        }
        results.innerHTML = data.results.map(function (t) {
          return '<div class="hsp__sr-item" data-uri="' + hspEscape(t.uri) + '" data-name="' + hspEscape(t.name) + '">' +
            '<div class="hsp__sr-art">' + (t.album_art_small ? '<img src="' + hspEscape(t.album_art_small) + '" alt="">' : '') + '</div>' +
            '<div class="hsp__sr-info">' +
              '<div class="hsp__sr-name">' + hspEscape(t.name) + '</div>' +
              '<div class="hsp__sr-artist">' + hspEscape(t.artists.join(', ')) + '</div>' +
            '</div>' +
            '<span class="hsp__sr-add">+</span>' +
          '</div>';
        }).join('');
        results.querySelectorAll('.hsp__sr-item').forEach(function (item) {
          item.addEventListener('click', function () {
            hspAddToQueue(item.dataset.uri, item.dataset.name);
          });
        });
      } catch (e) {
        results.innerHTML = '<p style="font-size:0.6875rem;color:#555;text-align:center;">Search failed</p>';
      }
    }

    async function hspAddToQueue(uri, name) {
      try {
        var url = '/spotify-api.php?action=queue-add&uri=' + encodeURIComponent(uri);
        if (hspState.deviceId) url += '&device_id=' + encodeURIComponent(hspState.deviceId);
        var res = await fetch(url);
        var data = await res.json();
        if (data.error) { hspToast('Failed to add'); return; }
        hspToast('Added: ' + name);

        // Clear both search contexts
        ['hsp-search-input', 'hsp-strip-search-input'].forEach(function (id) {
          var inp = document.getElementById(id); if (inp) inp.value = '';
        });
        ['hsp-search-results', 'hsp-strip-search-results'].forEach(function (id) {
          var el = document.getElementById(id); if (el) el.innerHTML = '';
        });

        // Switch whichever drawer is open to queue view
        if (hspState.drawerMode) {
          hspState.drawerMode = null;
          setTimeout(function () { hspShowDrawer('queue'); }, 800);
        }
        if (hspState.stripDrawerMode) {
          hspState.stripDrawerMode = null;
          setTimeout(function () { stripShowDrawer('queue'); }, 800);
        }
      } catch (e) {
        hspToast('Failed to add');
      }
    }

    /* ── Shared drawer logic for mobile strip ── */
    function stripShowDrawer(mode) {
      var drawer = document.getElementById('hsp-strip-drawer');
      var queue = document.getElementById('hsp-strip-queue');
      var search = document.getElementById('hsp-strip-search');
      var btn = document.getElementById('hsp-strip-queue-btn');
      if (!drawer || !queue || !search) return;

      if (hspState.stripDrawerMode === mode) {
        drawer.classList.remove('is-open');
        hspState.stripDrawerMode = null;
        if (btn) btn.setAttribute('aria-expanded', 'false');
        return;
      }

      hspState.stripDrawerMode = mode;
      drawer.classList.add('is-open');

      if (mode === 'search') {
        queue.hidden = true;
        search.hidden = false;
        if (btn) btn.setAttribute('aria-expanded', 'false');
        setTimeout(function () { var inp = document.getElementById('hsp-strip-search-input'); if (inp) inp.focus(); }, 300);
      } else {
        queue.hidden = false;
        search.hidden = true;
        if (btn) btn.setAttribute('aria-expanded', 'true');
        hspFetchQueue(true);
      }
    }

    function hspRenderStripQueue(data) {
      var qEl = document.getElementById('hsp-strip-queue');
      if (!qEl) return;
      if (!data || (!data.currently_playing && (!data.queue || data.queue.length === 0))) {
        qEl.innerHTML = '<p class="hsp__queue-empty">No tracks in queue</p>';
        return;
      }
      var html = '';
      if (data.currently_playing) html += hspQueueItemHtml(data.currently_playing, true);
      (data.queue || []).forEach(function (t) { html += hspQueueItemHtml(t, false); });
      qEl.innerHTML = html;
    }

    /* ── Album art 5-tap easter egg (search) ── */
    function initArtEasterEgg(el, showFn) {
      if (!el) return;
      var TAPS = 5;
      var WINDOW = 3000;
      var taps = [];
      el.style.cursor = 'pointer';
      el.addEventListener('click', function () {
        var now = Date.now();
        taps.push(now);
        taps = taps.filter(function (t) { return now - t < WINDOW; });
        if (taps.length >= TAPS) {
          taps = [];
          showFn();
        }
      });
    }

    function initHeroSpotify() {
      // Desktop queue toggle
      var toggle = hspEl('hsp-queue-toggle');
      if (toggle) toggle.addEventListener('click', function () { hspShowDrawer('queue'); });

      // Desktop search bar
      var searchBtn = hspEl('hsp-search-btn');
      var searchInput = hspEl('hsp-search-input');
      if (searchBtn) searchBtn.addEventListener('click', function () { hspSearch(searchInput.value); });
      if (searchInput) searchInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') hspSearch(searchInput.value);
      });

      // Desktop art 5-tap easter egg → search
      initArtEasterEgg(hspEl('hsp-art-wrap'), function () { hspShowDrawer('search'); });

      // Mobile strip queue toggle
      var stripQueueBtn = document.getElementById('hsp-strip-queue-btn');
      if (stripQueueBtn) stripQueueBtn.addEventListener('click', function () { stripShowDrawer('queue'); });

      // Mobile strip search bar
      var stripSearchBtn = document.getElementById('hsp-strip-search-btn');
      var stripSearchInput = document.getElementById('hsp-strip-search-input');
      if (stripSearchBtn) stripSearchBtn.addEventListener('click', function () { hspSearch(stripSearchInput.value, 'hsp-strip-search-results'); });
      if (stripSearchInput) stripSearchInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') hspSearch(stripSearchInput.value, 'hsp-strip-search-results');
      });

      // Mobile art 5-tap easter egg → search
      initArtEasterEgg(document.getElementById('hsp-strip-art-wrap'), function () { stripShowDrawer('search'); });
    }

    function updateSpotify(sp) {
      if (!sp || sp.error) return;

      var track = sp.track;
      if (!track) return;

      if (sp.device && sp.device.id) hspState.deviceId = sp.device.id;

      setTextIfChanged('lv-track', track.name || 'Unknown');
      setTextIfChanged('lv-artist', (track.artists || []).join(', '));
      setTextIfChanged('lv-album', track.album || '');
      setTextIfChanged('lv-np-label', sp.is_playing ? 'Now Playing' : 'Paused');

      applyAlbumArt(el('lv-album-art'), track.album_art || track.album_art_small, track.album || '');

      syncHeroSpotify(track, sp.is_playing ? 'Currently listening to' : 'Paused');

      // Progress bar (live section)
      var progressWrap = el('lv-progress-wrap');
      if (track.duration_ms > 0) {
        progressWrap.hidden = false;
        var pct = Math.min(100, (track.progress_ms / track.duration_ms) * 100);
        el('lv-progress-fill').style.width = pct + '%';
        setTextIfChanged('lv-progress-elapsed', msToTime(track.progress_ms));
        setTextIfChanged('lv-progress-duration', msToTime(track.duration_ms));
      } else {
        progressWrap.hidden = true;
      }
    }

    function updateRecentlyPlayed(sp) {
      if (!sp || sp.error) return;

      var track = sp.track;
      if (!track) return;

      setTextIfChanged('lv-track', track.name || 'Unknown');
      setTextIfChanged('lv-artist', (track.artists || []).join(', '));
      setTextIfChanged('lv-album', track.album || '');
      setTextIfChanged('lv-np-label', 'Last Played');

      applyAlbumArt(el('lv-album-art'), track.album_art || track.album_art_small, track.album || '');

      syncHeroSpotify(track, 'Last played');

      el('lv-progress-wrap').hidden = true;
    }

    var hspQueueFetched = false;

    async function fetchSpotify() {
      try {
        var res = await fetch('/spotify-api.php?action=now-playing');
        var data = await res.json();
        if (data && !data.error && data.track) {
          updateSpotify(data);
          if (!hspQueueFetched) { hspQueueFetched = true; hspFetchQueue(); }
          return;
        }
      } catch (e) { /* fall through */ }

      // Fallback: recently played
      try {
        var res2 = await fetch('/spotify-api.php?action=recently-played');
        var data2 = await res2.json();
        if (data2 && !data2.error) {
          updateRecentlyPlayed(data2);
          if (!hspQueueFetched) { hspQueueFetched = true; hspFetchQueue(); }
        }
      } catch (e) { /* nothing to show */ }
    }

    async function poll() {
      try {
        var res = await fetch('/api/livedata.php');
        var data = await res.json();
        if (data && !data.error) {
          updateLiveData(data);
        }
      } catch (e) {
        grid.classList.add('live-grid--offline');
        el('lv-status').textContent = 'Unavailable';
      }

      fetchSpotify();
    }

    initHeroSpotify();
    poll();
    setInterval(poll, POLL_MS);
  }

  /* ── Easter egg: tap footer copyright 7× to open terminal ── */
  function initEasterEgg() {
    var target = document.querySelector('.site-footer__copy');
    if (!target) return;
    var TAPS_NEEDED = 7;
    var WINDOW_MS = 3000;
    var taps = [];

    target.addEventListener('click', function () {
      var now = Date.now();
      taps.push(now);
      taps = taps.filter(function (t) { return now - t < WINDOW_MS; });

      if (taps.length >= TAPS_NEEDED) {
        taps = [];
        var flash = document.createElement('div');
        flash.className = 'ee-flash';
        document.body.appendChild(flash);
        requestAnimationFrame(function () { flash.classList.add('ee-flash--active'); });
        flash.addEventListener('animationend', function () {
          flash.remove();
          var termSection = document.getElementById('terminal');
          if (termSection) {
            termSection.scrollIntoView({ behavior: 'smooth' });
            var input = termSection.querySelector('.cmd textarea, .cmd input');
            if (input) setTimeout(function () { input.focus(); }, 600);
          } else {
            window.location.href = '/terminal/';
          }
        });
      }
    });
  }

  /* ── Work Showcase Tabs + Video Player ── */
  function initWorkShowcase() {
    var tabs = document.querySelectorAll('.work-tab');
    var panels = document.querySelectorAll('.work-project');
    if (!tabs.length || !panels.length) return;

    function activateTab(tab) {
      tabs.forEach(function (t) {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
        t.setAttribute('tabindex', '-1');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');
      tab.setAttribute('tabindex', '0');

      var targetId = tab.getAttribute('aria-controls');
      panels.forEach(function (p) { p.classList.remove('is-active'); });
      var target = document.getElementById(targetId);
      if (target) target.classList.add('is-active');
    }

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () { activateTab(tab); });
    });

    var tabList = document.querySelector('.work-tabs');
    if (tabList) {
      tabList.addEventListener('keydown', function (e) {
        var arr = Array.from(tabs);
        var idx = arr.indexOf(document.activeElement);
        if (idx < 0) return;
        var next;
        if (e.key === 'ArrowRight') next = arr[(idx + 1) % arr.length];
        else if (e.key === 'ArrowLeft') next = arr[(idx - 1 + arr.length) % arr.length];
        if (next) { e.preventDefault(); next.focus(); activateTab(next); }
      });
    }

    // ── Lightbox ──
    var lb = document.getElementById('work-lightbox');
    if (!lb) return;
    var stage = document.getElementById('wlb-stage');
    var cap = document.getElementById('wlb-caption');
    var closeBtn = document.getElementById('wlb-close');
    var lastFocused = null;

    function openLightbox(card) {
      var slug = card.getAttribute('data-slug');
      var caption = card.getAttribute('data-caption') || '';
      lastFocused = card;

      stage.innerHTML = '';
      var video = document.createElement('video');
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      video.setAttribute('playsinline', '');

      // WebM first for browsers that support it (~30% smaller),
      // MP4 fallback for Safari and older browsers.
      var webmSrc = document.createElement('source');
      webmSrc.src = 'videos/work-web/' + slug + '.webm';
      webmSrc.type = 'video/webm';
      video.appendChild(webmSrc);

      var mp4Src = document.createElement('source');
      mp4Src.src = 'videos/work-web/' + slug + '.mp4';
      mp4Src.type = 'video/mp4';
      video.appendChild(mp4Src);

      stage.appendChild(video);

      cap.textContent = caption;
      lb.classList.add('is-open');
      lb.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';

      setTimeout(function () { closeBtn.focus(); }, 50);

      var playPromise = video.play();
      if (playPromise && playPromise.catch) playPromise.catch(function () {});
    }

    function closeLightbox() {
      var video = stage.querySelector('video');
      if (video) { try { video.pause(); } catch (e) {} }
      lb.classList.remove('is-open');
      lb.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      setTimeout(function () { stage.innerHTML = ''; }, 300);
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    }

    document.querySelectorAll('.wc').forEach(function (card) {
      card.addEventListener('click', function () { openLightbox(card); });
    });

    closeBtn.addEventListener('click', closeLightbox);
    lb.addEventListener('click', function (e) {
      if (e.target === lb || e.target === stage) closeLightbox();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && lb.classList.contains('is-open')) closeLightbox();
    });
  }

  /* ── Mobile FAB nav ── */
  function initFab() {
    const group = document.getElementById('fab-group');
    const main = document.getElementById('fab-main');
    if (!group || !main) return;

    function open() {
      group.classList.add('is-open');
      main.setAttribute('aria-expanded', 'true');
    }
    function close() {
      group.classList.remove('is-open');
      main.setAttribute('aria-expanded', 'false');
    }
    function toggle() { group.classList.contains('is-open') ? close() : open(); }

    main.addEventListener('click', function (e) {
      e.stopPropagation();
      toggle();
    });

    group.querySelectorAll('.fab-mini').forEach(function (btn) {
      btn.addEventListener('click', function () { close(); });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && group.classList.contains('is-open')) close();
    });
  }

  /* ── Boot ── */
  document.addEventListener('DOMContentLoaded', () => {
    initReveal();
    initHeader();
    initSmoothNav();
    initContactForm();
    initHeroParallax();
    initYear();
    initLiveData();
    initWorkShowcase();
    initEasterEgg();
    initFab();
  });
})();
