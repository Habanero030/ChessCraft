import{h as s}from"./main-DRTJFZhE.js";import{C as d,r as n,a as o}from"./storage-DiYrGQzg.js";import{s as t}from"./studies-B21qsE2_.js";const i=new d;for(const a of t[0].chapters[0].moves)i.move({from:a.slice(0,2),to:a.slice(2,4),promotion:"q"});const c=n("study.ply",0),r=t.reduce((a,e)=>a+e.chapters.length,0);document.getElementById("home").innerHTML=`
  <section class="hero">
    <div class="hero-copy">
      <p class="eyebrow">Your chess, your pace</p>
      <h1>Study deeply.<br /><em>Analyse clearly.</em><br />Play freely.</h1>
      <p class="hero-lead">
        A quiet corner for the parts of chess that make you better: guided studies,
        a deep analysis board, and anonymous games whenever you want them.
      </p>
      <div class="hero-actions">
        <a class="btn btn-primary" href="${s("study/")}">Open a study <span aria-hidden="true">→</span></a>
        <a class="btn" href="${s("analysis/")}">Analyse a position</a>
        <a class="btn btn-ghost" href="${s("play/")}">Find a game</a>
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
      <a class="card" href="${s("study/")}">
        <div class="card-art" aria-hidden="true"></div>
        <h3>Studies</h3>
        <p>Walk through annotated chapters, add your own moves, fork variations and keep notes on every position.</p>
        <div class="card-meta"><span class="pill pill-accent">Learn</span><span>${r} chapters</span></div>
      </a>
      <a class="card" href="${s("analysis/")}">
        <div class="card-art" aria-hidden="true"></div>
        <h3>Analysis board</h3>
        <p>Build nested variations, add comments, set up positions from FEN and export the whole tree as a PGN file.</p>
        <div class="card-meta"><span class="pill">Deep dive</span><span>PGN ready</span></div>
      </a>
      <a class="card" href="${s("play/")}">
        <div class="card-art" aria-hidden="true"></div>
        <h3>Anonymous play</h3>
        <p>Pair with another open tab, play a friend beside you, or warm up against the computer.</p>
        <div class="card-meta"><span class="pill">Play</span><span>No account needed</span></div>
      </a>
    </div>
  </section>

  <section class="section">
    <div class="section-head">
      <div>
        <p class="eyebrow">Kept close</p>
        <h2>Popular studies</h2>
      </div>
      <a class="text-link" href="${s("study/")}">Browse studies →</a>
    </div>
    <div class="card-grid">
      ${t.map((a,e)=>`
        <a class="card" href="${s("study/")}?chapter=${a.chapters[0].id}">
          <div class="card-art" aria-hidden="true"></div>
          <h3>${a.title}</h3>
          <p>${a.description}</p>
          <div class="card-meta"><span>${a.chapters.length} chapters</span><span>·</span><span>${1200+e*430} readers</span></div>
        </a>`).join("")}
      <a class="card" href="${s("analysis/")}">
        <div class="card-art" aria-hidden="true"></div>
        <h3>Free analysis</h3>
        <p>Start from the opening position or paste a FEN, then explore every line that matters.</p>
        <div class="card-meta"><span class="pill">Freeform</span></div>
      </a>
    </div>
  </section>
`;new o(document.getElementById("hero-board"),{fen:i.fen(),interactive:!1,lastMove:{from:"g8",to:"f6"}});
