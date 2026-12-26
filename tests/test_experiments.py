"""The experiments index and the self-contained pages it links to."""

import re
from html import unescape

import pytest
import yaml

from controllers.experiments import MEDIA_TYPES
from experiments import EXPERIMENTS, HERE, Experiment
from skrift.config import RateLimitConfig
from tests.site_probe import ROOT, probe
from tests.theme_render import render

TOY = "/experiments/madame-needle"
MISSING = [
    f"{TOY}/no-such-file.js",
    f"{TOY}/js",
    f"{TOY}/%2e%2e/__init__.py",
    f"{TOY}/..%2f__init__.py",
    f"{TOY}/..%2f..%2fapp.yaml",
    f"{TOY}//etc/passwd",
    f"{TOY}.commit",
    "/experiments/__pycache__",
]


@pytest.fixture(scope="module")
def replies(tmp_path_factory):
    paths = ["/experiments", TOY, f"{TOY}/", *MISSING]
    paths += [f"{e.url}/{name}" for e in EXPERIMENTS for name in e.files]
    return dict(zip(paths, probe(tmp_path_factory.mktemp("experiments"), paths), strict=True))


def test_index_lists_every_experiment(replies):
    html = unescape(replies["/experiments"].text)
    for experiment in EXPERIMENTS:
        assert f'href="{experiment.url}"' in html
        assert experiment.title in html
        assert experiment.blurb in html


@pytest.mark.parametrize("experiment", EXPERIMENTS, ids=lambda e: e.slug)
def test_experiment_is_complete(experiment):
    assert "index.html" in experiment.files
    assert experiment.image in experiment.files
    assert re.fullmatch(r"[0-9a-f]{40}\n", (HERE / f"{experiment.slug}.commit").read_text())


@pytest.mark.parametrize("experiment", EXPERIMENTS, ids=lambda e: e.slug)
def test_policy_matches_the_one_the_page_was_built_with(experiment):
    html = experiment.files["index.html"].read_text()
    meta = re.search(r'<meta http-equiv="Content-Security-Policy" content="([^"]+)"', html)
    assert meta is None or meta[1] == experiment.csp


@pytest.mark.parametrize("path", [TOY, f"{TOY}/"])
def test_page_opens_with_and_without_a_trailing_slash(replies, path):
    reply = replies[path]
    assert reply.status == 200
    assert reply.headers["content-type"] == "text/html; charset=utf-8"
    assert reply.body == EXPERIMENTS[0].files["index.html"].read_bytes()


@pytest.mark.parametrize("experiment", EXPERIMENTS, ids=lambda e: e.slug)
def test_every_file_is_served_under_the_experiments_policy(replies, experiment):
    assert experiment.files
    for name, path in experiment.files.items():
        reply = replies[f"{experiment.url}/{name}"]
        assert reply.status == 200, name
        assert reply.csp == experiment.csp, name
        assert reply.headers["content-type"].split(";")[0] == MEDIA_TYPES[path.suffix], name
        assert reply.body == path.read_bytes(), name


@pytest.mark.parametrize("path", MISSING)
def test_nothing_else_is_served(replies, path):
    assert replies[path].status == 404


def test_unchanged_file_is_not_sent_again(tmp_path):
    path = f"{TOY}/js/worker.js"
    [first] = probe(tmp_path, [path])
    [second] = probe(tmp_path, [path], headers={"if-none-match": first.headers["etag"]})
    assert second.status == 304
    assert second.body == b""
    assert second.csp == EXPERIMENTS[0].csp


def test_source_link_shows_only_when_given():
    entry = {"slug": "x", "title": "X", "blurb": "b", "csp": "", "image": "i.png", "image_alt": ""}
    without = render("town", "experiments.html", experiments=[Experiment(**entry)])
    linked = Experiment(**entry, source_url="https://example.com/x")
    assert ">Source</a>" not in without
    assert '<a href="https://example.com/x">Source</a>' in render(
        "town", "experiments.html", experiments=[linked]
    )


def test_reloading_an_experiment_does_not_use_up_the_visitors_page_limit():
    limits = RateLimitConfig(**yaml.safe_load((ROOT / "app.yaml").read_text())["rate_limit"])
    toy = limits.resolve(f"{TOY}/js/main.js", "GET")
    page = limits.resolve("/book", "GET")
    assert toy.name != page.name
    assert toy.limits == [(600, 60.0)]
    assert page.limits == [(60, 60.0)]
