"""The experiments index, and the static pages it links to."""

import hashlib
from pathlib import PurePosixPath

from litestar import Controller, Request, Response, get
from litestar.exceptions import NotFoundException
from litestar.response import Template as TemplateResponse
from sqlalchemy.ext.asyncio import AsyncSession

from experiments import EXPERIMENTS, Experiment, find_experiment
from skrift.controllers.helpers import get_user_context
from skrift.db.services.setting_service import get_cached_site_name
from skrift.seo import OpenGraphMeta, SEOMeta

INDEX_TITLE = "Experiments · Zech Zimmerman"
INDEX_DESCRIPTION = "Small, strange things Zech Zimmerman built to see if they would work."
INDEX_URL = "https://zech.sh/experiments"

# Spelled out because the types the system knows vary by image, and browsers
# refuse scripts and WebAssembly sent with the wrong one. Litestar adds the
# charset to text types.
MEDIA_TYPES = {
    "": "text/plain",
    ".css": "text/css",
    ".html": "text/html",
    ".js": "text/javascript",
    ".json": "application/json",
    ".png": "image/png",
    ".svg": "image/svg+xml",
    ".txt": "text/plain",
    ".wasm": "application/wasm",
    ".woff2": "font/woff2",
}


def experiment_response(
    experiment: Experiment, file_path: str, if_none_match: str | None
) -> Response[bytes]:
    """One of the experiment's files, under the experiment's own policy.

    The SecurityHeaders middleware only adds the site policy to responses that
    carry none, so the header set here replaces it for this response alone.
    """
    path = experiment.files.get(file_path)
    if path is None:
        raise NotFoundException()

    content = path.read_bytes()
    etag = f'W/"{hashlib.sha256(content).hexdigest()[:32]}"'
    # Browsers keep the files but check each one, so an update never mixes old and new.
    headers = {
        "Content-Security-Policy": experiment.csp,
        "Cache-Control": "no-cache",
        "ETag": etag,
    }
    media_type = MEDIA_TYPES[PurePosixPath(file_path).suffix]
    if if_none_match == etag:
        return Response(b"", status_code=304, headers=headers, media_type=media_type)
    return Response(content, headers=headers, media_type=media_type)


def find_or_404(slug: str) -> Experiment:
    experiment = find_experiment(slug)
    if experiment is None:
        raise NotFoundException()
    return experiment


class ExperimentsController(Controller):
    path = "/experiments"

    @get("/")
    async def index(self, request: Request, db_session: AsyncSession) -> TemplateResponse:
        user_ctx = await get_user_context(request, db_session)
        flash = request.session.pop("flash", None)
        return TemplateResponse(
            "experiments.html",
            context={
                "flash": flash,
                "experiments": EXPERIMENTS,
                "seo_meta": SEOMeta(
                    title=INDEX_TITLE,
                    description=INDEX_DESCRIPTION,
                    canonical_url=INDEX_URL,
                    robots=None,
                ),
                "og_meta": OpenGraphMeta(
                    title=INDEX_TITLE,
                    description=INDEX_DESCRIPTION,
                    image=None,
                    url=INDEX_URL,
                    site_name=get_cached_site_name() or "zech.sh",
                ),
                **user_ctx,
            },
        )

    @get("/{slug:str}")
    async def page(self, request: Request, slug: str) -> Response[bytes]:
        return experiment_response(
            find_or_404(slug), "index.html", request.headers.get("if-none-match")
        )

    @get("/{slug:str}/{file_path:path}")
    async def file(self, request: Request, slug: str, file_path: str) -> Response[bytes]:
        return experiment_response(
            find_or_404(slug),
            str(file_path).removeprefix("/"),
            request.headers.get("if-none-match"),
        )
