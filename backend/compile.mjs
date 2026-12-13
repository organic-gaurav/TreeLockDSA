// Only virtual files are visible to the WebAssembly clang toolchain.
console.log = (...args) => {
  if (!String(args[0]).startsWith("yowasp-llvm:")) console.error(...args);
}; // stdout is reserved for the compiled WASM module.
import { runClang } from "@yowasp/clang";
import { readFileSync } from "node:fs";
const files = { "solution.cc": readFileSync(0, "utf8") };
try {
  const output = await runClang(
    [
      "clang++",
      "-std=c++17",
      "-fno-exceptions",
      "-Werror=return-type",
      "-Wl,-z,stack-size=2097152",
      "-ferror-limit=3",
      "solution.cc",
      "-o",
      "solution.wasm",
    ],
    files,
    {
      decodeASCII: false,
      stdout: null,
      stderr: (chunk) => {
        if (chunk) process.stderr.write(chunk);
      },
      fetchProgress: () => {},
    },
  );
  process.stdout.write(output["solution.wasm"]);
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
}
