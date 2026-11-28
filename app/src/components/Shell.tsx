import { useState } from 'react';
import { href } from '../lib/route.js';

export type PageKey = 'home' | 'study' | 'play' | 'analysis';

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
          <a className="brand" href={href('home/')} aria-label="ChessCraft home">
            <span className="brand-mark" aria-hidden="true">♞</span>
            <span>chesscraft</span>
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
            </nav>
          )}
        </div>
      </header>
      {children}
      <footer className="site-footer" id="footer">
        <div className="footer-inner">
          <span>ChessCraft · a place to study, analyse and play chess</span>
          <span className="row wrap">
            <a href={href('study/')}>Studies</a>
            <a href={href('analysis/')}>Analysis</a>
            <a href={href('play/')}>Play</a>
          </span>
        </div>
      </footer>
    </>
  );
}
