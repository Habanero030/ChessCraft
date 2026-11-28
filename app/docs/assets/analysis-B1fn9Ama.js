import"./main-DRTJFZhE.js";import{r as m,a as C,C as L,w as v}from"./storage-DiYrGQzg.js";import{g as A,m as y,f as W,l as M,p as F,r as $,c as T,d as S,j as G,h as I,b as D,a as x,s as H,e as R,i as U}from"./pgn-file-CSioU9w3.js";const p={Event:"Analysis",White:"White",Black:"Black"};let s=A(m("analysis.tree",null))||y(),i={...p,...m("analysis.headers",{})},n=s,h=null,b=null;document.getElementById("analysis").innerHTML=`
  <div class="section-head">
    <div>
      <p class="eyebrow">Free board</p>
      <h1>Analysis board</h1>
      <p>Build a line, branch from any earlier move, and take the whole tree with you as a PGN file.</p>
    </div>
    <div class="row wrap">
      <button class="btn btn-small" type="button" id="new-board-btn">New board</button>
      <button class="btn btn-small" type="button" id="copy-fen-btn">Copy FEN</button>
    </div>
  </div>

  <div class="workspace workspace-two analysis-layout">
    <div class="board-column">
      <div class="player-strip top">
        <span class="player-name"><span class="player-dot"></span><span id="analysis-top-name">Position</span></span>
        <span class="small muted" id="analysis-turn">White to move</span>
      </div>
      <div class="board-frame"><div id="analysis-board"></div></div>
      <div class="player-strip bottom">
        <span class="player-name"><span class="player-dot"></span>You</span>
        <span class="small muted" id="analysis-move-no">Move 1</span>
      </div>
      <div class="board-status" id="analysis-status" role="status" aria-live="polite">Play a move. Playing from an earlier move starts a variation.</div>
      <div class="study-controls">
        <button class="btn btn-small btn-icon" type="button" id="first-btn" title="Starting position" aria-label="Starting position">⏮</button>
        <button class="btn btn-small btn-icon" type="button" id="prev-btn" title="Previous move" aria-label="Previous move">◀</button>
        <button class="btn btn-small btn-icon" type="button" id="next-btn" title="Next main move" aria-label="Next main move">▶</button>
        <button class="btn btn-small btn-icon" type="button" id="last-btn" title="End of main line" aria-label="End of main line">⏭</button>
        <button class="btn btn-small btn-icon" type="button" id="flip-btn" title="Flip board" aria-label="Flip board">⇅</button>
      </div>
      <div class="row wrap" style="margin-top: 10px">
        <button class="btn btn-small" type="button" id="promote-btn">Make main line</button>
        <button class="btn btn-small" type="button" id="delete-btn">Delete move</button>
        <button class="btn btn-small" type="button" id="copy-pgn-btn">Copy PGN</button>
        <button class="btn btn-small btn-primary" type="button" id="download-pgn-btn">Download .pgn</button>
      </div>

      <section class="panel" style="margin-top: 16px">
        <div class="panel-head"><h3>Set up a position</h3></div>
        <div class="panel-body">
          <div class="row wrap">
            <input class="input" id="analysis-fen" aria-label="FEN" placeholder="Paste a FEN (or leave empty for the start position)" style="flex:1 1 260px" />
            <button class="btn btn-small" type="button" id="load-fen-btn">Load FEN</button>
          </div>
          <p class="small muted" style="margin: 8px 0 0">A new analysis starts from the normal opening position.</p>
        </div>
      </section>
    </div>

    <aside class="stack">
      <section class="panel">
        <div class="panel-head"><h2>Move tree</h2><span class="pill pill-accent" id="analysis-count"></span></div>
        <div class="panel-body tight"><div class="moves" id="analysis-moves"></div></div>
        <div class="panel-footer small muted">Click a move to jump there. Play another move from that point to nest a new variation.</div>
      </section>

      <section class="panel">
        <div class="panel-head"><h3>Comment on this move</h3></div>
        <div class="panel-body">
          <textarea class="input study-note" id="analysis-comment" placeholder="Write a note for this position…"></textarea>
          <p class="small muted" style="margin: 8px 0 0">Saved with the move and included in the PGN in braces.</p>
        </div>
      </section>

      <section class="panel">
        <div class="panel-head"><h3>PGN export</h3><span class="small muted">.pgn</span></div>
        <div class="panel-body tight">
          <pre class="pgn-preview" id="pgn-preview"></pre>
          <div class="row wrap" style="margin: 8px">
            <label class="small muted" for="pgn-event">Event</label>
            <input class="input" id="pgn-event" maxlength="80" />
          </div>
          <div class="row wrap" style="margin: 8px">
            <label class="small muted" for="pgn-white">White</label>
            <input class="input" id="pgn-white" maxlength="60" />
            <label class="small muted" for="pgn-black">Black</label>
            <input class="input" id="pgn-black" maxlength="60" />
          </div>
        </div>
      </section>

      <section class="panel">
        <div class="panel-head"><h3>Import PGN</h3></div>
        <div class="panel-body">
          <textarea class="input pgn-input" id="pgn-input" placeholder='[Event "Game"]&#10;&#10;1. e4 e5 2. Nf3 (2. Bc4 Nc6) 2... Nc6'></textarea>
          <div class="row wrap" style="margin-top: 8px">
            <input type="file" id="pgn-file" accept=".pgn,text/plain" class="file-input" aria-label="Choose a PGN file" />
            <button class="btn btn-small btn-primary" type="button" id="import-pgn-btn">Import</button>
          </div>
          <p class="small muted" style="margin: 8px 0 0">Headers, comments and nested variations are read back into the board.</p>
        </div>
      </section>
    </aside>
  </div>
`;const e=t=>document.getElementById(t);e("pgn-event").value=i.Event||p.Event;e("pgn-white").value=i.White||p.White;e("pgn-black").value=i.Black||p.Black;const N=e("analysis-status");function o(t,a=""){b&&clearTimeout(b),N.textContent=t,N.className=`board-status ${a}`.trim()}function c(t,a=""){o(t,a),b=setTimeout(()=>{o("Play a move. Playing from an earlier move starts a variation.")},3200)}function j(t){return!t||!t.uci?null:{from:t.uci.slice(0,2),to:t.uci.slice(2,4)}}function g(){v("analysis.tree",H(s)),v("analysis.headers",i)}function O(){return i.Event=e("pgn-event").value.trim()||"Analysis",i.White=e("pgn-white").value.trim()||"White",i.Black=e("pgn-black").value.trim()||"Black",g(),i}function f(){return R(s,O())}function B(){e("analysis-moves").innerHTML=D(s,n),e("analysis-count").textContent=`${x(s)} move${x(s)===1?"":"s"}`}function w(){e("pgn-preview").textContent=f()}function d(){h.setPosition(n.fen,j(n)),B(),w();const t=new L(n.fen);e("analysis-turn").textContent=`${t.turn()==="w"?"White":"Black"} to move`,e("analysis-move-no").textContent=`Move ${Math.ceil(n.ply/2)||1}`,e("analysis-comment").value=n.comment||"",e("promote-btn").disabled=!n.parent,e("delete-btn").disabled=!n.parent,g()}function r(t){n=t||s,d()}function X(t){const a=`${t.from}${t.to}${t.promotion||""}`,l=n.children.find(u=>u.uci===a);if(l)n=l,c("That move is already in the tree.");else{const u=n.parent||n.children.length>0,E=I(n,a);if(!E)return!1;n=E,c(u?"Saved as a nested variation.":`Added ${t.san} to the main line.`,"good")}return d(),!0}function k(t){try{const a=U(t);s=a.root,n=s;for(const l of["Event","Site","Date","Round","White","Black","Result"])a.headers[l]&&(i[l]=a.headers[l]);return e("pgn-event").value=i.Event||"Analysis",e("pgn-white").value=i.White||"White",e("pgn-black").value=i.Black||"Black",d(),o(`Imported ${a.moves} moves with their variations.`,"good"),!0}catch(a){return o(a.message||"That PGN could not be read.","bad"),!1}}h=new C(e("analysis-board"),{fen:n.fen,onMove:X});e("analysis-moves").addEventListener("click",t=>{const a=t.target.closest("[data-node]");if(!a)return;const l=W(s,a.dataset.node);l&&r(l)});e("analysis-comment").addEventListener("input",t=>{n.comment=t.target.value,B(),w(),g()});for(const t of["pgn-event","pgn-white","pgn-black"])e(t).addEventListener("input",w);e("first-btn").addEventListener("click",()=>r(s));e("prev-btn").addEventListener("click",()=>r(n.parent||s));e("next-btn").addEventListener("click",()=>r(n.children[0]||n));e("last-btn").addEventListener("click",()=>r(M(s)));e("flip-btn").addEventListener("click",()=>h.flip());e("promote-btn").addEventListener("click",()=>{n.parent&&(F(n),d(),c("This move is now the main line here.","good"))});e("delete-btn").addEventListener("click",()=>{if(!n.parent)return;const t=$(n);r(t),c("Move and its variations removed.")});e("copy-fen-btn").addEventListener("click",async()=>{const t=await T(n.fen);o(t?"FEN copied to the clipboard.":`FEN: ${n.fen}`,t?"good":"")});e("copy-pgn-btn").addEventListener("click",async()=>{const t=await T(f());c(t?"PGN copied to the clipboard.":"Copy is unavailable; use Download .pgn.",t?"good":"bad")});e("download-pgn-btn").addEventListener("click",()=>{S(f(),"analysis.pgn"),c("PGN file downloaded.","good")});e("new-board-btn").addEventListener("click",()=>{s=y(),n=s,i={...p},e("pgn-event").value=i.Event,e("pgn-white").value=i.White,e("pgn-black").value=i.Black,e("pgn-input").value="",d(),o("A fresh board. Play a move to begin.","good")});e("load-fen-btn").addEventListener("click",()=>{const t=e("analysis-fen").value.trim();try{const a=new L(t||void 0);s=y(a.fen()),n=s,d(),o(t?"Position loaded.":"Back to the starting position.","good")}catch{o("That FEN is not valid.","bad")}});e("import-pgn-btn").addEventListener("click",()=>k(e("pgn-input").value));e("pgn-file").addEventListener("change",async t=>{try{const a=await G(t.target.files[0]);e("pgn-input").value=a,k(a)}catch(a){o(a.message||"Could not read the file.","bad")}});document.addEventListener("keydown",t=>{var a;["INPUT","TEXTAREA"].includes((a=document.activeElement)==null?void 0:a.tagName)||(t.key==="ArrowLeft"&&r(n.parent||s),t.key==="ArrowRight"&&r(n.children[0]||n))});const P=m("analysis.autoImport",null);P?(v("analysis.autoImport",null),k(P)):d();
