import { useEffect, useState } from 'react';
import { href } from '../lib/route.js';

export type PageKey = 'study' | 'analysis';

const tabs: { key: PageKey; label: string; path: string }[] = [
  { key: 'analysis', label: 'Database', path: '' },
  { key: 'study', label: 'Studies', path: 'study/' },
];

type Menu = 'File' | 'Edit' | 'View' | 'Database' | 'Notation' | 'Board' | 'Help';
type MenuItem = { label: string; command?: string; toggle?: 'tabs' | 'menu' };

function buildMenus(showTabs: boolean, showMenu: boolean): Record<Menu, MenuItem[]> {
  return {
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
      { label: showTabs ? 'Hide window tabs' : 'Show window tabs', toggle: 'tabs' },
      { label: showMenu ? 'Hide menu bar' : 'Show menu bar', toggle: 'menu' },
      { label: '—' },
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
}

const menuNames: Menu[] = ['File', 'Edit', 'View', 'Database', 'Notation', 'Board', 'Help'];

function readPref(key: string, fallback: boolean) {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : value === '1';
  } catch {
    return fallback;
  }
}

function writePref(key: string, value: boolean) {
  try { localStorage.setItem(key, value ? '1' : '0'); } catch { /* storage disabled */ }
}

function runCommand(command?: string) {
  if (!command) return;
  window.dispatchEvent(new CustomEvent('chesscraft:command', { detail: command }));
}

export function Shell({ page, children }: { page: PageKey; children: React.ReactNode }) {
  const [openMenu, setOpenMenu] = useState<Menu | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showTabs, setShowTabs] = useState(() => readPref('chesscraft.ui.tabs', true));
  const [showMenu, setShowMenu] = useState(() => readPref('chesscraft.ui.menu', true));
  const menus = buildMenus(showTabs, showMenu);

  useEffect(() => {
    writePref('chesscraft.ui.tabs', showTabs);
    writePref('chesscraft.ui.menu', showMenu);
    document.documentElement.style.setProperty(
      '--header-h',
      `${35 + (showMenu ? 42 : 0)}px`,
    );
  }, [showTabs, showMenu]);

  const activate = (item: MenuItem) => {
    if (item.toggle === 'tabs') setShowTabs((value) => !value);
    else if (item.toggle === 'menu') setShowMenu((value) => !value);
    else runCommand(item.command);
    setOpenMenu(null);
  };

  return (
    <>
      <header className="cb-app-header">
        <div className="cb-titlebar">
          <div className="cb-app-brand">
            <span className="cb-app-mark" aria-hidden="true">♞</span>
            <span>ChessCraft</span>
          </div>

          {showTabs && (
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
          )}

          <div className="cb-chrome-toggles">
            <button
              type="button"
              className={showTabs ? 'active' : ''}
              aria-pressed={showTabs}
              title="Toggle window tabs"
              onClick={() => setShowTabs((value) => !value)}
            >
              Tabs
            </button>
            <button
              type="button"
              className={showMenu ? 'active' : ''}
              aria-pressed={showMenu}
              title="Toggle menu bar"
              onClick={() => setShowMenu((value) => !value)}
            >
              Menu
            </button>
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
            <nav className="cb-mobile-nav" aria-label="Navigation">
              {tabs.map((tab) => <a key={tab.key} href={href(tab.path)}>{tab.label}</a>)}
            </nav>
          )}
        </div>

        {showMenu && (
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
                            onClick={() => activate(item)}
                          >
                            {item.label}
                          </button>
                        ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </header>

      {children}
    </>
  );
}
