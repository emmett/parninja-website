/**
 * Map pin placement — ported from parninja/components/hole/MapPinLabel.tsx
 * Label text and lie colors come from the shared replay engine.
 */
(function (global) {
  'use strict';

  /** Shared with the app; read when used because the engine script loads after this one. */
  function lieColor(lie) {
    var colors = (global.ReplayEngine && global.ReplayEngine.LIE_COLORS) || {};
    return colors[lie] || null;
  }

  /**
   * Great-circle distance in yards between two {latitude, longitude} points.
   */
  function distanceYards(a, b) {
    if (!a || !b) return null;
    var R = 6371000;
    var toRad = Math.PI / 180;
    var lat1 = a.latitude * toRad;
    var lat2 = b.latitude * toRad;
    var dLat = (b.latitude - a.latitude) * toRad;
    var dLng = (b.longitude - a.longitude) * toRad;
    var h =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    var meters = 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
    return meters * 1.09361;
  }

  /**
   * Shot distance for stroke i: GPS yards to next stroke, or null for last.
   */
  function shotDistanceForStroke(strokes, index) {
    var stroke = strokes[index];
    var next = strokes[index + 1];
    if (!stroke || !stroke.position || !next || !next.position) return null;
    return distanceYards(stroke.position, next.position);
  }

  /**
   * True bearing in degrees from A to B (0 = north), matching parninja lib/utils/gps.ts.
   */
  function bearingDegrees(from, to) {
    if (!from || !to) return 0;
    var toRad = Math.PI / 180;
    var dLon = (to.longitude - from.longitude) * toRad;
    var lat1 = from.latitude * toRad;
    var lat2 = to.latitude * toRad;
    var y = Math.sin(dLon) * Math.cos(lat2);
    var x =
      Math.cos(lat1) * Math.sin(lat2) -
      Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
    if (!Number.isFinite(y) || !Number.isFinite(x)) return 0;
    var bearing = (Math.atan2(y, x) * 180) / Math.PI;
    if (!Number.isFinite(bearing)) return 0;
    return (bearing + 360) % 360;
  }

  /** ~12 m cluster — matches MapPinLabel CROWD_CLUSTER_DEG */
  var CROWD_CLUSTER_DEG = 0.00012;
  var CROWD_OFFSETS = ['up-left', 'up', 'up-right'];

  /**
   * Crowd offsets for stacked pins (TF 192 MapStrokePin).
   * Cycles up-left / up / up-right, west to east, within geographic clusters.
   */
  function mapPinOffsetsForCrowd(positions, clusterDeg) {
    clusterDeg = clusterDeg != null ? clusterDeg : CROWD_CLUSTER_DEG;
    var n = positions.length;
    var offsets = [];
    for (var zi = 0; zi < n; zi++) offsets.push('up');
    var parent = [];
    for (var pi = 0; pi < n; pi++) parent.push(pi);

    function find(i) {
      while (parent[i] !== i) {
        parent[i] = parent[parent[i]];
        i = parent[i];
      }
      return i;
    }
    function unite(a, b) {
      var ra = find(a);
      var rb = find(b);
      if (ra !== rb) parent[rb] = ra;
    }

    for (var i = 0; i < n; i++) {
      var a = positions[i];
      if (!a) continue;
      for (var j = i + 1; j < n; j++) {
        var b = positions[j];
        if (!b) continue;
        if (
          Math.abs(a.latitude - b.latitude) <= clusterDeg &&
          Math.abs(a.longitude - b.longitude) <= clusterDeg
        ) {
          unite(i, j);
        }
      }
    }

    var groups = {};
    for (var gi = 0; gi < n; gi++) {
      if (!positions[gi]) continue;
      var root = find(gi);
      if (!groups[root]) groups[root] = [];
      groups[root].push(gi);
    }

    Object.keys(groups).forEach(function (key) {
      var members = groups[key];
      if (members.length < 2) return;
      members.sort(function (ia, ib) {
        var pa = positions[ia];
        var pb = positions[ib];
        return pa.longitude - pb.longitude || pa.latitude - pb.latitude;
      });
      members.forEach(function (idx, rank) {
        offsets[idx] = CROWD_OFFSETS[rank % CROWD_OFFSETS.length];
      });
    });
    return offsets;
  }

  global.PinLabel = {
    lieColor: lieColor,
    distanceYards: distanceYards,
    shotDistanceForStroke: shotDistanceForStroke,
    bearingDegrees: bearingDegrees,
    mapPinOffsetsForCrowd: mapPinOffsetsForCrowd,
    CROWD_OFFSETS: CROWD_OFFSETS,
  };
})(typeof window !== 'undefined' ? window : globalThis);
