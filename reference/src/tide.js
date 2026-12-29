/* Pure tide math. No DOM, no fetch. Loaded by index.html before scene.js. */
(function (global) {
  "use strict";

  var data = global.TIDELINE_TIDE;
  if (!data) throw new Error("TIDELINE_TIDE missing");

  var rows = data.rows.slice().sort(function (a, b) { return a.hour - b.hour; });
  var xs = rows.map(function (r) { return r.hour; });
  var ys = rows.map(function (r) { return r.height; });

  function sign(value) { return value > 0 ? 1 : value < 0 ? -1 : 0; }

  function secant(i) {
    return (ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]);
  }

  function endpointSlope(h0, h1, d0, d1) {
    var slope = ((2 * h0 + h1) * d0 - h0 * d1) / (h0 + h1);
    if (sign(slope) !== sign(d0)) return 0;
    if (sign(d0) !== sign(d1) && Math.abs(slope) > 3 * Math.abs(d0)) {
      return 3 * d0;
    }
    return slope;
  }

  /* Fritsch-Carlson shape-preserving slopes. */
  var slopes = (function () {
    var n = xs.length;
    var h = [];
    var d = [];
    var m = new Array(n);
    var i;
    for (i = 0; i < n - 1; i += 1) {
      h[i] = xs[i + 1] - xs[i];
      d[i] = secant(i);
    }
    m[0] = endpointSlope(h[0], h[1], d[0], d[1]);
    m[n - 1] = endpointSlope(h[n - 2], h[n - 3], d[n - 2], d[n - 3]);
    for (i = 1; i < n - 1; i += 1) {
      if (d[i - 1] * d[i] <= 0) {
        m[i] = 0;
      } else {
        var w1 = 2 * h[i] + h[i - 1];
        var w2 = h[i] + 2 * h[i - 1];
        m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
      }
    }
    return m;
  })();

  function heightAt(hour) {
    if (hour <= xs[0]) return ys[0];
    if (hour >= xs[xs.length - 1]) return ys[ys.length - 1];
    var lo = 0;
    var hi = xs.length - 1;
    while (hi - lo > 1) {
      var mid = (lo + hi) >> 1;
      if (xs[mid] <= hour) lo = mid; else hi = mid;
    }
    var h = xs[lo + 1] - xs[lo];
    var s = (hour - xs[lo]) / h;
    var s2 = s * s;
    var s3 = s2 * s;
    var h00 = 2 * s3 - 3 * s2 + 1;
    var h10 = s3 - 2 * s2 + s;
    var h01 = -2 * s3 + 3 * s2;
    var h11 = s3 - s2;
    return h00 * ys[lo] + h10 * h * slopes[lo] + h01 * ys[lo + 1] + h11 * h * slopes[lo + 1];
  }

  function slopeAt(hour) {
    if (hour <= xs[0]) return slopes[0];
    if (hour >= xs[xs.length - 1]) return slopes[slopes.length - 1];
    var lo = 0;
    var hi = xs.length - 1;
    while (hi - lo > 1) {
      var mid = (lo + hi) >> 1;
      if (xs[mid] <= hour) lo = mid; else hi = mid;
    }
    var h = xs[lo + 1] - xs[lo];
    var s = (hour - xs[lo]) / h;
    var s2 = s * s;
    var d00 = 6 * s2 - 6 * s;
    var d10 = 3 * s2 - 4 * s + 1;
    var d01 = -6 * s2 + 6 * s;
    var d11 = 3 * s2 - 2 * s;
    return (d00 * ys[lo] + d10 * h * slopes[lo] + d01 * ys[lo + 1] + d11 * h * slopes[lo + 1]) / h;
  }

  function waterY(height) {
    return 900 - 190 * (height - 0.35);
  }

  function directionAt(hour) {
    var slope = slopeAt(hour);
    if (Math.abs(slope) < 0.02) return "平";
    return slope > 0 ? "涨" : "落";
  }

  function activeFor(species, height) {
    var rule = species.rule;
    if (rule.operator === "lte") return height <= rule.threshold;
    return height >= rule.threshold;
  }

  function extrema() {
    var low = rows[0];
    var high = rows[0];
    rows.forEach(function (row) {
      if (row.height < low.height) low = row;
      if (row.height > high.height) high = row;
    });
    return { low: low, high: high };
  }

  function clampHour(hour) {
    return Math.max(xs[0], Math.min(xs[xs.length - 1], hour));
  }

  function formatClock(hour) {
    var total = Math.round(hour * 60);
    var minutes = total % 60;
    var hours = Math.floor(total / 60);
    return String(hours).padStart(2, "0") + ":" + String(minutes).padStart(2, "0");
  }

  function formatHeight(value) {
    return value.toFixed(2);
  }

  global.TideMath = {
    rows: rows,
    xs: xs,
    ys: ys,
    minHour: xs[0],
    maxHour: xs[xs.length - 1],
    heightAt: heightAt,
    slopeAt: slopeAt,
    waterY: waterY,
    directionAt: directionAt,
    activeFor: activeFor,
    extrema: extrema,
    clampHour: clampHour,
    formatClock: formatClock,
    formatHeight: formatHeight
  };
})(window);
