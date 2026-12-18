"""Run a command in CI and, if it fails, show the end of its log as a GitHub annotation."""

import subprocess
import sys

process = subprocess.Popen(
    sys.argv[1:], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True
)
lines = []
for line in process.stdout:
    print(line, end="", flush=True)
    lines.append(line)

if process.wait() != 0:
    tail = "".join(lines[-40:])
    escaped = tail.replace("%", "%25").replace("\r", "%0D").replace("\n", "%0A")
    print(f"::error title=Command failed::{escaped}")
sys.exit(process.returncode)
