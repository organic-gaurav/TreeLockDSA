"""Install a pinned CPython WASI distribution (not needed for Piston)."""

import hashlib, io, urllib.request, zipfile
from pathlib import Path

url = "https://github.com/brettcannon/cpython-wasi-build/releases/download/v3.15.2/python-3.15.2-wasi_sdk-33.zip"
archive = urllib.request.urlopen(url, timeout=120).read()
if (
    hashlib.sha256(archive).hexdigest()
    != "b8a63559c56760bbdc310dedb74fd69d10bcbafae26b705bea0ad353ad256888"
):
    raise RuntimeError("Unexpected Python WASI checksum")
with zipfile.ZipFile(io.BytesIO(archive)) as z:
    z.extractall(Path(__file__).parent / ".cache/py")
print("Python WASI installed.")
