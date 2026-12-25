---
title: "Designing a Zero-Execution .pth Startup-Hook Firewall in Pure Python 3.11"
description: "Inside CloneAudit's static byte, AST, and bounded-archive checks for Python startup hooks and untrusted repositories."
date: 2026-12-20
repo: "aarush-ships/cloneaudit"
repoUrl: "https://github.com/aarush-ships/cloneaudit"
readingMinutes: 2
---

Cloning a repository and opening it in an editor—or activating its virtual environment—can execute untrusted code before you run a script. VS Code honors `runOn: folderOpen` inside `.vscode/tasks.json`, AI IDEs read repo-local hook configs, `.git/config` accepts executable directives, and Python silently runs `import` lines inside `.pth` files as well as `sitecustomize.py` and `usercustomize.py` on every interpreter startup, `pip` included.

[cloneaudit](https://github.com/aarush-ships/cloneaudit) inspects all of those surfaces statically using pure Python 3.11 stdlib. It never imports target modules, never spawns `git`, and never extracts archives to disk.

## Catching parser-differential tricks in .pth files

The hook scanner in `cloneaudit/pyhook_scan.py` begins at the raw byte level. One classic evasion embeds NUL bytes (`b"\x00"`) inside a `.pth` file: naive line scanners stop at the first NUL while CPython continues reading executable lines past it. Checking `b"\x00" in raw` directly flags those files as critical before decoding lines with UTF-8 BOM fallback.

## Resolving obfuscation with static AST passes

Once source bytes are read, `_analyze_python_ast` parses them via `ast.parse`—no evaluation, no bytecode execution—and runs three focused passes:

1. **Import aliasing:** Tracks `import os as o` and `from subprocess import run as r` so renamed imports stay tied to their root module.
2. **Attribute assignment resolution:** Second pass resolves assignments like `run = os.system` back to `call:os.system` against `DANGEROUS_ATTRS` and `EXEC_FUNCS` (which explicitly includes `getattr` to catch `getattr(__builtins__, ...)` lookups).
3. **Constant string folding:** `_fold_const_str` collapses `'ev' + 'al'` concatenation chains (bounded at recursion depth 48 and 64 KB output) before passing folded text into bounded base64/hex preview decoders.

Zlib previews inside `_safe_zlib` cap decompression at 64 KB via `zlib.decompressobj().decompress(raw, 65_536)` so hostile payloads cannot exhaust laptop RAM.

## Inspecting wheels and sdists without extracting

Scanning `.whl` and `.tar.gz` archives relies on streaming reads bounded by explicit ceilings: `MAX_MEMBER_BYTES = 2_097_152`, `MAX_ARCHIVE_BYTES = 16_777_216`, `MAX_ARCHIVE_MEMBERS = 4000`, and `MAX_ZIP_RATIO = 100`. Checking actual inflated lengths defeats spoofed `ZipInfo.file_size` headers and compression bombs without touching the filesystem.

When a finding warrants removal, the CLI and loopback workbench (`127.0.0.1` / `::1` only, exact-port `Host`/`Origin` validation, and per-session `X-CloneAudit-Token`) move flagged files into `.cloneaudit-quarantine/` with an atomic SHA-256 manifest, rejecting symlink or Windows junction ancestors so restoration stays reversible and safe.
