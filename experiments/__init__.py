"""The experiments on zech.sh/experiments.

``EXPERIMENTS`` is the only list there is: an entry here is both shown on the
index and served at ``/experiments/<slug>``. Its files live in the folder of
the same name next to this module.
"""

from dataclasses import dataclass
from functools import cached_property
from pathlib import Path

HERE = Path(__file__).parent


@dataclass(frozen=True)
class Experiment:
    """A self-contained static page.

    ``csp`` is the Content Security Policy sent with every one of its files.
    It has to cover scripts as well as the page, because a web worker follows
    the policy on its own response rather than the page's.
    """

    slug: str
    title: str
    blurb: str
    csp: str
    image: str
    image_alt: str
    note: str | None = None
    source_url: str | None = None

    @property
    def url(self) -> str:
        return f"/experiments/{self.slug}"

    @cached_property
    def files(self) -> dict[str, Path]:
        """Every servable file by its path under the experiment's URL.

        Requests are looked up here and never joined onto a folder, so nothing
        outside the experiment can be reached.
        """
        root = HERE / self.slug
        return {
            path.relative_to(root).as_posix(): path for path in root.rglob("*") if path.is_file()
        }


EXPERIMENTS = (
    Experiment(
        slug="madame-needle",
        title="Madame Needle",
        blurb=(
            "A haunted arcade fortune teller who is also a cactus. She chats, asks nosy "
            "questions back and remembers what you told her. Want your fortune? She prints it "
            "on a card. The spirits are a tiny AI model running in your browser tab, so your "
            "secrets stay with you."
        ),
        note="35 MB of spirits on the first visit",
        source_url="https://github.com/ZechCodes/madame-needle",
        image="social.png",
        image_alt=(
            "A cactus in a headscarf and gold hoops behind the glass of an arcade cabinet, "
            "beside a chat where she has just printed a fortune card."
        ),
        csp=(
            "default-src 'none'; "
            "script-src 'self' 'wasm-unsafe-eval'; "
            "worker-src 'self'; "
            "connect-src 'self' https://huggingface.co https://*.huggingface.co https://*.hf.co; "
            "style-src 'self'; "
            "img-src 'self'; "
            "font-src 'self'; "
            "base-uri 'self'; "
            "form-action 'none'"
        ),
    ),
)


def find_experiment(slug: str) -> Experiment | None:
    return next((e for e in EXPERIMENTS if e.slug == slug), None)
