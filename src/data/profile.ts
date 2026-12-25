export interface ProfileLink {
  label: string;
  href: string;
}

export interface Profile {
  name: string;
  handle: string;
  location: string;
  email: string;
  siteUrl: string;
  githubUrl: string;
  thesis: string;
  bioShort: string;
  bioFull: string;
  navItems: { id: string; label: string; href: string }[];
  externalLinks: ProfileLink[];
}

export const profile: Profile = {
  name: 'Aarush Gupta',
  handle: 'aarush-ships',
  location: 'India',
  email: 'hello.aarush.ships@gmail.com',
  siteUrl: 'https://aarush-ships.github.io',
  githubUrl: 'https://github.com/aarush-ships',
  thesis: 'Local-first security tools, pure-Rust desktop/WASM apps, and offline Android software.',
  bioShort:
    'I build small, zero-telemetry tools that run directly on your machine or phone. Most of my work uses standard-library Rust and Python, plus offline-first Kotlin on Android.',
  bioFull:
    'Independent student builder in India focused on software that stays usable without cloud accounts, heavy runtimes, or background bloat. Across desktop, WebAssembly, and Android, I prefer strict standard-library engines (std-only Rust, Python 3.11 stdlib, single Go binaries), loopback-only local workbenches with explicit CSRF and Host checks, and Android apps with zero unnecessary permissions. Everything here is open source under MIT unless noted otherwise in its repository.',
  navItems: [
    { id: 'featured', label: 'Featured', href: '#featured' },
    { id: 'systems', label: 'All Systems', href: '#systems' },
    { id: 'notes', label: 'Notes', href: '#notes' },
    { id: 'colophon', label: 'Colophon', href: '#colophon' },
  ],
  externalLinks: [{ label: 'GitHub', href: 'https://github.com/aarush-ships' }],
};
