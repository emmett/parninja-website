/**
 * @parninja/replay — GENERATED FILE. Do not edit by hand.
 * Source: packages/replay (app repo). Rebuild: npm run build:watch-replay
 */

"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // packages/replay/src/index.ts
  var index_exports = {};
  __export(index_exports, {
    BLOWUP_ANIMATION_MS: () => BLOWUP_ANIMATION_MS,
    DEFAULT_REPLAY_CONFIG: () => DEFAULT_REPLAY_CONFIG,
    FRAME_MS: () => FRAME_MS,
    HOLE_PATH_POLYLINE: () => HOLE_PATH_POLYLINE,
    LIE_COLORS: () => LIE_COLORS,
    MAP_VIEWPORT_SAFE_INSET: () => MAP_VIEWPORT_SAFE_INSET,
    MAX_PLAY_STEP_MS: () => MAX_PLAY_STEP_MS,
    MIN_LATITUDE_DELTA: () => MIN_LATITUDE_DELTA,
    PLAYBACK_SPEEDS: () => PLAYBACK_SPEEDS,
    PUTT_COUNT_BEAT_MS: () => PUTT_COUNT_BEAT_MS,
    PUTT_FRAME_MS: () => PUTT_FRAME_MS,
    PUTT_REST_MS: () => PUTT_REST_MS,
    PUTT_SPREAD: () => PUTT_SPREAD,
    PUTT_TAP_IN_FEET: () => PUTT_TAP_IN_FEET,
    PUTT_TRACKER_MIN_MAX_FEET: () => PUTT_TRACKER_MIN_MAX_FEET,
    PUTT_TRACKER_SCALE: () => PUTT_TRACKER_SCALE,
    REPLAY_BALL_POP_MIN_YARDS: () => REPLAY_BALL_POP_MIN_YARDS,
    REPLAY_BALL_POP_PEAK_AT: () => REPLAY_BALL_POP_PEAK_AT,
    REPLAY_BALL_POP_PEAK_SCALE: () => REPLAY_BALL_POP_PEAK_SCALE,
    STYLIZED_LANDSCAPE: () => STYLIZED_LANDSCAPE,
    applyFrameToMapAdapter: () => applyFrameToMapAdapter,
    ballFlightPopScale: () => ballFlightPopScale,
    bearingDegrees: () => bearingDegrees,
    buildHoleReplayTimeline: () => buildHoleReplayTimeline,
    buildPuttGreenMapAlign: () => buildPuttGreenMapAlign,
    buildPuttGreenMarks: () => buildPuttGreenMarks,
    buildPuttLegs: () => buildPuttLegs,
    buildPuttTrackerDistances: () => buildPuttTrackerDistances,
    buildRoundReplayTimeline: () => buildRoundReplayTimeline,
    buildScrubberViewModel: () => buildScrubberViewModel,
    calculateProgress: () => calculateProgress,
    compassBearingToPinPlotDeg: () => compassBearingToPinPlotDeg,
    countGpsShots: () => countGpsShots,
    createReplayController: () => createReplayController,
    distanceBetweenYards: () => distanceBetweenYards,
    firstPuttLeave: () => firstPuttLeave,
    getBallFlightPopScaleAtTime: () => getBallFlightPopScaleAtTime,
    getBallFlightProgressAtTime: () => getBallFlightProgressAtTime,
    getCameraRegion: () => getCameraRegion,
    getFrameAtTime: () => getFrameAtTime,
    getHoleAtTime: () => getHoleAtTime,
    getHoleCameraRegion: () => getHoleCameraRegion,
    getHoleGreen: () => getHoleGreen,
    getHoleOrigin: () => getHoleOrigin,
    getHoleStrokeStartTimes: () => getHoleStrokeStartTimes,
    getNextHoleStartTime: () => getNextHoleStartTime,
    getNextStrokeTime: () => getNextStrokeTime,
    getPrevHoleStartTime: () => getPrevHoleStartTime,
    getPrevStrokeTime: () => getPrevStrokeTime,
    getReplayPathSegments: () => getReplayPathSegments,
    getReplayPins: () => getReplayPins,
    getReplaySwingTrail: () => getReplaySwingTrail,
    getStrokeStartTimes: () => getStrokeStartTimes,
    getZoomLevelForClub: () => getZoomLevelForClub,
    hasReplayableGpsData: () => hasReplayableGpsData,
    interpolateBallAtTime: () => interpolateBallAtTime,
    interpolateFlightPath: () => interpolateFlightPath,
    lastNonPuttPosition: () => lastNonPuttPosition,
    leaveWords: () => leaveWords,
    lerpPinFeet: () => lerpPinFeet,
    nextPlaybackSpeed: () => nextPlaybackSpeed,
    normalizeRoundForReplay: () => normalizeRoundForReplay,
    pinFeetRadius: () => pinFeetRadius,
    polarToPinFeet: () => polarToPinFeet,
    puttTrackerMaxFeet: () => puttTrackerMaxFeet,
    reachForFeet: () => reachForFeet,
    regionFramingPoints: () => regionFramingPoints,
    shotWords: () => shotWords,
    teeBearingInPinFrameDeg: () => teeBearingInPinFrameDeg,
    toReplayMapFrame: () => toReplayMapFrame
  });

  // packages/replay/src/tokens.ts
  var PUTT_TRACKER_SCALE = 1.5;
  var PUTT_TRACKER_MIN_MAX_FEET = 10;
  var PUTT_TAP_IN_FEET = 1;
  var PUTT_COUNT_BEAT_MS = 750;
  var PUTT_REST_MS = 450;
  var PUTT_FRAME_MS = 80;
  function puttTrackerMaxFeet(firstFeet) {
    const first = Math.max(0, firstFeet);
    return Math.max(PUTT_TRACKER_MIN_MAX_FEET, Math.round(first * PUTT_TRACKER_SCALE));
  }
  var MAP_VIEWPORT_SAFE_INSET = 0.18;
  var MIN_LATITUDE_DELTA = 25e-4;
  var FRAME_MS = 33;
  var MAX_PLAY_STEP_MS = 100;
  var PLAYBACK_SPEEDS = [1, 2, 4];
  function nextPlaybackSpeed(current) {
    if (current === 1) return 2;
    if (current === 2) return 4;
    return 1;
  }
  var HOLE_PATH_POLYLINE = {
    outline: { color: "rgba(255,255,255,0.94)", width: 9 },
    main: { color: "#14532d", width: 5 }
  };
  var STYLIZED_LANDSCAPE = {
    landscape: "#cfe8b8",
    landscapeNatural: "#b7d9a3",
    water: "#7eb8d4",
    park: "#9ccb7a",
    active: "#14532d"
  };
  var LIE_COLORS = {
    Tee: "#A9C8F5",
    Fairway: "#8FD67A",
    Rough: "#4F9A78",
    Sand: "#F5D88A",
    Green: "#D6F3E0",
    Recovery: "#EF8345"
  };
  var BLOWUP_ANIMATION_MS = 1680;
  var DEFAULT_REPLAY_CONFIG = {
    speedMultiplier: 1,
    msPerStroke: 2e3,
    msPerHoleTransition: 1500,
    flightFramesPerStroke: 10,
    msBlowupHold: BLOWUP_ANIMATION_MS
  };

  // packages/replay/src/gps.ts
  var EARTH_RADIUS_M = 6371e3;
  var METERS_TO_YARDS = 1.09361;
  function haversineMeters(a, b) {
    const toRad = Math.PI / 180;
    const lat1 = a.latitude * toRad;
    const lat2 = b.latitude * toRad;
    const dLat = (b.latitude - a.latitude) * toRad;
    const dLng = (b.longitude - a.longitude) * toRad;
    const h = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
  }
  function distanceBetweenYards(a, b) {
    return haversineMeters(a, b) * METERS_TO_YARDS;
  }
  function isValidGpsPosition(p) {
    return !!p && Number.isFinite(p.latitude) && Number.isFinite(p.longitude) && Math.abs(p.latitude) <= 90 && Math.abs(p.longitude) <= 180;
  }
  function getHoleTeeStrokeOrigin(hole) {
    var _a;
    for (const stroke of (_a = hole.strokes) != null ? _a : []) {
      if (stroke.lie !== "Tee") continue;
      if (isValidGpsPosition(stroke.position)) return stroke.position;
    }
    return null;
  }
  function getHoleOrigin(hole) {
    var _a;
    return (_a = getHoleTeeStrokeOrigin(hole)) != null ? _a : isValidGpsPosition(hole.teePosition) ? hole.teePosition : null;
  }
  function getHoleGreen(hole) {
    return isValidGpsPosition(hole.greenPosition) ? hole.greenPosition : null;
  }
  function bearingDegrees(from, to) {
    const toRad = (deg) => deg * Math.PI / 180;
    const dLon = toRad(to.longitude - from.longitude);
    const lat1 = toRad(from.latitude);
    const lat2 = toRad(to.latitude);
    const y = Math.sin(dLon) * Math.cos(lat2);
    const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
    if (!Number.isFinite(y) || !Number.isFinite(x)) return 0;
    const bearing = Math.atan2(y, x) * 180 / Math.PI;
    if (!Number.isFinite(bearing)) return 0;
    return (bearing + 360) % 360;
  }
  function lastNonPuttPosition(hole, beforeStrokeIdx) {
    var _a;
    const strokes = (_a = hole.strokes) != null ? _a : [];
    const end = typeof beforeStrokeIdx === "number" && beforeStrokeIdx >= 0 ? beforeStrokeIdx : strokes.length;
    for (let i = end - 1; i >= 0; i -= 1) {
      const s = strokes[i];
      if (!s) continue;
      if (s.club === "PU" && s.lie === "Green") continue;
      if (isValidGpsPosition(s.position)) return s.position;
    }
    return null;
  }

  // packages/replay/src/polar.ts
  function polarToPinFeet(mark) {
    const rad = mark.bearingDeg * Math.PI / 180;
    const r = Math.max(0, mark.radiusFeet);
    return {
      x: r * Math.sin(rad),
      y: r * Math.cos(rad)
    };
  }
  function lerpPinFeet(from, to, t) {
    const u = Math.max(0, Math.min(1, t));
    return {
      x: from.x + (to.x - from.x) * u,
      y: from.y + (to.y - from.y) * u
    };
  }
  function pinFeetRadius(p) {
    return Math.hypot(p.x, p.y);
  }
  function compassBearingToPinPlotDeg(compassBearingDeg) {
    return ((compassBearingDeg - 180) % 360 + 360) % 360;
  }
  function teeBearingInPinFrameDeg(args) {
    const approachToPin = bearingDegrees(args.approach, args.pin);
    const teeToPin = bearingDegrees(args.tee, args.pin);
    return (approachToPin - teeToPin + 360) % 360;
  }
  function buildPuttGreenMapAlign(hole, puttStrokeIndex) {
    const pin = getHoleGreen(hole);
    const approach = lastNonPuttPosition(hole, puttStrokeIndex);
    const tee = getHoleOrigin(hole);
    let mapAlignDeg = 0;
    if (pin && approach) {
      const geoShort = bearingDegrees(pin, approach);
      mapAlignDeg = compassBearingToPinPlotDeg(geoShort);
    } else if (pin && tee) {
      const geoTee = bearingDegrees(pin, tee);
      mapAlignDeg = compassBearingToPinPlotDeg(geoTee);
    }
    const teeBearingDeg = pin && approach && tee ? teeBearingInPinFrameDeg({ pin, approach, tee }) : null;
    return { mapAlignDeg, teeBearingDeg };
  }

  // packages/replay/src/words.ts
  var PUTT_SPREAD = 0.6;
  var reachForFeet = (feet, viewFeet) => Math.pow(Math.min(feet, viewFeet) / viewFeet, PUTT_SPREAD);
  function firstPuttLeave({ first, second }) {
    if (!(first == null ? void 0 : first.polar) || !(second == null ? void 0 : second.polar)) return null;
    const turn = (second.polar.bearingDeg - first.polar.bearingDeg) * Math.PI / 180;
    return { short: second.feet * Math.cos(turn), right: second.feet * Math.sin(turn) };
  }
  function leaveWords(putts) {
    const leave = firstPuttLeave(putts);
    if (!leave) return putts.second ? `${putts.second.feet} ft away` : "";
    const short = Math.round(Math.abs(leave.short));
    const right = Math.round(Math.abs(leave.right));
    const parts = [
      short > 0 ? `${short} ft ${leave.short > 0 ? "short" : "past"}` : "",
      right > 0 ? `${right} ft ${leave.right > 0 ? "right" : "left"}` : ""
    ].filter(Boolean);
    return parts.join(" and ");
  }
  var LIE_WORDS = {
    Tee: "the tee",
    Fairway: "the fairway",
    Rough: "the rough",
    Sand: "the sand",
    Green: "the green",
    Recovery: "trouble"
  };
  function shotWords(shot) {
    var _a;
    const place = shot.lie ? LIE_WORDS[shot.lie] : void 0;
    const yards = Math.round((_a = shot.shotDistanceYards) != null ? _a : 0);
    return `${shot.club.toUpperCase()}${place ? ` from ${place}` : ""}${yards > 0 ? `, ${yards} yds` : ""}`;
  }

  // packages/replay/src/framing.ts
  function regionFramingPoints(points, options) {
    var _a, _b, _c;
    const valid = points.filter(
      (p) => Number.isFinite(p.latitude) && Number.isFinite(p.longitude) && Math.abs(p.latitude) <= 90 && Math.abs(p.longitude) <= 180
    );
    if (valid.length === 0) return null;
    const safeInset = Math.max(0, Math.min(0.4, (_a = options == null ? void 0 : options.safeInset) != null ? _a : MAP_VIEWPORT_SAFE_INSET));
    const safeInsetTop = Math.max(safeInset, Math.min(0.6, (_b = options == null ? void 0 : options.safeInsetTop) != null ? _b : safeInset));
    const usable = Math.max(0.2, 1 - 2 * safeInset);
    const usableLat = Math.max(0.2, 1 - safeInsetTop - safeInset);
    const minDelta = (_c = options == null ? void 0 : options.minLatitudeDelta) != null ? _c : MIN_LATITUDE_DELTA;
    let minLat = valid[0].latitude;
    let maxLat = valid[0].latitude;
    let minLng = valid[0].longitude;
    let maxLng = valid[0].longitude;
    for (const p of valid) {
      minLat = Math.min(minLat, p.latitude);
      maxLat = Math.max(maxLat, p.latitude);
      minLng = Math.min(minLng, p.longitude);
      maxLng = Math.max(maxLng, p.longitude);
    }
    const midLat = (minLat + maxLat) / 2;
    const midLng = (minLng + maxLng) / 2;
    const spanLat = maxLat - minLat;
    const spanLng = maxLng - minLng;
    let latitudeDelta = Math.max(spanLat / usableLat, minDelta);
    let longitudeDelta = Math.max(spanLng / usable, minDelta);
    const cosLat = Math.max(0.2, Math.cos(midLat * Math.PI / 180));
    const latAsLng = latitudeDelta * cosLat;
    if (longitudeDelta < latAsLng * 0.45) {
      longitudeDelta = latAsLng * 0.45;
    }
    if (latitudeDelta < longitudeDelta * cosLat * 0.45) {
      latitudeDelta = longitudeDelta * cosLat * 0.45 / cosLat;
    }
    const latitude = midLat + (safeInsetTop - safeInset) / 2 * latitudeDelta;
    return {
      latitude,
      longitude: midLng,
      latitudeDelta,
      longitudeDelta
    };
  }

  // packages/replay/src/puttRoll.ts
  var SLOWDOWN = 5;
  var PAST_THE_HOLE_FEET = 1.5;
  var STRIKE_MS = 120;
  var MIN_ROLL_FEET = 0.5;
  function puttRoll(feet, holed) {
    const distance = Math.max(MIN_ROLL_FEET, feet);
    const full = distance + (holed ? PAST_THE_HOLE_FEET : 0);
    const stopMs = 1e3 * Math.sqrt(2 * full / SLOWDOWN);
    const rolledAt = (ms) => full * (1 - (1 - Math.min(1, ms / stopMs)) ** 2);
    const reachedMs = stopMs * (1 - Math.sqrt(1 - distance / full));
    const strikeMs = Math.min(STRIKE_MS, reachedMs);
    const durationMs = reachedMs + strikeMs / 2;
    return {
      durationMs,
      at: (ms) => {
        if (ms >= durationMs) return 1;
        const t = Math.max(0, ms);
        return rolledAt(t < strikeMs ? t ** 2 / (2 * strikeMs) : t - strikeMs / 2) / distance;
      }
    };
  }

  // packages/replay/src/engine.ts
  function countGpsShots(round) {
    var _a, _b, _c, _d;
    let count = 0;
    for (const hole of (_a = round.holes) != null ? _a : []) {
      for (const stroke of (_b = hole.strokes) != null ? _b : []) {
        if (((_c = stroke.position) == null ? void 0 : _c.latitude) && ((_d = stroke.position) == null ? void 0 : _d.longitude)) {
          count++;
        }
      }
    }
    return count;
  }
  function hasReplayableGpsData(round) {
    var _a, _b;
    const totalStrokes = (_b = (_a = round.holes) == null ? void 0 : _a.reduce(
      (sum, h) => {
        var _a2, _b2;
        return sum + ((_b2 = (_a2 = h.strokes) == null ? void 0 : _a2.length) != null ? _b2 : 0);
      },
      0
    )) != null ? _b : 0;
    if (totalStrokes === 0) return false;
    const gpsShots = countGpsShots(round);
    const gpsPercentage = gpsShots / totalStrokes;
    return gpsPercentage >= 0.25;
  }
  function formatReplayPinLabel(stroke, shotDistanceYards) {
    var _a;
    const isPutt = stroke.club === "PU" && stroke.lie === "Green";
    if (isPutt) {
      const putts = (_a = stroke.strokeCount) != null ? _a : 1;
      return `${putts} ${putts === 1 ? "putt" : "putts"}`;
    }
    const club = stroke.club || "Shot";
    const clubLabel = stroke.club ? club.toUpperCase() : club;
    if (typeof shotDistanceYards === "number" && Number.isFinite(shotDistanceYards) && shotDistanceYards > 0) {
      return `${clubLabel} ${Math.round(shotDistanceYards)}`;
    }
    return clubLabel;
  }
  function strokePenalty(stroke) {
    var _a;
    const n = Math.round((_a = stroke.penalty) != null ? _a : 0);
    return Number.isFinite(n) && n > 0 ? n : void 0;
  }
  function interpolateFlightPath(start, end, progress, _arcHeight = 0.3) {
    const lat = start.latitude + (end.latitude - start.latitude) * progress;
    const lng = start.longitude + (end.longitude - start.longitude) * progress;
    return { latitude: lat, longitude: lng };
  }
  function generateFlightFrames(start, end, startTime, duration, strokeNumber, holeNumber, club, distance, sg, frameCount, pathKind, extra) {
    const frames = [];
    const walk = pathKind === "walk";
    for (let i = 0; i <= frameCount; i++) {
      const progress = i / frameCount;
      const position = interpolateFlightPath(start, end, progress);
      const timestamp = startTime + duration * progress;
      const isEnd = i === frameCount;
      const isStart = i === 0;
      frames.push({
        timestamp,
        position,
        strokeNumber,
        holeNumber,
        club,
        distance,
        sg,
        event: walk ? "hole-transition" : pathKind === "putt" ? isStart ? "putt" : isEnd ? "land" : "flight" : isStart ? "tee" : isEnd ? "land" : "flight",
        isKeyFrame: walk ? isStart || isEnd : isStart || isEnd,
        pathKind,
        ...extra
      });
    }
    return frames;
  }
  function isPuttStroke(stroke) {
    return stroke.club === "PU" && stroke.lie === "Green";
  }
  function buildPuttTrackerDistances(stroke) {
    var _a;
    const puttCount = Math.max(1, Math.round((_a = stroke.strokeCount) != null ? _a : 1));
    const firstYards = typeof stroke.firstPuttDistance === "number" && stroke.firstPuttDistance > 0 ? stroke.firstPuttDistance : typeof stroke.distanceRemaining === "number" && stroke.distanceRemaining > 0 ? stroke.distanceRemaining : 0;
    const firstFeet = Math.max(0, Math.round(firstYards * 3));
    const lastYards = typeof stroke.lastPuttDistance === "number" && stroke.lastPuttDistance > 0 ? stroke.lastPuttDistance : 0;
    const secondFeet = puttCount <= 1 ? 0 : Math.max(0, Math.round(lastYards * 3));
    return { firstFeet, secondFeet, puttCount, maxFeet: puttTrackerMaxFeet(firstFeet) };
  }
  function asPolarMark(polar, fallbackRadiusFeet) {
    if (!polar || !Number.isFinite(polar.bearingDeg)) return void 0;
    const radiusFeet = Number.isFinite(polar.radiusFeet) && polar.radiusFeet >= 0 ? polar.radiusFeet : fallbackRadiusFeet;
    if (radiusFeet == null || !(radiusFeet >= 0)) return void 0;
    return {
      bearingDeg: (polar.bearingDeg % 360 + 360) % 360,
      radiusFeet
    };
  }
  function buildPuttGreenMarks(stroke) {
    var _a, _b;
    const distances = buildPuttTrackerDistances(stroke);
    const first = asPolarMark(stroke.firstPuttPolar, distances.firstFeet);
    if (!first) return null;
    const second = distances.puttCount > 1 ? asPolarMark(stroke.secondPuttPolar, distances.secondFeet || PUTT_TAP_IN_FEET) : void 0;
    const finish = distances.puttCount > 1 ? asPolarMark(stroke.secondPuttFinishPolar, 0) : void 0;
    const maxFeet = Math.max(
      distances.maxFeet,
      first.radiusFeet,
      (_a = second == null ? void 0 : second.radiusFeet) != null ? _a : 0,
      (_b = finish == null ? void 0 : finish.radiusFeet) != null ? _b : 0,
      8
    );
    return { first, second, finish, maxFeet };
  }
  function scalePinToRadius(anchor, radiusFeet) {
    const r = pinFeetRadius(anchor);
    if (!(r > 1e-6)) return { x: 0, y: Math.max(0, radiusFeet) };
    const s = Math.max(0, radiusFeet) / r;
    return { x: anchor.x * s, y: anchor.y * s };
  }
  function pinPointForLegEnd(marks, phase, toFeet) {
    if (phase === "track") {
      if (marks.second) return polarToPinFeet(marks.second);
      if (toFeet <= 0) return { x: 0, y: 0 };
      return polarToPinFeet({ bearingDeg: marks.first.bearingDeg, radiusFeet: toFeet });
    }
    if (phase === "trackSecond") {
      if (toFeet <= 0) {
        return marks.finish ? polarToPinFeet(marks.finish) : { x: 0, y: 0 };
      }
      if (marks.finish) return polarToPinFeet(marks.finish);
      if (marks.second) return scalePinToRadius(polarToPinFeet(marks.second), toFeet);
      return { x: 0, y: toFeet };
    }
    return pinPointForLegStart(marks, phase, toFeet);
  }
  function pinPointForLegStart(marks, phase, fromFeet) {
    if (phase === "track") return polarToPinFeet(marks.first);
    if (phase === "trackSecond") {
      if (marks.second) return polarToPinFeet(marks.second);
      return polarToPinFeet({ bearingDeg: marks.first.bearingDeg, radiusFeet: fromFeet });
    }
    if (marks.finish) return polarToPinFeet(marks.finish);
    if (marks.second) return scalePinToRadius(polarToPinFeet(marks.second), fromFeet);
    return { x: 0, y: fromFeet };
  }
  function green2dState(greenMarks, mapAlign, current) {
    return {
      maxFeet: greenMarks.maxFeet,
      marks: {
        first: greenMarks.first,
        second: greenMarks.second,
        finish: greenMarks.finish
      },
      current,
      mapAlignDeg: mapAlign.mapAlignDeg,
      teeBearingDeg: mapAlign.teeBearingDeg
    };
  }
  function appendPuttTrackFrames(args) {
    var _a;
    const {
      frames,
      hole,
      puttStroke,
      strokeNumber,
      startTime,
      speed,
      fromFeet,
      toFeet,
      distances,
      greenMarks,
      mapAlign,
      pinLabel,
      penalty,
      holdPos,
      phase,
      puttsTaken
    } = args;
    const fromPin = greenMarks ? pinPointForLegStart(greenMarks, phase, fromFeet) : null;
    const toPin = greenMarks ? pinPointForLegEnd(greenMarks, phase, toFeet) : null;
    const rests = phase === "tapIn";
    const feet = fromPin && toPin ? pinFeetRadius({ x: toPin.x - fromPin.x, y: toPin.y - fromPin.y }) : Math.abs(fromFeet - toFeet);
    const roll = puttRoll(feet, toFeet <= 0);
    const rollMs = rests ? PUTT_COUNT_BEAT_MS : roll.durationMs;
    const frameCount = rests ? 1 : Math.max(2, Math.ceil(rollMs / PUTT_FRAME_MS));
    for (let i = 0; i <= frameCount; i++) {
      const ms = rollMs * i / frameCount;
      const t = rests ? 0 : i === frameCount ? 1 : roll.at(ms);
      const currentFeet = fromFeet + (toFeet - fromFeet) * t;
      const currentPin = fromPin && toPin ? lerpPinFeet(fromPin, toPin, t) : { x: 0, y: currentFeet };
      frames.push({
        timestamp: startTime + ms / speed,
        position: holdPos,
        strokeNumber,
        holeNumber: hole.holeNumber,
        club: puttStroke.club || "PU",
        distance: currentFeet / 3,
        sg: puttStroke.SGA,
        event: i === 0 && phase === "track" ? "putt" : i === frameCount ? "land" : "flight",
        isKeyFrame: i === 0 && phase === "track",
        pathKind: "putt",
        lie: puttStroke.lie,
        pinLabel,
        penalty,
        puttTracker: {
          maxFeet: (_a = greenMarks == null ? void 0 : greenMarks.maxFeet) != null ? _a : distances.maxFeet,
          firstFeet: distances.firstFeet,
          secondFeet: distances.secondFeet,
          puttCount: distances.puttCount,
          puttsTaken,
          currentFeet: greenMarks ? pinFeetRadius(currentPin) : currentFeet,
          phase,
          ...greenMarks ? { green: green2dState(greenMarks, mapAlign, currentPin) } : {}
        }
      });
    }
    return startTime + rollMs / speed;
  }
  function buildPuttLegs(distances) {
    const { firstFeet, secondFeet, puttCount } = distances;
    if (puttCount <= 1) {
      return [{ fromFeet: firstFeet, toFeet: 0, phase: "track", puttsTaken: 1 }];
    }
    const secondStart = secondFeet > 0 ? secondFeet : PUTT_TAP_IN_FEET;
    const legs = [
      { fromFeet: firstFeet, toFeet: secondStart, phase: "track", puttsTaken: 1 }
    ];
    for (let n = 2; n <= puttCount; n++) {
      legs.push({
        fromFeet: n === 2 ? secondStart : PUTT_TAP_IN_FEET,
        toFeet: puttCount === 2 ? 0 : PUTT_TAP_IN_FEET,
        phase: n === 2 ? "trackSecond" : "tapIn",
        puttsTaken: n
      });
    }
    return legs;
  }
  function appendPuttReplayFrames(args) {
    var _a, _b, _c, _d, _e;
    const { frames, hole, puttStroke, strokeNumber, config } = args;
    let currentTime = args.startTime;
    const holdPos = (_c = ((_a = puttStroke.position) == null ? void 0 : _a.latitude) && ((_b = puttStroke.position) == null ? void 0 : _b.longitude) ? puttStroke.position : null) != null ? _c : getHoleGreen(hole);
    if (!holdPos) return currentTime;
    const distances = buildPuttTrackerDistances(puttStroke);
    const greenMarks = buildPuttGreenMarks(puttStroke);
    const puttIdx = ((_d = hole.strokes) != null ? _d : []).indexOf(puttStroke);
    const mapAlign = buildPuttGreenMapAlign(hole, puttIdx >= 0 ? puttIdx : null);
    const { firstFeet, secondFeet, puttCount } = distances;
    const pinLabel = formatReplayPinLabel(puttStroke, null);
    const penalty = strokePenalty(puttStroke);
    const strokeDuration = config.msPerStroke / config.speedMultiplier;
    const resultFrames = Math.max(2, Math.round(config.flightFramesPerStroke / 2));
    buildPuttLegs(distances).forEach((leg, i, legs) => {
      currentTime = appendPuttTrackFrames({
        frames,
        hole,
        puttStroke,
        strokeNumber,
        startTime: currentTime,
        speed: config.speedMultiplier,
        fromFeet: leg.fromFeet,
        toFeet: leg.toFeet,
        distances,
        greenMarks,
        mapAlign,
        pinLabel,
        penalty,
        holdPos,
        phase: leg.phase,
        puttsTaken: leg.puttsTaken
      });
      if (leg.phase !== "tapIn" && i < legs.length - 1) currentTime += PUTT_REST_MS / config.speedMultiplier;
    });
    const resultDuration = strokeDuration * 0.5;
    for (let i = 0; i <= resultFrames; i++) {
      const t = i / resultFrames;
      frames.push({
        timestamp: currentTime + resultDuration * t,
        position: holdPos,
        strokeNumber,
        holeNumber: hole.holeNumber,
        club: puttStroke.club || "PU",
        distance: 0,
        sg: puttStroke.SGA,
        event: "land",
        isKeyFrame: false,
        pathKind: "putt",
        lie: puttStroke.lie,
        pinLabel,
        penalty,
        puttTracker: {
          maxFeet: (_e = greenMarks == null ? void 0 : greenMarks.maxFeet) != null ? _e : distances.maxFeet,
          firstFeet,
          secondFeet,
          puttCount,
          puttsTaken: puttCount,
          currentFeet: 0,
          phase: "result",
          ...greenMarks ? { green: green2dState(greenMarks, mapAlign, { x: 0, y: 0 }) } : {}
        }
      });
    }
    currentTime += resultDuration;
    return currentTime;
  }
  function buildHoleReplayTimeline(hole, config = DEFAULT_REPLAY_CONFIG) {
    var _a, _b, _c, _d, _e;
    const frames = [];
    let currentTime = 0;
    const strokes = (_a = hole.strokes) != null ? _a : [];
    const gpsStrokes = strokes.filter(
      (s) => {
        var _a2, _b2;
        return ((_a2 = s.position) == null ? void 0 : _a2.latitude) && ((_b2 = s.position) == null ? void 0 : _b2.longitude);
      }
    );
    if (gpsStrokes.length === 0) {
      return {
        frames: [],
        holes: [],
        duration: 0,
        totalStrokes: 0
      };
    }
    const lastIdx = gpsStrokes.length - 1;
    const lastIsPutt = isPuttStroke(gpsStrokes[lastIdx]);
    for (let i = 0; i < lastIdx; i++) {
      const stroke = gpsStrokes[i];
      const nextStroke = gpsStrokes[i + 1];
      if (lastIsPutt && i === lastIdx - 1) {
        const shotYards2 = distanceBetweenYards(stroke.position, nextStroke.position);
        const strokeDuration2 = config.msPerStroke / config.speedMultiplier;
        const strokeFrames2 = generateFlightFrames(
          stroke.position,
          nextStroke.position,
          currentTime,
          strokeDuration2,
          i + 1,
          hole.holeNumber,
          stroke.club || "Unknown",
          (_b = stroke.distanceRemaining) != null ? _b : 0,
          stroke.SGA,
          config.flightFramesPerStroke,
          "swing",
          {
            lie: stroke.lie,
            shotDistanceYards: shotYards2,
            pinLabel: formatReplayPinLabel(stroke, shotYards2),
            penalty: strokePenalty(stroke)
          }
        );
        frames.push(...strokeFrames2);
        currentTime += strokeDuration2;
        continue;
      }
      const shotYards = distanceBetweenYards(stroke.position, nextStroke.position);
      const strokeDuration = config.msPerStroke / config.speedMultiplier;
      const strokeFrames = generateFlightFrames(
        stroke.position,
        nextStroke.position,
        currentTime,
        strokeDuration,
        i + 1,
        hole.holeNumber,
        stroke.club || "Unknown",
        (_c = stroke.distanceRemaining) != null ? _c : 0,
        stroke.SGA,
        config.flightFramesPerStroke,
        "swing",
        {
          lie: stroke.lie,
          shotDistanceYards: shotYards,
          pinLabel: formatReplayPinLabel(stroke, shotYards),
          penalty: strokePenalty(stroke)
        }
      );
      frames.push(...strokeFrames);
      currentTime += strokeDuration;
    }
    const lastStroke = gpsStrokes[lastIdx];
    const green = getHoleGreen(hole);
    const holedOutFromOffGreen = !lastIsPutt && !hole.blowup && green != null && ((_d = hole.score) != null ? _d : 0) > 0 && strokes[strokes.length - 1] === lastStroke;
    if (lastIsPutt) {
      currentTime = appendPuttReplayFrames({
        frames,
        hole,
        puttStroke: lastStroke,
        strokeNumber: gpsStrokes.length,
        startTime: currentTime,
        config
      });
    } else if (holedOutFromOffGreen && lastStroke.position) {
      const shotYards = distanceBetweenYards(lastStroke.position, green);
      const strokeDuration = config.msPerStroke / config.speedMultiplier;
      frames.push(
        ...generateFlightFrames(
          lastStroke.position,
          green,
          currentTime,
          strokeDuration,
          gpsStrokes.length,
          hole.holeNumber,
          lastStroke.club || "Unknown",
          (_e = lastStroke.distanceRemaining) != null ? _e : 0,
          lastStroke.SGA,
          config.flightFramesPerStroke,
          "swing",
          {
            lie: lastStroke.lie,
            shotDistanceYards: shotYards,
            pinLabel: formatReplayPinLabel(lastStroke, shotYards),
            penalty: strokePenalty(lastStroke)
          }
        )
      );
      currentTime += strokeDuration;
    } else if (lastStroke.position) {
      frames.push({
        timestamp: currentTime,
        position: lastStroke.position,
        strokeNumber: gpsStrokes.length,
        holeNumber: hole.holeNumber,
        club: lastStroke.club || "PU",
        distance: 0,
        sg: lastStroke.SGA,
        event: "putt",
        isKeyFrame: true,
        pathKind: "swing",
        lie: lastStroke.lie,
        pinLabel: formatReplayPinLabel(lastStroke, null),
        penalty: strokePenalty(lastStroke)
      });
    }
    if (hole.blowup) {
      currentTime = appendBlowupHoldFrames({
        frames,
        hole,
        lastStroke,
        strokeNumber: gpsStrokes.length,
        startTime: currentTime,
        config
      });
    }
    const holeSegment = {
      holeNumber: hole.holeNumber,
      par: hole.par,
      startMs: 0,
      endMs: currentTime,
      strokes: strokes.length,
      score: holeSegmentScore(hole),
      ...hole.blowup ? { blowup: true } : {}
    };
    return {
      frames,
      holes: [holeSegment],
      duration: currentTime,
      totalStrokes: strokes.length
    };
  }
  function holeSegmentScore(hole) {
    var _a, _b, _c, _d;
    if (hole.blowup) {
      const edited = hole.blowupScore;
      return typeof edited === "number" && edited > 0 ? edited : ((_a = hole.par) != null ? _a : 0) * 2;
    }
    return (_d = hole.score) != null ? _d : (_c = (_b = hole.strokes) == null ? void 0 : _b.length) != null ? _c : 0;
  }
  function appendBlowupHoldFrames(args) {
    var _a;
    const { frames, hole, lastStroke, strokeNumber, startTime, config } = args;
    const holdPos = (_a = lastStroke.position) != null ? _a : getHoleGreen(hole);
    if (!holdPos) return startTime;
    const hold = Math.max(0, config.msBlowupHold);
    const frameCount = Math.max(2, Math.round(hold / 80));
    for (let i = 0; i <= frameCount; i++) {
      frames.push({
        timestamp: startTime + hold * i / frameCount,
        position: holdPos,
        strokeNumber,
        holeNumber: hole.holeNumber,
        club: lastStroke.club || "Unknown",
        distance: 0,
        event: "blowup",
        isKeyFrame: false,
        pathKind: "swing",
        lie: lastStroke.lie
      });
    }
    return startTime + hold;
  }
  function buildRoundReplayTimeline(round, config = DEFAULT_REPLAY_CONFIG) {
    var _a, _b, _c, _d, _e;
    const allFrames = [];
    const holeSegments = [];
    let currentTime = 0;
    let totalStrokes = 0;
    const playable = ((_a = round.holes) != null ? _a : []).filter((hole) => {
      var _a2;
      return ((_a2 = hole.strokes) != null ? _a2 : []).some(
        (s) => {
          var _a3, _b2;
          return ((_a3 = s.position) == null ? void 0 : _a3.latitude) && ((_b2 = s.position) == null ? void 0 : _b2.longitude);
        }
      );
    });
    for (let hi = 0; hi < playable.length; hi++) {
      const hole = playable[hi];
      const holeTimeline = buildHoleReplayTimeline(hole, config);
      if (holeTimeline.frames.length === 0) continue;
      const adjustedFrames = holeTimeline.frames.map((frame) => ({
        ...frame,
        timestamp: frame.timestamp + currentTime
      }));
      allFrames.push(...adjustedFrames);
      const holeSegment = {
        holeNumber: hole.holeNumber,
        par: hole.par,
        startMs: currentTime,
        endMs: currentTime + holeTimeline.duration,
        strokes: (_c = (_b = hole.strokes) == null ? void 0 : _b.length) != null ? _c : 0,
        score: holeSegmentScore(hole),
        ...hole.blowup ? { blowup: true } : {}
      };
      holeSegments.push(holeSegment);
      currentTime += holeTimeline.duration;
      totalStrokes += (_e = (_d = hole.strokes) == null ? void 0 : _d.length) != null ? _e : 0;
      if (playable[hi + 1]) {
        currentTime += 1;
      }
    }
    return {
      frames: allFrames,
      holes: holeSegments,
      duration: currentTime,
      totalStrokes
    };
  }
  function getFrameAtTime(timeline, timestamp) {
    if (timeline.frames.length === 0) return null;
    const clampedTime = Math.max(0, Math.min(timestamp, timeline.duration));
    let closestFrame = timeline.frames[0];
    let closestIndex = 0;
    let minDiff = Math.abs(closestFrame.timestamp - clampedTime);
    const strokePriority = (frame) => {
      if (frame.pathKind === "walk") return 0;
      if (frame.event === "tee" || frame.event === "putt") return 3;
      if (frame.isKeyFrame) return 2;
      return 1;
    };
    for (let i = 0; i < timeline.frames.length; i++) {
      const frame = timeline.frames[i];
      const diff = Math.abs(frame.timestamp - clampedTime);
      if (diff < minDiff) {
        minDiff = diff;
        closestFrame = frame;
        closestIndex = i;
        continue;
      }
      if (diff === minDiff && strokePriority(frame) > strokePriority(closestFrame)) {
        closestFrame = frame;
        closestIndex = i;
      }
    }
    if (closestFrame.pathKind !== "putt") return closestFrame;
    const other = timeline.frames[closestIndex + (clampedTime < closestFrame.timestamp ? -1 : 1)];
    return rollingPutt(closestFrame, other, clampedTime);
  }
  function rollingPutt(frame, other, timestamp) {
    const [here, there] = [frame.puttTracker, other == null ? void 0 : other.puttTracker];
    if (!other || !here || !there || here.phase !== there.phase || here.puttsTaken !== there.puttsTaken) return frame;
    if (frame.holeNumber !== other.holeNumber || other.timestamp === frame.timestamp || here.currentFeet === there.currentFeet) return frame;
    const t = (timestamp - frame.timestamp) / (other.timestamp - frame.timestamp);
    const current = here.green && there.green ? lerpPinFeet(here.green.current, there.green.current, t) : null;
    const currentFeet = current ? pinFeetRadius(current) : here.currentFeet + (there.currentFeet - here.currentFeet) * t;
    return {
      ...frame,
      distance: currentFeet / 3,
      puttTracker: { ...here, currentFeet, ...here.green && current ? { green: { ...here.green, current } } : {} }
    };
  }
  function getCameraRegion(position, zoomLevel = "medium") {
    const deltaMap = {
      close: 2e-3,
      // ~220 yards
      medium: 5e-3,
      // ~550 yards
      wide: 0.01
      // ~1100 yards
    };
    const delta = deltaMap[zoomLevel];
    return {
      latitude: position.latitude,
      longitude: position.longitude,
      latitudeDelta: delta,
      longitudeDelta: delta
    };
  }
  function getZoomLevelForClub(club) {
    const clubUpper = club.toUpperCase();
    if (clubUpper.includes("PU")) return "close";
    if (clubUpper.includes("W") || clubUpper.includes("WEDGE")) return "medium";
    if (clubUpper.includes("DR") || clubUpper.includes("DRIVER")) return "wide";
    return "medium";
  }
  function calculateProgress(currentTime, duration) {
    if (duration === 0) return 0;
    return Math.max(0, Math.min(1, currentTime / duration));
  }
  function getHoleAtTime(timeline, timestamp) {
    for (const hole of timeline.holes) {
      if (timestamp >= hole.startMs && timestamp <= hole.endMs) {
        return hole;
      }
    }
    for (let i = 0; i < timeline.holes.length - 1; i++) {
      const cur = timeline.holes[i];
      const next = timeline.holes[i + 1];
      if (timestamp > cur.endMs && timestamp < next.startMs) {
        return next;
      }
    }
    return timeline.holes[timeline.holes.length - 1] || null;
  }
  function getStrokeStartTimes(timeline) {
    const times = [];
    for (const frame of timeline.frames) {
      if (frame.pathKind === "walk") continue;
      if (frame.event !== "tee" && frame.event !== "putt") continue;
      if (times[times.length - 1] === frame.timestamp) continue;
      times.push(frame.timestamp);
    }
    return times;
  }
  function getHoleStrokeStartTimes(timeline, holeNumber) {
    const times = [];
    for (const frame of timeline.frames) {
      if (frame.holeNumber !== holeNumber) continue;
      if (frame.pathKind === "walk") continue;
      if (frame.event !== "tee" && frame.event !== "putt") continue;
      if (times[times.length - 1] === frame.timestamp) continue;
      times.push(frame.timestamp);
    }
    return times;
  }
  function getHoleCameraRegion(timeline, holeNumber, hole, options) {
    const pts = [];
    if (hole) {
      if (hole.teePosition) pts.push(hole.teePosition);
      else {
        const origin = getHoleOrigin(hole);
        if (origin) pts.push(origin);
      }
      if (hole.greenPosition) pts.push(hole.greenPosition);
      else {
        const green = getHoleGreen(hole);
        if (green) pts.push(green);
      }
    }
    for (const frame of timeline.frames) {
      if (frame.holeNumber !== holeNumber) continue;
      if (frame.pathKind === "walk") continue;
      pts.push(frame.position);
    }
    return regionFramingPoints(pts, options);
  }
  function getNextStrokeTime(timeline, currentTime) {
    const starts = getStrokeStartTimes(timeline);
    const next = starts.find((t) => t > currentTime + 1);
    return next != null ? next : null;
  }
  function getPrevStrokeTime(timeline, currentTime) {
    const starts = getStrokeStartTimes(timeline);
    let idx = -1;
    for (let i = 0; i < starts.length; i++) {
      if (starts[i] <= currentTime) idx = i;
    }
    if (idx <= 0) return null;
    return starts[idx - 1];
  }
  function getNextHoleStartTime(timeline, currentTime) {
    const next = timeline.holes.find((h) => h.startMs > currentTime);
    return next ? next.startMs : null;
  }
  function getPrevHoleStartTime(timeline, currentTime) {
    let idx = -1;
    for (let i = 0; i < timeline.holes.length; i++) {
      if (timeline.holes[i].startMs <= currentTime) idx = i;
    }
    if (idx <= 0) return null;
    return timeline.holes[idx - 1].startMs;
  }
  function getReplayPathSegments(timeline, upToTime) {
    const frames = timeline.frames.filter(
      (f) => f.timestamp <= upToTime && f.pathKind === "swing"
    );
    if (frames.length === 0) return [];
    const segments = [];
    let current = null;
    const sameCoord = (a, b) => a.latitude === b.latitude && a.longitude === b.longitude;
    const pushSegmentIfUseful = (segment) => {
      if (segment.coordinates.length < 2) return;
      const first = segment.coordinates[0];
      const moved = segment.coordinates.some((c) => !sameCoord(first, c));
      if (!moved) return;
      segments.push(segment);
    };
    const pushCoord = (frame) => {
      const coord = {
        latitude: frame.position.latitude,
        longitude: frame.position.longitude
      };
      if (!current) {
        current = {
          kind: frame.pathKind,
          holeNumber: frame.holeNumber,
          coordinates: [coord]
        };
        return;
      }
      if (current.kind !== frame.pathKind || current.holeNumber !== frame.holeNumber) {
        pushSegmentIfUseful(current);
        current = {
          kind: frame.pathKind,
          holeNumber: frame.holeNumber,
          coordinates: [coord]
        };
        return;
      }
      const last = current.coordinates[current.coordinates.length - 1];
      if (sameCoord(last, coord)) return;
      current.coordinates.push(coord);
    };
    for (const frame of frames) {
      pushCoord(frame);
    }
    if (current) pushSegmentIfUseful(current);
    return segments;
  }
  function interpolateBallAtTime(timeline, timestamp) {
    const frames = timeline.frames;
    if (!frames.length) return null;
    const t = Math.max(0, Math.min(timestamp, timeline.duration));
    let lo = 0;
    let hi = frames.length - 1;
    if (t < frames[0].timestamp) {
      const f = frames[0];
      return {
        position: f.position,
        from: f.position,
        pathKind: f.pathKind,
        holeNumber: f.holeNumber
      };
    }
    while (lo < hi) {
      const mid = lo + hi + 1 >> 1;
      if (frames[mid].timestamp <= t) lo = mid;
      else hi = mid - 1;
    }
    const a = frames[lo];
    const b = frames[lo + 1];
    let position = a.position;
    if (b && b.timestamp > a.timestamp && b.holeNumber === a.holeNumber && b.strokeNumber === a.strokeNumber && b.pathKind === a.pathKind) {
      const u = Math.max(0, Math.min(1, (t - a.timestamp) / (b.timestamp - a.timestamp)));
      position = {
        latitude: a.position.latitude + (b.position.latitude - a.position.latitude) * u,
        longitude: a.position.longitude + (b.position.longitude - a.position.longitude) * u
      };
    }
    return {
      position,
      from: a.position,
      pathKind: a.pathKind,
      holeNumber: a.holeNumber
    };
  }
  function getReplaySwingTrail(timeline, upToTime, holeNumber) {
    const ball = interpolateBallAtTime(timeline, upToTime);
    const segments = getReplayPathSegments(timeline, upToTime).filter(
      (s) => s.kind === "swing" && s.holeNumber === holeNumber && s.coordinates.length >= 2
    );
    if (!ball || ball.pathKind !== "swing" || ball.holeNumber !== holeNumber) {
      return segments;
    }
    const tip = ball.position;
    const last = segments[segments.length - 1];
    if (last) {
      const end = last.coordinates[last.coordinates.length - 1];
      if (end.latitude !== tip.latitude || end.longitude !== tip.longitude) {
        return [
          ...segments.slice(0, -1),
          {
            kind: last.kind,
            holeNumber: last.holeNumber,
            coordinates: last.coordinates.concat([tip])
          }
        ];
      }
      return segments;
    }
    if (ball.from.latitude !== tip.latitude || ball.from.longitude !== tip.longitude) {
      return [
        {
          kind: "swing",
          holeNumber,
          coordinates: [ball.from, tip]
        }
      ];
    }
    return segments;
  }
  function getReplayPins(timeline, upToTime) {
    const pins = [];
    for (const frame of timeline.frames) {
      if (frame.timestamp > upToTime) break;
      if (frame.pathKind === "walk") continue;
      if (frame.event !== "tee" && frame.event !== "putt") continue;
      pins.push(frame);
    }
    return pins;
  }

  // packages/replay/src/ballFlight.ts
  var REPLAY_BALL_POP_MIN_YARDS = 40;
  var REPLAY_BALL_POP_PEAK_AT = 2 / 3;
  var REPLAY_BALL_POP_PEAK_SCALE = 1.5;
  function ballFlightPopScale(progress, shotYards) {
    if (!(shotYards >= REPLAY_BALL_POP_MIN_YARDS)) return 1;
    const p = Math.max(0, Math.min(1, progress));
    const peakAt = REPLAY_BALL_POP_PEAK_AT;
    if (p <= peakAt) {
      return 1 + (REPLAY_BALL_POP_PEAK_SCALE - 1) * (p / peakAt);
    }
    return REPLAY_BALL_POP_PEAK_SCALE + (1 - REPLAY_BALL_POP_PEAK_SCALE) * ((p - peakAt) / (1 - peakAt));
  }
  function getBallFlightProgressAtTime(timeline, timestamp) {
    const frame = getFrameAtTime(timeline, timestamp);
    if (!frame || frame.pathKind !== "swing") return null;
    if (frame.event === "blowup" || frame.event === "hole-transition") return null;
    const { holeNumber, strokeNumber } = frame;
    let startT = Number.POSITIVE_INFINITY;
    let endT = Number.NEGATIVE_INFINITY;
    let shotYards = 0;
    for (const f of timeline.frames) {
      if (f.holeNumber !== holeNumber || f.strokeNumber !== strokeNumber || f.pathKind !== "swing") {
        continue;
      }
      if (f.event === "blowup") continue;
      startT = Math.min(startT, f.timestamp);
      endT = Math.max(endT, f.timestamp);
      if (typeof f.shotDistanceYards === "number" && Number.isFinite(f.shotDistanceYards)) {
        shotYards = f.shotDistanceYards;
      }
    }
    if (!Number.isFinite(startT) || !Number.isFinite(endT) || endT <= startT) {
      return { progress: 0, shotYards, pathKind: "swing" };
    }
    const progress = Math.max(0, Math.min(1, (timestamp - startT) / (endT - startT)));
    return { progress, shotYards, pathKind: "swing" };
  }
  function getBallFlightPopScaleAtTime(timeline, timestamp) {
    const info = getBallFlightProgressAtTime(timeline, timestamp);
    if (!info) return 1;
    return ballFlightPopScale(info.progress, info.shotYards);
  }

  // packages/replay/src/normalize.ts
  function normalizeRoundForReplay(doc) {
    var _a;
    const holes = ((_a = doc.holes) != null ? _a : []).map((h) => {
      var _a2;
      const hole = { ...h };
      const strokes = (_a2 = hole.strokes) != null ? _a2 : [];
      if (!hole.teePosition) {
        for (let i = 0; i < strokes.length; i++) {
          const p = strokes[i].position;
          if (p && p.latitude != null && p.longitude != null) {
            hole.teePosition = { latitude: p.latitude, longitude: p.longitude };
            break;
          }
        }
      }
      if (!hole.greenPosition) {
        for (let i = strokes.length - 1; i >= 0; i--) {
          const s = strokes[i];
          const p = s.position;
          if (!p || p.latitude == null || p.longitude == null) continue;
          if (s.club === "PU" || s.lie === "Green") {
            hole.greenPosition = { latitude: p.latitude, longitude: p.longitude };
            break;
          }
        }
        if (!hole.greenPosition) {
          for (let i = strokes.length - 1; i >= 0; i--) {
            const p = strokes[i].position;
            if (p && p.latitude != null && p.longitude != null) {
              hole.greenPosition = { latitude: p.latitude, longitude: p.longitude };
              break;
            }
          }
        }
      }
      return hole;
    });
    return { ...doc, holes };
  }

  // packages/replay/src/mapAdapter.ts
  function buildScrubberViewModel(args) {
    const { strokeTimes, currentTime, frame } = args;
    let activeStrokeIndex = -1;
    for (let i = 0; i < strokeTimes.length; i++) {
      if (strokeTimes[i] <= currentTime) activeStrokeIndex = i;
    }
    const isPutting = (frame == null ? void 0 : frame.pathKind) === "putt";
    let label = "\u2014";
    if (isPutting && (frame == null ? void 0 : frame.puttTracker)) {
      const n = frame.puttTracker.puttCount;
      if (frame.puttTracker.phase === "result") {
        label = `${n} putt${n === 1 ? "" : "s"}`;
      } else if (n > 2 && frame.puttTracker.puttsTaken >= 2) {
        label = `Putt ${frame.puttTracker.puttsTaken}\u2026`;
      } else {
        label = "Putting";
      }
    } else if (strokeTimes.length && activeStrokeIndex >= 0) {
      label = `Shot ${activeStrokeIndex + 1} of ${strokeTimes.length}`;
    } else if (strokeTimes.length) {
      label = `Shot 1 of ${strokeTimes.length}`;
    }
    return {
      label,
      strokeTimes,
      activeStrokeIndex,
      isPutting: !!isPutting
    };
  }

  // packages/replay/src/controller.ts
  function createReplayController(timeline, initial) {
    var _a, _b, _c;
    const state = {
      timeline,
      currentTime: (_a = initial == null ? void 0 : initial.currentTime) != null ? _a : 0,
      playing: (_b = initial == null ? void 0 : initial.playing) != null ? _b : false,
      speed: (_c = initial == null ? void 0 : initial.speed) != null ? _c : 1
    };
    function clamp(ms) {
      return Math.max(0, Math.min(ms, state.timeline.duration));
    }
    function holeStrokeTimes() {
      const seg = getHoleAtTime(state.timeline, state.currentTime);
      if (!seg) return [];
      return getHoleStrokeStartTimes(state.timeline, seg.holeNumber);
    }
    function seekTo(ms, opts) {
      state.currentTime = clamp(ms);
      if (opts == null ? void 0 : opts.pause) state.playing = false;
    }
    function nextHole() {
      const next = getNextHoleStartTime(state.timeline, state.currentTime);
      if (next == null) return;
      seekTo(next, { pause: true });
    }
    function prevHole() {
      const prev = getPrevHoleStartTime(state.timeline, state.currentTime);
      seekTo(prev != null ? prev : 0, { pause: true });
    }
    function nextStroke() {
      const times = holeStrokeTimes();
      const next = times.find((t) => t > state.currentTime + 1);
      if (next != null) {
        seekTo(next, { pause: true });
        return;
      }
      nextHole();
    }
    function prevStroke() {
      var _a2;
      const times = holeStrokeTimes();
      let idx = -1;
      for (let i = 0; i < times.length; i++) {
        if (times[i] <= state.currentTime) idx = i;
      }
      if (idx <= 0) {
        seekTo((_a2 = times[0]) != null ? _a2 : 0, { pause: true });
        return;
      }
      seekTo(times[idx - 1], { pause: true });
    }
    function jumpToHole(holeNumber) {
      const seg = state.timeline.holes.find((h) => h.holeNumber === holeNumber);
      if (!seg) return;
      seekTo(seg.startMs, { pause: true });
    }
    function playTick() {
      if (!state.playing) return false;
      const next = state.currentTime + FRAME_MS * state.speed;
      if (next >= state.timeline.duration) {
        state.currentTime = state.timeline.duration;
        state.playing = false;
        return false;
      }
      state.currentTime = next;
      return true;
    }
    function getFrameViewModel(round) {
      var _a2, _b2, _c2;
      const frame = getFrameAtTime(state.timeline, state.currentTime);
      const holeSegment = getHoleAtTime(state.timeline, state.currentTime);
      const holeNumber = (_a2 = holeSegment == null ? void 0 : holeSegment.holeNumber) != null ? _a2 : null;
      const times = holeNumber != null ? getHoleStrokeStartTimes(state.timeline, holeNumber) : [];
      const scrubber = buildScrubberViewModel({
        strokeTimes: times,
        currentTime: state.currentTime,
        frame
      });
      const pathSegments = holeNumber == null ? [] : getReplaySwingTrail(state.timeline, state.currentTime, holeNumber);
      const ball = interpolateBallAtTime(state.timeline, state.currentTime);
      const pins = holeNumber == null ? [] : getReplayPins(state.timeline, state.currentTime).filter(
        (p) => p.holeNumber === holeNumber
      );
      const hole = holeNumber != null ? (_c2 = (_b2 = round == null ? void 0 : round.holes) == null ? void 0 : _b2.find((h) => h.holeNumber === holeNumber)) != null ? _c2 : null : null;
      const cameraRegion = holeNumber != null ? getHoleCameraRegion(state.timeline, holeNumber, hole) : null;
      const yardsRemaining = frame && frame.pathKind === "swing" && typeof frame.distance === "number" && frame.distance > 0 ? frame.distance : null;
      const nextHoleMs = getNextHoleStartTime(state.timeline, state.currentTime);
      const prevHoleMs = getPrevHoleStartTime(state.timeline, state.currentTime);
      const hasNextOnHole = times.some((t) => t > state.currentTime + 1);
      return {
        frame,
        holeNumber,
        holeSegment,
        scrubber,
        pathSegments,
        pins,
        ball,
        yardsRemaining,
        cameraRegion,
        pathStyle: HOLE_PATH_POLYLINE,
        canPrevStroke: times.length > 0 && times[0] < state.currentTime,
        canNextStroke: hasNextOnHole || nextHoleMs != null,
        canPrevHole: prevHoleMs != null,
        canNextHole: nextHoleMs != null
      };
    }
    return {
      getState: () => ({ ...state }),
      setPlaying(playing) {
        state.playing = playing;
      },
      togglePlaying() {
        state.playing = !state.playing;
      },
      cycleSpeed() {
        state.speed = nextPlaybackSpeed(state.speed);
        return state.speed;
      },
      seekTo,
      playTick,
      nextStroke,
      prevStroke,
      nextHole,
      prevHole,
      jumpToHole,
      getFrameViewModel
    };
  }

  // packages/replay/src/applyFrame.ts
  function applyFrameToMapAdapter(adapter, vm, opts) {
    var _a, _b, _c, _d, _e, _f, _g;
    const holeChanged = vm.holeNumber != null && (opts == null ? void 0 : opts.previousHoleNumber) != null && vm.holeNumber !== opts.previousHoleNumber;
    if (holeChanged) {
      adapter.clearHoleOverlays();
    }
    if (vm.cameraRegion && (holeChanged || (opts == null ? void 0 : opts.previousHoleNumber) == null)) {
      adapter.fitRegion(vm.cameraRegion, { animated: true });
    }
    adapter.setPathSegments(vm.pathSegments, {
      outlineColor: HOLE_PATH_POLYLINE.outline.color,
      outlineWidth: HOLE_PATH_POLYLINE.outline.width,
      mainColor: HOLE_PATH_POLYLINE.main.color,
      mainWidth: HOLE_PATH_POLYLINE.main.width
    });
    const pins = vm.pins.map((pin, offsetIndex) => ({
      position: pin.position,
      label: pin.pinLabel || pin.club || "",
      lie: pin.lie,
      selected: vm.frame ? pin.strokeNumber === vm.frame.strokeNumber : false,
      offsetIndex
    }));
    adapter.setPins(pins);
    adapter.setBall((_d = (_c = (_a = vm.ball) == null ? void 0 : _a.position) != null ? _c : (_b = vm.frame) == null ? void 0 : _b.position) != null ? _d : null);
    const tracker = ((_e = vm.frame) == null ? void 0 : _e.pathKind) === "putt" ? (_f = vm.frame.puttTracker) != null ? _f : null : null;
    adapter.setPuttOverlay(tracker, (_g = opts == null ? void 0 : opts.puttAnchor) != null ? _g : null);
    return { holeNumber: vm.holeNumber };
  }
  function toReplayMapFrame(vm, opts) {
    var _a, _b, _c, _d, _e, _f, _g;
    return {
      holeNumber: vm.holeNumber,
      cameraRegion: vm.cameraRegion,
      cameraHoleChanged: !!(opts == null ? void 0 : opts.cameraHoleChanged),
      pathSegments: vm.pathSegments,
      pins: vm.pins.map((pin, offsetIndex) => ({
        position: pin.position,
        label: pin.pinLabel || pin.club || "",
        lie: pin.lie,
        selected: vm.frame ? pin.strokeNumber === vm.frame.strokeNumber : false,
        offsetIndex
      })),
      ball: (_d = (_c = (_a = vm.ball) == null ? void 0 : _a.position) != null ? _c : (_b = vm.frame) == null ? void 0 : _b.position) != null ? _d : null,
      yardsRemaining: vm.yardsRemaining,
      puttTracker: ((_e = vm.frame) == null ? void 0 : _e.pathKind) === "putt" ? (_f = vm.frame.puttTracker) != null ? _f : null : null,
      puttAnchor: (_g = opts == null ? void 0 : opts.puttAnchor) != null ? _g : null
    };
  }

  // packages/replay/src/browser.ts
  var g = typeof globalThis !== "undefined" ? globalThis : typeof window !== "undefined" ? window : {};
  g.ReplayEngine = index_exports;
  var browser_default = index_exports;
})();
