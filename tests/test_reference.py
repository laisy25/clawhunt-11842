"""Reference-solution and package checks for 潮线以上 (#11842).

The suite opens reference/index.html directly from file:// in an offline
Chromium context. The only oracle for heights and thresholds is oracle.py,
which reads the CSV/JSON and does not import the browser implementation.
"""
from __future__ import annotations

import re
import struct
import sys
import time
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
PAGE = (ROOT / "reference" / "index.html").as_uri()
sys.path.insert(0, str(Path(__file__).resolve().parent))
import oracle  # noqa: E402

VIEW = {"width": 1440, "height": 900}


@pytest.fixture
def page(browser):
    context = browser.new_context(viewport=VIEW, offline=True)
    page = context.new_page()
    page.goto(PAGE, wait_until="load")
    page.wait_for_function("window.__tideline && window.TideMath")
    page.wait_for_timeout(500)
    yield page
    context.close()


def state(page):
    return page.evaluate("window.__tideline.getState()")


def set_time(page, hour):
    page.evaluate("h => window.__tideline.setTime(h)", hour)
    page.wait_for_timeout(30)


def png_size(path: Path) -> tuple[int, int]:
    data = path.read_bytes()[:24]
    assert data[:8] == b"\x89PNG\r\n\x1a\n", f"not a PNG: {path}"
    return struct.unpack(">II", data[16:24])


# --- Structure and data ----------------------------------------------------


def test_four_parts_and_required_files():
    required = [
        "brief/brief.md",
        "brief/round-1.md",
        "brief/round-2.md",
        "brief/round-3.md",
        "materials/tide.csv",
        "materials/species.json",
        "materials/generate_tide.py",
        "materials/build_data.py",
        "materials/art-direction.md",
        "materials/scene-spec.json",
        "reference/index.html",
        "reference/styles.css",
        "reference/src/tide.js",
        "reference/src/scene.js",
        "reference/src/app.js",
        "rubric/RUBRIC.md",
        "rubric/TRACEABILITY.md",
        "SOURCES.md",
        "LICENSE",
        "LICENSE-CONTENT.md",
    ]
    missing = [name for name in required if not (ROOT / name).is_file()]
    assert not missing, f"missing: {missing}"
    assert (ROOT / "brief" / "brief.md").read_text(encoding="utf-8").strip()
    assert (ROOT / "rubric" / "RUBRIC.md").read_text(encoding="utf-8").strip()


def test_input_plates_are_three_800x1000_pngs():
    plates = sorted((ROOT / "materials" / "reference").glob("plate-*.png"))
    assert len(plates) == 3, [p.name for p in plates]
    for plate in plates:
        assert png_size(plate) == (800, 1000), plate.name
        assert plate.stat().st_size > 50_000
    assert (ROOT / "materials" / "reference" / "render_reference.py").is_file()


def test_tide_csv_shape_and_extrema():
    rows = oracle.load_tide()
    assert len(rows) == 37
    assert rows[0][1] == "05:00" and rows[-1][1] == "23:00"
    assert all(abs((rows[i + 1][0] - rows[i][0]) - 0.5) < 1e-9 for i in range(36))
    low, high = oracle.extrema()
    assert (low[1], low[2]) == ("18:00", 0.28)
    assert (high[1], high[2]) == ("12:00", 2.25)


def test_species_spec_has_six_controlled_windows():
    species = oracle.load_species()
    assert len(species) == 6
    assert [sp["number"] for sp in species] == [1, 2, 3, 4, 5, 6]
    for sp in species:
        assert sp["rule"]["operator"] in ("lte", "gte")
        assert isinstance(sp["rule"]["threshold"], (int, float))
        assert sp["inactiveStyle"] in ("dim", "hide")
        assert sp["summary"].strip()


# --- Tide mathematics and browser/data parity ------------------------------


@pytest.mark.parametrize("hour", [5.0, 5.25, 7.75, 10.75, 12.0, 13.25, 16.75, 18.0, 18.25, 21.75, 23.0])
def test_height_matches_independent_oracle(page, hour):
    set_time(page, hour)
    got = float(page.locator("#scene").get_attribute("data-height"))
    want = oracle.height_at(hour)
    assert abs(got - want) <= 0.01, (hour, got, want)


def test_waterline_mapping_in_viewbox(page):
    for hour in (5.0, 12.0, 18.0, 23.0):
        set_time(page, hour)
        height = float(page.locator("#scene").get_attribute("data-height"))
        got = float(page.locator("#scene").get_attribute("data-water-y"))
        assert abs(got - oracle.water_y(height)) <= 2.0, (hour, got, oracle.water_y(height))


def test_threshold_edges_are_inclusive_in_browser(page):
    species = oracle.load_species()
    for sp in species:
        threshold = sp["rule"]["threshold"]
        got = page.evaluate(
            """({id, threshold}) => {
                const sp = window.TIDELINE_SPECIES.species.find(x => x.id === id);
                return {
                    at: window.TideMath.activeFor(sp, threshold),
                    below: window.TideMath.activeFor(sp, threshold - 0.001),
                    above: window.TideMath.activeFor(sp, threshold + 0.001)
                };
            }""",
            {"id": sp["id"], "threshold": threshold},
        )
        assert got["at"] is True, sp["id"]
        if sp["rule"]["operator"] == "lte":
            assert got["below"] is True and got["above"] is False, sp["id"]
        else:
            assert got["below"] is False and got["above"] is True, sp["id"]


def test_species_states_follow_the_data(page):
    set_time(page, 18.0)
    low = state(page)["active"]
    assert low == {"barnacle": True, "chiton": True, "anemone": True, "hermit": True, "egret": True, "mullet": False}
    set_time(page, 12.0)
    high = page.evaluate("window.__tideline.getState().active")
    assert high == {"barnacle": False, "chiton": False, "anemone": False, "hermit": False, "egret": False, "mullet": True}
    set_time(page, 23.0)
    late = page.evaluate("window.__tideline.getState().active")
    assert late == {"barnacle": False, "chiton": False, "anemone": False, "hermit": False, "egret": False, "mullet": True}


# --- Controls and accessibility -------------------------------------------


def test_slider_range_step_and_readouts(page):
    slider = page.locator("#time-slider")
    assert slider.get_attribute("min") == "5"
    assert slider.get_attribute("max") == "23"
    assert slider.get_attribute("step") == "0.25"
    assert page.locator("#time-display").inner_text() == "18:15"
    assert page.locator("#height-display").inner_text() == "0.31"
    assert "18:15" in slider.get_attribute("aria-valuetext")
    assert "潮高 0.31 米" in slider.get_attribute("aria-valuetext")


def test_keyboard_arrows_and_home_end(page):
    slider = page.locator("#time-slider")
    slider.focus()
    slider.press("ArrowRight")
    page.wait_for_timeout(30)
    assert abs(state(page)["hour"] - 18.5) < 1e-6
    slider.press("Home")
    page.wait_for_timeout(30)
    assert abs(state(page)["hour"] - 5.0) < 1e-6
    slider.press("End")
    page.wait_for_timeout(30)
    assert abs(state(page)["hour"] - 23.0) < 1e-6


def test_auto_button_is_keyboard_accessible_and_pressed_state_is_correct(page):
    button = page.locator("#auto-button")
    button.focus()
    assert page.evaluate("document.activeElement.id") == "auto-button"
    assert button.get_attribute("aria-pressed") == "false"
    button.press("Enter")
    page.wait_for_timeout(200)
    assert button.get_attribute("aria-pressed") == "true"
    assert state(page)["auto"] is True
    button.press("Enter")
    page.wait_for_timeout(200)
    assert state(page)["auto"] is False


def test_species_buttons_are_keyboard_focusable_and_selectable(page):
    buttons = page.locator("#species-list .species-button")
    assert buttons.count() == 6
    egret = page.locator('[data-species-id="egret"]')
    egret.focus()
    assert page.evaluate("document.activeElement.dataset.speciesId") == "egret"
    egret.press("Enter")
    page.wait_for_timeout(80)
    assert state(page)["selected"] == "egret"
    assert page.locator("#note-name").inner_text() == "白鹭"


def test_live_region_and_aria_valuetext_exist(page):
    assert page.locator("#live").get_attribute("aria-live") == "polite"
    page.locator("#high-button").click()
    page.wait_for_timeout(250)
    assert "12:00" in page.locator("#live").inner_text()
    assert "潮高 2.25 米" in page.locator("#live").inner_text()


def test_no_positive_tabindex_or_unlabelled_range(page):
    assert page.locator("[tabindex]").count() == 0
    assert page.locator('label[for="time-slider"]').count() == 1
    assert page.locator("#scene").get_attribute("role") == "img"
    assert page.locator("#scene").get_attribute("aria-labelledby")


# --- Scene, motion, and light --------------------------------------------


def test_three_line_boil_variants_and_cadence(page):
    assert page.locator("#ink-0").count() == 1
    assert page.locator("#ink-1").count() == 1
    assert page.locator("#ink-2").count() == 1
    frames = page.evaluate(
        """() => new Promise(resolve => {
            const seen = [];
            const start = performance.now();
            function sample() {
                seen.push(document.getElementById('scene').dataset.boil);
                if (performance.now() - start > 1250) resolve(seen);
                else setTimeout(sample, 40);
            }
            sample();
        })"""
    )
    assert set(frames) == {"0", "1", "2"}
    changes = sum(1 for a, b in zip(frames, frames[1:]) if a != b)
    assert 5 <= changes <= 9, (changes, frames)


def test_four_light_phases_and_lamp(page):
    expected = {5.0: "dawn", 12.0: "day", 18.0: "dusk", 23.0: "night"}
    for hour, phase in expected.items():
        set_time(page, hour)
        assert page.locator("#scene").get_attribute("data-phase") == phase
    set_time(page, 12.0)
    assert float(page.locator("#lamp-glow").get_attribute("opacity")) <= 0.01
    set_time(page, 18.0)
    assert float(page.locator("#lamp-glow").get_attribute("opacity")) >= 0.5
    set_time(page, 23.0)
    assert float(page.locator("#moon").get_attribute("opacity")) >= 0.5


def test_visual_motion_groups_are_wired(page):
    groups = page.evaluate(
        """() => {
            const names = s => getComputedStyle(document.querySelector(s)).animationName;
            return {
                anemone: document.querySelectorAll('.anemone-tentacles').length,
                kelpA: document.querySelectorAll('.kelp-a').length,
                kelpB: document.querySelectorAll('.kelp-b').length,
                waves: document.querySelectorAll('.wave-v').length,
                anemoneName: names('.anemone-tentacles'),
                kelpAName: names('.kelp-a'),
                kelpBName: names('.kelp-b'),
                waveName: names('.wave-v'),
                waveDirection: getComputedStyle(document.querySelector('.wave-v')).animationDirection
            };
        }"""
    )
    assert groups["anemone"] >= 1, groups
    assert groups["kelpA"] >= 1 and groups["kelpB"] >= 1, groups
    assert groups["waves"] == 3, groups
    assert groups["anemoneName"] == "anemone-breathe", groups
    assert groups["kelpAName"] == "kelp-sway", groups
    assert groups["kelpBName"] == "kelp-sway-b", groups
    assert groups["waveName"] == "wave-drift", groups
    assert groups["waveDirection"] == "alternate", groups


def test_lamp_boundaries_are_strict(page):
    cases = ((6.49, "0.88", True), (6.5, "0", False), (16.75, "0", False), (16.76, "0.88", True))
    for hour, expected, bright in cases:
        set_time(page, hour)
        got = float(page.locator("#lamp-glow").get_attribute("opacity"))
        if bright:
            assert got >= 0.5, (hour, got)
        else:
            assert got <= 0.01, (hour, got)


def test_waterline_line_label_and_scale_move(page):
    positions = []
    for hour in (5.0, 12.0, 18.0, 23.0):
        set_time(page, hour)
        positions.append(float(page.locator("#scene").get_attribute("data-water-y")))
        assert abs(float(page.locator("#scene").get_attribute("data-water-y")) - 900 + 190 * (oracle.height_at(hour) - 0.35)) <= 0.05
    assert len(set(round(y, 2) for y in positions)) == 4
    assert "潮线" in page.locator("#tide-line-text").text_content()


def test_six_species_have_art_and_markers(page):
    assert page.locator("#scene [data-species]").count() == 24  # fill + three ink layers per species
    for sp in oracle.load_species():
        assert page.locator(f'#scene [data-species="{sp["id"]}"]').count() == 4
        assert page.locator(f'#scene [data-marker="{sp["id"]}"]').count() == 1


def test_title_ribbon_has_37_dots_and_marker(page):
    assert page.locator("#page-title").inner_text().replace(" ", "").replace("\n", "") == "潮线以上"
    assert page.locator("#tide-ribbon .ribbon-dot").count() == 37
    assert page.locator("#tide-ribbon .ribbon-fish").count() == 1
    assert page.locator("#tide-ribbon .ribbon-line").count() == 1


# --- Timeline behaviour ----------------------------------------------------


def test_auto_full_sweep_takes_about_36_seconds_and_stops(page):
    set_time(page, 5.0)
    start = time.monotonic()
    page.locator("#auto-button").click()
    page.wait_for_function("window.__tideline.getState().hour >= 22.999", timeout=40_000)
    elapsed = time.monotonic() - start
    page.wait_for_timeout(300)
    assert 35.2 <= elapsed <= 37.5, elapsed
    assert abs(state(page)["hour"] - 23.0) < 1e-6
    assert state(page)["auto"] is False
    assert page.locator("#auto-button").get_attribute("aria-pressed") == "false"
    assert page.locator("#auto-label").inner_text() == "随潮"


def test_manual_actions_stop_auto(page):
    set_time(page, 5.0)
    page.locator("#auto-button").click()
    page.wait_for_timeout(500)
    assert state(page)["auto"] is True
    page.locator("#high-button").click()
    page.wait_for_timeout(120)
    assert state(page)["auto"] is False
    assert abs(state(page)["hour"] - 12.0) < 1e-6
    assert page.locator("#auto-button").get_attribute("aria-pressed") == "false"


def test_extrema_buttons_are_derived_from_data(page):
    page.locator("#low-button").click()
    page.wait_for_timeout(80)
    assert abs(state(page)["hour"] - 18.0) < 1e-6
    page.locator("#high-button").click()
    page.wait_for_timeout(80)
    assert abs(state(page)["hour"] - 12.0) < 1e-6
    assert "18:00" in page.locator("#low-button").inner_text()
    assert "12:00" in page.locator("#high-button").inner_text()


# --- Responsive and runtime checks ----------------------------------------


def test_no_horizontal_overflow_at_three_breakpoints(page):
    for width, height in ((1440, 900), (1024, 768), (390, 844)):
        page.set_viewport_size({"width": width, "height": height})
        page.wait_for_timeout(80)
        sizes = page.evaluate("""() => ({
            vw: innerWidth, vh: innerHeight,
            docW: document.documentElement.scrollWidth,
            bodyW: document.body.scrollWidth,
            docH: document.documentElement.scrollHeight
        })""")
        assert sizes["docW"] <= sizes["vw"], (width, sizes)
        assert sizes["bodyW"] <= sizes["vw"], (width, sizes)
        if width == 1440:
            assert sizes["docH"] <= 900, sizes


def test_mobile_plate_has_readable_legend(page):
    page.set_viewport_size({"width": 390, "height": 844})
    page.wait_for_timeout(80)
    legend = page.locator("#plate-legend")
    assert legend.is_visible()
    text = legend.inner_text()
    assert "1–6" in text and "0.5–2.0" in text
    assert "物种栏" in text
    page.set_viewport_size(VIEW)
    page.wait_for_timeout(80)
    assert not page.locator("#plate-legend").is_visible()


def test_inactive_species_text_has_readable_contrast(page):
    result = page.evaluate(
        """() => {
            function rgb(value) {
                return value.match(/[0-9.]+/g).slice(0, 3).map(Number);
            }
            function lum(channels) {
                return channels.map(v => {
                    v = v / 255;
                    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
                }).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
            }
            function ratio(color) {
                const a = lum(rgb(color));
                const b = lum([241, 231, 211]);
                return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
            }
            const button = document.querySelector('[data-species-id="mullet"]');
            const name = button.querySelector('.species-name');
            const state = button.querySelector('.species-state');
            return {
                classes: button.className,
                nameColor: getComputedStyle(name).color,
                stateColor: getComputedStyle(state).color,
                nameRatio: ratio(getComputedStyle(name).color),
                stateRatio: ratio(getComputedStyle(state).color)
            };
        }"""
    )
    assert "is-inactive" in result["classes"], result
    assert result["nameRatio"] >= 4.5, result
    assert result["stateRatio"] >= 4.5, result


def test_interactive_targets_are_at_least_44px(page):
    positions = page.evaluate(
        """() => [...document.querySelectorAll('button, input[type=range]')]
            .filter(el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; })
            .map(el => { const r = el.getBoundingClientRect(); return {id: el.id || el.dataset.speciesId || el.textContent.trim(), w: r.width, h: r.height}; })
        """
    )
    too_small = [p for p in positions if p["w"] < 44 or p["h"] < 44]
    assert not too_small, too_small


def test_offline_context_and_no_external_requests(browser):
    context = browser.new_context(viewport=VIEW, offline=True)
    page = context.new_page()
    errors = []
    requests = []
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("request", lambda request: requests.append(request.url))
    page.goto(PAGE, wait_until="load")
    page.wait_for_function("window.__tideline")
    page.wait_for_timeout(200)
    assert not errors, errors
    assert not [url for url in requests if url.startswith(("http://", "https://"))], requests
    context.close()


def test_firefox_smoke(firefox_browser):
    page = firefox_browser.new_page(viewport=VIEW)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.goto(PAGE, wait_until="load")
    page.wait_for_function("window.__tideline")
    page.wait_for_timeout(300)
    assert state(page)["height"] == pytest.approx(0.3109375, abs=1e-6)
    page.locator("#high-button").click()
    page.wait_for_timeout(100)
    assert state(page)["hour"] == 12
    assert not errors, errors
    page.close()


def test_reduced_motion_disables_auto_and_boil(browser):
    context = browser.new_context(viewport=VIEW, offline=True, reduced_motion="reduce")
    page = context.new_page()
    page.goto(PAGE, wait_until="load")
    page.wait_for_function("window.__tideline")
    assert page.locator("#auto-button").is_disabled()
    assert state(page)["reduce"] is True
    assert page.locator("#scene").get_attribute("data-boil") == "0"
    page.wait_for_timeout(700)
    assert page.locator("#scene").get_attribute("data-boil") == "0"
    page.evaluate("window.__tideline.setTime(12.0)")
    page.wait_for_timeout(80)
    assert abs(state(page)["hour"] - 12.0) < 1e-6
    context.close()


def test_runtime_resource_weight_and_scene_inline(page):
    total = 0
    for path in [ROOT / "reference" / "index.html", ROOT / "reference" / "styles.css", *sorted((ROOT / "reference" / "src").glob("*.js")), *sorted((ROOT / "reference" / "data").glob("*.js"))]:
        total += path.stat().st_size
    assert total <= 1_500_000, total
    assert page.locator("#scene image").count() == 0
    assert page.locator("#scene use[href^='http']").count() == 0


# --- Source and package checks --------------------------------------------


def test_source_license_files_present_and_cover_training():
    sources = (ROOT / "SOURCES.md").read_text(encoding="utf-8")
    license_content = (ROOT / "LICENSE-CONTENT.md").read_text(encoding="utf-8")
    license_code = (ROOT / "LICENSE").read_text(encoding="utf-8")
    assert "MIT License" in license_code
    for text in (sources, license_content):
        assert "训练" in text and "改写" in text
    for term in ("虚构", "AI", "合成", "没有真实"):
        assert term in sources, term


def test_reference_images_have_provenance_script_and_hashes():
    render = (ROOT / "materials" / "reference" / "render_reference.py").read_text(encoding="utf-8")
    assert "plate-" in render
    assert (ROOT / "evidence" / "sha256sums.txt").is_file()
    assert "37" in (ROOT / "materials" / "README.md").read_text(encoding="utf-8")


def test_rubric_has_28_unique_binary_ids():
    text = (ROOT / "rubric" / "RUBRIC.md").read_text(encoding="utf-8")
    ids = re.findall(r"\b([VFQS][0-9]{1,2})\b", text)
    assert len(set(ids)) == 28
    assert all(any(value.startswith(prefix) for value in ids) for prefix in ("V", "F", "Q", "S"))
    assert "是" in text and "否" in text
