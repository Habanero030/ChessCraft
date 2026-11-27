import { useState } from 'react';
import { href } from '../lib/route.js';

export type PageKey = 'home' | 'study' | 'play' | 'analysis' | 'verify';

const links: { key: PageKey; label: string; icon: string; path: string }[] = [
  { key: 'play', label: 'Play', icon: '♟', path: 'play/' },
  { key: 'study', label: 'Studies', icon: '▤', path: 'study/' },
  { key: 'analysis', label: 'Analysis', icon: '⌁', path: 'analysis/' },
];

export function Shell({ page, children }: { page: PageKey; children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const nav = links.map((item) => (
    <a
      key={item.key + item.path}
      className="nav-link"
      href={href(item.path)}
      aria-current={page === item.key ? 'page' : undefined}
    >
      <span aria-hidden="true">{item.icon}</span> {item.label}
    </a>
  ));

  return (
    <>
      <header className="site-header" id="header">
        <div className="header-inner">
          <a className="brand" href={href('home/')} aria-label="OpenBoard home">
            <span className="brand-mark" aria-hidden="true">♞</span>
            <span>openboard</span>
          </a>
          <nav className="main-nav" aria-label="Main navigation">{nav}</nav>
          <span className="header-spacer" />
          <a className="header-action" href={href('play/')}>
            Anonymous play <span aria-hidden="true">→</span>
          </a>
          <button
            className="menu-toggle"
            type="button"
            aria-label="Open menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            ☰
          </button>
          {menuOpen && (
            <nav className="mobile-menu" aria-label="Mobile navigation">
              {nav}
              <a className="nav-link" href={href('verify/')}>Captured check page</a>
            </nav>
          )}
        </div>
      </header>
      {children}
      <footer className="site-footer" id="footer">
        <div className="footer-inner">
          <span>OpenBoard · a place to study, solve and play chess</span>
          <span className="row wrap">
            <a href={href('study/')}>Studies</a>
            <a href={href('analysis/')}>Analysis</a>
            <a href={href('play/')}>Play</a>
            <a href={href('verify/')}>Captured check page</a>
          </span>
        </div>
      </footer>
    </>
  );
}
