import{h as a}from"./main-DW2hwFR4.js";import{C as d,r as n,a as o}from"./storage-DiYrGQzg.js";import{s as i}from"./studies-B21qsE2_.js";const t=new d;for(const s of i[0].chapters[0].moves)t.move({from:s.slice(0,2),to:s.slice(2,4),promotion:"q"});const c=n("study.ply",0),r=i.reduce((s,e)=>s+e.chapters.length,0);document.getElementById("home").innerHTML=`
  <section class="hero">
    <div class="hero-copy">
      <p class="eyebrow">Your chess, your pace</p>
      <h1>Open games.<br /><em>Analyse deeply.</em><br />Save everything.</h1>
      <p class="hero-lead">
        A ChessBase-inspired browser workspace for opening PGN databases, building
        nested variation trees, and exporting clean PGN files.
      </p>
      <div class="hero-actions">
        <a class="btn btn-primary" href="${a("analysis/")}">Open the database <span aria-hidden="true">→</span></a>
        <a class="btn" href="${a("study/")}">Browse studies</a>
      </div>
      <div class="hero-stats">
        <div class="stat"><strong>${r}</strong><span>Study chapters</span></div>
        <div class="stat"><strong>${c}</strong><span>Moves reviewed</span></div>
        <div class="stat"><strong>PGN</strong><span>Import &amp; export</span></div>
      </div>
    </div>
    <div class="hero-board">
      <div class="board-frame"><div id="hero-board"></div></div>
      <div class="hero-caption">
        <span>Italian setup · after 3.Nf3 Nc6</span>
        <span>White to move</span>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="section-head">
      <div>
        <p class="eyebrow">Ways in</p>
        <h2>Pick what you feel like today</h2>
      </div>
    </div>
    <div class="card-grid">
      <a class="card" href="${a("study/")}">
        <div class="card-art" aria-hidden="true"></div>
        <h3>Studies</h3>
        <p>Walk through annotated chapters, add your own moves, fork variations and keep notes on every position.</p>
        <div class="card-meta"><span class="pill pill-accent">Learn</span><span>${r} chapters</span></div>
      </a>
      <a class="card" href="${a("analysis/")}">
        <div class="card-art" aria-hidden="true"></div>
        <h3>Analysis board</h3>
        <p>Build nested variations, add comments, set up positions from FEN and export the whole tree as a PGN file.</p>
        <div class="card-meta"><span class="pill">Deep dive</span><span>PGN ready</span></div>
      </a>
    </div>
  </section>

  <section class="section">
    <div class="section-head">
      <div>
        <p class="eyebrow">Kept close</p>
        <h2>Popular studies</h2>
      </div>
      <a class="text-link" href="${a("study/")}">Browse studies →</a>
    </div>
    <div class="card-grid">
      ${i.map((s,e)=>`
        <a class="card" href="${a("study/")}?chapter=${s.chapters[0].id}">
          <div class="card-art" aria-hidden="true"></div>
          <h3>${s.title}</h3>
          <p>${s.description}</p>
          <div class="card-meta"><span>${s.chapters.length} chapters</span><span>·</span><span>${1200+e*430} readers</span></div>
        </a>`).join("")}
      <a class="card" href="${a("analysis/")}">
        <div class="card-art" aria-hidden="true"></div>
        <h3>Free analysis</h3>
        <p>Start from the opening position or paste a FEN, then explore every line that matters.</p>
        <div class="card-meta"><span class="pill">Freeform</span></div>
      </a>
    </div>
  </section>
`;new o(document.getElementById("hero-board"),{fen:t.fen(),interactive:!1,lastMove:{from:"g8",to:"f6"}});
