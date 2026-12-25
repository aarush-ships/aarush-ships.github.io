---
title: "Why Real PDF Redaction Requires Excising Tj/TJ Bytes"
description: "How Folio replaces secrets inside PDF content streams, Info dictionaries, and XMP packets with equal-length bytes, then runs a fail-closed audit."
date: 2026-12-21
repo: "aarush-ships/folio"
repoUrl: "https://github.com/aarush-ships/folio"
readingMinutes: 2
---

Most quick PDF redaction utilities paint an opaque rectangle over text. Visually the line disappears, yet the underlying characters remain untouched in the file stream. Anyone pressing `Ctrl+A`, extracting text programmatically, or running `strings` recovers the original secret.

When building [folio](https://github.com/aarush-ships/folio), the core constraint in `crates/folio-core` was zero external crates (`std` only) and zero cosmetic masking. A document is only released if matching bytes are removed from every supported structure and a second audit pass finds nothing left.

## Preserving byte offsets without rewriting the PDF

PDF files rely on a cross-reference table (`xref`) pointing to exact byte offsets of indirect objects, while each content stream declares an explicit `/Length`. Deleting characters outright shifts every offset after the match and breaks the file unless the writer rebuilds the entire object graph.

Folio avoids shifting offsets by performing equal-length in-place substitution in `overwrite_span`:

- Inside literal strings `( ... )`, each matched byte becomes ASCII space (`0x20`).
- Inside hex strings `< ... >`, existing whitespace is left alone and only hex digits are replaced with alternating `'2'` and `'0'` nibbles so nibble alignment remains valid.

Because `out.len() == bytes.len()` is asserted before the audit runs, existing `/Length` headers and `xref` entries stay valid byte-for-byte.

## Matching split kerning arrays and encoded text

Simple raw-byte search misses secrets split across kerning adjustments inside PDF `TJ` arrays, such as:

```text
[(123-) -12 (45-6789)] TJ
```

It also misses hex strings with interior whitespace (`<5 3 6563> Tj`) and UTF-16BE literals prefixed with a `0xFE 0xFF` BOM. During stream extraction, Folio decodes each `Tj` and `TJ` operator while recording the exact `(raw_start, raw_end, is_hex)` source range of every decoded byte. Matches against the decoded text map straight back to the underlying raw bytes—even when one needle spans multiple array segments.

Beyond content streams, `redact_document` also scrubs matching Info dictionary fields (`/Title`, `/Author`, `/Subject`, `/Keywords`, `/Creator`, `/Producer`) and embedded XMP packets (`<?xpacket` / `<x:xmpmeta>`).

## Failing closed instead of guessing

The hardest part of PDF sanitization is knowing when not to promise safety. Before touching a file, `validate_header`, `validate_trailer_anchors`, and `reject_encrypted_or_objstm` reject encrypted documents (`/Encrypt`), compressed Object Streams (`/ObjStm`), and unsupported stream filters such as `/FlateDecode` in v1.

After substitution, `audit_document` scans four independent layers: raw PDF bytes, decoded stream text operators (including UTF-16BE), Info entries, and every non-stream literal or hex string—catching secrets tucked inside custom dictionaries, annotations, or form values. If even one match survives, `redact_document` returns `FolioError::AuditFailed { remaining }` rather than emitting a clean verdict.
