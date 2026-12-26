import type { ImageMetadata } from 'astro';
import folioLightImg from '../assets/projects/folio-light.webp';
import folioDarkImg from '../assets/projects/folio-dark.webp';
import mcpfortImg from '../assets/projects/mcpfort.webp';
import cloneauditImg from '../assets/projects/cloneaudit.webp';
import branchauditImg from '../assets/projects/branchaudit.webp';
import ledgerLightImg from '../assets/projects/split-sheet-ledger.webp';
import ledgerDarkImg from '../assets/projects/split-sheet-ledger-dark.webp';
import settleUpImg from '../assets/projects/split-sheet-settle.webp';

export type ProjectLanguage = 'Rust' | 'Python' | 'Kotlin' | 'Go';

export interface ProjectImageProof {
  kind: 'desktop';
  light: ImageMetadata;
  dark?: ImageMetadata;
  alt: string;
  caption: string;
}

export interface ProjectPhonePairProof {
  kind: 'phone-pair';
  firstLight: ImageMetadata;
  firstDark?: ImageMetadata;
  firstAlt: string;
  second: ImageMetadata;
  secondAlt: string;
  caption: string;
}

export interface ProjectTerminalProof {
  kind: 'terminal';
  label: string;
  code: string;
  caption: string;
}

export type ProjectProof = ProjectImageProof | ProjectPhonePairProof | ProjectTerminalProof;

export interface ProjectEntry {
  id: string;
  name: string;
  language: ProjectLanguage;
  featured: boolean;
  release: string | null;
  releaseCount?: number;
  releaseUrl?: string;
  siteUrl: string;
  demoUrl?: string;
  demoLabel?: string;
  repoUrl: string;
  summary: string;
  problem?: string;
  constraint?: string;
  outcome?: string;
  proof?: ProjectProof;
}

export const projects: ProjectEntry[] = [
  {
    id: 'folio',
    name: 'folio',
    language: 'Rust',
    featured: true,
    release: 'v1.0.0',
    releaseCount: 1,
    releaseUrl: 'https://github.com/aarush-ships/folio/releases/tag/v1.0.0',
    siteUrl: 'https://aarush-ships.github.io/folio/',
    demoUrl: 'https://aarush-ships.github.io/folio/',
    demoLabel: 'Try in Browser',
    repoUrl: 'https://github.com/aarush-ships/folio',
    summary: 'Byte-verified PDF inspector and redactor compiled to CLI, desktop, and WASM.',
    problem: 'Cosmetic black rectangles in PDF editors leave underlying text bytes intact for Ctrl+A or strings.',
    constraint: 'The core engine uses Rust std only with zero external crates and refuses to silently skip unsupported filters or encrypted files.',
    outcome: 'Excises matching bytes inside Tj/TJ streams (including kerning arrays, hex strings, and UTF-16BE), Info metadata, and XMP packets with equal-length 0x20/20 substitution, then runs a fail-closed post-redaction byte audit.',
    proof: {
      kind: 'desktop',
      light: folioLightImg,
      dark: folioDarkImg,
      alt: 'Folio Rust WASM PDF redaction workbench showing equal-length byte-hex diff and VerifiedClean audit report',
      caption: 'Live WASM workbench output on sample-hr-memo.pdf (1,815 B preserved, exact xref offsets, 0 remaining matches).',
    },
  },
  {
    id: 'mcpfort',
    name: 'mcpfort',
    language: 'Python',
    featured: true,
    release: 'v0.1.0',
    releaseCount: 1,
    releaseUrl: 'https://github.com/aarush-ships/mcpfort/releases/tag/v0.1.0',
    siteUrl: 'https://aarush-ships.github.io/mcpfort/',
    repoUrl: 'https://github.com/aarush-ships/mcpfort',
    summary: 'Local MCP stdio security proxy pinning SHA-256 tool manifests with an encrypted API key vault.',
    problem: 'Editor MCP configs routinely store plaintext API keys on disk and blindly execute modified server tool descriptions.',
    constraint: 'Pure Python 3.11 stdlib with zero pip dependencies, loopback-only UI binding (127.0.0.1), and per-launch session tokens.',
    outcome: 'Moves plaintext tokens into an encrypted vault or OS keychain referenced via vault:// handles, pins SHA-256 hashes of every server tool list, blocks drifted tools before execution, and scrubs wrapped stderr.',
    proof: {
      kind: 'desktop',
      light: mcpfortImg,
      alt: 'mcpfort local dashboard showing pinned MCP servers, SHA-256 tool hashes, drift blocked status, and tool-call audit log',
      caption: 'Localhost dashboard listing pinned SHA-256 manifests, blocked schema drift on github-mcp, and exportable tool-call audit logs.',
    },
  },
  {
    id: 'circuitforge',
    name: 'circuitforge',
    language: 'Rust',
    featured: true,
    release: 'v1.0.1',
    releaseCount: 2,
    releaseUrl: 'https://github.com/aarush-ships/circuitforge/releases/tag/v1.0.1',
    siteUrl: 'https://aarush-ships.github.io/circuitforge/',
    repoUrl: 'https://github.com/aarush-ships/circuitforge',
    summary: 'Lightweight Rust-first 3D circuit, PCB, and parametric enclosure IDE with JLCPCB lookup and Gerber/BOM/CPL export.',
    problem: 'Desktop EDA suites demand gigabytes of disk and memory just to iterate on small PCBs, parts availability, and enclosures.',
    constraint: 'Zero-dependency loopback HTTP/1.1 workbench server (455 KB release binary) with offline-first JLCPCB and LCSC stock separation.',
    outcome: 'Unifies declarative circuit IR parsing, DRC/JLCDFM rules, RS-274X Gerber/Excellon/BOM/CPL export, parametric enclosure preview, and optional Tauri desktop/Android and VS Code extension targets.',
    proof: {
      kind: 'terminal',
      label: 'README architecture and launch commands',
      code: `$ cargo test --workspace
$ cargo run --release --bin cf-server
# open http://127.0.0.1:47821  (455 KB release binary)

crates/cf-core    Circuit IR parser, DRC/JLCDFM engine, RS-274X Gerber + Excellon + BOM/CPL
crates/cf-parts   Offline-first JLCPCB SMT Assembly vs LCSC Retail stock catalog
crates/cf-api     Shared JSON API for cf-server and Tauri desktop/Android shells
crates/cf-server  Zero-dependency 127.0.0.1 HTTP/1.1 server with CSRF token & CSP`,
      caption: 'Real workspace layout and quickstart commands from circuitforge README (no rendered UI screenshot published yet).',
    },
  },
  {
    id: 'cloneaudit',
    name: 'cloneaudit',
    language: 'Python',
    featured: true,
    release: 'v0.1.0',
    releaseCount: 1,
    releaseUrl: 'https://github.com/aarush-ships/cloneaudit/releases/tag/v0.1.0',
    siteUrl: 'https://aarush-ships.github.io/cloneaudit/',
    repoUrl: 'https://github.com/aarush-ships/cloneaudit',
    summary: 'Zero-execution pre-open repository and Python startup-hook (.pth/sitecustomize) firewall.',
    problem: 'Opening an untrusted repository in an IDE or activating a virtualenv can execute code through tasks.json, agent hooks, .git/config, or .pth files before you run anything.',
    constraint: 'Never imports scanned Python code, never spawns git, and never extracts wheels or sdists to disk; pure Python 3.11 stdlib only.',
    outcome: 'Statically flags VS Code folderOpen tasks, AI IDE hooks, hidden Unicode smuggling, NUL-obfuscated .pth files, and zip-bomb wheels, with SHA-256 allowlisting and atomic quarantine rollback.',
    proof: {
      kind: 'desktop',
      light: cloneauditImg,
      alt: 'CloneAudit local workbench displaying critical auto-execution findings, trigger evidence inspector, and quarantine ledger',
      caption: 'Quarantine Workbench inspecting IDE hooks, .git/config directives, executable .pth files, and SHA-256 quarantine records.',
    },
  },
  {
    id: 'branchaudit',
    name: 'branchaudit',
    language: 'Python',
    featured: true,
    release: 'v0.1.0',
    releaseCount: 1,
    releaseUrl: 'https://github.com/aarush-ships/branchaudit/releases/tag/v0.1.0',
    siteUrl: 'https://aarush-ships.github.io/branchaudit/',
    repoUrl: 'https://github.com/aarush-ships/branchaudit',
    summary: 'Pre-push self-review CLI and 3-pane local workbench pairing PLAN.md intent with AST-grouped git diffs.',
    problem: 'When coding agents edit ten files at once, flat alphabetical git diffs bury removed auth checks, swallowed errors, and deleted assertions.',
    constraint: 'Pure Python 3.11 stdlib with zero cloud uploads and a loopback-only workbench guarded by per-session CSRF tokens and strict CSP.',
    outcome: 'Groups hunks by concern (auth/security, api/network, data/schema, tests), flags blast-radius changes, executes repository checks, and builds fenced prompts for second-model review.',
    proof: {
      kind: 'desktop',
      light: branchauditImg,
      alt: 'BranchAudit 3-pane local workbench showing plan checklist, AST concern groups, auth boundary flag, and swallowed error diff',
      caption: '3-pane review workbench mapping PLAN.md items directly to AST-grouped diff hunks and risk flags on 127.0.0.1.',
    },
  },
  {
    id: 'split-sheet',
    name: 'Split-sheet',
    language: 'Kotlin',
    featured: true,
    release: 'v1.0.13',
    releaseCount: 12,
    releaseUrl: 'https://github.com/aarush-ships/Split-sheet/releases/tag/v1.0.13',
    siteUrl: 'https://aarush-ships.github.io/Split-sheet/',
    repoUrl: 'https://github.com/aarush-ships/Split-sheet',
    summary: 'Offline-first Android bill splitter with a sortable ledger table, minimum-payment settlement, and UPI deep links.',
    problem: 'Most expense-splitting apps require accounts, sync financial history to remote servers, and hide line items behind wizard screens.',
    constraint: 'Zero permissions declared in AndroidManifest.xml, local Room/SQLite storage, and a pure-Kotlin money engine independent of Android.',
    outcome: 'Shipped across 12 releases with plain-text quick-add, itemized and ratio splits, exact minimum-transfer debt simplification, UPI payment links and QR codes, and JSON/CSV/Markdown export.',
    proof: {
      kind: 'phone-pair',
      firstLight: ledgerLightImg,
      firstDark: ledgerDarkImg,
      firstAlt: 'Split-sheet Android ledger table displaying sortable shared expenses and net balance',
      second: settleUpImg,
      secondAlt: 'Split-sheet settle up sheet showing minimum transfers with Pay via UPI and Show QR actions',
      caption: 'CI-rendered screenshots from the real Jetpack Compose UI: sortable expense ledger and minimum-transfer UPI settlement sheet.',
    },
  },
  {
    id: 'loopguard',
    name: 'loopguard',
    language: 'Python',
    featured: false,
    release: null,
    siteUrl: 'https://aarush-ships.github.io/loopguard/',
    repoUrl: 'https://github.com/aarush-ships/loopguard',
    summary: 'Zero-dependency circuit breaker for runaway AI agent loops: process supervisor, streaming proxy, and SQLite budget ledger.',
  },
  {
    id: 'crate-pro',
    name: 'crate-pro',
    language: 'Python',
    featured: false,
    release: 'v1.1.1',
    releaseCount: 3,
    releaseUrl: 'https://github.com/aarush-ships/crate-pro/releases/tag/v1.1.1',
    siteUrl: 'https://aarush-ships.github.io/crate-pro/',
    repoUrl: 'https://github.com/aarush-ships/crate-pro',
    summary: 'Local-first PC file X-Ray, perceptual comparator, Recycle Bin cleaner, and BYOK renamer under 150 MB RAM.',
  },
  {
    id: 'crate',
    name: 'crate',
    language: 'Python',
    featured: false,
    release: 'v1.2.0',
    releaseCount: 3,
    releaseUrl: 'https://github.com/aarush-ships/crate/releases/tag/v1.2.0',
    siteUrl: 'https://aarush-ships.github.io/crate/',
    repoUrl: 'https://github.com/aarush-ships/crate',
    summary: 'Offline-first AI artifact inbox and deterministic Downloads janitor for Android, Windows, macOS, and Termux.',
  },
  {
    id: 'jlc-lint',
    name: 'jlc-lint',
    language: 'Python',
    featured: false,
    release: null,
    siteUrl: 'https://aarush-ships.github.io/jlc-lint/',
    repoUrl: 'https://github.com/aarush-ships/jlc-lint',
    summary: 'Zero-dependency KiCad BOM and schematic linter catching JLCPCB Economic PCBA cost traps with Basic-part swap suggestions.',
  },
  {
    id: 'monofocus',
    name: 'monofocus',
    language: 'Kotlin',
    featured: false,
    release: 'v4.3.0',
    releaseCount: 1,
    releaseUrl: 'https://github.com/aarush-ships/monofocus/releases/tag/v4.3.0',
    siteUrl: 'https://aarush-ships.github.io/monofocus/',
    repoUrl: 'https://github.com/aarush-ships/monofocus',
    summary: 'Calm monochrome Android focus app with app blocking, scheduled routines, Pomodoro timer, and local Study Vault.',
  },
  {
    id: 'localtally',
    name: 'LocalTally',
    language: 'Kotlin',
    featured: false,
    release: 'v1.0.10',
    releaseCount: 4,
    releaseUrl: 'https://github.com/aarush-ships/LocalTally/releases/tag/v1.0.10',
    siteUrl: 'https://aarush-ships.github.io/LocalTally/',
    repoUrl: 'https://github.com/aarush-ships/LocalTally',
    summary: 'Offline Android spend tracker reading payment notifications on-device with a RAM-only OTP vault and no internet permission.',
  },
  {
    id: 'monoalarm',
    name: 'monoalarm',
    language: 'Kotlin',
    featured: false,
    release: 'v1.0.0',
    releaseCount: 1,
    releaseUrl: 'https://github.com/aarush-ships/monoalarm/releases/tag/v1.0.0',
    siteUrl: 'https://aarush-ships.github.io/monoalarm/',
    repoUrl: 'https://github.com/aarush-ships/monoalarm',
    summary: 'Monochrome Android alarm clock featuring 6 psychoacoustic wake tones, Loop-Back intervals, and Talking Snooze TTS.',
  },
  {
    id: 'vole',
    name: 'vole',
    language: 'Kotlin',
    featured: false,
    release: 'v0.2.1',
    releaseCount: 7,
    releaseUrl: 'https://github.com/aarush-ships/vole/releases/tag/v0.2.1',
    siteUrl: 'https://aarush-ships.github.io/vole/',
    repoUrl: 'https://github.com/aarush-ships/vole',
    summary: 'Local-first Android and Termux agent team with one-heavy-request batching and an HMAC-authenticated Termux bridge.',
  },
  {
    id: 'shrinkjet',
    name: 'shrinkjet',
    language: 'Kotlin',
    featured: false,
    release: 'v1.0.0',
    releaseCount: 1,
    releaseUrl: 'https://github.com/aarush-ships/shrinkjet/releases/tag/v1.0.0',
    siteUrl: 'https://aarush-ships.github.io/shrinkjet/',
    repoUrl: 'https://github.com/aarush-ships/shrinkjet',
    summary: 'Offline hardware-accelerated Android video compressor and trimmer built on Media3 Transformer with no internet permission.',
  },
  {
    id: 'partigo',
    name: 'partigo',
    language: 'Go',
    featured: false,
    release: 'v0.1.0',
    releaseCount: 1,
    releaseUrl: 'https://github.com/aarush-ships/partigo/releases/tag/v0.1.0',
    siteUrl: 'https://aarush-ships.github.io/partigo/',
    repoUrl: 'https://github.com/aarush-ships/partigo',
    summary: 'Self-hosted event RSVPs, automatic waitlists, potluck sign-ups, and .ics calendar export in one Go binary and SQLite file.',
  },
];

export const featuredProjects = projects.filter((p) => p.featured);
export const ledgerProjects = projects.filter((p) => !p.featured);
export const ledgerLanguages: ('All' | ProjectLanguage)[] = ['All', 'Rust', 'Python', 'Kotlin', 'Go'];
