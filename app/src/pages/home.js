import '../styles/main.css';
import { href } from '../lib/route.js';

document.getElementById('home').innerHTML = `
  <section class="section">
    <div class="section-head">
      <h1>ChessCraft</h1>
      <p>Open, analyse and save PGN games in the browser.</p>
    </div>
    <div class="card-grid">
      <a class="card" href="${href('analysis/')}">
        <h3>Database</h3>
        <p>Open PGN or CBH files, explore variations and save PGN.</p>
      </a>
      <a class="card" href="${href('study/')}">
        <h3>Studies</h3>
        <p>Review saved study lines.</p>
      </a>
    </div>
  </section>
`;
