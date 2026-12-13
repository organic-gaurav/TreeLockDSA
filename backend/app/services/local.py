import asyncio, sys
from fastapi import HTTPException

slot = asyncio.Semaphore(1)
HEADERS = "algorithm array bitset climits cmath cstdint cstdlib deque functional iomanip iostream limits map numeric optional queue set sstream stack string tuple unordered_map unordered_set utility vector".split()


async def invoke(cmd, payload, timeout, limit=64000):
    p = await asyncio.create_subprocess_exec(*cmd, stdin=-1, stdout=-1, stderr=-1)

    async def drain(stream, cap):
        buf = bytearray()
        while chunk := await stream.read(16384):
            buf.extend(chunk)
            if len(buf) > cap:
                raise ValueError("Output limit exceeded")
        return bytes(buf)

    async def communicate():
        p.stdin.write(payload)
        p.stdin.close()
        return await asyncio.gather(
            drain(p.stdout, limit), drain(p.stderr, 64000), p.wait()
        )

    try:
        return await asyncio.wait_for(communicate(), timeout)
    except (ValueError, TimeoutError):
        return b"", b"Time or output limit exceeded", 1
    finally:
        if p.returncode is None:
            try:
                p.kill()
            except ProcessLookupError:
                pass
            await asyncio.gather(p.wait(), p.stdout.read(), p.stderr.read())


async def run(source, lang):
    if slot.locked():
        raise HTTPException(429, "Local runner busy. Try again shortly.")
    async with slot:
        payload = source.encode()
        if lang == "cpp":
            source = source.replace(
                "#include <bits/stdc++.h>",
                "\n".join("#include <" + h + ">" for h in HEADERS),
            ).replace('throw runtime_error("Cycle")', "abort()")
            try:
                payload, errors, rc = await invoke(
                    [
                        "node",
                        "--liftoff-only",
                        "--max-old-space-size=256",
                        "--wasm-max-mem-pages=6144",
                        "compile.mjs",
                    ],
                    source.encode(),
                    20,
                    8 * 1024 * 1024,
                )
            except OSError:
                raise HTTPException(503, "Install Node.js to run the WASM compiler.")
            if rc or not payload.startswith(b"\0asm"):
                return (
                    "",
                    errors.decode(errors="replace")
                    or "Compiler resource limit reached.",
                    1,
                )
        out, err, rc = await invoke(
            [sys.executable, "-m", "app.services.wasi_runner", lang], payload, 12
        )
        return (
            out.decode(errors="replace"),
            err.decode(errors="replace") if rc else "",
            rc,
        )
