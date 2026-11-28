import{h as S}from"./main-Tz2CU0jy.js";import{r as g,l as B,p as I,a as R,s as C,m,w as h,C as f,c as M,d as D,i as F,b as y,e as G,f as q,g as K,h as W,j as x,t as Y,n as j,k as H}from"./pgn-file-Dkx4kbqk.js";const L="rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",U=[{id:"opening-lab",title:"Opening lab",description:"Short lines with one idea to remember.",chapters:[{id:"italian",title:"The Italian setup",fen:L,moves:["e2e4","e7e5","g1f3","b8c6","f1c4","g8f6"],annotations:{0:"Start with the pawn in the centre.",2:"Develop a knight and attack e5.",4:"The bishop eyes f7, the weakest square.",5:"Black develops naturally and challenges e4."}},{id:"sicilian",title:"Sicilian: first four moves",fen:L,moves:["e2e4","c7c5","g1f3","d7d6","d2d4","c5d4","f3d4","g8f6"],annotations:{1:"The Sicilian answers 1.e4 asymmetrically.",4:"Now the centre opens.",6:"The knight lands on the strong outpost d4."}}]},{id:"endgame-room",title:"Endgame room",description:"Small positions, big lessons.",chapters:[{id:"opposition",title:"King opposition",fen:"8/8/8/4k3/8/4K3/8/8 w - - 0 1",moves:["e3d3","e5d5","d3e3","d5e5"],annotations:{0:"Take the direct opposition with the king.",1:"Black answers with the same idea.",2:"Keep the files aligned."}},{id:"rook-endgame",title:"Activate the rook",fen:"4k3/8/8/8/8/8/8/R3K3 w - - 0 1",moves:["a1a7","e8f8","a7b7"],annotations:{0:"A rook belongs behind passed pawns or on the seventh rank.",2:"Cut the enemy king off on the back two ranks."}}]}];function O(t){return t.flatMap(n=>n.chapters.map(a=>({...a,studyId:n.id,studyTitle:n.title})))}const Q=g("study.customChapters",[]);let d=g("study.customChapters2",Q),u=g("study.trees2",{});const E=g("study.notes2",{});let c=$(),o=null,i=null,e=null,v=null;document.getElementById("study").innerHTML=`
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
      <a class="btn btn-small btn-primary" href="${S("analysis/")}">Analysis board</a>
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
        <div class="panel-head"><h3>Chapter</h3></div>
        <div class="panel-body">
          <div class="stat-line"><span>Study</span><span id="chapter-study"></span></div>
          <div class="stat-line"><span>Moves</span><span id="chapter-moves"></span></div>
          <div class="stat-line"><span>Position</span><span class="mono" id="chapter-fen-short"></span></div>
        </div>
      </section>
    </aside>
  </div>
`;const s=t=>document.getElementById(t);function $(){return[...O(U).map(t=>({...t,tree:u[t.id]||null})),...d]}function X(t){if(!t)return m();if(u[t.id])return x(u[t.id])||m(t.fen);if(t.tree)return x(t.tree)||m(t.fen);if(t.moves){const n=Y(t.fen||new f().fen(),t.moves);for(const[a,r]of Object.entries(t.annotations||{})){const b=j(n,Number(a));b&&r&&(b.comment=r)}return n}return m(t.fen||new f().fen())}function z(t){return u[t.id]?y(x(u[t.id])):t.tree?y(x(t.tree)):(t.moves||[]).length}function w(){if(o){if(o.studyId)u[o.id]=C(i),h("study.trees2",u);else{const t=C(i);d=d.map(n=>n.id===o.id?{...n,tree:t}:n),h("study.customChapters2",d)}c=$()}}function l(t){s("study-status").textContent=t}function J(t){return!t||!t.uci?null:{from:t.uci.slice(0,2),to:t.uci.slice(2,4)}}function V(){const t=new f(e.fen);return{Event:o.title,Site:o.studyTitle||"Your chapters",Date:new Date().toISOString().slice(0,10).replace(/-/g,"."),Round:"-",White:t.turn()==="w"?"White":"Black",Black:t.turn()==="w"?"Black":"White",Result:"*"}}function P(){return q(i,V())}function Z(){const t=new Map;for(const n of c){const a=n.studyTitle||"Your chapters";t.has(a)||t.set(a,[]),t.get(a).push(n)}s("chapter-count").textContent=`${c.length} total`,s("chapter-list").innerHTML=[...t.entries()].map(([n,a])=>`
    <div class="small muted" style="padding: 10px 12px 4px; text-transform: uppercase; letter-spacing: .08em">${n}</div>
    ${a.map(r=>`
      <button type="button" class="list-item${o&&r.id===o.id?" active":""}" data-id="${r.id}">
        <span class="chapter-title">${r.title}</span>
        <small>${z(r)}</small>
      </button>`).join("")}
  `).join(""),document.querySelectorAll("#chapter-list .list-item").forEach(n=>{n.addEventListener("click",()=>T(n.dataset.id))})}function A(){s("line-title").textContent=o.title;const t=y(i);s("move-count").textContent=`${t} move${t===1?"":"s"}`,s("moves-list").innerHTML=K(i,e),document.querySelectorAll("#moves-list [data-node]").forEach(n=>{n.addEventListener("click",()=>{const a=W(i,n.dataset.node);a&&p(a)})})}function _(){s("chapter-study").textContent=o.studyTitle||"Your chapters",s("chapter-moves").textContent=String(y(i)),s("chapter-fen-short").textContent=e.fen.split(" ").slice(0,4).join(" "),s("study-opponent").textContent=o.title,s("study-move-no").textContent=`Move ${Math.ceil(e.ply/2)||1}`;const t=new f(e.fen);s("turn-label").textContent=`${t.turn()==="w"?"White":"Black"} to move`,s("promote-btn").disabled=!e.parent,s("delete-btn").disabled=!e.parent;const n=`${o.id}:${e.id}`;E[n];const a=s("study-note");a.value=e.comment||"",a.oninput=()=>{e.comment=a.value,E[n]=a.value,h("study.notes2",E),w(),A(),s("study-pgn").textContent=P()},s("study-pgn").textContent=P()}function k(){v.setPosition(e.fen,J(e)),Z(),A(),_(),tt()}function tt(){h("study.lastChapter",o.id),history.replaceState(null,"",`?chapter=${encodeURIComponent(o.id)}`)}function p(t){e=t||i;const n=e.comment;l(n||(e===i?"Starting position.":`Move ${e.ply} of ${y(i)}.`)),k()}function T(t){o=c.find(n=>n.id===t)||c[0],i=X(o),e=i,v?v.setPosition(e.fen,null):v=new G(s("study-board"),{fen:e.fen,onMove:et}),l("Choose a move or play one on the board."),k()}function et(t){const n=`${t.from}${t.to}${t.promotion||""}`,a=e.children.find(r=>r.uci===n);if(a)e=a,l("That move is already in this chapter.");else{const r=!!(e.parent||e.children.length),b=H(e,n);if(!b)return!1;e=b,w(),l(r?`Saved ${t.san} as a nested variation.`:`Added ${t.san} to the main line.`)}return k(),!0}s("first-btn").addEventListener("click",()=>p(i));s("prev-btn").addEventListener("click",()=>p(e.parent||i));s("next-btn").addEventListener("click",()=>p(e.children[0]||e));s("last-btn").addEventListener("click",()=>p(B(i)));s("flip-btn").addEventListener("click",()=>v.flip());s("promote-btn").addEventListener("click",()=>{e.parent&&(I(e),w(),k(),l("This move is now the main line at this point."))});s("delete-btn").addEventListener("click",()=>{if(!e.parent)return;const t=R(e);w(),p(t),l("Move and its variations removed.")});s("chapter-here-btn").addEventListener("click",()=>{const t={id:`chapter-${Date.now()}`,title:`Line from move ${e.ply||0}`,studyTitle:"Your chapters",fen:e.fen,tree:C(m(e.fen))};d.push(t),h("study.customChapters2",d),c=$(),T(t.id),l("New chapter created from this position.")});s("new-chapter-form").addEventListener("submit",t=>{t.preventDefault();const n=s("new-chapter-title").value.trim();if(!n)return;const a={id:`chapter-${Date.now()}`,title:n,studyTitle:"Your chapters",fen:new f().fen(),tree:C(m())};d.push(a),h("study.customChapters2",d),c=$(),s("new-chapter-title").value="",T(a.id),l(`Chapter “${n}” created.`)});s("copy-fen-btn").addEventListener("click",async()=>{const t=await M(e.fen);l(t?"Position copied to the clipboard.":`FEN: ${e.fen}`)});s("copy-pgn-btn").addEventListener("click",async()=>{const t=await M(P());l(t?"PGN copied to the clipboard.":"Copy unavailable; use Download .pgn.")});s("download-pgn-btn").addEventListener("click",()=>{D(P(),`${o.title.replace(/[^\w-]+/g,"-").toLowerCase()||"study"}.pgn`),l("PGN file downloaded.")});s("import-pgn-btn").addEventListener("click",()=>{try{const t=F(s("study-pgn-input").value);i=t.root,e=i,w(),k(),l(`Imported ${t.moves} moves with their variations.`)}catch(t){l(t.message||"That PGN could not be read.")}});document.addEventListener("keydown",t=>{var n;["INPUT","TEXTAREA"].includes((n=document.activeElement)==null?void 0:n.tagName)||(t.key==="ArrowLeft"&&p(e.parent||i),t.key==="ArrowRight"&&p(e.children[0]||e))});const N=new URLSearchParams(location.search);N.get("view")==="analysis"?location.replace(S("analysis/")):T(N.get("chapter")||g("study.lastChapter",c[0].id));
