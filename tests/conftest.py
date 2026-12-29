"""Shared Playwright session fixtures.

Both test modules must use the same single sync Playwright instance; starting a
second sync_playwright() while the first is active raises in Python 3.14.
"""
from __future__ import annotations

import pytest
from playwright.sync_api import sync_playwright


@pytest.fixture(scope="session")
def pw():
    with sync_playwright() as p:
        yield p


@pytest.fixture(scope="session")
def browser(pw):
    browser = pw.chromium.launch()
    yield browser
    browser.close()


@pytest.fixture(scope="session")
def firefox_browser(pw):
    browser = pw.firefox.launch()
    yield browser
    browser.close()
