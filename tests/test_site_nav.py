"""The site nav is the same on every town page, and the blog mirrors it."""

import re

import pytest

from tests.theme_render import FakePage, render

TOWN_LINKS = [
    ("/about", "About"),
    ("https://dump.zech.sh", "Blog"),
    ("/community", "Community"),
    ("/experiments", "Experiments"),
]
BLOG_LINKS = [
    ("https://zech.sh/about", "About"),
    ("/", "Blog"),
    ("https://zech.sh/community", "Community"),
    ("https://zech.sh/experiments", "Experiments"),
]
TOWN_PAGES = ["index.html", "book.html", "page.html", "error.html", "error-404.html", "error-500.html"]


def nav_of(html: str) -> str:
    [nav] = re.findall(r"<nav[^>]*>.*?</nav>", html, re.S)
    return nav


def links(html: str) -> list[tuple[str, str]]:
    return re.findall(r'<a href="([^"]+)"[^>]*>([^<]+)</a>', nav_of(html))


def active(html: str) -> list[str]:
    return re.findall(r'<a [^>]*class="active"[^>]*>([^<]+)</a>', nav_of(html))


def town_page(name: str, slug: str = "about") -> str:
    return render("town", name, page=FakePage(slug))


@pytest.mark.parametrize("name", TOWN_PAGES)
def test_town_pages_share_one_set_of_links(name):
    assert links(town_page(name)) == TOWN_LINKS


@pytest.mark.parametrize(
    ("slug", "expected"), [("about", ["About"]), ("community", ["Community"]), ("privacy", [])]
)
def test_content_page_marks_itself_active(slug, expected):
    assert active(town_page("page.html", slug)) == expected


@pytest.mark.parametrize("name", [n for n in TOWN_PAGES if n != "page.html"])
def test_other_town_pages_mark_nothing_active(name):
    assert active(town_page(name)) == []


def test_blog_nav_mirrors_the_town_nav():
    html = render("dump", "base.html")
    assert links(html) == BLOG_LINKS
    assert active(html) == ["Blog"]
