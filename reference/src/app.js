/* 潮线以上 — interaction, readouts, accessibility and the 36-second tide. */
(function () {
  "use strict";

  var tide = window.TideMath;
  var params = new URLSearchParams(window.location.search);
  if (params.get("plate") === "1") document.documentElement.dataset.plate = "true";
  var speciesData = window.TIDELINE_SPECIES;
  var species = speciesData.species;
  var NS = "http://www.w3.org/2000/svg";
  var svg = document.getElementById("scene");
  var elements = {
    slider: document.getElementById("time-slider"),
    time: document.getElementById("time-display"),
    height: document.getElementById("height-display"),
    trend: document.getElementById("trend-display"),
    auto: document.getElementById("auto-button"),
    autoLabel: document.getElementById("auto-label"),
    live: document.getElementById("live"),
    list: document.getElementById("species-list"),
    kicker: document.getElementById("note-kicker"),
    name: document.getElementById("note-name"),
    rule: document.getElementById("note-rule"),
    summary: document.getElementById("note-summary"),
    window: document.getElementById("note-window"),
    low: document.getElementById("low-button"),
    high: document.getElementById("high-button")
  };

  var extrema = tide.extrema();
  var state = {
    hour: 18.25,
    height: tide.heightAt(18.25),
    selected: "barnacle",
    auto: false,
    reduce: window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : false
  };
  var lastFrame = 0;
  var lastBoil = 0;
  var announceTimer = 0;
  var scene = window.TideScene.init(svg, speciesData);
  var speciesButtons = {};
  var ribbonMarker = null;
  var ribbonCursor = null;

  function activeMap(height) {
    var map = {};
    species.forEach(function (sp) { map[sp.id] = tide.activeFor(sp, height); });
    return map;
  }

  function currentActive() {
    return activeMap(state.height);
  }

  function activeCount() {
    var map = currentActive();
    return species.filter(function (sp) { return map[sp.id]; }).length;
  }

  function stopAuto(announce) {
    if (!state.auto) return;
    state.auto = false;
    updateAutoButton();
    if (announce) announceNow("已暂停随潮。");
  }

  function updateAutoButton() {
    elements.auto.disabled = state.reduce;
    elements.auto.setAttribute("aria-pressed", state.auto ? "true" : "false");
    if (state.reduce) {
      elements.autoLabel.textContent = "随潮（已停用）";
      elements.auto.title = "系统已启用“减少动态效果”，自动随潮停用；仍可手动拖动潮时。";
    } else {
      elements.autoLabel.textContent = state.auto ? "暂停" : "随潮";
      elements.auto.title = state.auto ? "暂停自动随潮" : "从当前潮时自动走向 23:00，完整行程 36 秒";
    }
  }

  function announceNow(message) {
    elements.live.textContent = "";
    window.clearTimeout(announceTimer);
    announceTimer = window.setTimeout(function () {
      elements.live.textContent = message;
    }, 40);
  }

  function describeTime() {
    return tide.formatClock(state.hour) + "，潮高 " + state.height.toFixed(2) + " 米，" +
      tide.directionAt(state.hour) + "，6 种里 " + activeCount() + " 种在潮窗内。";
  }

  function updateSpeciesButtons(active) {
    species.forEach(function (sp) {
      var button = speciesButtons[sp.id];
      if (!button) return;
      var isActive = !!active[sp.id];
      button.classList.toggle("is-active", isActive);
      button.classList.toggle("is-inactive", !isActive);
      button.classList.toggle("is-selected", state.selected === sp.id);
      button.setAttribute("aria-pressed", state.selected === sp.id ? "true" : "false");
      var status = button.querySelector(".species-state");
      if (status) {
        if (isActive) status.textContent = "活动";
        else status.textContent = sp.inactiveStyle === "hide" ? "退场" : "降墨";
      }
    });
  }

  function updateNote(active) {
    var sp = species.filter(function (item) { return item.id === state.selected; })[0] || species[0];
    var isActive = !!active[sp.id];
    elements.kicker.textContent = String(sp.number).padStart(2, "0") + " / " + sp.english;
    elements.name.textContent = sp.name;
    elements.rule.textContent = sp.ruleText + " · " + sp.zone;
    elements.summary.textContent = sp.summary;
    elements.window.classList.toggle("is-inactive", !isActive);
    if (isActive) elements.window.textContent = "此刻在潮窗内";
    else elements.window.textContent = sp.inactiveStyle === "hide" ? "此刻退场" : "此刻降墨";
  }

  function updateRibbon(hour, height) {
    if (!ribbonMarker || !ribbonCursor) return;
    var x = 10 + ((hour - 5) / 18) * 280;
    var y = 68 - ((height - 0.28) / (2.25 - 0.28)) * 56;
    ribbonMarker.setAttribute("transform", "translate(" + x.toFixed(2) + " " + y.toFixed(2) + ")");
    ribbonCursor.setAttribute("x1", x.toFixed(2));
    ribbonCursor.setAttribute("x2", x.toFixed(2));
  }

  function update(announce) {
    state.height = tide.heightAt(state.hour);
    var active = activeMap(state.height);
    scene.update({
      hour: state.hour,
      height: state.height,
      active: active,
      selected: state.selected
    });
    elements.time.textContent = tide.formatClock(state.hour);
    elements.height.textContent = state.height.toFixed(2);
    elements.trend.textContent = tide.directionAt(state.hour);
    elements.slider.value = String(Math.round(state.hour * 4) / 4);
    elements.slider.setAttribute("aria-valuetext",
      tide.formatClock(state.hour) + "，潮高 " + state.height.toFixed(2) + " 米，" +
      tide.directionAt(state.hour) + "潮，" + species.filter(function (sp) { return active[sp.id]; }).length +
      " 种在潮窗内");
    updateSpeciesButtons(active);
    updateNote(active);
    updateRibbon(state.hour, state.height);
    document.documentElement.dataset.reducedMotion = state.reduce ? "true" : "false";
    if (announce) announceNow(describeTime());
  }

  function selectSpecies(id, announce) {
    if (!speciesButtons[id]) return;
    state.selected = id;
    stopAuto(false);
    update(false);
    if (announce) {
      var sp = species.filter(function (item) { return item.id === id; })[0];
      var active = tide.activeFor(sp, state.height);
      announceNow(sp.name + "：" + (active ? "此刻在潮窗内。" : (sp.inactiveStyle === "hide" ? "此刻退场。" : "此刻降墨。")) + sp.ruleText + "。");
    }
  }

  function makeSpeciesList() {
    species.forEach(function (sp) {
      var item = document.createElement("div");
      item.className = "species-item";
      item.setAttribute("role", "listitem");
      var button = document.createElement("button");
      button.type = "button";
      button.className = "species-button";
      button.setAttribute("aria-pressed", "false");
      button.dataset.speciesId = sp.id;

      var index = document.createElement("span");
      index.className = "species-index";
      index.textContent = String(sp.number).padStart(2, "0");
      var body = document.createElement("span");
      body.className = "species-body";
      var name = document.createElement("span");
      name.className = "species-name";
      name.textContent = sp.name;
      var english = document.createElement("span");
      english.className = "species-en";
      english.textContent = sp.english;
      body.appendChild(name);
      body.appendChild(english);
      var status = document.createElement("span");
      status.className = "species-state";
      status.textContent = "活动";
      button.appendChild(index);
      button.appendChild(body);
      button.appendChild(status);
      button.addEventListener("click", function () { selectSpecies(sp.id, true); });
      item.appendChild(button);
      elements.list.appendChild(item);
      speciesButtons[sp.id] = button;
    });
  }

  function svgEl(tag, attrs, parent) {
    var node = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (key) { node.setAttribute(key, String(attrs[key])); });
    if (parent) parent.appendChild(node);
    return node;
  }

  function makeRibbon() {
    var ribbon = document.getElementById("tide-ribbon");
    if (!ribbon) return;
    var plot = svgEl("g", { "aria-hidden": "true" }, ribbon);
    [0.5, 1.0, 1.5, 2.0].forEach(function (value) {
      var y = 68 - ((value - 0.28) / (2.25 - 0.28)) * 56;
      svgEl("line", { x1: "10", x2: "290", y1: y.toFixed(2), y2: y.toFixed(2), class: "ribbon-grid" }, plot);
      var label = svgEl("text", { x: "0", y: (y + 3).toFixed(2), class: "ribbon-label" }, plot);
      label.textContent = value.toFixed(1);
    });
    var points = [];
    for (var h = 5; h <= 23.0001; h += 0.25) {
      var value = tide.heightAt(h);
      points.push([10 + ((h - 5) / 18) * 280, 68 - ((value - 0.28) / (2.25 - 0.28)) * 56]);
    }
    var d = "M " + points[0][0].toFixed(2) + " " + points[0][1].toFixed(2);
    for (var i = 1; i < points.length; i += 1) {
      d += " L " + points[i][0].toFixed(2) + " " + points[i][1].toFixed(2);
    }
    svgEl("path", { d: d, class: "ribbon-line" }, plot);
    tide.rows.forEach(function (row) {
      var x = 10 + ((row.hour - 5) / 18) * 280;
      var y = 68 - ((row.height - 0.28) / (2.25 - 0.28)) * 56;
      svgEl("circle", { cx: x.toFixed(2), cy: y.toFixed(2), r: "1.5", class: "ribbon-dot" }, plot);
    });
    [5, 12, 18, 23].forEach(function (labelHour, index) {
      var label = svgEl("text", {
        x: index === 0 ? 10 : index === 3 ? 290 : 10 + ((labelHour - 5) / 18) * 280,
        y: "87",
        "text-anchor": index === 0 ? "start" : index === 3 ? "end" : "middle",
        class: "ribbon-label"
      }, plot);
      label.textContent = labelHour === 5 ? "05" : String(labelHour);
    });
    ribbonCursor = svgEl("line", {
      x1: "10", x2: "10", y1: "10", y2: "77", stroke: "rgba(30,42,42,.26)", "stroke-width": ".6", "stroke-dasharray": "2 3"
    }, plot);
    ribbonMarker = svgEl("g", { class: "ribbon-fish" }, plot);
    svgEl("path", { d: "M -7 0 C -4 -4 2 -4 5 0 C 2 4 -4 4 -7 0 Z", class: "ribbon-mark" }, ribbonMarker);
    svgEl("path", { d: "M 5 0 L 10 -4 M 5 0 L 10 4", class: "ribbon-mark-tail" }, ribbonMarker);
    updateRibbon(state.hour, state.height);
  }

  function bind() {
    elements.slider.addEventListener("input", function () {
      stopAuto(false);
      state.hour = tide.clampHour(parseFloat(elements.slider.value));
      update(false);
    });
    elements.slider.addEventListener("change", function () {
      announceNow(describeTime());
    });
    elements.auto.addEventListener("click", function () {
      if (state.reduce) return;
      if (state.auto) {
        stopAuto(true);
        return;
      }
      if (state.hour >= tide.maxHour - 0.001) state.hour = tide.minHour;
      state.auto = true;
      lastFrame = performance.now();
      updateAutoButton();
      update(false);
      announceNow("开始随潮。");
    });
    elements.low.addEventListener("click", function () {
      stopAuto(false);
      state.hour = extrema.low.hour;
      update(true);
    });
    elements.high.addEventListener("click", function () {
      stopAuto(false);
      state.hour = extrema.high.hour;
      update(true);
    });
    if (window.matchMedia) {
      var query = window.matchMedia("(prefers-reduced-motion: reduce)");
      var onMedia = function (event) {
        state.reduce = event.matches;
        if (state.reduce) stopAuto(false);
        state.auto = false;
        updateAutoButton();
        scene.setBoil(0);
        update(false);
      };
      if (query.addEventListener) query.addEventListener("change", onMedia);
      else if (query.addListener) query.addListener(onMedia);
    }
  }

  function tick(now) {
    if (state.auto && !state.reduce) {
      var dt = Math.min(0.25, Math.max(0, (now - lastFrame) / 1000));
      lastFrame = now;
      state.hour += dt * 0.5;
      if (state.hour >= tide.maxHour) {
        state.hour = tide.maxHour;
        state.auto = false;
        updateAutoButton();
        update(false);
        announceNow("已到 23:00，随潮结束。");
      } else {
        update(false);
      }
    } else {
      lastFrame = now;
    }
    window.requestAnimationFrame(tick);
  }

  function setReducedInitial() {
    updateAutoButton();
    elements.auto.disabled = state.reduce;
    if (state.reduce) {
      scene.setBoil(0);
      elements.auto.title = "系统已启用“减少动态效果”，自动随潮停用；仍可手动拖动潮时。";
    }
    document.documentElement.dataset.reducedMotion = state.reduce ? "true" : "false";
  }

  function boilTick() {
    if (state.reduce) {
      scene.setBoil(0);
      return;
    }
    lastBoil = (lastBoil + 1) % 3;
    scene.setBoil(lastBoil);
  }

  makeSpeciesList();
  makeRibbon();
  bind();
  setReducedInitial();
  update(false);
  elements.low.textContent = "低潮 " + tide.formatClock(extrema.low.hour);
  elements.high.textContent = "高潮 " + tide.formatClock(extrema.high.hour);
  updateAutoButton();
  elements.auto.disabled = state.reduce;
  window.setInterval(boilTick, 154);
  window.requestAnimationFrame(function (now) { lastFrame = now; tick(now); });

  window.__tideline = {
    getState: function () {
      return {
        hour: state.hour,
        height: state.height,
        selected: state.selected,
        auto: state.auto,
        reduce: state.reduce,
        active: currentActive(),
        extrema: { low: extrema.low, high: extrema.high }
      };
    },
    setTime: function (hour) {
      stopAuto(false);
      state.hour = tide.clampHour(Number(hour));
      update(false);
    },
    select: function (id) { selectSpecies(id, false); },
    describe: describeTime
  };
})();
