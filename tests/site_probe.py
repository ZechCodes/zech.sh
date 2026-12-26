"""Ask the real production app for pages, without its database or Redis.

``app.yaml`` is used as it stands (routes, security headers, rate limits,
themes); only the backing services are swapped for local ones. Each probe runs
in a subprocess because Skrift keeps its config and app in process-wide state.
"""

import base64
import json
import subprocess
import sys
from dataclasses import dataclass
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent

PLACEHOLDER_ENV = {
    "SECRET_KEY": "x" * 32,
    "AUTH_REDIRECT_BASE_URL": "https://zech.sh",
    "GOOGLE_CLIENT_ID": "test-client-id",
    "GOOGLE_CLIENT_SECRET": "test-client-secret",
}

PROBE = """
import asyncio, base64, json, os, sys
from pathlib import Path

sys.path.insert(0, {root!r})
os.environ.update({env!r})

from skrift.config import set_config_path

set_config_path(Path({config!r}))

import httpx
from skrift.asgi import create_app


async def create_tables():
    from skrift.db.base import Base
    from sqlalchemy.ext.asyncio import create_async_engine

    engine = create_async_engine({database_url!r})
    async with engine.begin() as connection:
        await connection.run_sync(Base.metadata.create_all)
    await engine.dispose()


async def start(app):
    # httpx does not run ASGI startup, and pages need the state it sets up.
    started = asyncio.Event()
    messages = asyncio.Queue()
    await messages.put({{"type": "lifespan.startup"}})

    async def send(message):
        if message["type"] == "lifespan.startup.failed":
            sys.exit("startup failed: " + message.get("message", ""))
        started.set()

    task = asyncio.create_task(app({{"type": "lifespan", "asgi": {{}}, "state": {{}}}}, messages.get, send))
    await started.wait()
    return task


async def main():
    app = create_app()
    await create_tables()
    lifespan = await start(app)
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="https://zech.sh") as client:
        for path in {paths!r}:
            response = await client.get(path, headers={headers!r})
            print("RESPONSE " + json.dumps({{
                "status": response.status_code,
                "headers": dict(response.headers),
                "body": base64.b64encode(response.content).decode(),
            }}))
    lifespan.cancel()


asyncio.run(main())
"""


@dataclass(frozen=True)
class Reply:
    status: int
    headers: dict[str, str]
    body: bytes

    @property
    def text(self) -> str:
        return self.body.decode()

    @property
    def csp(self) -> str:
        return self.headers.get("content-security-policy", "")


def local_production_config(database: Path) -> dict:
    """The production config with local stand-ins for its backing services."""
    config = yaml.safe_load((ROOT / "app.yaml").read_text())
    config["db"] = {"url": f"sqlite+aiosqlite:///{database}"}
    config["logfire"] = {"enabled": False}
    for service in ("redis", "notifications", "storage"):
        config.pop(service)
    return config


def probe(
    workdir: Path, paths: list[str], headers: dict[str, str] | None = None
) -> list[Reply]:
    """Request ``paths`` in order from one freshly built app."""
    config = workdir / "app.probe.yaml"
    settings = local_production_config(workdir / "probe.db")
    config.write_text(yaml.safe_dump(settings))
    script = PROBE.format(
        root=str(ROOT),
        env=PLACEHOLDER_ENV,
        config=str(config),
        database_url=settings["db"]["url"],
        paths=paths,
        headers={"accept": "text/html", **(headers or {})},
    )
    proc = subprocess.run(
        [sys.executable, "-c", script], capture_output=True, text=True, cwd=ROOT, timeout=180
    )
    if proc.returncode != 0:
        raise AssertionError(f"probe failed:\n{proc.stderr}")
    replies = [
        json.loads(line.removeprefix("RESPONSE "))
        for line in proc.stdout.splitlines()
        if line.startswith("RESPONSE ")
    ]
    return [Reply(r["status"], r["headers"], base64.b64decode(r["body"])) for r in replies]
