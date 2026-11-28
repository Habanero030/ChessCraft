import{h as T}from"./main-DRTJFZhE.js";import{r as g,w as b,C as y,a as A}from"./storage-DiYrGQzg.js";import{f as I,s as B}from"./studies-B21qsE2_.js";import{l as D,p as F,r as G,s as x,m,c as S,d as R,i as W,a as f,e as Y,b as j,f as H,g as k,t as U,n as q,h as O}from"./pgn-file-CSioU9w3.js";const X=g("study.customChapters",[]);let d=g("study.customChapters2",X),u=g("study.trees2",{});const N=g("study.notes2",{});let c=E(),i=null,o=null,e=null,h=null;document.getElementById("study").innerHTML=`
  <div class="section-head">
    <div>
      <p class="eyebrow">Learn a line</p>
      <h1>Studies</h1>
      <p>Step through a chapter, fork a variation from any move, and keep your notes beside the board.</p>
    </div>
    <div class="row wrap">
      <button class="btn btn-small" type="button" id="copy-fen-btn">Copy FEN</button>
      <button class="btn btn-small" type="button" id="copy-pgn-btn">Copy PGN</button>
      <button class="btn btn-small" type="button" id="download-pgn-btn">Download .pgn</button>
      <a class="btn btn-small btn-primary" href="${T("analysis/")}">Analysis board</a>
    </div>
  </div>

  <div class="workspace workspace-three study-layout">
    <section class="panel">
      <div class="panel-head"><h2>Chapters</h2><span class="small muted" id="chapter-count"></span></div>
      <div class="chapter-list" id="chapter-list"></div>
      <form class="new-chapter-form" id="new-chapter-form">
        <input class="input" id="new-chapter-title" placeholder="New chapter title" maxlength="60" aria-label="New chapter title" required />
        <button class="btn btn-small btn-primary" type="submit">Add</button>
      </form>
    </section>

    <div class="board-column">
      <div class="player-strip top">
        <span class="player-name"><span class="player-dot"></span><span id="study-opponent">Study line</span></span>
        <span class="small muted" id="turn-label">White to move</span>
      </div>
      <div class="board-frame"><div id="study-board"></div></div>
      <div class="player-strip bottom">
        <span class="player-name"><span class="player-dot"></span>You</span>
        <span class="small muted" id="study-move-no">Move 1</span>
      </div>
      <div class="study-controls">
        <button class="btn btn-small btn-icon" type="button" id="first-btn" title="First position" aria-label="First position">⏮</button>
        <button class="btn btn-small btn-icon" type="button" id="prev-btn" title="Previous move" aria-label="Previous move">◀</button>
        <button class="btn btn-small btn-icon" type="button" id="next-btn" title="Next move" aria-label="Next move">▶</button>
        <button class="btn btn-small btn-icon" type="button" id="last-btn" title="Last move" aria-label="Last move">⏭</button>
        <button class="btn btn-small btn-icon" type="button" id="flip-btn" title="Flip board" aria-label="Flip board">⇅</button>
      </div>
      <div class="board-status" id="study-status" role="status" aria-live="polite" style="margin-top: 10px">Choose a chapter to begin.</div>
      <div class="row wrap" style="margin-top: 10px">
        <button class="btn btn-small" type="button" id="promote-btn">Make main line</button>
        <button class="btn btn-small" type="button" id="delete-btn">Delete move</button>
        <button class="btn btn-small" type="button" id="chapter-here-btn">New chapter here</button>
      </div>
    </div>

    <aside class="stack">
      <section class="panel">
        <div class="panel-head"><h2 id="line-title">Moves</h2><span class="pill pill-accent" id="move-count"></span></div>
        <div class="panel-body tight"><div class="moves" id="moves-list"></div></div>
        <div class="panel-footer small muted">Click a move to jump there. Play another move from an earlier point to nest a variation.</div>
      </section>

      <section class="panel">
        <div class="panel-head"><h3>Comment on this move</h3></div>
        <div class="panel-body">
          <textarea class="input study-note" id="study-note" placeholder="Write what you want to remember here…"></textarea>
          <p class="small muted" style="margin: 8px 0 0">Saved with this position and included in the PGN in braces.</p>
        </div>
      </section>

      <section class="panel">
        <div class="panel-head"><h3>PGN</h3><span class="small muted">export &amp; import</span></div>
        <div class="panel-body tight">
          <pre class="pgn-preview" id="study-pgn"></pre>
          <div class="panel-body">
            <textarea class="input pgn-input" id="study-pgn-input" placeholder="Paste PGN with variations here…"></textarea>
            <button class="btn btn-small" type="button" id="import-pgn-btn" style="margin-top: 8px">Import into this chapter</button>
          </div>
        </div>
      </section>

      <section class="panel">
        <div class="panel-head"><h3>About this chapter</h3></div>
        <div class="panel-body">
          <p id="chapter-about"></p>
          <div class="stat-line"><span>Study</span><span id="chapter-study"></span></div>
          <div class="stat-line"><span>Moves</span><span id="chapter-moves"></span></div>
          <div class="stat-line"><span>Position</span><span class="mono" id="chapter-fen-short"></span></div>
        </div>
      </section>
    </aside>
  </div>
`;const n=t=>document.getElementById(t);function E(){return[...I(B).map(t=>({...t,tree:u[t.id]||null})),...d]}function z(t){if(!t)return m();if(u[t.id])return k(u[t.id])||m(t.fen);if(t.tree)return k(t.tree)||m(t.fen);if(t.moves){const s=U(t.fen||new y().fen(),t.moves);for(const[a,r]of Object.entries(t.annotations||{})){const v=q(s,Number(a));v&&r&&(v.comment=r)}return s}return m(t.fen||new y().fen())}function J(t){return u[t.id]?f(k(u[t.id])):t.tree?f(k(t.tree)):(t.moves||[]).length}function w(){if(i){if(i.studyId)u[i.id]=x(o),b("study.trees2",u);else{const t=x(o);d=d.map(s=>s.id===i.id?{...s,tree:t}:s),b("study.customChapters2",d)}c=E()}}function l(t){n("study-status").textContent=t}function K(t){return!t||!t.uci?null:{from:t.uci.slice(0,2),to:t.uci.slice(2,4)}}function Q(){const t=new y(e.fen);return{Event:i.title,Site:i.studyTitle||"Your chapters",Date:new Date().toISOString().slice(0,10).replace(/-/g,"."),Round:"-",White:t.turn()==="w"?"White":"Black",Black:t.turn()==="w"?"Black":"White",Result:"*"}}function $(){return Y(o,Q())}function V(){const t=new Map;for(const s of c){const a=s.studyTitle||"Your chapters";t.has(a)||t.set(a,[]),t.get(a).push(s)}n("chapter-count").textContent=`${c.length} total`,n("chapter-list").innerHTML=[...t.entries()].map(([s,a])=>`
    <div class="small muted" style="padding: 10px 12px 4px; text-transform: uppercase; letter-spacing: .08em">${s}</div>
    ${a.map(r=>`
      <button type="button" class="list-item${i&&r.id===i.id?" active":""}" data-id="${r.id}">
        <span class="chapter-title">${r.title}</span>
        <small>${J(r)}</small>
      </button>`).join("")}
  `).join(""),document.querySelectorAll("#chapter-list .list-item").forEach(s=>{s.addEventListener("click",()=>L(s.dataset.id))})}function M(){n("line-title").textContent=i.title;const t=f(o);n("move-count").textContent=`${t} move${t===1?"":"s"}`,n("moves-list").innerHTML=j(o,e),document.querySelectorAll("#moves-list [data-node]").forEach(s=>{s.addEventListener("click",()=>{const a=H(o,s.dataset.node);a&&p(a)})})}function Z(){n("chapter-about").textContent="Follow the main line, play an earlier move to fork a variation, or promote any move back to the main line.",n("chapter-study").textContent=i.studyTitle||"Your chapters",n("chapter-moves").textContent=String(f(o)),n("chapter-fen-short").textContent=e.fen.split(" ").slice(0,4).join(" "),n("study-opponent").textContent=i.title,n("study-move-no").textContent=`Move ${Math.ceil(e.ply/2)||1}`;const t=new y(e.fen);n("turn-label").textContent=`${t.turn()==="w"?"White":"Black"} to move`,n("promote-btn").disabled=!e.parent,n("delete-btn").disabled=!e.parent;const s=`${i.id}:${e.id}`;N[s];const a=n("study-note");a.value=e.comment||"",a.oninput=()=>{e.comment=a.value,N[s]=a.value,b("study.notes2",N),w(),M(),n("study-pgn").textContent=$()},n("study-pgn").textContent=$()}function C(){h.setPosition(e.fen,K(e)),V(),M(),Z(),_()}function _(){b("study.lastChapter",i.id),history.replaceState(null,"",`?chapter=${encodeURIComponent(i.id)}`)}function p(t){e=t||o;const s=e.comment;l(s||(e===o?"Starting position.":`Move ${e.ply} of ${f(o)}.`)),C()}function L(t){i=c.find(s=>s.id===t)||c[0],o=z(i),e=o,h?h.setPosition(e.fen,null):h=new A(n("study-board"),{fen:e.fen,onMove:tt}),l("Choose a move or play one on the board."),C()}function tt(t){const s=`${t.from}${t.to}${t.promotion||""}`,a=e.children.find(r=>r.uci===s);if(a)e=a,l("That move is already in this chapter.");else{const r=!!(e.parent||e.children.length),v=O(e,s);if(!v)return!1;e=v,w(),l(r?`Saved ${t.san} as a nested variation.`:`Added ${t.san} to the main line.`)}return C(),!0}n("first-btn").addEventListener("click",()=>p(o));n("prev-btn").addEventListener("click",()=>p(e.parent||o));n("next-btn").addEventListener("click",()=>p(e.children[0]||e));n("last-btn").addEventListener("click",()=>p(D(o)));n("flip-btn").addEventListener("click",()=>h.flip());n("promote-btn").addEventListener("click",()=>{e.parent&&(F(e),w(),C(),l("This move is now the main line at this point."))});n("delete-btn").addEventListener("click",()=>{if(!e.parent)return;const t=G(e);w(),p(t),l("Move and its variations removed.")});n("chapter-here-btn").addEventListener("click",()=>{const t={id:`chapter-${Date.now()}`,title:`Line from move ${e.ply||0}`,studyTitle:"Your chapters",fen:e.fen,tree:x(m(e.fen))};d.push(t),b("study.customChapters2",d),c=E(),L(t.id),l("New chapter created from this position.")});n("new-chapter-form").addEventListener("submit",t=>{t.preventDefault();const s=n("new-chapter-title").value.trim();if(!s)return;const a={id:`chapter-${Date.now()}`,title:s,studyTitle:"Your chapters",fen:new y().fen(),tree:x(m())};d.push(a),b("study.customChapters2",d),c=E(),n("new-chapter-title").value="",L(a.id),l(`Chapter “${s}” created.`)});n("copy-fen-btn").addEventListener("click",async()=>{const t=await S(e.fen);l(t?"Position copied to the clipboard.":`FEN: ${e.fen}`)});n("copy-pgn-btn").addEventListener("click",async()=>{const t=await S($());l(t?"PGN copied to the clipboard.":"Copy unavailable; use Download .pgn.")});n("download-pgn-btn").addEventListener("click",()=>{R($(),`${i.title.replace(/[^\w-]+/g,"-").toLowerCase()||"study"}.pgn`),l("PGN file downloaded.")});n("import-pgn-btn").addEventListener("click",()=>{try{const t=W(n("study-pgn-input").value);o=t.root,e=o,w(),C(),l(`Imported ${t.moves} moves with their variations.`)}catch(t){l(t.message||"That PGN could not be read.")}});document.addEventListener("keydown",t=>{var s;["INPUT","TEXTAREA"].includes((s=document.activeElement)==null?void 0:s.tagName)||(t.key==="ArrowLeft"&&p(e.parent||o),t.key==="ArrowRight"&&p(e.children[0]||e))});const P=new URLSearchParams(location.search);P.get("view")==="analysis"?location.replace(T("analysis/")):L(P.get("chapter")||g("study.lastChapter",c[0].id));
