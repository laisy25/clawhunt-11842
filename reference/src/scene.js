/* Hand-drawn SVG tidepool plate. No external images, fonts or libraries. */
(function (global) {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  var C = {
    paper: "#f2e8d4",
    paperLight: "#f8f0df",
    ink: "#1e2a2a",
    inkSoft: "#4d5b54",
    coral: "#a53f2a",
    coralBright: "#cb5c3e",
    sea: "#2f5b60",
    seaDeep: "#183a43",
    sand: "#c6b394",
    rock: "#b5a489",
    rockDark: "#837765",
    rockWet: "#8e8370",
    white: "#f7efdd"
  };

  var LIGHT_KEYS = [
    { hour: 5, top: "#c9d3c8", bottom: "#f1d3ad", sea: "#305c62", far: "#9eb5ab" },
    { hour: 12, top: "#b8d9d5", bottom: "#e8dfc2", sea: "#2f6d72", far: "#a8c8c0" },
    { hour: 18, top: "#d5a38c", bottom: "#f0c68e", sea: "#3d555a", far: "#caa28e" },
    { hour: 23, top: "#192837", bottom: "#344759", sea: "#203844", far: "#3b4f5d" }
  ];

  var lightKeys = LIGHT_KEYS;

  function mulberry32(a) {
    return function () {
      var t = a += 0x6D2B79F5;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function el(tag, attrs, parent) {
    var node = document.createElementNS(NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        if (attrs[key] !== undefined && attrs[key] !== null) node.setAttribute(key, String(attrs[key]));
      });
    }
    if (parent) parent.appendChild(node);
    return node;
  }

  function clamp(value, lo, hi) {
    return Math.max(lo, Math.min(hi, value));
  }

  function hexToRgb(hex) {
    var value = hex.replace("#", "");
    return {
      r: parseInt(value.slice(0, 2), 16),
      g: parseInt(value.slice(2, 4), 16),
      b: parseInt(value.slice(4, 6), 16)
    };
  }

  function rgbToHex(rgb) {
    function part(value) {
      return clamp(Math.round(value), 0, 255).toString(16).padStart(2, "0");
    }
    return "#" + part(rgb.r) + part(rgb.g) + part(rgb.b);
  }

  function mix(a, b, t) {
    var ca = hexToRgb(a);
    var cb = hexToRgb(b);
    return rgbToHex({
      r: ca.r + (cb.r - ca.r) * t,
      g: ca.g + (cb.g - ca.g) * t,
      b: ca.b + (cb.b - ca.b) * t
    });
  }

  function lightAt(hour) {
    var i = 0;
    while (i < lightKeys.length - 2 && hour > lightKeys[i + 1].hour) i += 1;
    var a = lightKeys[i];
    var b = lightKeys[i + 1] || a;
    var t = b.hour === a.hour ? 0 : clamp((hour - a.hour) / (b.hour - a.hour), 0, 1);
    return {
      top: mix(a.top, b.top, t),
      bottom: mix(a.bottom, b.bottom, t),
      sea: mix(a.sea, b.sea, t),
      far: mix(a.far, b.far, t)
    };
  }

  function jitter(points, seed, amp) {
    var rng = mulberry32(seed);
    return points.map(function (p) {
      return [p[0] + (rng() - 0.5) * 2 * amp, p[1] + (rng() - 0.5) * 2 * amp];
    });
  }

  function cv(points, closed, tension) {
    var t = tension === undefined ? 1 : tension;
    var n = points.length;
    if (n < 2) return "";
    var out = "M " + points[0][0].toFixed(2) + " " + points[0][1].toFixed(2);
    var count = closed ? n : n - 1;
    for (var i = 0; i < count; i += 1) {
      var p0 = points[closed ? (i - 1 + n) % n : Math.max(0, i - 1)];
      var p1 = points[i];
      var p2 = points[(i + 1) % n];
      var p3 = points[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      var c1x = p1[0] + (p2[0] - p0[0]) / 6 * t;
      var c1y = p1[1] + (p2[1] - p0[1]) / 6 * t;
      var c2x = p2[0] - (p3[0] - p1[0]) / 6 * t;
      var c2y = p2[1] - (p3[1] - p1[1]) / 6 * t;
      out += " C " + c1x.toFixed(2) + " " + c1y.toFixed(2) + " " +
        c2x.toFixed(2) + " " + c2y.toFixed(2) + " " +
        p2[0].toFixed(2) + " " + p2[1].toFixed(2);
    }
    if (closed) out += " Z";
    return out;
  }

  function rough(points, seed, amp, closed, tension) {
    return cv(jitter(points, seed, amp), closed !== false, tension);
  }

  function path(parent, d, attrs) {
    return el("path", Object.assign({ d: d }, attrs || {}), parent);
  }

  function fillPath(parent, points, fill, attrs, offprint) {
    var group = attrs && attrs.group ? attrs.group : parent;
    var attrsClean = Object.assign({}, attrs || {});
    delete attrsClean.group;
    if (offprint) {
      path(group, cv(points, true), Object.assign({}, attrsClean, {
        fill: offprint,
        opacity: "0.13",
        transform: "translate(1.6 1.15)"
      }));
    }
    return path(group, cv(points, true), Object.assign({ fill: fill, stroke: "none" }, attrsClean));
  }

  function ovalPoints(cx, cy, rx, ry, count, rotationDeg) {
    var points = [];
    var rot = (rotationDeg || 0) * Math.PI / 180;
    var n = count || 16;
    for (var i = 0; i < n; i += 1) {
      var a = (i / n) * Math.PI * 2;
      var x = Math.cos(a) * rx;
      var y = Math.sin(a) * ry;
      points.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]);
    }
    return points;
  }

  var currentLineParent = null;

  function line(points, seed, amp, width, color, opacity, target) {
    var parent = target || currentLineParent;
    if (!parent) throw new Error("ink line without parent");
    return path(parent, rough(points, seed, amp, false), {
      fill: "none",
      stroke: color || C.ink,
      "stroke-width": width || 1.4,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      opacity: opacity === undefined ? 1 : opacity
    });
  }

  function scatter(points, fn) {
    points.forEach(function (p) { fn(p[0], p[1]); });
  }

  function initTideScene(svg, speciesData) {
    var species = speciesData.species;
    var refs = {};
    var builders = {};

    var defs = el("defs", {}, svg);
    var skyGrad = el("linearGradient", { id: "skyGrad", x1: "0", y1: "0", x2: "0", y2: "1" }, defs);
    refs.skyTop = el("stop", { offset: "0", "stop-color": "#c9d3c8" }, skyGrad);
    refs.skyBottom = el("stop", { offset: "1", "stop-color": "#f1d3ad" }, skyGrad);

    var seaGrad = el("linearGradient", { id: "seaGrad", x1: "0", y1: "0", x2: "0", y2: "1" }, defs);
    refs.seaTop = el("stop", { offset: "0", "stop-color": "#9eb5ab" }, seaGrad);
    refs.seaBottom = el("stop", { offset: "1", "stop-color": "#305c62" }, seaGrad);

    var waterGrad = el("linearGradient", { id: "waterGrad", x1: "0", y1: "0", x2: "0", y2: "1" }, defs);
    refs.waterTop = el("stop", { offset: "0", "stop-color": "#5f8d89" }, waterGrad);
    refs.waterMid = el("stop", { offset: "0.45", "stop-color": "#37696c" }, waterGrad);
    refs.waterBottom = el("stop", { offset: "1", "stop-color": "#193c45" }, waterGrad);

    var sunGrad = el("radialGradient", { id: "sunGlow", cx: "50%", cy: "50%", r: "50%" }, defs);
    el("stop", { offset: "0", "stop-color": "#f5d688", "stop-opacity": "0.92" }, sunGrad);
    el("stop", { offset: "0.45", "stop-color": "#e7ba68", "stop-opacity": "0.4" }, sunGrad);
    el("stop", { offset: "1", "stop-color": "#e7ba68", "stop-opacity": "0" }, sunGrad);

    var lampGrad = el("radialGradient", { id: "lampGlow", cx: "50%", cy: "50%", r: "50%" }, defs);
    el("stop", { offset: "0", "stop-color": "#ffd98c", "stop-opacity": "0.9" }, lampGrad);
    el("stop", { offset: "0.4", "stop-color": "#e8ae51", "stop-opacity": "0.4" }, lampGrad);
    el("stop", { offset: "1", "stop-color": "#e8ae51", "stop-opacity": "0" }, lampGrad);

    var grainFilter = el("filter", { id: "plateGrain", x: "0", y: "0", width: "100%", height: "100%" }, defs);
    el("feTurbulence", { type: "fractalNoise", baseFrequency: ".62", numOctaves: "2", stitchTiles: "stitch", seed: "43" }, grainFilter);
    el("feColorMatrix", { type: "saturate", values: "0" }, grainFilter);
    el("feComponentTransfer", {}, grainFilter).appendChild(el("feFuncA", { type: "linear", slope: ".7" }, null));

    var artPoints = [
      [64, 76], [220, 68], [430, 72], [602, 76], [738, 84],
      [742, 270], [738, 520], [746, 690], [740, 924],
      [590, 930], [440, 926], [286, 932], [112, 926], [66, 932],
      [60, 760], [66, 548], [62, 300]
    ];
    var artD = cv(artPoints, true);
    el("path", { id: "artShape", d: artD, fill: "none" }, defs);
    var artClip = el("clipPath", { id: "artClip" }, defs);
    el("path", { d: artD }, artClip);
    var grainClip = el("clipPath", { id: "grainClip" }, defs);
    el("path", { d: artD }, grainClip);

    el("rect", { x: "40", y: "40", width: "720", height: "960", fill: C.paper }, svg);
    el("path", {
      d: cv([[48, 47], [200, 44], [400, 46], [600, 43], [754, 47], [758, 300], [756, 600], [758, 954], [400, 958], [48, 952], [43, 500]], true),
      fill: "#9f8d71", opacity: "0.18"
    }, svg);
    el("path", {
      d: cv([[43, 40], [200, 38], [400, 41], [600, 38], [756, 43], [760, 300], [758, 600], [760, 956], [400, 960], [43, 952], [40, 500]], true),
      fill: C.paperLight
    }, svg);

    var art = el("g", { "clip-path": "url(#artClip)" }, svg);
    builderHead(art);

    function builderHead(parent) {
      var sky = el("rect", { id: "sky", x: "38", y: "40", width: "724", height: "500", fill: "url(#skyGrad)" }, parent);

      refs.stars = el("g", { id: "stars", opacity: "0" }, parent);
      var rng = mulberry32(42);
      for (var s = 0; s < 46; s += 1) {
        var sx = 85 + rng() * 620;
        var sy = 90 + rng() * 320;
        el("circle", { cx: sx.toFixed(1), cy: sy.toFixed(1), r: (0.6 + rng() * 1.3).toFixed(2), fill: "#f8efd9", opacity: (0.3 + rng() * 0.65).toFixed(2) }, refs.stars);
      }

      refs.sun = el("g", { id: "sun", transform: "translate(220 320)" }, parent);
      el("circle", { r: "92", fill: "url(#sunGlow)", opacity: "0.8" }, refs.sun);
      refs.sunDisc = el("circle", { id: "sun-disc", r: "25", fill: "#f2c36f", stroke: "none" }, refs.sun);

      refs.moon = el("g", { id: "moon", opacity: "0", transform: "translate(560 200)" }, parent);
      el("circle", { r: "55", fill: "url(#sunGlow)", opacity: "0.32" }, refs.moon);
      el("circle", { r: "24", fill: "#f4ebd5" }, refs.moon);
      el("circle", { r: "20", cx: "9", cy: "-7", fill: "#28313d", opacity: "0.92" }, refs.moon);

      var island = [[60, 432], [104, 414], [152, 421], [188, 430], [228, 438], [274, 446], [60, 452]];
      path(parent, cv(island, true), { fill: "#6f8175", opacity: "0.78" });

      // Far headland and the little tide-watch hut.
      path(parent, cv([[78, 430], [112, 406], [144, 415], [176, 428], [204, 438], [76, 440]], true), { fill: "#7e8e80" });
      var hut = el("g", { id: "hut" }, parent);
      el("rect", { x: "119", y: "397", width: "25", height: "18", fill: "#d8b884", stroke: C.ink, "stroke-width": "1.1" }, hut);
      path(hut, "M 114 398 L 132 382 L 149 398 Z", { fill: C.coral, stroke: C.ink, "stroke-width": "1.1", "stroke-linejoin": "round" });
      refs["lamp-window"] = el("rect", { id: "lamp-window", x: "127", y: "402", width: "7", height: "8", fill: "#e6b35b", stroke: C.ink, "stroke-width": ".8" }, hut);
      refs["lamp-glow"] = el("circle", { id: "lamp-glow", cx: "131", cy: "405", r: "58", fill: "url(#lampGlow)", opacity: "0" }, parent);

      el("rect", { x: "38", y: "431", width: "724", height: "540", fill: "url(#seaGrad)" }, parent);

      var seaLines = el("g", { id: "far-sea-lines", opacity: "0.45" }, parent);
      [
        [[78, 445], [166, 441], [274, 447], [386, 443], [496, 448], [604, 444], [742, 447]],
        [[110, 463], [238, 458], [348, 465], [470, 461], [594, 466], [724, 461]],
        [[188, 487], [302, 483], [418, 489], [534, 484], [650, 490], [738, 486]],
        [[586, 520], [644, 515], [700, 521], [748, 517]],
        [[454, 544], [522, 539], [592, 545], [662, 541]]
      ].forEach(function (pts, i) {
        path(seaLines, cv(pts, false), {
          fill: "none", stroke: "#f5eedf", "stroke-width": i < 3 ? ".8" : ".6",
          "stroke-linecap": "round", opacity: i < 3 ? "0.32" : "0.22"
        });
      });

      var sail = el("g", { id: "distant-sail", transform: "translate(650 448) rotate(-1)" }, parent);
      path(sail, "M 0 12 L 34 12 L 29 20 L 4 20 Z", { fill: "#f4ead8", stroke: C.ink, "stroke-width": ".65", opacity: "0.95" });
      path(sail, "M 17 12 L 17 -21 L 33 6 L 17 12 Z", { fill: "#f7efdf", stroke: C.ink, "stroke-width": ".55" });
      path(sail, "M 17 12 L 17 -21 L 9 3 L 17 12 Z", { fill: "#e2d3b7", stroke: C.ink, "stroke-width": ".45" });
      path(sail, "M 17 -21 L 17 12", { fill: "none", stroke: C.ink, "stroke-width": ".55" });
      path(sail, "M 24 22 C 34 25 46 24 56 22", { fill: "none", stroke: "#f8efdf", "stroke-width": ".55", opacity: "0.45" });

      var sunClouds = [
        { id: "cloud-a", className: "cloud-a", points: [[146, 226], [162, 197], [195, 183], [220, 197], [252, 188], [280, 205], [303, 224], [273, 235], [228, 239], [193, 236], [163, 239], [137, 232]], y: 0 },
        { id: "cloud-b", className: "cloud-b", points: [[472, 174], [487, 150], [514, 143], [541, 155], [563, 148], [586, 168], [611, 181], [580, 192], [548, 198], [512, 194], [480, 197], [459, 186]], y: 0 },
        { id: "cloud-c", className: "cloud-c", points: [[603, 300], [618, 280], [640, 275], [658, 287], [680, 280], [695, 300], [718, 307], [688, 316], [660, 320], [630, 316], [601, 318]], y: 0 }
      ];
      sunClouds.forEach(function (cloud) {
        var g = el("g", { id: cloud.id, class: cloud.className, opacity: "0.7" }, parent);
        path(g, cv(cloud.points, true), { fill: "#f8efdc", stroke: "none" });
        refs[cloud.id] = g;
      });
    }

    // Filled shapes.
    var fillLayer = el("g", { id: "fill-layer" }, art);

    var rockA = [[58, 472], [92, 425], [126, 398], [163, 405], [199, 445], [230, 493], [254, 548], [246, 640], [262, 740], [242, 852], [260, 946], [58, 950]];
    var rockB = [[82, 546], [164, 522], [229, 527], [294, 553], [353, 548], [407, 570], [462, 586], [512, 617], [573, 638], [623, 678], [665, 741], [698, 811], [707, 936], [238, 940], [203, 898], [206, 853], [184, 790], [166, 719], [131, 663]];
    var rockC = [[664, 746], [706, 704], [748, 755], [758, 936], [668, 938], [693, 852]];
    fillPath(fillLayer, rockA, "#a99a80", { group: fillLayer }, "#b54830");
    fillPath(fillLayer, rockB, "#bead90", {}, "#b54830");
    fillPath(fillLayer, rockC, "#aa987d", {}, "#2f5b60");

    // Damp sand and current-swept shelf at the bottom.
    fillPath(fillLayer, [[556, 884], [613, 857], [667, 870], [720, 905], [738, 946], [540, 948], [520, 923]], "#b09b7a", { opacity: "0.6" }, null);
    fillPath(fillLayer, [[128, 760], [198, 724], [280, 734], [336, 764], [340, 884], [244, 916], [150, 886]], "#7b8676", { opacity: "0.34" }, null);
    fillPath(fillLayer, [[418, 604], [488, 612], [548, 652], [566, 704], [512, 731], [456, 706], [416, 674]], "#8a8a74", { opacity: "0.36" }, null);
    fillPath(fillLayer, [[92, 596], [140, 566], [186, 585], [178, 632], [132, 656], [92, 640]], "#a36e47", { opacity: "0.2" }, null);

    // The tide pool now sits on top of the shelf.
    fillPath(fillLayer, ovalPoints(268, 775, 80, 37, 18, -5), "#3c6667");
    fillPath(fillLayer, ovalPoints(247, 720, 42, 18, 16, 10), "#d7c3a1", { opacity: "0.35" });

    // Wet edge and warm highlights on the shelf.
    fillPath(fillLayer, [[72, 558], [165, 532], [228, 539], [290, 566], [355, 561], [397, 584], [335, 603], [260, 583], [193, 572], [118, 590]], "#d2c0a0", { opacity: "0.36" }, null);
    fillPath(fillLayer, [[285, 690], [337, 677], [383, 701], [370, 747], [312, 768], [270, 733]], "#9c8e76", { opacity: "0.4" }, null);
    fillPath(fillLayer, [[434, 833], [501, 807], [554, 826], [573, 861], [529, 880], [456, 867]], "#a49175", { opacity: "0.4" }, null);

    // A small tidepool lip.
    path(fillLayer, cv(ovalPoints(268, 775, 89, 43, 20, -5), true), { fill: "none", stroke: "#d9c8a7", "stroke-width": "4", opacity: "0.7" });

    // Barnacle stippling, mussel bed and dry lichen increase the shelf's texture.
    (function () {
      var dots = [[156, 584], [182, 594], [201, 578], [226, 586], [251, 594], [277, 588], [301, 581], [322, 571], [144, 612], [178, 627], [218, 620], [260, 612], [292, 605], [318, 626], [345, 608], [365, 596], [389, 612], [405, 589]];
      dots.forEach(function (p, i) {
        el("ellipse", { cx: p[0], cy: p[1], rx: (4 + (i % 3)), ry: (2.2 + (i % 2) * 0.8), fill: "#d4c09b", stroke: "none", opacity: "0.72" }, fillLayer);
        el("ellipse", { cx: p[0], cy: p[1] - 1.8, rx: (1.9 + (i % 2) * 0.5), ry: "1.1", fill: "#5f5b4f", opacity: "0.7" }, fillLayer);
      });
      var mussels = [[438, 594, 31, -12], [452, 604, 29, -8], [465, 598, 28, -11], [474, 611, 27, -9], [447, 617, 26, -7], [461, 625, 30, -10], [480, 626, 24, -8], [429, 611, 25, -9], [493, 619, 26, -12], [444, 635, 25, -8]];
      mussels.forEach(function (m) {
        el("ellipse", { cx: m[0], cy: m[1], rx: m[2] / 2, ry: m[2] / 4.4, transform: "rotate(" + m[3] + " " + m[0] + " " + m[1] + ")", fill: "#405f65", stroke: "#20373b", "stroke-width": ".7", opacity: "0.88" }, fillLayer);
      });
      [[112, 452, 22], [145, 475, 16], [198, 489, 12], [250, 507, 9], [585, 650, 17], [625, 690, 12]].forEach(function (m) {
        var blob = ovalPoints(m[0], m[1], m[2], m[2] * 0.38, 10, (m[0] % 5) - 2);
        fillPath(fillLayer, blob, "#c47742", { opacity: "0.34" });
      });
      var kelpFill = [[660, 923], [650, 889], [666, 856], [676, 827], [682, 858], [673, 893], [686, 925]];
      var kelpFillA = el("g", { class: "kelp-a" }, fillLayer);
      var kelpFillB = el("g", { class: "kelp-b" }, fillLayer);
      fillPath(kelpFillA, kelpFill, "#3f5e4e", { opacity: "0.75" });
      fillPath(kelpFillB, [[685, 925], [690, 895], [705, 864], [712, 832], [717, 868], [703, 903], [708, 929]], "#345547", { opacity: "0.7" });
    })();

    // Species fills.
    buildSpeciesFills(fillLayer);

    refs.fillLayer = fillLayer;

    // Water body: everything below the current tide line.
    refs.waterFill = path(art, "M 36 914 L 764 914 L 764 990 L 36 990 Z", {
      id: "water-fill",
      fill: "url(#waterGrad)",
      opacity: "0.74"
    });

    // Three ink variants.
    for (var k = 0; k < 3; k += 1) {
      var ink = el("g", { id: "ink-" + k, "aria-hidden": "true" }, art);
      buildInk(ink, k + 1);
    }

    // Dynamic water line and its hand-drawn ripple sets.
    refs.waterTop = el("g", { id: "water-top", transform: "translate(0 914)" }, art);
    for (var w = 0; w < 3; w += 1) {
      var waveSet = el("g", { class: "wave-v wave-set wave-set-" + w }, refs.waterTop);
      buildWaves(waveSet, w + 1);
    }
    refs.waveSets = [
      svg.querySelector(".wave-set-0"),
      svg.querySelector(".wave-set-1"),
      svg.querySelector(".wave-set-2")
    ];

    // Night wash, then labels and species number markers.
    refs.nightVeil = el("rect", { id: "night-veil", x: "40", y: "40", width: "720", height: "930", fill: "#0d2029", opacity: "0", "clip-path": "url(#artClip)" }, art);

    // Grain inside the plate.
    el("rect", { x: "64", y: "76", width: "682", height: "856", fill: "#ffffff", filter: "url(#plateGrain)", opacity: "0.11", "clip-path": "url(#grainClip)" }, art);

    buildMarkerLayer(art);
    buildScale(art);
    buildPlateLabels(art);
    buildFrame(svg);

    // References needed by update.
    refs.art = art;
    refs.svg = svg;

    function buildWaves(parent, phase) {
      var waveLines = [
        { y: 0, width: 2.0, opacity: 0.85, color: "#d9e5da" },
        { y: 16, width: 1.2, opacity: 0.55, color: "#b8d3cb" },
        { y: 39, width: 1.0, opacity: 0.38, color: "#b8d3cb" },
        { y: 67, width: 0.9, opacity: 0.26, color: "#b8d3cb" },
        { y: 108, width: 0.8, opacity: 0.2, color: "#b8d3cb" }
      ];
      waveLines.forEach(function (w, index) {
        var points = [];
        for (var x = 24; x <= 792; x += 38) {
          var yy = w.y + Math.sin((x / 53) + phase * 1.7 + index * 0.8) * (4.2 + phase * 0.8) + Math.sin((x / 17) + phase) * 1.1;
          points.push([x, yy]);
        }
        path(parent, cv(points, false), {
          fill: "none",
          stroke: w.color,
          "stroke-width": w.width,
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
          opacity: w.opacity
        });
      });
    }

    function buildFrame(parent) {
      var frame0 = el("g", { id: "frame", "aria-hidden": "true" }, parent);
      var outer = [[42, 42], [202, 39], [402, 42], [602, 39], [759, 43], [761, 300], [759, 600], [761, 957], [599, 960], [398, 957], [200, 960], [40, 956], [38, 600], [41, 300]];
      var inner = [[54, 54], [202, 51], [402, 54], [602, 51], [747, 55], [749, 300], [747, 600], [749, 945], [598, 948], [398, 945], [200, 948], [52, 944], [50, 600], [53, 300]];
      path(frame0, rough(outer, 801, 1.6, true), { fill: "none", stroke: C.ink, "stroke-width": "1.7", "stroke-linejoin": "round" });
      path(frame0, rough(inner, 802, 1.2, true), { fill: "none", stroke: C.ink, "stroke-width": "0.75", "stroke-linejoin": "round", opacity: "0.55" });
      // registration ticks on the paper margin
      el("path", { d: "M 57 60 l 7 7 M 743 60 l -7 7 M 57 940 l 7 -7 M 743 940 l -7 -7", stroke: C.coral, "stroke-width": "0.8", fill: "none", opacity: "0.8" }, frame0);
    }

    function buildPlateLabels(parent) {
      var labels = el("g", { id: "plate-labels" }, parent);
      el("text", { x: "91", y: "118", fill: C.inkSoft, "font-family": "Arial, sans-serif", "font-size": "8", "letter-spacing": "2.2" }, labels).textContent = "TIDAL PLATE / 03";
      el("text", { x: "91", y: "139", fill: C.coral, "font-family": "'Kaiti SC', 'STKaiti', 'KaiTi', serif", "font-size": "20" }, labels).textContent = "望汐湾";
      el("text", { x: "738", y: "113", "text-anchor": "end", fill: C.inkSoft, "font-family": "'Kaiti SC', 'STKaiti', 'KaiTi', serif", "font-size": "11" }, labels).textContent = "潮间带走读";
      el("text", { x: "738", y: "919", "text-anchor": "end", fill: C.inkSoft, "font-family": "Arial, sans-serif", "font-size": "7", "letter-spacing": "1.2" }, labels).textContent = "SYNTHETIC TIDE / NOT A SURVEY";
      refs.labels = labels;
    }

    function buildScale(parent) {
      var strip = el("g", { id: "scale-strip" }, parent);
      el("rect", { x: "67", y: "550", width: "74", height: "370", rx: "1", fill: C.paperLight, opacity: "0.64" }, strip);
      el("line", { x1: "107", y1: "579", x2: "107", y2: "901", stroke: C.inkSoft, "stroke-width": "0.7", "stroke-dasharray": "2 4", opacity: "0.6" }, strip);
      [2.0, 1.5, 1.0, 0.5].forEach(function (h) {
        var y = 900 - 190 * (h - 0.35);
        el("line", { x1: "103", y1: y.toFixed(2), x2: "116", y2: y.toFixed(2), stroke: C.inkSoft, "stroke-width": "0.65" }, strip);
        el("text", { x: "94", y: (y + 3).toFixed(2), "text-anchor": "end", fill: C.inkSoft, "font-family": "Arial, sans-serif", "font-size": "7" }, strip).textContent = h.toFixed(1);
      });
      var vertical = el("text", { x: "73", y: "560", fill: C.inkSoft, "font-family": "Arial, sans-serif", "font-size": "7", "letter-spacing": "1.2", transform: "rotate(90 73 560)" }, strip);
      vertical.textContent = "TIDE LEVEL / m";
      el("path", { id: "scale-pointer", d: "M 119 0 L 128 0 L 123.5 8 Z", fill: C.coral }, strip);
      refs.scalePointer = strip.querySelector("#scale-pointer");
      refs.tideLineText = el("text", {
        id: "tide-line-text", x: "133", y: "898", fill: C.ink, "font-family": "'Kaiti SC', 'STKaiti', 'KaiTi', serif", "font-size": "13"
      }, parent);
      el("path", { id: "tide-line-rule", d: "M 128 906 L 300 906", fill: "none", stroke: C.coral, "stroke-width": "0.7", "stroke-dasharray": "3 4", opacity: "0.65" }, parent);
      refs.tideLineRule = parent.querySelector("#tide-line-rule");
    }

    function buildMarkerLayer(parent) {
      var layer = el("g", { id: "marker-layer" }, parent);
      species.forEach(function (sp) {
        var marker = el("g", { "data-marker": sp.id }, layer);
        var pos = sp.position;
        var lineD = "M " + (pos.markerX + 8) + " " + (pos.markerY - 7) + " Q " + (pos.markerX + 15) + " " + (pos.markerY - 15) + " " + (pos.x - 3) + " " + (pos.y - 8);
        el("path", { d: lineD, fill: "none", stroke: C.inkSoft, "stroke-width": "0.65", "stroke-dasharray": "2 3", opacity: "0.6" }, marker);
        el("circle", { class: "marker-ring", cx: pos.markerX, cy: pos.markerY, r: "17", fill: "none", stroke: C.coralBright, "stroke-width": "1.4", opacity: "0", "stroke-dasharray": "3 3" }, marker);
        el("circle", { cx: pos.markerX, cy: pos.markerY, r: "11.5", fill: C.paperLight, stroke: C.ink, "stroke-width": "0.9" }, marker);
        el("text", { x: pos.markerX, y: pos.markerY + 3.2, "text-anchor": "middle", fill: C.ink, "font-family": "Arial, sans-serif", "font-size": "8" }, marker).textContent = String(sp.number);
      });
      refs.markerLayer = layer;
    }

    function buildInk(parent, seedBase) {
      currentLineParent = parent;
      var s = seedBase * 1000;

      // background ink: horizon, island, hut, clouds
      line([[38, 431], [230, 430], [440, 432], [762, 430]], s + 1, 0.7, 0.85, C.inkSoft, 0.55).setAttribute("stroke-dasharray", "9 4 2 4");
      line([[78, 430], [112, 406], [144, 415], [176, 428], [204, 438]], s + 2, 0.45, 1.0, C.inkSoft, 0.65);
      // hut roof and wall, carefully drawn small.
      groupChildren(parent, function (g) {
        line([[114, 398], [132, 382], [149, 398]], s + 3, 0.35, 0.9, C.ink, 0.9);
        line([[119, 397], [119, 415], [144, 415], [144, 397]], s + 4, 0.35, 0.9, C.ink, 0.9);
        line([[127, 402], [134, 402], [134, 410], [127, 410], [127, 402]], s + 5, 0.2, 0.65, C.ink, 0.8);
      });

      // Cloud contours.
      [
        [[146, 226], [162, 197], [195, 183], [220, 197], [252, 188], [280, 205], [303, 224], [273, 235], [228, 239], [193, 236], [163, 239], [137, 232]],
        [[472, 174], [487, 150], [514, 143], [541, 155], [563, 148], [586, 168], [611, 181], [580, 192], [548, 198], [512, 194], [480, 197], [459, 186]],
        [[603, 300], [618, 280], [640, 275], [658, 287], [680, 280], [695, 300], [718, 307], [688, 316], [660, 320], [630, 316], [601, 318]]
      ].forEach(function (pts, i) {
        line(pts.concat([pts[0]]), s + 10 + i, 1.2, 0.95, C.inkSoft, 0.52);
      });

      // rock mass outlines and strata.
      var rockA = [[58, 472], [92, 425], [126, 398], [163, 405], [199, 445], [230, 493], [254, 548], [246, 640], [262, 740], [242, 852], [260, 946], [58, 950]];
      var rockB = [[82, 546], [164, 522], [229, 527], [294, 553], [353, 548], [407, 570], [462, 586], [512, 617], [573, 638], [623, 678], [665, 741], [698, 811], [707, 936], [238, 940], [203, 898], [206, 853], [184, 790], [166, 719], [131, 663]];
      var rockC = [[664, 746], [706, 704], [748, 755], [758, 936], [668, 938], [693, 852]];
      line(rockA.concat([rockA[0]]), s + 20, 1.25, 1.75, C.ink, 0.95);
      line(rockB.concat([rockB[0]]), s + 21, 1.1, 1.65, C.ink, 0.9);
      line(rockC.concat([rockC[0]]), s + 22, 1.0, 1.35, C.ink, 0.88);

      // dry shelf highlights and wet lip
      line([[85, 558], [165, 534], [228, 541], [289, 567], [353, 562], [397, 585]], s + 31, 0.9, 0.8, C.inkSoft, 0.5);
      line([[285, 690], [337, 677], [383, 701], [370, 747], [312, 768], [270, 733]], s + 32, 0.8, 0.75, C.inkSoft, 0.5);
      line([[434, 833], [501, 807], [554, 826], [573, 861], [529, 880], [456, 867]], s + 33, 0.8, 0.75, C.inkSoft, 0.5);
      line([[556, 884], [613, 857], [667, 870], [720, 905], [738, 946]], s + 34, 0.8, 0.65, C.inkSoft, 0.45);

      // rock hatching on the left cliff and low shelf
      for (var i = 0; i < 11; i += 1) {
        var y0 = 488 + i * 29;
        var x0 = 72 + (i % 3) * 13;
        line([[x0, y0], [x0 + 18, y0 - 12], [x0 + 32, y0 - 3], [x0 + 23, y0 + 12]], s + 40 + i, 0.55, 0.7, C.inkSoft, 0.35);
      }
      for (var j = 0; j < 9; j += 1) {
        var bx = 270 + j * 31;
        var by = 900 - (j % 3) * 12;
        line([[bx, by], [bx + 20, by - 9], [bx + 39, by + 2]], s + 60 + j, 0.55, 0.7, C.inkSoft, 0.25);
      }
      // far birds and a few open-wing marks against the sky
      [
        [[604, 116], [612, 122], [620, 116]],
        [[627, 137], [634, 142], [641, 136]],
        [[579, 148], [586, 152], [593, 147]]
      ].forEach(function (bird, index) {
        line(bird, s + 70 + index, 0.4, 0.8, C.inkSoft, 0.6);
      });

      // tidepool rings and two small surface marks
      line(ovalPoints(268, 775, 88, 42, 20, -5).concat([[356, 776]]), s + 78, 0.7, 1.15, C.ink, 0.85);
      line(ovalPoints(268, 775, 74, 31, 16, -5).concat([[342, 777]]), s + 79, 0.65, 0.7, C.inkSoft, 0.55);
      line([[228, 766], [252, 760], [276, 766], [300, 760]], s + 80, 0.45, 0.65, C.inkSoft, 0.35);
      line([[237, 784], [258, 778], [280, 784]], s + 81, 0.45, 0.55, C.inkSoft, 0.35);

      // cracks and strata on the shelf
      line([[136, 574], [131, 625], [148, 666], [143, 713]], s + 90, 0.6, 0.75, C.inkSoft, 0.32);
      line([[213, 590], [207, 640], [226, 687]], s + 91, 0.55, 0.7, C.inkSoft, 0.28);
      line([[311, 604], [303, 658], [318, 702], [307, 756]], s + 92, 0.55, 0.7, C.inkSoft, 0.28);
      line([[391, 600], [387, 653], [404, 706]], s + 93, 0.55, 0.65, C.inkSoft, 0.24);
      line([[508, 683], [500, 736], [519, 790]], s + 94, 0.55, 0.7, C.inkSoft, 0.26);
      line([[589, 742], [578, 792], [596, 841]], s + 95, 0.55, 0.65, C.inkSoft, 0.25);
      line([[153, 641], [199, 630], [243, 645], [286, 636]], s + 96, 0.75, 0.65, C.inkSoft, 0.24);
      line([[329, 702], [379, 688], [425, 706]], s + 97, 0.75, 0.6, C.inkSoft, 0.24);

      // more reeds/kelp at the lower right; two slow-sway groups
      var kelpInkA = el("g", { class: "kelp-a" }, parent);
      var kelpInkB = el("g", { class: "kelp-b" }, parent);
      line([[672, 916], [665, 884], [675, 855], [667, 827]], s + 86, 0.65, 1.15, "#3c5f50", 0.85, kelpInkA);
      line([[689, 925], [700, 890], [692, 861], [704, 829]], s + 87, 0.65, 1.1, "#3c5f50", 0.8, kelpInkB);
      line([[653, 928], [646, 898], [652, 872]], s + 88, 0.65, 0.95, "#3c5f50", 0.75, kelpInkA);
      line([[711, 929], [718, 904], [712, 882], [722, 859]], s + 89, 0.55, 0.95, "#3c5f50", 0.74, kelpInkA);
      line([[636, 925], [630, 903], [638, 882]], s + 85, 0.55, 0.85, "#3c5f50", 0.7, kelpInkB);

      // Species outlines. These groups toggle with the species class.
      species.forEach(function (sp) {
        var g = el("g", { "data-species": sp.id, class: sp.id === "hermit" ? "hermit-walk" : "" }, parent);
        if (sp.id === "barnacle") buildBarnacleInk(g, s + 200, true);
        if (sp.id === "chiton") buildChitonInk(g, s + 210);
        if (sp.id === "anemone") buildAnemoneInk(g, s + 220);
        if (sp.id === "hermit") buildHermitInk(g, s + 230);
        if (sp.id === "egret") buildEgretInk(g, s + 240);
        if (sp.id === "mullet") buildMulletInk(g, s + 250);
      });
      currentLineParent = parent;

      // Frame ticks and small bottom marks.
      line([[72, 928], [96, 930]], s + 300, 0.4, 0.8, C.inkSoft, 0.65);
      line([[704, 928], [730, 926]], s + 301, 0.4, 0.8, C.inkSoft, 0.65);
    }

    function groupChildren(parent, fn) {
      fn(parent);
    }

    function buildBarnacleInk(parent, seed, speciesGroup) {
      currentLineParent = parent;
      var base = speciesGroup ? [230, 560] : null;
      var clusters = speciesGroup ? [
        [-32, -7, 8], [-12, -17, 9], [10, -10, 8], [30, -2, 9], [43, 11, 7],
        [-23, 10, 8], [0, 5, 10], [20, 15, 8]
      ] : [[230, 560]];
      clusters.forEach(function (item, index) {
        var c = speciesGroup ? [base[0] + item[0], base[1] + item[1]] : [230 + index * 14, 560];
        var size = speciesGroup ? item[2] : 9;
        var pts = [[c[0] - size, c[1]], [c[0] - size * 0.62, c[1] - size * 0.82], [c[0], c[1] - size * 1.12], [c[0] + size * 0.64, c[1] - size * 0.78], [c[0] + size, c[1] + size * 0.02]];
        line(pts.concat([pts[0]]), seed + index, 0.35, 0.75, C.ink, 0.9);
        line([[c[0] - size * 0.42, c[1] - size * 0.32], [c[0], c[1] - size * 0.58], [c[0] + size * 0.44, c[1] - size * 0.3]], seed + index + 20, 0.28, 0.55, C.inkSoft, 0.65);
      });
    }

    function buildChitonInk(parent, seed) {
      currentLineParent = parent;
      var oval = ovalPoints(366, 662, 31, 16, 14, -16);
      line(oval.concat([oval[0]]), seed, 0.55, 1.1, C.ink, 0.9);
      for (var i = 0; i < 8; i += 1) {
        var x = 342 + i * 6.1;
        line([[x, 650 + i * 0.2], [x + 2, 661], [x + 1, 671 - i * 0.15]], seed + i + 1, 0.3, 0.55, C.ink, 0.7);
      }
      line([[350, 676], [357, 680], [366, 681]], seed + 20, 0.3, 0.55, C.inkSoft, 0.7);
    }

    function buildAnemoneInk(parent, seed) {
      currentLineParent = parent;
      var cx = 274;
      var cy = 769;
      line(ovalPoints(cx, cy + 5, 19, 8, 14, 0).concat([[cx + 19, cy + 5]]), seed, 0.3, 0.85, C.ink, 0.8);
      var tentacles = el("g", { class: "anemone-tentacles" }, parent);
      for (var i = 0; i < 15; i += 1) {
        var a = (-Math.PI * 0.92) + (i / 14) * Math.PI * 1.84;
        var len = 21 + (i % 3) * 7;
        var ex = cx + Math.cos(a) * len;
        var ey = cy - 8 + Math.sin(a) * len * 0.7;
        line([[cx + Math.cos(a) * 6, cy - 2 + Math.sin(a) * 4], [cx + Math.cos(a) * 14, cy - 9 + Math.sin(a) * 11], [ex, ey]], seed + i, 0.28, 0.65, C.inkSoft, 0.8, tentacles);
      }
      line([[261, 766], [269, 755], [280, 759], [287, 769]], seed + 20, 0.3, 0.65, C.ink, 0.75);
    }

    function buildHermitInk(parent, seed) {
      currentLineParent = parent;
      var cx = 426;
      var cy = 834;
      line(ovalPoints(cx, cy, 20, 17, 14, -22).concat([[cx + 17, cy - 8]]), seed, 0.45, 1.0, C.ink, 0.9);
      var spiral = [];
      for (var i = 0; i < 20; i += 1) {
        var a = i * 0.62;
        var r = 1.3 + i * 0.67;
        spiral.push([cx - 3 + Math.cos(a) * r, cy + Math.sin(a) * r * 0.85]);
      }
      line(spiral, seed + 1, 0.24, 0.65, C.ink, 0.7);
      line([[cx + 12, cy + 3], [cx + 27, cy + 10], [cx + 33, cy + 4]], seed + 4, 0.35, 0.9, C.ink, 0.85);
      line([[cx + 13, cy + 9], [cx + 29, cy + 18], [cx + 35, cy + 15]], seed + 5, 0.35, 0.9, C.ink, 0.85);
      line([[cx + 11, cy - 8], [cx + 23, cy - 14], [cx + 29, cy - 10]], seed + 6, 0.28, 0.75, C.ink, 0.8);
      line([[cx - 9, cy + 14], [cx - 20, cy + 22]], seed + 7, 0.3, 0.9, C.ink, 0.85);
      line([[cx + 4, cy + 15], [cx + 12, cy + 24]], seed + 8, 0.3, 0.9, C.ink, 0.85);
      el("circle", { cx: cx + 27, cy: cy - 8, r: "1.1", fill: C.ink }, parent);
    }

    function buildEgretInk(parent, seed) {
      currentLineParent = parent;
      // body
      var body = [[557, 752], [568, 733], [592, 725], [614, 736], [619, 755], [601, 771], [573, 773], [559, 764]];
      line(body.concat([body[0]]), seed, 0.5, 1.25, C.ink, 0.95);
      line([[570, 748], [585, 735], [602, 738], [610, 750], [597, 759], [579, 758]], seed + 5, 0.4, 0.65, C.inkSoft, 0.65);
      line([[584, 746], [591, 742], [599, 746]], seed + 6, 0.3, 0.55, C.inkSoft, 0.55);
      line([[583, 754], [591, 749], [602, 754]], seed + 7, 0.3, 0.55, C.inkSoft, 0.5);
      // neck/head (animated)
      var head = el("g", { class: "egret-head" }, parent);
      line([[607, 751], [610, 731], [602, 714], [608, 698], [621, 689]], seed + 10, 0.4, 1.2, C.ink, 0.95, head);
      line([[619, 689], [637, 692], [648, 697]], seed + 11, 0.3, 1.0, C.ink, 0.95, head);
      el("circle", { cx: "621", cy: "688.5", r: "1.2", fill: C.ink }, head);
      // legs
      line([[579, 773], [578, 807], [566, 811]], seed + 12, 0.35, 0.9, C.ink, 0.9);
      line([[590, 772], [591, 802], [581, 807]], seed + 13, 0.35, 0.9, C.ink, 0.9);
      // feather strokes
      line([[571, 748], [584, 742], [598, 749]], seed + 14, 0.35, 0.55, C.inkSoft, 0.6);
      line([[576, 759], [588, 752], [604, 756]], seed + 15, 0.3, 0.5, C.inkSoft, 0.55);
    }

    function buildMulletInk(parent, seed) {
      currentLineParent = parent;
      var school = el("g", { class: "fish-school" }, parent);
      [[510, 727, 22, -8], [539, 742, 25, 2], [567, 728, 22, -3], [591, 752, 24, 4], [552, 759, 20, -1]].forEach(function (fish, idx) {
        var x = fish[0];
        var y = fish[1];
        var len = fish[2];
        var tilt = fish[3];
        var g = el("g", { transform: "rotate(" + tilt + " " + x + " " + y + ")" }, school);
        line([[x - len, y], [x - len * 0.5, y - 7], [x + len * 0.25, y - 5], [x + len, y], [x + len * 0.25, y + 5], [x - len * 0.5, y + 7]].concat([[x - len, y]]), seed + idx, 0.38, 1.0, C.ink, 0.88, g);
        line([[x + len, y], [x + len + 8, y - 7], [x + len + 7, y + 7], [x + len, y]], seed + idx + 10, 0.3, 0.8, C.ink, 0.8, g);
        line([[x - 1, y - 4], [x + 4, y], [x - 1, y + 4]], seed + idx + 20, 0.2, 0.55, C.inkSoft, 0.7, g);
        el("circle", { cx: x - len * 0.47, cy: y - 1, r: "1.0", fill: C.ink }, g);
      });
      line([[536, 719], [548, 714], [558, 718]], seed + 40, 0.3, 0.6, C.inkSoft, 0.5);
    }

    function buildSpeciesFills(parent) {
      // Barnacles
      var barnacles = el("g", { "data-species": "barnacle" }, parent);
      [[198, 553, 9], [218, 543, 10], [240, 550, 9], [260, 558, 10], [273, 571, 8], [207, 570, 9], [230, 565, 11], [250, 575, 9]].forEach(function (b) {
        path(barnacles, cv([[b[0] - b[2], b[1]], [b[0] - b[2] * 0.58, b[1] - b[2] * 0.8], [b[0], b[1] - b[2] * 1.08], [b[0] + b[2] * 0.64, b[1] - b[2] * 0.78], [b[0] + b[2], b[1]]], true), { fill: "#e3d2b2", stroke: "none" });
        el("ellipse", { cx: b[0], cy: b[1] - b[2] * 0.7, rx: b[2] * 0.34, ry: b[2] * 0.2, fill: "#5b5448", opacity: "0.75" }, barnacles);
      });

      // Chiton
      var chiton = el("g", { "data-species": "chiton" }, parent);
      path(chiton, cv(ovalPoints(366, 662, 31, 16, 16, -16), true), { fill: "#49686a", stroke: "none" });
      for (var i = 0; i < 8; i += 1) {
        var x = 342 + i * 6.1;
        path(chiton, "M " + x + " " + (650 + i * 0.2) + " Q " + (x + 3) + " 661 " + (x + 1) + " " + (671 - i * 0.15), { fill: "none", stroke: "#c8b99d", "stroke-width": "1.1", opacity: "0.55" });
      }

      // Anemone
      var anemone = el("g", { "data-species": "anemone" }, parent);
      el("ellipse", { cx: "274", cy: "774", rx: "20", ry: "9", fill: "#9b5e45", opacity: "0.9" }, anemone);
      var tentacles = el("g", { class: "anemone-tentacles" }, anemone);
      for (var t = 0; t < 15; t += 1) {
        var a2 = (-Math.PI * 0.92) + (t / 14) * Math.PI * 1.84;
        var len2 = 21 + (t % 3) * 7;
        path(tentacles, cv([[274 + Math.cos(a2) * 5, 768 + Math.sin(a2) * 2], [274 + Math.cos(a2) * 12, 760 + Math.sin(a2) * 9], [274 + Math.cos(a2) * len2, 769 - 11 + Math.sin(a2) * len2 * 0.7]], false), {
          fill: "none", stroke: "#c27c5e", "stroke-width": "1.7", "stroke-linecap": "round", opacity: "0.85"
        });
      }

      // Hermit crab
      var hermit = el("g", { "data-species": "hermit", class: "hermit-walk" }, parent);
      path(hermit, cv(ovalPoints(426, 834, 20, 17, 16, -22), true), { fill: "#d2b26f", stroke: "none" });
      el("path", { d: "M 414 829 C 424 818 437 825 436 836 C 436 844 427 848 422 843", fill: "none", stroke: "#7c5e39", "stroke-width": "1.2", opacity: "0.75" }, hermit);
      el("path", { d: "M 438 837 L 451 844 L 457 838 M 438 843 L 454 852 L 460 849 M 436 826 L 448 821 L 454 825", fill: "none", stroke: "#b56e46", "stroke-width": "2.4", "stroke-linecap": "round" }, hermit);

      // Egret
      var egret = el("g", { "data-species": "egret" }, parent);
      path(egret, cv([[557, 752], [568, 733], [592, 725], [614, 736], [619, 755], [601, 771], [573, 773], [559, 764]], true), { fill: C.white, stroke: "none" });
      path(egret, cv([[570, 748], [585, 735], [602, 738], [610, 750], [597, 759], [579, 758]], true), { fill: "#e5dcc8", stroke: "none", opacity: "0.88" });
      var egretHead = el("g", { class: "egret-head" }, egret);
      path(egretHead, cv([[607, 751], [610, 731], [602, 714], [608, 698], [621, 689], [627, 696], [616, 709], [619, 724], [617, 748]], true), { fill: C.white, stroke: "none" });
      path(egretHead, "M 619 689 L 637 692 L 648 697 L 638 697 L 623 696 Z", { fill: "#d8a23d" });
      path(egret, "M 579 773 L 578 807 L 569 811 M 590 772 L 591 802 L 583 807", { fill: "none", stroke: "#4d4d43", "stroke-width": "1.6", "stroke-linecap": "round" });

      // Mullet
      var mullet = el("g", { "data-species": "mullet" }, parent);
      var school = el("g", { class: "fish-school" }, mullet);
      [[510, 727, 22, -8], [539, 742, 25, 2], [567, 728, 22, -3], [591, 752, 24, 4], [552, 759, 20, -1]].forEach(function (fish) {
        var x = fish[0];
        var y = fish[1];
        var len = fish[2];
        var g = el("g", { transform: "rotate(" + fish[3] + " " + x + " " + y + ")" }, school);
        path(g, cv([[x - len, y], [x - len * 0.5, y - 7], [x + len * 0.25, y - 5], [x + len, y], [x + len * 0.25, y + 5], [x - len * 0.5, y + 7]], true), { fill: "#a5bdb8", stroke: "none" });
        path(g, "M " + (x + len) + " " + y + " L " + (x + len + 8) + " " + (y - 7) + " L " + (x + len + 7) + " " + (y + 7) + " Z", { fill: "#7e9f9f" });
        el("circle", { cx: x - len * 0.47, cy: y - 1, r: "1.0", fill: C.ink }, g);
      });
    }

    function setStrong(node, value) {
      if (node) node.setAttribute("opacity", String(value));
    }

    function update(state) {
      var hour = state.hour;
      var height = state.height;
      var light = lightAt(hour);
      var waterY = 900 - 190 * (height - 0.35);
      var phase = hour < 7.5 ? "dawn" : hour < 16.5 ? "day" : hour < 19.5 ? "dusk" : "night";
      var night = clamp((hour - 18.6) / 4.4, 0, 1) + clamp((6.2 - hour) / 1.2, 0, 1) * 0.36;
      var nightOpacity = clamp(night, 0, 1);
      var sunT = clamp((hour - 5) / 13, 0, 1);
      var sunX = 220 + sunT * 400;
      var sunY = 390 - Math.sin(Math.PI * sunT) * 124;
      var starsOpacity = hour >= 18.3 ? clamp((hour - 18.3) / 4.5, 0, 1) : hour <= 6.4 ? clamp((6.4 - hour) / 1.4, 0, 1) * 0.42 : 0;
      var lampOn = hour < 6.5 || hour > 16.75;
      var moonOn = hour >= 18.2;

      svg.dataset.time = hour.toFixed(3);
      svg.dataset.height = height.toFixed(3);
      svg.dataset.waterY = waterY.toFixed(2);
      svg.dataset.phase = phase;

      refs.skyTop.setAttribute("stop-color", light.top);
      refs.skyBottom.setAttribute("stop-color", light.bottom);
      refs.seaTop.setAttribute("stop-color", light.far);
      refs.seaBottom.setAttribute("stop-color", light.sea);
      refs.waterTop.setAttribute("stop-color", mix(light.sea, "#b7d1c8", 0.42));
      refs.waterMid.setAttribute("stop-color", mix(light.sea, "#1f4b55", 0.42));
      refs.waterBottom.setAttribute("stop-color", mix(light.sea, "#0f2b36", 0.72));

      refs.sun.setAttribute("transform", "translate(" + sunX.toFixed(2) + " " + sunY.toFixed(2) + ")");
      refs.sun.setAttribute("opacity", hour < 18.55 ? "1" : "0");
      refs.moon.setAttribute("opacity", moonOn ? String(clamp((hour - 18.2) / 0.8, 0, 1) * (hour > 22 ? 0.9 : 0.78)) : "0");
      refs.sunDisc.setAttribute("fill", mix("#f2c36f", "#d97b43", clamp((hour - 16) / 3, 0, 1)));
      setStrong(refs.stars, starsOpacity);
      setStrong(refs.nightVeil, nightOpacity * 0.24);
      setStrong(refs["lamp-glow"], lampOn ? 0.88 : 0);
      setStrong(refs["lamp-window"], lampOn ? 1 : 0.28);
      refs["lamp-window"].setAttribute("fill", lampOn ? "#e6b35b" : "#926e42");

      // water
      refs.waterFill.setAttribute("d", "M 34 " + waterY.toFixed(2) + " L 766 " + waterY.toFixed(2) + " L 766 995 L 34 995 Z");
      refs.waterTop.setAttribute("transform", "translate(0 " + waterY.toFixed(2) + ")");
      refs.scalePointer.setAttribute("transform", "translate(0 " + (waterY - 4).toFixed(2) + ")");
      refs.tideLineText.setAttribute("y", (waterY - 13).toFixed(2));
      refs.tideLineText.textContent = "潮线 " + height.toFixed(2) + " m";
      refs.tideLineRule.setAttribute("d", "M 128 " + (waterY - 6).toFixed(2) + " L 300 " + (waterY - 6).toFixed(2));

      // species data attributes
      species.forEach(function (sp) {
        var active = state.active && state.active[sp.id];
        svg.dataset["active" + sp.id.charAt(0).toUpperCase() + sp.id.slice(1)] = active ? "true" : "false";
      });
      if (state.selected) svg.dataset.selected = state.selected;
      else delete svg.dataset.selected;
    }

    function setBoil(frame) {
      svg.dataset.boil = String(frame);
    }

    return {
      update: update,
      setBoil: setBoil,
      refs: refs
    };
  }

  global.TideScene = {
    init: initTideScene,
    lightAt: lightAt
  };
})(window);
