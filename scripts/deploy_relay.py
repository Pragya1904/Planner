#!/usr/bin/env python3
"""Deploys the calendar relay. Sign in first with: npx wrangler@4 login"""

import pathlib
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent


def setting(name: str) -> str:
    """Reads a value from .env.local, which is not kept in Git."""
    for line in (ROOT / ".env.local").read_text().splitlines():
        key, _, value = line.partition("=")
        if key.strip() == name and value.strip():
            return value.strip().strip("\"'")
    sys.exit(f"{name} is missing from .env.local")


def main() -> None:
    project = setting("VITE_FIREBASE_PROJECT_ID")
    command = ["npx", "--yes", "wrangler@4", "deploy", "--var", f"FIREBASE_PROJECT_ID:{project}"]
    sys.exit(subprocess.run(command, cwd=ROOT / "relay", check=False).returncode)


if __name__ == "__main__":
    main()
