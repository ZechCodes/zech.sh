"""Render theme templates on their own, with stand-ins for Skrift's globals."""

from datetime import datetime
from pathlib import Path

import jinja2

THEMES = Path(__file__).parent.parent / "themes"


def render(theme: str, name: str, **context) -> str:
    env = jinja2.Environment(loader=jinja2.FileSystemLoader(THEMES / theme / "templates"))
    env.globals.update(
        site_name=lambda: "zech.sh",
        theme_url=lambda path: f"/static/{theme}/{path}",
        static_url=lambda path: f"/static/{path}",
        now=datetime.now,
        csp_nonce=lambda: "test-nonce",
    )
    env.filters["markdown"] = lambda text: text
    return env.get_template(name).render(**context)


class FakePage:
    title = "About"
    content = "body"
    is_published = True

    def __init__(self, slug: str = "about"):
        self.slug = slug
