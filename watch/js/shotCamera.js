/**
 * Camera for the tilted shot view: behind the ball and a little to one side, so the flight shows as an arc.
 * Plain geometry with no map library. Matches MapLibre's camera, so points drawn over the map line up with it.
 */
(function (global) {
  'use strict';

  var RAD = Math.PI / 180;
  var EARTH_M = 6378137;
  var YARD_M = 0.9144;
  /** MapLibre's camera sits 1.5 map heights from the point it looks at. */
  var CAMERA_HEIGHTS = 1.5;
  var MIN_ZOOM = 13;
  /** Sharpest the satellite pictures get. */
  var MAX_ZOOM = 19;
  /** From straight behind, even a high shot looks like a straight line. */
  var SIDE_DEG = 18;
  /** Shorter shots are framed as if they went this far, so the camera doesn't dive to the ground. */
  var MIN_FRAMED_M = 25;

  /** From a to b, in metres east and north. */
  function offset(a, b) {
    return {
      east: (b.longitude - a.longitude) * RAD * EARTH_M * Math.cos(a.latitude * RAD),
      north: (b.latitude - a.latitude) * RAD * EARTH_M,
    };
  }

  function move(from, east, north) {
    return {
      latitude: from.latitude + north / EARTH_M / RAD,
      longitude: from.longitude + east / EARTH_M / RAD / Math.cos(from.latitude * RAD),
    };
  }

  function along(from, bearing, metres) {
    return move(from, metres * Math.sin(bearing * RAD), metres * Math.cos(bearing * RAD));
  }

  function distance(a, b) {
    var d = offset(a, b);
    return Math.hypot(d.east, d.north);
  }

  function bearingTo(a, b) {
    var d = offset(a, b);
    return Math.atan2(d.east, d.north) / RAD;
  }

  function pixelsPerMetre(latitude, zoom) {
    return (512 * Math.pow(2, zoom)) / (2 * Math.PI * EARTH_M * Math.cos(latitude * RAD));
  }

  /** Where a point `height` metres above the ground shows on the map, or null behind the camera. */
  function project(view, size, point, height) {
    var d = offset(view.center, point);
    var scale = pixelsPerMetre(view.center.latitude, view.zoom);
    var b = view.bearing * RAD;
    var p = view.pitch * RAD;
    var right = (d.east * Math.cos(b) - d.north * Math.sin(b)) * scale;
    var ahead = (d.east * Math.sin(b) + d.north * Math.cos(b)) * scale;
    var up = (height || 0) * scale;
    var camera = CAMERA_HEIGHTS * size.height;
    var depth = camera + ahead * Math.sin(p) - up * Math.cos(p);
    if (depth < camera * 0.1) return null;
    return {
      x: size.width / 2 + (camera * right) / depth,
      y: size.height / 2 - (camera * (ahead * Math.cos(p) + up * Math.sin(p))) / depth,
    };
  }

  /** Ball height isn't recorded, so the highest point is a typical one for the distance. Putts roll. */
  function peakMetres(metres, club) {
    if (String(club).toUpperCase() === 'PU') return 0;
    var yards = metres / YARD_M;
    return Math.min(32, yards < 40 ? yards * 0.15 : 6 + (yards - 40) * 0.25) * YARD_M;
  }

  /** The ball `t` of the way through its flight, from 0 to 1. It peaks past halfway and drops more steeply. */
  function ballAt(shot, t) {
    var d = offset(shot.from, shot.to);
    return {
      position: move(shot.from, d.east * t, d.north * t),
      height: shot.peak * Math.sin(Math.PI * Math.pow(t, 1.36)),
    };
  }

  /** Steep for full shots, easing toward straight down for chips. */
  function pitchFor(metres) {
    var full = Math.max(0, Math.min(1, (metres - 25) / 110));
    return 35 + 25 * full;
  }

  /**
   * `aim` is what to look toward when the ball barely moved. Returns null if there's nothing to look at.
   * `top` is how many pixels to keep clear above the shot.
   */
  function viewFor(shot, aim, size, top) {
    var target = distance(shot.from, shot.to) >= 5 ? shot.to : aim;
    if (!target || distance(shot.from, target) < 2) return null;
    var line = bearingTo(shot.from, target);
    var span = Math.max(MIN_FRAMED_M, target === shot.to ? distance(shot.from, shot.to) : MIN_FRAMED_M);
    var bearing = line + SIDE_DEG;
    var pitch = pitchFor(span);
    var framed = { from: shot.from, to: along(shot.from, line, span), peak: shot.peak };
    var points = [0, 0.25, 0.5, 0.7, 0.85, 1].map(function (t) {
      return ballAt(framed, t);
    });

    // How far ahead of the ball to look, in pixels, so the ball sits near the bottom at any zoom.
    var camera = CAMERA_HEIGHTS * size.height;
    var below = -0.34 * size.height;
    var ahead = (-below * camera) / (camera * Math.cos(pitch * RAD) - below * Math.sin(pitch * RAD));
    var left = Math.min(48, size.width * 0.08);
    // Room for the label, which sits right of the ball.
    var right = size.width - 104;

    function tryZoom(zoom) {
      var scale = pixelsPerMetre(shot.from.latitude, zoom);
      var center = along(shot.from, bearing, ahead / scale);
      var spots;
      // Slide sideways until the shot is centered in that space. Things further off move less, so take a few steps.
      for (var step = 0; step < 6; step++) {
        var view = { center: center, zoom: zoom, pitch: pitch, bearing: bearing };
        spots = points.map(function (point) {
          return project(view, size, point.position, point.height);
        });
        if (spots.indexOf(null) >= 0) return { fits: false, view: view };
        var xs = spots.map(function (spot) { return spot.x; });
        var off = (Math.min.apply(null, xs) + Math.max.apply(null, xs)) / 2 - (left + right) / 2;
        if (Math.abs(off) < 1) break;
        center = along(center, bearing + 90, off / scale);
      }
      return {
        view: view,
        fits: spots.every(function (spot) {
          return spot.y >= top && spot.x >= left && spot.x <= right;
        }),
      };
    }

    var low = MIN_ZOOM;
    var high = MAX_ZOOM;
    if (tryZoom(high).fits) return tryZoom(high).view;
    for (var i = 0; i < 16; i++) {
      var middle = (low + high) / 2;
      if (tryZoom(middle).fits) low = middle;
      else high = middle;
    }
    return tryZoom(low).view;
  }

  var api = {
    ballAt: ballAt,
    distance: distance,
    peakMetres: peakMetres,
    project: project,
    viewFor: viewFor,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else global.ShotCamera = api;
})(typeof window !== 'undefined' ? window : this);
