"""Negative controls: five deliberate defects must be caught by the task's checks."""
from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, str(ROOT / "tools"))
import oracle  # noqa: E402
import make_mutants  # noqa: E402
from package_checks import license_ok  # noqa: E402


def open_mutant(chromium, root: Path):
    context = chromium.new_context(viewport={"width": 1440, "height": 900}, offline=True)
    page = context.new_page()
    page.goto((root / "reference" / "index.html").as_uri(), wait_until="load")
    page.wait_for_function("window.__tideline")
    return context, page


def test_mutant_linear_is_caught_by_q2(browser, tmp_path):
    make_mutants.build_browser_mutant("linear", tmp_path)
    context, page = open_mutant(browser, tmp_path)
    page.evaluate("window.__tideline.setTime(13.25)")
    got = page.evaluate("window.__tideline.getState().height")
    context.close()
    assert abs(got - oracle.height_at(13.25)) > 0.01


def test_mutant_threshold_is_caught_by_q4_f5(browser, tmp_path):
    make_mutants.build_browser_mutant("threshold", tmp_path)
    context, page = open_mutant(browser, tmp_path)
    page.evaluate("window.__tideline.setTime(23.0)")
    state = page.evaluate("window.__tideline.getState()")
    context.close()
    assert state["active"]["barnacle"] is True  # the real oracle says false at 2.07 m


def test_mutant_keyboard_is_caught_by_f7(browser, tmp_path):
    make_mutants.build_browser_mutant("keyboard", tmp_path)
    context, page = open_mutant(browser, tmp_path)
    tag = page.locator('[data-species-id="barnacle"]').evaluate("el => el.tagName")
    context.close()
    assert tag == "DIV"


def test_mutant_boil_is_caught_by_v3(browser, tmp_path):
    make_mutants.build_browser_mutant("boil", tmp_path)
    context, page = open_mutant(browser, tmp_path)
    frames = page.evaluate(
        """() => new Promise(resolve => {
            const seen = new Set();
            const start = performance.now();
            function sample() {
                seen.add(document.getElementById('scene').dataset.boil);
                if (performance.now() - start > 900) resolve([...seen]);
                else setTimeout(sample, 50);
            }
            sample();
        })"""
    )
    context.close()
    assert set(frames) != {"0", "1", "2"}


def test_mutant_license_is_caught_by_s2(tmp_path):
    make_mutants.build_license_mutant(ROOT, tmp_path)
    assert not license_ok(tmp_path)
