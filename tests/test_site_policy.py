"""Every ordinary page is sent with the site's own Content Security Policy."""

import re

import pytest
import yaml

from tests.site_probe import ROOT, probe

SITE_POLICY = yaml.safe_load((ROOT / "app.yaml").read_text())["security_headers"][
    "content_security_policy"
]


def without_nonce(policy: str) -> str:
    return re.sub(r" 'nonce-[^']+'", "", policy)


@pytest.mark.parametrize(
    ("path", "status"),
    [
        ("/", 200),
        ("/book", 200),
        ("/book/", 200),
        ("/experiments", 200),
        ("/experiments/", 200),
        ("/no-such-page", 404),
        ("/experiments/no-such-experiment", 404),
    ],
)
def test_page_is_sent_with_the_site_policy(replies, path, status):
    assert replies[path].status == status
    assert without_nonce(replies[path].csp) == SITE_POLICY


@pytest.fixture(scope="module")
def replies(tmp_path_factory):
    paths = [
        "/",
        "/book",
        "/book/",
        "/experiments",
        "/experiments/",
        "/no-such-page",
        "/experiments/no-such-experiment",
    ]
    return dict(zip(paths, probe(tmp_path_factory.mktemp("policy"), paths), strict=True))
