/**
 * /watch player — MapLibre shell over @parninja/replay (TF 192).
 * Engine/controller: watch/js/replayEngine.js (generated from app packages/replay).
 */
(function () {
  'use strict';

  /** Longest wall-clock step per animation frame, so a backgrounded tab doesn't leap ahead. */
  var MAX_PLAY_STEP_MS = 100;
  var PATH = ReplayEngine.HOLE_PATH_POLYLINE || {
    outline: { color: 'rgba(255,255,255,0.94)', width: 9 },
    main: { color: '#14532d', width: 5 },
  };
  var ESRI_SAT =
    'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';

  var SATELLITE_STYLE = {
    version: 8,
    name: 'parninja-satellite',
    sources: {
      esri: {
        type: 'raster',
        tiles: [ESRI_SAT],
        tileSize: 256,
        attribution: 'Tiles © Esri',
        maxzoom: 19,
      },
    },
    layers: [{ id: 'esri', type: 'raster', source: 'esri' }],
  };

  var state = {
    round: null,
    timeline: null,
    controller: null,
    map: null,
    mapAdapter: null,
    playRaf: null,
    markers: [],
    pinKey: null,
    tickKey: null,
    cardOpen: false,
    /** 'shot' is the tilted view from behind the ball, 'top' the whole hole from above. */
    view: 'top',
    shots: {},
    cameraKey: null,
    lastShot: null,
    glideStart: 0,
    glideEnd: 0,
    frames: [],
    lastHoleNumber: null,
  };

  function ctrlState() {
    return state.controller ? state.controller.getState() : null;
  }

  function syncFromController() {
    var s = ctrlState();
    if (!s) return;
    // Keep aliases used by older helpers during render.
    state.currentTime = s.currentTime;
    state.playing = s.playing;
    state.speed = s.speed;
    state.timeline = s.timeline;
  }

  function $(id) {
    return document.getElementById(id);
  }

  function formatDate(iso) {
    if (!iso) return '';
    var d = new Date(iso + (iso.length === 10 ? 'T12:00:00' : ''));
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }

  /** Zero-padded hh:mm, same as the app's formatRoundDurationHhMm. */
  function formatDurationHhMm(totalMinutes) {
    var h = Math.floor(totalMinutes / 60);
    var m = Math.round(totalMinutes % 60);
    return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
  }

  /** The app's score marks: circles under par, squares over, a second border at two, filled past that. */
  function markClass(score, par) {
    var over = score - par;
    if (over <= -3) return 'under two filled';
    if (over === -2) return 'under two';
    if (over === -1) return 'under';
    if (over === 1) return 'over';
    if (over === 2) return 'worse two';
    if (over >= 3) return 'worse two filled';
    return '';
  }

  function toParText(net) {
    return net === 0 ? 'E' : (net > 0 ? '+' : '') + net;
  }

  function puttsText(putts) {
    return putts + (putts === 1 ? ' putt' : ' putts');
  }

  /** Putts on green — matches ExpandedMicroScorecard.getPutts (blowups contribute none). */
  function getPutts(hole) {
    if (!hole || hole.blowup || !hole.strokes || !hole.strokes.length) return 0;
    var putts = 0;
    hole.strokes.forEach(function (stroke) {
      if (stroke.club !== 'PU' || stroke.lie !== 'Green') return;
      putts += stroke.strokeCount != null ? stroke.strokeCount : 1;
    });
    return putts;
  }

  /** Same "played" rule as the app scorecard: any strokes, or marked a blowup. */
  function isPlayed(hole) {
    return !!hole && (hole.blowup || !!(hole.strokes && hole.strokes.length));
  }

  function holeScore(hole) {
    if (!isPlayed(hole)) return null;
    if (hole.blowup) return (hole.par || 0) * 2;
    if (hole.score != null) return hole.score;
    return null;
  }

  function summarizeHoles(holes) {
    var played = holes.filter(isPlayed);
    var par = 0;
    var score = 0;
    var putts = 0;
    played.forEach(function (hole) {
      par += hole.par || 0;
      score += holeScore(hole) || 0;
      putts += getPutts(hole);
    });
    return { played: played.length, par: par, score: score, putts: putts, net: score - par };
  }

  var BLOWUP_GIF = 'img/blowup-bomb.gif';
  /** Scorecard blowup cells: score for 2.5s, then one bomb loop (BlowupToggle). */
  var BLOWUP_SHOW_MS = 2500;
  var BLOWUP_ANIMATE_MS = ReplayEngine.BLOWUP_ANIMATION_MS || 1680;
  var blowupToggleTimer = null;

  function scheduleBlowupToggle(showBomb) {
    clearTimeout(blowupToggleTimer);
    var cells = document.querySelectorAll('.scorecard .blowup-toggle');
    if (!cells.length) return;
    cells.forEach(function (cell) {
      cell.classList.toggle('show-bomb', showBomb);
      var img = cell.querySelector('img');
      // Re-assigning src restarts the gif so each burst plays from the lit fuse.
      if (showBomb && img) img.src = BLOWUP_GIF + '?t=' + Date.now();
    });
    blowupToggleTimer = setTimeout(function () {
      scheduleBlowupToggle(!showBomb);
    }, showBomb ? BLOWUP_ANIMATE_MS : BLOWUP_SHOW_MS);
  }

  function holeByNumber(n) {
    if (!state.round) return null;
    return (
      state.round.holes.find(function (h) {
        return h.holeNumber === n;
      }) || null
    );
  }

  function currentHoleSeg() {
    syncFromController();
    if (!state.timeline) return null;
    return ReplayEngine.getHoleAtTime(state.timeline, state.currentTime);
  }

  function holeStrokeTimes() {
    var seg = currentHoleSeg();
    if (!seg || !state.timeline) return [];
    return ReplayEngine.getHoleStrokeStartTimes(state.timeline, seg.holeNumber);
  }

  function pausePlayback() {
    if (state.controller) state.controller.setPlaying(false);
    syncFromController();
    clearPlayTimer();
    updateButtons();
  }

  function clearPlayTimer() {
    if (state.playRaf != null) {
      cancelAnimationFrame(state.playRaf);
      state.playRaf = null;
    }
  }

  function seekTo(ms, opts) {
    opts = opts || {};
    if (!state.controller) return;
    state.controller.seekTo(ms, { pause: !!opts.pause });
    syncFromController();
    if (opts.pause) clearPlayTimer();
    renderFrame();
  }

  /** Room beside the controls for the whole scorecard. Matches the wide layout in watch.css. */
  var ROOMY = window.matchMedia('(min-width: 960px) and (min-height: 521px)');

  function el(tag, className, text) {
    var node = document.createElement(tag);
    node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function cardToggle(open) {
    var btn = el('button', 'card-toggle' + (open ? ' open' : ''));
    btn.type = 'button';
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Show less of the scorecard' : 'Show the full scorecard');
    btn.innerHTML =
      '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" d="M6 15l6-6 6 6"/></svg>';
    btn.addEventListener('click', function () {
      state.cardOpen = !open;
      renderScorecard();
      document.querySelector('.card-toggle').focus();
    });
    return btn;
  }

  function makeHoleCell(hole, active, playable) {
    var btn = el('button', 'scorecard-cell' + (active ? ' active' : ''));
    btn.type = 'button';
    btn.disabled = !playable;
    var played = isPlayed(hole);
    var score = holeScore(hole);
    var putts = getPutts(hole);
    var showPutts = played && !hole.blowup;
    btn.setAttribute(
      'aria-label',
      'Hole ' + hole.holeNumber + ', par ' + hole.par + ', ' +
        (score == null ? 'not played' : 'score ' + score + (showPutts ? ', ' + puttsText(putts) : ''))
    );
    if (active) btn.setAttribute('aria-current', 'true');

    btn.appendChild(el('span', 'hole-num', String(hole.holeNumber)));
    var box = el('span', 'hole-score');
    var mark = el('span', 'mark ' + (score == null ? '' : markClass(score, hole.par)));
    mark.appendChild(el('span', 'mark-in', score == null ? '-' : String(score)));
    box.appendChild(mark);
    if (showPutts) box.appendChild(el('span', 'hole-putts', String(putts)));
    if (hole.blowup) {
      box.classList.add('blowup-toggle');
      var bomb = el('img', 'blowup-bomb');
      bomb.src = BLOWUP_GIF;
      bomb.alt = '';
      box.appendChild(bomb);
    }
    btn.appendChild(box);
    btn.addEventListener('click', function () {
      var target = state.timeline && state.timeline.holes.find(function (h) {
        return h.holeNumber === hole.holeNumber;
      });
      if (target) seekTo(target.startMs, { pause: true });
    });
    return btn;
  }

  /** The score with +/- raised on its top corner and putts on its bottom corner. */
  function makeTotal(holes, name, spoken, className) {
    var sum = summarizeHoles(holes);
    var has = sum.played > 0;
    var wrap = el('div', 'total ' + className);
    wrap.setAttribute('role', 'img');
    wrap.setAttribute(
      'aria-label',
      spoken + (has ? ' ' + sum.score + ', ' + toParText(sum.net) + ', ' + puttsText(sum.putts) : ' not played')
    );
    if (name) wrap.appendChild(el('span', 'total-name', name));
    var row = el('span', 'total-row');
    row.appendChild(el('span', 'total-score', has ? String(sum.score) : '-'));
    if (has) {
      var corners = el('span', 'total-corners');
      corners.appendChild(el('span', 'total-net', toParText(sum.net)));
      corners.appendChild(el('span', 'total-putts', String(sum.putts)));
      row.appendChild(corners);
    }
    wrap.appendChild(row);
    return wrap;
  }

  /** The nine being played, or the whole card when it's opened or the screen has room for it. */
  function renderScorecard() {
    var card = $('scorecard');
    card.innerHTML = '';
    if (!state.round) return;
    var seg = currentHoleSeg();
    var activeHole = seg ? seg.holeNumber : null;
    var playable = {};
    if (state.timeline) {
      state.timeline.holes.forEach(function (h) {
        playable[h.holeNumber] = true;
      });
    }
    var holes = state.round.holes.slice().sort(function (a, b) {
      return a.holeNumber - b.holeNumber;
    });
    var nines = [
      { name: 'OUT', spoken: 'Front nine', holes: holes.slice(0, 9) },
      { name: 'IN', spoken: 'Back nine', holes: holes.slice(9, 18) },
    ].filter(function (nine) {
      return nine.holes.length > 0;
    });
    var roomy = ROOMY.matches;
    var full = roomy || !!state.cardOpen;
    card.classList.toggle('full', full);

    if (full) {
      var head = el('div', 'scorecard-head');
      head.appendChild(el('h2', 'scorecard-title', 'Scorecard'));
      head.appendChild(makeTotal(holes, '', 'Round', 'total-round'));
      if (!roomy) head.appendChild(cardToggle(true));
      card.appendChild(head);
    } else {
      var current = nines.find(function (nine) {
        return nine.holes.some(function (h) {
          return h.holeNumber === activeHole;
        });
      });
      nines = [current || nines[0]].filter(Boolean);
    }

    nines.forEach(function (nine) {
      var row = el('div', 'nine');
      nine.holes.forEach(function (hole) {
        row.appendChild(makeHoleCell(hole, hole.holeNumber === activeHole, playable[hole.holeNumber]));
      });
      for (var gap = nine.holes.length; gap < 9; gap++) row.appendChild(el('span', 'cell-gap'));
      row.appendChild(makeTotal(nine.holes, nine.name, nine.spoken, 'total-nine'));
      if (!full) row.appendChild(cardToggle(false));
      card.appendChild(row);
    });

    scheduleBlowupToggle(false);
  }

  function appStoreUrl() {
    var cfg =
      typeof window.SITE_CONFIG === 'object' && window.SITE_CONFIG
        ? window.SITE_CONFIG
        : null;
    var app = cfg && cfg.apps && cfg.apps[0];
    if (app && typeof app.iosUrl === 'string' && app.iosUrl) return app.iosUrl;
    if (typeof APP_STORE_URL === 'string' && APP_STORE_URL) return APP_STORE_URL;
    return '../';
  }

  function wireBrandLink() {
    var link = $('brand-link');
    if (!link) return;
    // No in-app deeplink yet — send visitors to the App Store (or site).
    link.href = appStoreUrl();
    if (/^https?:/i.test(link.href)) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    } else {
      link.removeAttribute('target');
      link.removeAttribute('rel');
    }
  }

  function updateHeader() {
    syncFromController();
    var vm = state.controller
      ? state.controller.getFrameViewModel(state.round)
      : null;
    var seg = vm && vm.holeSegment;
    $('shot-bar').classList.toggle('hidden', !seg);
    if (seg) {
      $('bar-hole').textContent = 'Hole ' + seg.holeNumber;
      $('bar-par').textContent = 'Par ' + seg.par;
    }

    var scrubber = (vm && vm.scrubber) || {
      label: '—',
      strokeTimes: [],
      activeStrokeIndex: -1,
    };
    var labelFrame = state.timeline
      ? ReplayEngine.getFrameAtTime(state.timeline, state.currentTime)
      : null;
    // RoundReplayPlayer labels the blowup hold inline; the shared view-model doesn't.
    $('scrubber-label').textContent =
      labelFrame && labelFrame.event === 'blowup' ? 'Blowup' : scrubber.label;
    $('scrubber-detail').textContent = strokeDetail(labelFrame, scrubber);

    var tickKey =
      (seg ? seg.holeNumber : '') +
      '|' +
      scrubber.activeStrokeIndex +
      '|' +
      scrubber.strokeTimes.join(',');
    if (tickKey !== state.tickKey) {
      state.tickKey = tickKey;
      renderTicks(scrubber);
    }

    var yards = vm && vm.yardsRemaining != null && !(labelFrame && labelFrame.event === 'blowup');
    $('yards-left').hidden = !yards;
    if (yards) $('yards-value').textContent = String(Math.round(vm.yardsRemaining));
  }

  /** Same words as the app's replay: "8I from the rough, 128 yds", or "from 20 ft" on the green. */
  function strokeDetail(frame, scrubber) {
    if (!frame || frame.event === 'blowup' || frame.pathKind === 'walk') return '';
    if (frame.pathKind === 'putt') {
      var putts = frame.puttTracker;
      return putts && putts.firstFeet > 0
        ? 'from ' + Math.round(putts.firstFeet) + ' ft'
        : '';
    }
    var start = scrubber.strokeTimes[Math.max(scrubber.activeStrokeIndex, 0)];
    var shot = start != null ? ReplayEngine.getFrameAtTime(state.timeline, start) : null;
    return shot ? ReplayEngine.shotWords(shot) : '';
  }

  function renderTicks(scrubber) {
    var ticks = $('scrubber-ticks');
    ticks.innerHTML = '';
    scrubber.strokeTimes.forEach(function (t, i) {
      var tickFrame = state.timeline
        ? ReplayEngine.getFrameAtTime(state.timeline, t)
        : null;
      var isPutt = tickFrame && tickFrame.pathKind === 'putt';
      var tickLabel = isPutt
        ? 'PU'
        : String((tickFrame && tickFrame.club) || i + 1).toUpperCase();
      var tickColor = PinLabel.lieColor(isPutt ? 'Green' : tickFrame && tickFrame.lie);
      var penalty =
        tickFrame && tickFrame.penalty > 0 ? Math.round(tickFrame.penalty) : 0;

      var b = document.createElement('button');
      b.type = 'button';
      b.className =
        'scrubber-tick' + (i === scrubber.activeStrokeIndex ? ' active' : '');
      b.textContent = tickLabel;
      if (tickColor) b.style.backgroundColor = tickColor;
      if (penalty > 0) {
        var badge = document.createElement('span');
        badge.className = 'penalty-badge';
        badge.textContent = '+' + penalty;
        badge.setAttribute('aria-hidden', 'true');
        b.appendChild(badge);
      }
      b.setAttribute(
        'aria-label',
        penalty > 0
          ? 'Shot ' +
              (i + 1) +
              ', ' +
              penalty +
              ' penalty stroke' +
              (penalty === 1 ? '' : 's')
          : isPutt
            ? 'Putting'
            : 'Shot ' + (i + 1)
      );
      b.setAttribute(
        'aria-pressed',
        i === scrubber.activeStrokeIndex ? 'true' : 'false'
      );
      b.addEventListener('click', function () {
        seekTo(t, { pause: true });
      });
      ticks.appendChild(b);
    });
  }

  function updateButtons() {
    syncFromController();
    var playBtn = $('btn-play');
    var playIcon = playBtn.querySelector('.icon-play');
    var pauseIcon = playBtn.querySelector('.icon-pause');
    if (playIcon && pauseIcon) {
      if (state.playing) {
        playIcon.hidden = true;
        pauseIcon.hidden = false;
      } else {
        playIcon.hidden = false;
        pauseIcon.hidden = true;
      }
    }
    playBtn.title = state.playing ? 'Pause' : 'Play';
    playBtn.setAttribute('aria-label', state.playing ? 'Pause' : 'Play');
    $('speed-value').textContent = state.speed + 'x';
    $('btn-speed').setAttribute('aria-label', 'Speed ' + state.speed + 'x');

    var vm = state.controller
      ? state.controller.getFrameViewModel(state.round)
      : null;
    $('btn-prev-stroke').disabled = !(vm && vm.canPrevStroke);
    $('btn-next-stroke').disabled = !(vm && vm.canNextStroke);
    $('btn-prev-hole').disabled = !(vm && vm.canPrevHole);
    $('btn-next-hole').disabled = !(vm && vm.canNextHole);
  }

  function clearMarkers() {
    state.markers.forEach(function (m) {
      m.remove();
    });
    state.markers = [];
    state.pinKey = null;
    hidePuttOverlay();
  }

  function hidePuttOverlay() {
    var puttEl = $('putt-overlay');
    if (puttEl && !puttEl.classList.contains('hidden')) {
      puttEl.innerHTML = '';
      puttEl.classList.add('hidden');
    }
  }

  function setTrailSegments(segments, ball) {
    if (!state.mapAdapter) return;
    state.mapAdapter.setPathSegments(
      segments || [],
      {
        outlineColor: PATH.outline.color,
        outlineWidth: PATH.outline.width,
        mainColor: PATH.main.color,
        mainWidth: PATH.main.width,
      },
      ball || null
    );
  }

  /**
   * Ball between engine frames around `t` (shared with app via ReplayEngine).
   * Fallback keeps /watch working if an older IIFE is cached.
   */
  function ballAt(t) {
    if (ReplayEngine.interpolateBallAtTime && state.timeline) {
      return ReplayEngine.interpolateBallAtTime(state.timeline, t);
    }
    var frames = state.frames;
    if (!frames.length) return null;
    var lo = 0;
    var hi = frames.length - 1;
    if (t < frames[0].timestamp) hi = 0;
    while (lo < hi) {
      var mid = (lo + hi + 1) >> 1;
      if (frames[mid].timestamp <= t) lo = mid;
      else hi = mid - 1;
    }
    var a = frames[lo];
    var b = frames[lo + 1];
    var position = a.position;
    if (
      b &&
      b.timestamp > a.timestamp &&
      b.holeNumber === a.holeNumber &&
      b.strokeNumber === a.strokeNumber &&
      b.pathKind === a.pathKind
    ) {
      var f = Math.max(0, Math.min(1, (t - a.timestamp) / (b.timestamp - a.timestamp)));
      position = {
        latitude: a.position.latitude + (b.position.latitude - a.position.latitude) * f,
        longitude: a.position.longitude + (b.position.longitude - a.position.longitude) * f,
      };
    }
    return { position: position, from: a.position, pathKind: a.pathKind, holeNumber: a.holeNumber };
  }

  /** Trail up to `t` for this hole, ending exactly at the ball. */
  function trailTo(t, holeNumber, ball) {
    if (ReplayEngine.getReplaySwingTrail && state.timeline) {
      return ReplayEngine.getReplaySwingTrail(state.timeline, t, holeNumber);
    }
    var segments = ReplayEngine.getReplayPathSegments(state.timeline, t).filter(function (s) {
      return s.kind === 'swing' && s.holeNumber === holeNumber && s.coordinates.length >= 2;
    });
    if (!ball || ball.pathKind !== 'swing' || ball.holeNumber !== holeNumber) return segments;
    var tip = ball.position;
    var last = segments[segments.length - 1];
    if (last) {
      var end = last.coordinates[last.coordinates.length - 1];
      if (end.latitude !== tip.latitude || end.longitude !== tip.longitude) {
        segments[segments.length - 1] = {
          kind: last.kind,
          holeNumber: last.holeNumber,
          coordinates: last.coordinates.concat([tip]),
        };
      }
    } else if (ball.from.latitude !== tip.latitude || ball.from.longitude !== tip.longitude) {
      segments.push({ kind: 'swing', holeNumber: holeNumber, coordinates: [ball.from, tip] });
    }
    return segments;
  }

  function makePinElement(label, lie, selected, offsetSide, penalty) {
    var stack = document.createElement('div');
    stack.className = 'pin-stack' + (selected ? ' selected' : '');

    var dot = document.createElement('div');
    dot.className = 'pin-dot';

    var pillWrap = document.createElement('div');
    pillWrap.className = 'pin-pill-wrap ' + (offsetSide || 'up');

    var pill = document.createElement('div');
    pill.className = 'pin-pill' + (selected ? ' selected' : '');
    var color = PinLabel.lieColor(lie);
    if (color) pill.style.backgroundColor = color;
    else pill.classList.add('no-lie');
    pill.textContent = label;
    pillWrap.appendChild(pill);

    var penaltyCount = Math.round(penalty || 0);
    if (penaltyCount > 0) {
      var badge = document.createElement('span');
      badge.className = 'penalty-badge pin-penalty';
      badge.textContent = '+' + penaltyCount;
      badge.setAttribute('aria-hidden', 'true');
      pillWrap.appendChild(badge);
    }

    stack.appendChild(dot);
    stack.appendChild(pillWrap);
    return stack;
  }

  var SVG_NS = 'http://www.w3.org/2000/svg';

  function svgEl(name, attrs, text) {
    var el = document.createElementNS(SVG_NS, name);
    Object.keys(attrs).forEach(function (key) {
      el.setAttribute(key, String(attrs[key]));
    });
    if (text != null) el.textContent = text;
    return el;
  }

  function puttReadout(name, feet, words) {
    var box = document.createElement('div');
    box.className = 'putt-readout';
    [
      ['putt-readout-name', name],
      ['putt-readout-feet', Math.round(feet) + ' ft'],
      ['putt-readout-words', words],
    ].forEach(function (line) {
      if (!line[1]) return;
      var span = document.createElement('span');
      span.className = line[0];
      span.textContent = line[1];
      box.appendChild(span);
    });
    return box;
  }

  /** The app's PuttGreenTracker: the green turned to match the map, with the ball rolling between numbered spots. */
  function buildPuttGreenEl(tracker) {
    var green = tracker.green;
    var mapWrap = document.querySelector('.watch-map-wrap');
    var width = 226;
    var height = Math.max(90, Math.min(190, (mapWrap ? mapWrap.clientHeight : 600) - 178));
    var cx = width / 2;
    var cy = height / 2;
    var edge = cy - 20;
    var maxFeet = Math.max(8, green.maxFeet || tracker.maxFeet || 20);
    var turn = typeof green.mapAlignDeg === 'number' ? green.mapAlignDeg : 0;

    function toPx(p) {
      var feet = Math.hypot(p.x, p.y);
      var scale = feet > 0 ? (ReplayEngine.reachForFeet(feet, maxFeet) * edge) / feet : 0;
      return { x: cx + p.x * scale, y: cy + p.y * scale };
    }
    /** Keeps lettering level while the green is turned. */
    function level(at) {
      return 'rotate(' + -turn + ' ' + at.x + ' ' + at.y + ')';
    }
    function toMark(polar) {
      return polar ? { feet: Math.round(polar.radiusFeet), polar: polar } : undefined;
    }

    var marks = green.marks || {};
    // The second spot appears once the first putt has stopped there.
    var showSecond = !!marks.second && tracker.puttCount > 1 && tracker.phase !== 'track';

    var wrap = document.createElement('div');
    wrap.className = 'putt-tracker putt-tracker-green';
    wrap.setAttribute(
      'aria-label',
      tracker.phase === 'result'
        ? tracker.puttCount + (tracker.puttCount === 1 ? ' putt' : ' putts')
        : 'Putting'
    );

    var readouts = document.createElement('div');
    readouts.className = 'putt-readouts';
    readouts.appendChild(puttReadout('First putt', tracker.firstFeet));
    if (showSecond) {
      var words = ReplayEngine.leaveWords({
        first: toMark(marks.first),
        second: toMark(marks.second),
      });
      var second = puttReadout('Second putt', tracker.secondFeet, words);
      second.classList.add('wide');
      readouts.appendChild(second);
    }
    wrap.appendChild(readouts);

    var svg = svgEl('svg', { width: width, height: height, viewBox: '0 0 ' + width + ' ' + height });
    svg.setAttribute('class', 'putt-green-svg');
    var aligned = svgEl('g', { transform: 'rotate(' + turn + ' ' + cx + ' ' + cy + ')' });

    var spots = [];
    if (marks.first) spots.push({ number: '1', mark: marks.first });
    if (showSecond) spots.push({ number: '2', mark: marks.second });
    spots.forEach(function (spot) {
      spot.at = toPx(ReplayEngine.polarToPinFeet(spot.mark));
      aligned.appendChild(
        svgEl('circle', {
          class: 'putt-ring',
          cx: cx,
          cy: cy,
          r: ReplayEngine.reachForFeet(spot.mark.radiusFeet, maxFeet) * edge,
        })
      );
    });
    if (marks.first) {
      aligned.appendChild(
        svgEl('line', { class: 'putt-line', x1: spots[0].at.x, y1: spots[0].at.y, x2: cx, y2: cy })
      );
    }
    if (typeof green.teeBearingDeg === 'number' && isFinite(green.teeBearingDeg)) {
      var tee = toPx(
        ReplayEngine.polarToPinFeet({ bearingDeg: green.teeBearingDeg, radiusFeet: maxFeet })
      );
      aligned.appendChild(
        svgEl('text', { class: 'putt-tee', x: tee.x, y: tee.y + 4, transform: level(tee) }, 'Tee')
      );
    }
    spots.forEach(function (spot) {
      aligned.appendChild(svgEl('circle', { class: 'putt-spot', cx: spot.at.x, cy: spot.at.y, r: 12 }));
      aligned.appendChild(
        svgEl(
          'text',
          { class: 'putt-number', x: spot.at.x, y: spot.at.y + 5, transform: level(spot.at) },
          spot.number
        )
      );
    });
    if (tracker.phase !== 'result' && green.current) {
      var ball = toPx(green.current);
      aligned.appendChild(svgEl('circle', { class: 'putt-ball', cx: ball.x, cy: ball.y, r: 6 }));
    }
    svg.appendChild(aligned);
    svg.appendChild(svgEl('circle', { class: 'putt-cup', cx: cx, cy: cy, r: 4 }));
    svg.appendChild(svgEl('path', { class: 'putt-pin', d: 'M' + cx + ' ' + cy + 'v-22l12 5.5-12 5.5' }));
    var field = el('div', 'putt-green-field');
    field.appendChild(svg);
    // Three putts or more: the ball rests by the hole while the count goes up.
    if (tracker.puttCount > 2 && tracker.puttsTaken > 1) {
      var count = el('div', 'putt-green-count');
      count.appendChild(el('span', 'putt-green-count-number', String(tracker.puttsTaken)));
      count.appendChild(el('span', 'putt-readout-name', 'putts'));
      field.appendChild(count);
    }
    wrap.appendChild(field);
    return wrap;
  }

  function buildPuttTrackerEl(tracker) {
    if (tracker && tracker.green) return buildPuttGreenEl(tracker);

    var wrap = document.createElement('div');
    wrap.className = 'putt-tracker';
    // App: scale max = 1.5× first putt (puttTrackerMaxFeet).
    var maxFeet =
      tracker.maxFeet ||
      (ReplayEngine.puttTrackerMaxFeet
        ? ReplayEngine.puttTrackerMaxFeet(tracker.firstFeet || 0)
        : Math.max(10, Math.round((tracker.firstFeet || 0) * 1.5)));
    var clamp = function (ft) {
      return maxFeet <= 0 ? 0 : Math.max(0, Math.min(1, ft / maxFeet));
    };
    var isRolling = tracker.phase !== 'result';
    // 3+ putts: once the second putt is rolling, count up live (2 → 3 → N).
    var showLiveCounter =
      isRolling && tracker.puttCount > 2 && (tracker.puttsTaken || 0) >= 2;
    wrap.setAttribute(
      'aria-label',
      tracker.phase === 'result'
        ? tracker.puttCount === 1
          ? '1 putt'
          : tracker.puttCount + ' putts'
        : showLiveCounter
          ? 'Putt ' + tracker.puttsTaken + ', ' + Math.round(tracker.currentFeet) + "'"
          : Math.round(tracker.currentFeet) + "'"
    );

    if (showLiveCounter) {
      var counter = document.createElement('div');
      counter.className = 'putt-tracker-result';
      counter.innerHTML =
        '<span class="count ouch">' +
        tracker.puttsTaken +
        '</span><span class="label">putts…</span>';
      wrap.appendChild(counter);
    } else if (tracker.phase === 'result') {
      var result = document.createElement('div');
      result.className = 'putt-tracker-result';
      result.innerHTML =
        '<span class="count">' +
        tracker.puttCount +
        '</span><span class="label">' +
        (tracker.puttCount === 1 ? 'putt' : 'putts') +
        '</span>';
      wrap.appendChild(result);
    }

    var row = document.createElement('div');
    row.className = 'putt-track-row';

    var flag = document.createElement('div');
    flag.className = 'putt-flag';
    flag.innerHTML =
      '<div class="putt-flag-pole"></div><div class="putt-flag-cloth"></div><div class="putt-flag-cup"></div>';
    row.appendChild(flag);

    var track = document.createElement('div');
    track.className = 'putt-track';
    track.innerHTML = '<div class="putt-track-line"></div>';

    if (tracker.firstFeet > 0) {
      var f1 = document.createElement('div');
      f1.className = 'putt-frame';
      f1.style.left = clamp(tracker.firstFeet) * 100 + '%';
      f1.innerHTML =
        '<div class="putt-frame-box">' +
        Math.round(tracker.firstFeet) +
        "'</div><div class=\"putt-frame-point\"></div>";
      track.appendChild(f1);
    }
    if (tracker.puttCount > 1 && tracker.secondFeet > 0) {
      var f2 = document.createElement('div');
      f2.className = 'putt-frame';
      f2.style.left = clamp(tracker.secondFeet) * 100 + '%';
      f2.innerHTML =
        '<div class="putt-frame-box">' +
        Math.round(tracker.secondFeet) +
        "'</div><div class=\"putt-frame-point\"></div>";
      track.appendChild(f2);
    }
    if (isRolling) {
      var dot = document.createElement('div');
      dot.className = 'putt-dot';
      dot.style.left = clamp(tracker.currentFeet) * 100 + '%';
      track.appendChild(dot);
    }
    row.appendChild(track);

    var end = document.createElement('div');
    end.className = 'putt-scale-end';
    end.textContent = maxFeet + "'";
    row.appendChild(end);

    wrap.appendChild(row);
    return wrap;
  }

  function mapChromePadding() {
    var wrap = document.querySelector('.watch-map-wrap');
    var h = wrap ? wrap.clientHeight : 600;
    var w = wrap ? wrap.clientWidth : 400;
    // Chrome is off-map; region uses safeInset 0.08. Light pad for yards/putt card only.
    // A label reaches about 45px either side of its dot.
    var side = Math.max(36, Math.round(w * 0.03));
    return {
      top: Math.max(12, Math.round(h * 0.04)),
      bottom: Math.max(12, Math.round(h * 0.04)),
      left: side,
      right: side,
    };
  }

  /** Hole frame: tee + green + swing GPS. Replay chrome is off-map → inset 0.08. */
  var REPLAY_MAP_SAFE_INSET = 0.08;
  /** Half the app's stroke-pin box (72px): room for a pill above its GPS dot. */
  var REPLAY_PIN_CLEARANCE_PX = 36;
  /** Height of the shot bar in watch.css. */
  var SHOT_BAR_PX = 50;
  /** How long the camera takes to get to the next shot at 1x. */
  var GLIDE_MS = 1100;

  /** Same as the app: the safe box starts below the shot bar (+ pin clearance), unless the bar sits in a corner. */
  function cameraInsets() {
    var bar = $('shot-bar');
    var wrap = document.querySelector('.watch-map-wrap');
    var mapHeight = wrap ? wrap.clientHeight : 0;
    if (!mapHeight || !bar.offsetHeight) return { safeInset: REPLAY_MAP_SAFE_INSET };
    var corner = barInCorner();
    // Two lines of words at most, so the map holds still from shot to shot.
    var top = corner ? 0 : bar.offsetTop + SHOT_BAR_PX;
    var topInset = (top + REPLAY_PIN_CLEARANCE_PX) / mapHeight;
    return {
      safeInset: REPLAY_MAP_SAFE_INSET,
      safeInsetTop: Math.max(REPLAY_MAP_SAFE_INSET, topInset),
    };
  }

  function barInCorner() {
    return $('shot-bar').offsetWidth < document.querySelector('.watch-map-wrap').clientWidth * 0.6;
  }

  /** Where each swing starts and lands, by hole and shot. */
  function readShots(frames) {
    var shots = {};
    frames.forEach(function (frame) {
      if (frame.pathKind !== 'swing' || frame.event === 'blowup') return;
      var key = frame.holeNumber + '|' + frame.strokeNumber;
      var shot = shots[key];
      if (!shot) {
        shot = shots[key] = { key: key, from: frame.position, club: frame.club, start: frame.timestamp };
      }
      shot.to = frame.position;
      shot.end = frame.timestamp;
    });
    Object.keys(shots).forEach(function (key) {
      var shot = shots[key];
      shot.peak = ShotCamera.peakMetres(ShotCamera.distance(shot.from, shot.to), shot.club);
    });
    return shots;
  }

  /** The swing to show in the tilted view, or null when the hole is shown from above. */
  function tiltedShot(frame) {
    if (state.view !== 'shot' || !frame || frame.pathKind !== 'swing' || frame.event === 'blowup') return null;
    return state.shots[frame.holeNumber + '|' + frame.strokeNumber] || null;
  }

  function tiltedView(shot, holeNumber) {
    var wrap = document.querySelector('.watch-map-wrap');
    var size = { width: wrap.clientWidth, height: wrap.clientHeight };
    var bar = $('shot-bar');
    var clear = barInCorner() ? 24 : bar.offsetTop + SHOT_BAR_PX + 24;
    var onHole = state.frames.filter(function (f) {
      return f.holeNumber === holeNumber;
    });
    // Some of the hole ahead stays in the picture, not just the landing spot.
    return ShotCamera.viewFor(
      shot,
      onHole[onHole.length - 1].position,
      size,
      Math.max(clear, Math.round(size.height * 0.24))
    );
  }

  function frameWholeHole(holeNumber, duration) {
    var region = ReplayEngine.getHoleCameraRegion(
      state.timeline,
      holeNumber,
      holeByNumber(holeNumber),
      cameraInsets()
    );
    if (!region) return;
    state.mapAdapter.fitRegion(region, {
      animated: duration > 0,
      duration: duration,
      padding: mapChromePadding(),
    });
  }

  /** Moves the camera when the shot or the view changes. Play waits for it, so no flight is missed. */
  function frameCamera(opts) {
    opts = opts || {};
    if (!state.mapAdapter || !state.map || !state.timeline) return;
    var frame = ReplayEngine.getFrameAtTime(state.timeline, state.currentTime);
    if (!frame) return;
    var shot = tiltedShot(frame);
    var view = shot && tiltedView(shot, frame.holeNumber);
    var key = view ? shot.key : 'hole ' + frame.holeNumber;
    if (key === state.cameraKey && !opts.force) return;
    var first = state.cameraKey == null;
    var changed = key !== state.cameraKey;
    var tilting = !!view || state.map.getPitch() > 1;
    if (changed) state.lastShot = state.shownShot || null;
    state.shownShot = view ? shot : null;
    state.cameraKey = key;
    state.map.resize();

    var duration = first || opts.animated === false ? 0 : tilting ? GLIDE_MS / (state.speed || 1) : 400;
    if (changed || duration === 0) {
      state.glideStart = performance.now();
      state.glideEnd = state.glideStart + (tilting ? duration : 0);
    }
    if (view) {
      state.map.easeTo({
        center: [view.center.longitude, view.center.latitude],
        zoom: view.zoom,
        pitch: view.pitch,
        bearing: view.bearing,
        padding: { top: 0, bottom: 0, left: 0, right: 0 },
        duration: duration,
      });
    } else {
      frameWholeHole(frame.holeNumber, duration);
    }
  }

  function scheduleReframe(animated) {
    frameCamera({ force: true, animated: animated !== false });
  }

  /** The map's camera right now, for ShotCamera. */
  function currentView() {
    var center = state.map.getCenter();
    return {
      center: { latitude: center.lat, longitude: center.lng },
      zoom: state.map.getZoom(),
      pitch: state.map.getPitch(),
      bearing: state.map.getBearing(),
    };
  }

  /** Line, ball and their shadows, up to `t` of the way through the shot. */
  function drawTracer(group, shot, t, view, size, withBall) {
    if (!group.firstChild) {
      ['tracer-shadow', 'tracer-edge', 'tracer-line'].forEach(function (name) {
        group.appendChild(svgEl('polyline', { class: name }));
      });
      group.appendChild(svgEl('ellipse', { class: 'tracer-ball-shadow', rx: 5, ry: 3 }));
      group.appendChild(svgEl('circle', { class: 'tracer-ball', r: 7 }));
    }
    var steps = Math.max(1, Math.ceil(t * 48));
    var air = [];
    var ground = [];
    for (var i = 0; i <= steps; i++) {
      var ball = ShotCamera.ballAt(shot, (t * i) / steps);
      var up = ShotCamera.project(view, size, ball.position, ball.height);
      var down = ShotCamera.project(view, size, ball.position, 0);
      if (up) air.push(up);
      if (down) ground.push(down);
    }
    function path(points) {
      return points
        .map(function (p) {
          return p.x.toFixed(1) + ',' + p.y.toFixed(1);
        })
        .join(' ');
    }
    var parts = group.children;
    parts[0].setAttribute('points', path(ground));
    parts[1].setAttribute('points', path(air));
    parts[2].setAttribute('points', path(air));
    [ground, air].forEach(function (points, n) {
      var tip = points[points.length - 1];
      var dot = parts[3 + n];
      dot.style.display = tip && withBall ? '' : 'none';
      if (!tip) return;
      dot.setAttribute('cx', tip.x.toFixed(1));
      dot.setAttribute('cy', tip.y.toFixed(1));
    });
  }

  /** Redrawn whenever the map or the ball moves. The last shot fades while the camera leaves it. */
  function drawTracers() {
    var last = $('tracer-last');
    var now = $('tracer-now');
    var shot = state.shownShot;
    var left = state.glideEnd > state.glideStart
      ? (state.glideEnd - performance.now()) / (state.glideEnd - state.glideStart)
      : 0;
    var wrap = document.querySelector('.watch-map-wrap');
    var size = { width: wrap.clientWidth, height: wrap.clientHeight };
    var fade = state.lastShot && state.lastShot !== shot ? Math.max(0, Math.min(1, left)) : 0;
    last.style.display = fade ? '' : 'none';
    now.style.display = shot ? '' : 'none';
    if (!fade && !shot) return;
    var view = currentView();
    if (fade) {
      last.style.opacity = String(fade);
      drawTracer(last, state.lastShot, 1, view, size, false);
    }
    if (shot) {
      var t = shot.end > shot.start ? (state.currentTime - shot.start) / (shot.end - shot.start) : 1;
      drawTracer(now, shot, Math.max(0, Math.min(1, t)), view, size, true);
    }
  }

  var VIEW_KEY = 'parninja-replay-view';
  var VIEWS = {
    // What the button switches to.
    shot: { word: 'Top-down', icon: 'M5 3h14v18H5zM12 7v10M9 10l3-3 3 3' },
    top: { word: 'Tilted', icon: 'M8 5h8l5 14H3zM12 16V9M9.5 11.5L12 9l2.5 2.5' },
  };

  function showViewButton() {
    var view = VIEWS[state.view];
    $('btn-view').hidden = false;
    $('view-word').textContent = view.word;
    $('view-icon').setAttribute('d', view.icon);
    $('btn-view').setAttribute('aria-label', 'Switch to the ' + view.word.toLowerCase() + ' view');
  }

  function firstView() {
    var saved = null;
    try {
      saved = localStorage.getItem(VIEW_KEY);
    } catch (err) {
      // Private windows can refuse storage. The view just isn't remembered.
    }
    if (saved === 'top' || saved === 'shot') return saved;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'top' : 'shot';
  }

  function switchView() {
    state.view = state.view === 'shot' ? 'top' : 'shot';
    try {
      localStorage.setItem(VIEW_KEY, state.view);
    } catch (err) {
      // As above.
    }
    showViewButton();
    renderFrame();
  }

  function showPuttOverlay(tracker) {
    var el = $('putt-overlay');
    if (!el) return;
    el.innerHTML = '';
    el.appendChild(buildPuttTrackerEl(tracker));
    el.classList.remove('hidden');
  }

  function renderFrame() {
    if (!state.map || !state.controller) return;
    syncFromController();
    var frame = ReplayEngine.getFrameAtTime(state.timeline, state.currentTime);
    // The nearest frame can be the next shot's a moment early. Start that shot now, so the words change with the camera.
    var next = tiltedShot(frame);
    if (next && state.currentTime < next.start) {
      state.controller.seekTo(next.start);
      syncFromController();
    }
    var seg = currentHoleSeg();
    var holeNumber = seg ? seg.holeNumber : null;

    if (holeNumber != null && holeNumber !== state.lastHoleNumber) {
      if (state.lastHoleNumber != null && state.mapAdapter) {
        state.mapAdapter.clearHoleOverlays();
      }
      state.lastHoleNumber = holeNumber;
      renderScorecard();
    }

    updateHeader();
    updateButtons();
    frameCamera();

    var empty = $('map-empty');
    if (!frame || holeNumber == null) {
      clearMarkers();
      setTrailSegments([]);
      empty.classList.add('visible');
      return;
    }
    empty.classList.remove('visible');

    if (state.shownShot) {
      setTrailSegments([]);
    } else {
      var ball = ballAt(state.currentTime);
      setTrailSegments(
        trailTo(state.currentTime, holeNumber, ball),
        ball && ball.holeNumber === holeNumber ? ball.position : frame.position
      );
    }
    drawTracers();

    renderPins(holeNumber, frame.strokeNumber);

    var isBlowupHold = frame.event === 'blowup';
    setBlowupOverlay(isBlowupHold);

    // Keep stable full-hole framing; putt chrome is a light top overlay only.
    if (!isBlowupHold && frame.pathKind === 'putt' && frame.puttTracker) {
      showPuttOverlay(frame.puttTracker);
    } else {
      hidePuttOverlay();
    }
  }

  /** How much latitude one label covers on this hole's map, so labels that would overlap fan out. */
  function labelHeightDegrees(holeNumber) {
    var wrap = document.querySelector('.watch-map-wrap');
    var region = ReplayEngine.getHoleCameraRegion(
      state.timeline,
      holeNumber,
      holeByNumber(holeNumber),
      cameraInsets()
    );
    if (!region || !wrap || !wrap.clientHeight) return undefined;
    return (region.latitudeDelta * 34) / wrap.clientHeight;
  }

  /** Pins are DOM markers; only rebuild when the reached set or the selected stroke changes. */
  function renderPins(holeNumber, selectedStroke) {
    var pins = ReplayEngine.getReplayPins(state.timeline, state.currentTime).filter(
      function (p) {
        // Tilted, the earlier shots are behind the camera.
        return p.holeNumber === holeNumber && (!state.shownShot || p.strokeNumber === selectedStroke);
      }
    );
    var key =
      (state.shownShot ? 'tilted|' : '') +
      holeNumber +
      '|' +
      selectedStroke +
      '|' +
      pins
        .map(function (p) {
          return p.strokeNumber;
        })
        .join(',');
    if (key === state.pinKey) return;

    state.markers.forEach(function (m) {
      m.remove();
    });
    state.markers = [];
    state.pinKey = key;

    var offsets = PinLabel.mapPinOffsetsForCrowd(
      pins.map(function (p) {
        return p.position;
      }),
      labelHeightDegrees(holeNumber)
    );
    pins.forEach(function (pin, i) {
      var el = makePinElement(
        pin.pinLabel || pin.club || '',
        pin.lie,
        pin.strokeNumber === selectedStroke,
        // The shot heads up and to the left of its label.
        state.shownShot ? 'up-right' : offsets[i],
        pin.penalty
      );
      var marker = new maplibregl.Marker({
        element: el,
        anchor: 'center',
        offset: [0, 0],
      })
        .setLngLat([pin.position.longitude, pin.position.latitude])
        .addTo(state.map);
      state.markers.push(marker);
    });
  }

  /** Bomb plays once per blowup hold (app BlowupAnimation); restart the gif on each entry. */
  function setBlowupOverlay(show) {
    var el = $('blowup-overlay');
    if (!el) return;
    var visible = !el.classList.contains('hidden');
    if (show === visible) return;
    var img = el.querySelector('img');
    if (show) {
      if (img) img.src = BLOWUP_GIF + '?t=' + Date.now();
      el.classList.remove('hidden');
    } else {
      el.classList.add('hidden');
      if (img) img.removeAttribute('src');
    }
  }

  /**
   * Advance by real elapsed time each display frame. The controller's playTick steps a fixed
   * 33ms per call, which judders against 60/120Hz refresh when driven by setInterval.
   */
  function schedulePlay() {
    clearPlayTimer();
    syncFromController();
    if (!state.playing || !state.controller) return;
    var last = null;
    function step(now) {
      state.playRaf = null;
      syncFromController();
      if (!state.playing) return;
      var dt = last == null ? 0 : Math.min(MAX_PLAY_STEP_MS, now - last);
      last = now;
      if (now < state.glideEnd) dt = 0;
      var next = state.currentTime + dt * state.speed;
      if (next >= state.timeline.duration) {
        state.controller.seekTo(state.timeline.duration);
        state.controller.setPlaying(false);
        syncFromController();
        renderFrame();
        return;
      }
      state.controller.seekTo(next);
      syncFromController();
      renderFrame();
      state.playRaf = requestAnimationFrame(step);
    }
    state.playRaf = requestAnimationFrame(step);
  }

  function togglePlayback() {
    if (!state.controller) return;
    syncFromController();
    if (state.playing) {
      pausePlayback();
      return;
    }
    if (state.currentTime >= state.timeline.duration) {
      state.controller.seekTo(0);
    }
    state.controller.setPlaying(true);
    syncFromController();
    updateButtons();
    schedulePlay();
  }

  function cycleSpeed() {
    if (!state.controller) return;
    state.controller.cycleSpeed();
    syncFromController();
    updateButtons();
    if (state.playing) schedulePlay();
  }

  function skipNextStroke() {
    if (!state.controller) return;
    state.controller.nextStroke();
    syncFromController();
    clearPlayTimer();
    renderFrame();
  }

  function skipPrevStroke() {
    if (!state.controller) return;
    state.controller.prevStroke();
    syncFromController();
    clearPlayTimer();
    renderFrame();
  }

  function skipNextHole() {
    if (!state.controller) return;
    state.controller.nextHole();
    syncFromController();
    clearPlayTimer();
    renderFrame();
  }

  function skipPrevHole() {
    if (!state.controller) return;
    state.controller.prevHole();
    syncFromController();
    clearPlayTimer();
    renderFrame();
  }

  function bindControls() {
    $('btn-play').addEventListener('click', togglePlayback);
    $('btn-speed').addEventListener('click', cycleSpeed);
    $('btn-view').addEventListener('click', switchView);
    $('btn-next-stroke').addEventListener('click', skipNextStroke);
    $('btn-prev-stroke').addEventListener('click', skipPrevStroke);
    $('btn-next-hole').addEventListener('click', skipNextHole);
    $('btn-prev-hole').addEventListener('click', skipPrevHole);

    document.addEventListener('keydown', function (e) {
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        togglePlayback();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        skipNextStroke();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        skipPrevStroke();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        skipNextHole();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        skipPrevHole();
      }
    });
  }

  function initMap(cb) {
    var map = new maplibregl.Map({
      container: 'watch-map',
      style: SATELLITE_STYLE,
      center: [-116.1648, 43.5912],
      zoom: 15.5,
      attributionControl: true,
    });
    state.map = map;
    state.mapAdapter = MapLibreReplayAdapter.create(map, {
      onClear: clearMarkers,
    });
    map.on('move', drawTracers);
    // Not 'load', which waits for every satellite picture before the scorecard could show.
    map.once('style.load', function () {
      // Warm path layers via empty segments
      setTrailSegments([]);
      map.resize();
      if (cb) cb();
    });

    // Dock layout changes map height — resize canvas only (refit on hole change).
    var resizeTimer = null;
    function onMapBoxChange() {
      if (state.map) state.map.resize();
      clearTimeout(resizeTimer);
      // One soft reframe after layout settles so first paint / rotate stays framed.
      // Contract: primary refit is hole change; this is web dock / orientation only.
      resizeTimer = setTimeout(function () {
        scheduleReframe(false);
        renderFrame();
      }, 80);
    }
    window.addEventListener('resize', onMapBoxChange);
    if (typeof ResizeObserver !== 'undefined') {
      var wrap = document.querySelector('.watch-map-wrap');
      if (wrap) {
        var lastH = 0;
        var ro = new ResizeObserver(function (entries) {
          var h = entries[0] && entries[0].contentRect
            ? entries[0].contentRect.height
            : 0;
          if (Math.abs(h - lastH) < 2) return;
          lastH = h;
          onMapBoxChange();
        });
        ro.observe(wrap);
      }
    }
  }

  function boot(doc) {
    var normalized = ReplayEngine.normalizeRoundForReplay(doc);
    state.round = normalized;
    state.timeline = ReplayEngine.buildRoundReplayTimeline(normalized);
    state.controller = ReplayEngine.createReplayController(state.timeline);
    syncFromController();
    state.frames = state.timeline.frames.slice().sort(function (a, b) {
      return a.timestamp - b.timestamp;
    });
    state.shots = readShots(state.frames);
    state.cameraKey = null;
    state.lastShot = null;
    state.lastHoleNumber = null;
    state.pinKey = null;
    state.tickKey = null;

    var meta = normalized.meta || {};
    $('meta-course').textContent = meta.course || 'Shared round';
    var bits = [];
    if (meta.tees) bits.push(meta.tees + (/\btees?\b/i.test(meta.tees) ? '' : ' tees'));
    if (meta.datePlayed) bits.push(formatDate(meta.datePlayed));
    if (meta.playerDisplayName) bits.push(meta.playerDisplayName);
    if (meta.durationMinutes > 0) bits.push(formatDurationHhMm(meta.durationMinutes));
    var durationEl = $('meta-duration');
    if (bits.length) {
      durationEl.textContent = bits.join(' · ');
      durationEl.hidden = false;
      $('meta-course').title = bits.join(' · ');
    } else {
      durationEl.textContent = '';
      durationEl.hidden = true;
    }

    wireBrandLink();

    if (!state.timeline.frames.length) {
      $('map-empty').classList.add('visible');
      renderScorecard();
      updateButtons();
      return;
    }

    function start() {
      state.view = firstView();
      showViewButton();
      renderScorecard();
      renderFrame();
      // Scorecard dock settles map height — reframe after layout.
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          scheduleReframe(false);
        });
      });
    }

    if (state.map && state.map.loaded()) start();
    else initMap(start);
  }

  bindControls();
  ROOMY.addEventListener('change', renderScorecard);

  ShareCodec.loadRoundFromUrl()
    .then(function (doc) {
      try {
        boot(doc);
      } catch (err) {
        console.error(err);
        $('meta-course').textContent = 'Could not load round';
        var dur = $('meta-duration');
        if (dur) {
          dur.hidden = false;
          dur.textContent = (err && err.message) || 'Unable to load replay data.';
        }
        $('meta-help').hidden = false;
        $('meta-help').textContent = 'Use #r=… share link or ?fixture=sample-round';
        $('map-empty').classList.add('visible');
        $('map-empty').querySelector('p').textContent =
          (err && err.message) || 'Unable to load replay data.';
      }
    })
    .catch(function (err) {
      console.error(err);
      $('meta-course').textContent = 'Could not load round';
      var dur = $('meta-duration');
      if (dur) {
        dur.hidden = false;
        dur.textContent = (err && err.message) || 'Unable to load replay data.';
      }
      $('meta-help').hidden = false;
        $('meta-help').textContent = 'Use #r=… share link or ?fixture=sample-round';
      $('map-empty').classList.add('visible');
      $('map-empty').querySelector('p').textContent =
        (err && err.message) || 'Unable to load replay data.';
    });
})();
