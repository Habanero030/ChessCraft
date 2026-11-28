import { useState } from 'react';
import { href } from '../lib/route.js';

export type PageKey = 'home' | 'study' | 'analysis';

const tabs: { key: PageKey; label: string; path: string }[] = [
  { key: 'home', label: 'Start', path: 'home/' },
  { key: 'analysis', label: 'Database', path: 'analysis/' },
  { key: 'study', label: 'Studies', path: 'study/' },
];

type Menu = 'File' | 'Edit' | 'View' | 'Database' | 'Notation' | 'Board' | 'Help';

const menus: Record<Menu, { label: string; command?: string; href?: string }[]> = {
  File: [
    { label: 'New game', command: 'new' },
    { label: 'Open PGN / CBH…', command: 'open' },
    { label: 'Recent files', command: 'recent' },
    { label: '—' },
    { label: 'Save PGN…', command: 'save' },
    { label: 'Save all games…', command: 'save-all' },
    { label: 'Copy PGN to clipboard', command: 'copy-pgn' },
  ],
  Edit: [
    { label: 'Copy FEN', command: 'copy-fen' },
    { label: 'Copy game', command: 'copy-game' },
    { label: 'Delete move', command: 'delete-move' },
    { label: 'Make main line', command: 'promote' },
  ],
  View: [
    { label: 'Flip board', command: 'flip' },
    { label: 'Game list', command: 'toggle-games' },
    { label: 'Openings book', command: 'toggle-book' },
    { label: 'Full notation', command: 'toggle-notation' },
  ],
  Database: [
    { label: 'New database', command: 'new' },
    { label: 'Open database…', command: 'open' },
    { label: 'Export all games as PGN…', command: 'save-all' },
  ],
  Notation: [
    { label: 'Next move', command: 'next' },
    { label: 'Previous move', command: 'previous' },
    { label: 'First position', command: 'first' },
    { label: 'Last position', command: 'last' },
  ],
  Board: [
    { label: 'Flip board', command: 'flip' },
    { label: 'Enter move…', command: 'enter-move' },
    { label: 'Load FEN…', command: 'load-fen' },
  ],
  Help: [
    { label: 'Keyboard shortcuts', command: 'shortcuts' },
    { label: 'About ChessCraft', command: 'about' },
  ],
};

const menuNames = Object.keys(menus) as Menu[];

function runCommand(command?: string) {
  if (!command) return;
  window.dispatchEvent(new CustomEvent('chesscraft:command', { detail: command }));
}

export function Shell({ page, children }: { page: PageKey; children: React.ReactNode }) {
  const [openMenu, setOpenMenu] = useState<Menu | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <header className="cb-app-header">
        <div className="cb-titlebar">
          <div className="cb-app-brand">
            <span className="cb-app-mark" aria-hidden="true">♞</span>
            <span>ChessCraft</span>
            <span className="cb-app-edition">Database 16</span>
          </div>
          <nav className="cb-window-tabs" aria-label="Open windows">
            {tabs.map((tab) => (
              <a
                key={tab.key}
                className={`cb-window-tab${page === tab.key ? ' active' : ''}`}
                href={href(tab.path)}
                aria-current={page === tab.key ? 'page' : undefined}
              >
                {tab.label}
              </a>
            ))}
          </nav>
          <div className="cb-title-actions" aria-hidden="true">
            <span>—</span><span>□</span><span>×</span>
          </div>
        </div>

        <div className="cb-menubar" onMouseLeave={() => setOpenMenu(null)}>
          <div className="cb-menus">
            {menuNames.map((name) => (
              <div className="cb-menu" key={name}>
                <button
                  type="button"
                  className={`cb-menu-trigger${openMenu === name ? ' open' : ''}`}
                  onClick={() => setOpenMenu((current) => (current === name ? null : name))}
                  onMouseEnter={() => openMenu && setOpenMenu(name)}
                  aria-expanded={openMenu === name}
                >
                  {name}
                </button>
                {openMenu === name && (
                  <div className="cb-menu-popup" role="menu">
                    {menus[name].map((item, index) => item.label === '—'
                      ? <div className="cb-menu-separator" key={`sep-${index}`} />
                      : (
                        <button
                          type="button"
                          role="menuitem"
                          key={item.label}
                          onClick={() => { runCommand(item.command); setOpenMenu(null); }}
                        >
                          {item.label}
                        </button>
                      ))}
                  </div>
                )}
              </div>
            ))}
          </div>
          <div className="cb-quickbar">
            <button type="button" title="New game" onClick={() => runCommand('new')}>New</button>
            <button type="button" title="Open PGN / CBH" onClick={() => runCommand('open')}>Open</button>
            <button type="button" title="Save PGN" onClick={() => runCommand('save')}>Save</button>
            <span className="cb-quick-sep" />
            <button type="button" title="Flip board" onClick={() => runCommand('flip')}>⇅</button>
          </div>
          <button
            type="button"
            className="cb-mobile-toggle"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((value) => !value)}
          >
            ☰
          </button>
          {mobileOpen && (
            <nav className="cb-mobile-nav" aria-label="Mobile navigation">
              {tabs.map((tab) => <a key={tab.key} href={href(tab.path)}>{tab.label}</a>)}
            </nav>
          )}
        </div>
      </header>

      {children}

      <footer className="cb-app-status">
        <span>ChessCraft · database, notation and analysis</span>
        <span>Drag a .pgn or a CBH file set onto the window to open it</span>
      </footer>
    </>
  );
}
