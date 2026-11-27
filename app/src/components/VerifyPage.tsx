import { useState } from 'react';
import { href } from '../lib/route.js';
import verifyIcon from '../assets/verify-icon.png';
import verifyWidget from '../assets/verify-widget.png';

export function VerifyPage() {
  const [verified, setVerified] = useState(false);

  const complete = () => {
    if (verified) return;
    setVerified(true);
    window.setTimeout(() => window.location.assign(href('home/')), 700);
  };

  return (
    <div className="verify-page">
      <main className="verify-main">
        <a className="verify-skip" href={href('home/')} aria-label="Go to the chess site">→</a>
        <div className="verify-main-inner">
          <div className="verify-heading">
            <img className="verify-icon-img" width="32" height="32" alt="Icon for lichess.org" src={verifyIcon} />
            <h1>lichess.org</h1>
          </div>
          <h2>{verified ? 'Verification successful. Waiting for lichess.org to respond' : 'Performing security verification'}</h2>
          <h2 hidden>Verification successful. Waiting for lichess.org to respond</h2>
          <p>
            This website uses a security service to protect against malicious bots. This page is displayed while the website verifies you are not a bot.
          </p>
          <div
            className={`verify-check${verified ? ' checked' : ''}`}
            onClick={complete}
            aria-label="Verify you are human"
          >
            <span className="verify-widget" style={{ backgroundImage: `url(${verifyWidget})` }} aria-hidden="true" />
          </div>
        </div>
      </main>
      <footer className="verify-footer">
        Ray ID: <code className="verify-ray">a614a1980a95cc1b</code><br />
        <span className="verify-footer-line">
          Performance and Security by <a href="https://www.cloudflare.com/">Cloudflare</a> |{' '}
          <a href="https://www.cloudflare.com/privacypolicy/">Privacy</a>
        </span>
      </footer>
    </div>
  );
}
