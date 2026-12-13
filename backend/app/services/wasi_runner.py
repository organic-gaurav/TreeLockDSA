"""One-shot WASI process. No host environment, network sockets, or writable preopens."""

import sys
from pathlib import Path
import wasmtime as w


def main():
    py = sys.argv[1] == "py"
    cfg = w.Config()
    cfg.consume_fuel = True
    cfg.cranelift_opt_level = "none"
    cfg.cache = True
    engine = w.Engine(cfg)
    link = w.Linker(engine)
    link.define_wasi()
    store = w.Store(engine)
    store.set_fuel(6000000000 if py else 120000000)
    store.set_limits(memory_size=128 * 1024 * 1024, table_elements=25000)
    wasi = w.WasiConfig()
    wasi.inherit_stdout()
    wasi.inherit_stderr()
    if py:
        home = Path(".cache/py")
        wasi.preopen_dir(
            str(home / "lib"), "/lib", w.DirPerms.READ_ONLY, w.FilePerms.READ_ONLY
        )
        wasi.argv = ["/bin/python3", "-B", "-S", "-c", sys.stdin.buffer.read().decode()]
        wasi.env = [("PYTHONHOME", "/"), ("PYTHONIOENCODING", "utf-8")]
        module = w.Module.from_file(engine, str(home / "python.wasm"))
    else:
        wasi.argv = ["solution"]
        module = w.Module(engine, sys.stdin.buffer.read())
    store.set_wasi(wasi)
    inst = link.instantiate(store, module)
    inst.exports(store)["_start"](store)


if __name__ == "__main__":
    try:
        main()
    except w.ExitTrap as e:
        sys.exit(e.code)
    except w.Trap as e:
        sys.exit("Runtime error: " + str(e).splitlines()[-1])
