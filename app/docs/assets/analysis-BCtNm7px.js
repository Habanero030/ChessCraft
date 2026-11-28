const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./cbh-DLSL-sRl.js","./pgn-file-DbyPX5P8.js","./storage-DiYrGQzg.js"])))=>i.map(i=>d[i]);
import{_ as de}from"./main-DW2hwFR4.js";import{a as be,r as $,C as Y,w as x}from"./storage-DiYrGQzg.js";import{f as pe,j as G,k as Z,o as I,q as j,g as Q,h as ue,r as ve,p as me,c as ee,u as ge,v as q,w as K,x as fe,a as te,y as he,z as ye,e as H,s as U,A as ae,m as ne,B as ke,C as Ee}from"./pgn-file-DbyPX5P8.js";const we={Event:"Analysis",Site:"ChessCraft",Date:new Date().toISOString().slice(0,10).replace(/-/g,"."),Round:"-",White:"White",Black:"Black",Result:"*"},$e=new Set(["cbh","cbg","cba","cbp","cbt","cbc","cbs","cbj","2cbh","2cbg","2cba","2lid"]),Ce=["Event","Site","Date","Round","White","Black","Result","ECO","WhiteElo","BlackElo"],u=e=>String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");function C(e="New game",t={},n=ne(),o=""){return{name:e,headers:{...we,...t},root:n,source:o}}function Le(e){const t=Q(e==null?void 0:e.tree);return t?C(e.name||"Imported game",e.headers||{},t,e.source||""):null}function Ne(){const e=$("analysis.games",null);if(Array.isArray(e)&&e.length){const n=e.map(Le).filter(Boolean);if(n.length)return n}const t=Q($("analysis.tree",null));return t?[C("Analysis board",$("analysis.headers",{}),t)]:[C()]}let i=Ne(),r=0,l=i[r].root,d=i[r].headers,s=l,k=new Set,B=null,T=null;document.getElementById("analysis").innerHTML=`
  <div class="cb-workspace" id="cb-workspace">
    <aside class="cb-left-rail" id="cb-left-rail">
      <div class="cb-pane-caption">
        <span>Games</span>
        <span class="cb-caption-count" id="game-count"></span>
      </div>
      <div class="cb-file-tools">
        <button type="button" id="new-game-btn" title="New game (Ctrl+N)">＋ New</button>
        <button type="button" id="open-btn" title="Open .pgn or CBH database (Ctrl+O)">Open…</button>
        <button type="button" id="save-btn" title="Save PGN (Ctrl+S)">Save</button>
        <input type="file" id="open-file" multiple accept=".pgn,.cbh,.cbg,.cba,.cbp,.cbt,.cbc,.cbs,.cbj,.2cbh,.2cbg,.2cba,.2lid,text/plain" hidden />
      </div>
      <div class="cb-doc-tabs" id="doc-tabs" aria-label="Open games"></div>
      <div class="cb-game-list" id="game-list" role="listbox" aria-label="Games"></div>
      <div class="cb-recent-block">
        <div class="cb-pane-caption small">Recent files</div>
        <div class="cb-recent-list" id="recent-list"></div>
      </div>
    </aside>

    <section class="cb-center">
      <div class="cb-board-header">
        <div class="cb-game-heading">
          <span class="cb-live-dot" aria-hidden="true"></span>
          <span id="game-title">New game</span>
          <span class="cb-game-result" id="game-result"></span>
        </div>
        <div class="cb-toolstrip">
          <button type="button" id="first-btn" title="First position (Home)">⏮</button>
          <button type="button" id="prev-btn" title="Previous move (←)">◀</button>
          <button type="button" id="next-btn" title="Next move (→)">▶</button>
          <button type="button" id="last-btn" title="Last position (End)">⏭</button>
          <span class="cb-tool-sep"></span>
          <button type="button" id="flip-btn" title="Flip board">⇅</button>
          <button type="button" id="copy-fen-btn" title="Copy FEN">FEN</button>
          <button type="button" id="promote-btn" title="Make this move the main line">Promote</button>
          <button type="button" id="delete-btn" title="Delete this move">Delete</button>
        </div>
      </div>

      <div class="cb-board-shell">
        <div class="cb-player-strip">
          <span class="cb-player-name"><span class="cb-player-piece">♞</span><span id="top-name">Black</span></span>
          <span class="cb-player-meta"><span id="board-turn-indicator"></span><span id="top-elo"></span></span>
        </div>
        <div class="cb-board-frame"><div id="analysis-board"></div></div>
        <div class="cb-player-strip">
          <span class="cb-player-name"><span class="cb-player-piece white">♘</span><span id="bottom-name">White</span></span>
          <span class="cb-player-meta" id="bottom-elo"></span>
        </div>
      </div>

      <div class="cb-move-entry">
        <label for="san-input">Move</label>
        <input class="cb-input" id="san-input" autocomplete="off" spellcheck="false" placeholder="Type SAN, e.g. Nf3" />
        <button type="button" id="play-san-btn" class="cb-button-primary">Enter</button>
        <span class="cb-move-status" id="analysis-status" role="status" aria-live="polite">Play a move, or type one in the move box.</span>
      </div>
    </section>

    <aside class="cb-right-rail" id="cb-right-rail">
      <div class="cb-tabbar" role="tablist">
        <button type="button" class="active" data-tab="notation" role="tab">Notation</button>
        <button type="button" data-tab="book" role="tab">Openings Book</button>
        <button type="button" data-tab="headers" role="tab">Game Data</button>
        <button type="button" data-tab="pgn" role="tab">PGN</button>
      </div>

      <div class="cb-tab-panel active" data-panel="notation">
        <div class="cb-panel-tools">
          <span class="cb-pill" id="analysis-count"></span>
          <button type="button" id="collapse-all-btn">Collapse</button>
          <button type="button" id="expand-all-btn">Expand</button>
        </div>
        <div class="cb-notation" id="analysis-moves"></div>
        <div class="cb-comment-editor">
          <label for="analysis-comment">Comment</label>
          <textarea class="cb-input" id="analysis-comment" rows="3" placeholder="Comment for this move…"></textarea>
        </div>
        <div class="cb-key-help">
          ← → moves · ↑ ↓ variations · 1–9 choose variation · Home/End ends · Ctrl+S save
        </div>
      </div>

      <div class="cb-tab-panel" data-panel="book">
        <div class="cb-book-head">
          <span>Current position</span>
          <span class="cb-pill" id="book-count"></span>
        </div>
        <div class="cb-book" id="book-moves"></div>
        <p class="cb-hint">Statistics are calculated from the games currently loaded in this database window.</p>
      </div>

      <div class="cb-tab-panel" data-panel="headers">
        <div class="cb-header-grid">
          ${Ce.map(e=>`<label>${e}<input class="cb-input" data-header="${e}" maxlength="120" /></label>`).join("")}
        </div>
        <p class="cb-hint">These values are written into the PGN tags when you save.</p>
      </div>

      <div class="cb-tab-panel" data-panel="pgn">
        <div class="cb-panel-tools">
          <button type="button" id="copy-pgn-btn">Copy PGN</button>
          <button type="button" id="save-all-btn">Save all games…</button>
        </div>
        <pre class="cb-pgn" id="pgn-preview"></pre>
        <div class="cb-import-block">
          <label for="paste-pgn">Import PGN text</label>
          <textarea class="cb-input" id="paste-pgn" rows="5" placeholder='[Event "Game"]&#10;&#10;1. e4 e5 2. Nf3 (2. Bc4) 2... Nc6'></textarea>
          <button type="button" id="import-text-btn" class="cb-button-primary">Import PGN</button>
        </div>
      </div>
    </aside>
  </div>

  <div class="cb-drop-overlay" id="drop-overlay" hidden>
    <div><span class="cb-drop-icon">📂</span><strong>Drop PGN or ChessBase files to open</strong><span>.pgn · .cbh + companions · .2cbh</span></div>
  </div>

  <div class="cb-dialog-backdrop" id="cb-dialog" hidden>
    <div class="cb-dialog" role="dialog" aria-modal="true" aria-labelledby="cb-dialog-title">
      <div class="cb-dialog-head"><strong id="cb-dialog-title"></strong><button type="button" id="cb-dialog-close">×</button></div>
      <div class="cb-dialog-body" id="cb-dialog-body"></div>
    </div>
  </div>
`;const a=e=>document.getElementById(e),z=a("analysis-status");function E(e,t=""){T&&clearTimeout(T),z.textContent=e,z.className=`cb-move-status ${t}`.trim()}function p(e,t=""){E(e,t),T=setTimeout(()=>{E("Play a move, or type one in the move box.")},3600)}function L(){i[r]={...i[r],root:l,headers:d}}function R(){L(),x("analysis.games",i.map(e=>({name:e.name,source:e.source,headers:e.headers,tree:U(e.root)}))),x("analysis.tree",U(l)),x("analysis.headers",d)}function N(e){if(!e)return;const t=$("analysis.recent",[]).filter(n=>n!==e);x("analysis.recent",[e,...t].slice(0,8)),se()}function A(e,t){const n=e.headers.White||"White",o=e.headers.Black||"Black";return n!=="White"||o!=="Black"?`${n} – ${o}`:e.name||`Game ${t+1}`}function F(e){return String(e||"game").replace(/[^A-Za-z0-9._ -]+/g,"_").replace(/^_+|_+$/g,"")||"game"}function J(e=i[r]){const t=e.source||e.name||e.headers.Event||"game";return`${F(t)}.pgn`}function Se(e){return!e||!e.uci?null:{from:e.uci.slice(0,2),to:e.uci.slice(2,4)}}function se(){const e=$("analysis.recent",[]);a("recent-list").innerHTML=e.length?e.map(t=>`<button type="button" data-recent="${u(t)}" title="${u(t)}">${u(t)}</button>`).join(""):'<span class="cb-hint">Opened files appear here.</span>'}function oe(){a("game-count").textContent=`${i.length}`,a("game-list").innerHTML=i.map((e,t)=>{const n=te(e.root),o=e.headers.Result&&e.headers.Result!=="*"?`<span class="cb-result">${u(e.headers.Result)}</span>`:"";return`<button type="button" class="cb-game-row${t===r?" active":""}" data-game="${t}" role="option" aria-selected="${t===r}">
      <span class="cb-game-row-top"><strong>${u(A(e,t))}</strong>${o}</span>
      <span class="cb-game-row-meta">${u(e.headers.Event||"")} ${u(e.headers.Date||"")}</span>
      <span class="cb-game-row-foot">${n} move${n===1?"":"s"} · ${u(e.headers.ECO||"—")}</span>
      <span class="cb-game-delete" data-delete-game="${t}" title="Remove game">×</span>
    </button>`}).join(""),a("doc-tabs").innerHTML=i.map((e,t)=>`
    <button type="button" class="cb-doc-tab${t===r?" active":""}" data-game="${t}" title="${u(A(e,t))}">${u(F(e.source||e.name||`Game ${t+1}`))}</button>
  `).join("")}function V(e){return String(e||"").split(" ").slice(0,4).join(" ")}function xe(){const e=V(s.fen),t=new Map,n=c=>{if(V(c.fen)===e)for(const b of c.children){const g=t.get(b.san)||{san:b.san,count:0,white:0,draw:0,black:0};g.count+=1,b.color==="w"?g.white+=1:g.black+=1,t.set(b.san,g)}c.children.forEach(n)};i.forEach(c=>n(c.root));const o=[...t.values()].sort((c,b)=>b.count-c.count);a("book-count").textContent=`${o.length} move${o.length===1?"":"s"}`,a("book-moves").innerHTML=o.length?'<div class="cb-book-row head"><span>Move</span><span>Games</span><span>%</span></div>'+o.map(c=>`
      <button type="button" class="cb-book-row" data-book-san="${u(c.san)}">
        <span>${u(c.san)}</span><span>${c.count}</span><span>${Math.round(c.count/i.length*100)}%</span>
      </button>`).join(""):'<div class="cb-empty">No games in this window continue from the current position.</div>'}function De(){document.querySelectorAll("[data-header]").forEach(e=>{e.value=d[e.dataset.header]||""})}function S(e=!1){a("analysis-moves").innerHTML=fe(l,s,k);const t=te(l);a("analysis-count").textContent=`${t} move${t===1?"":"s"}`,e&&he(a("analysis-moves"),s.id)}function M(){a("pgn-preview").textContent=H(l,d)}function h(e={}){L(),B.setPosition(s.fen,Se(s)),oe(),S(!!e.focus),xe(),De(),M(),a("analysis-comment").value=s.comment||"",a("game-title").textContent=A(i[r],r),a("game-result").textContent=d.Result&&d.Result!=="*"?d.Result:"";const t=new Y(s.fen).turn()==="w";a("top-name").textContent=d.Black||"Black",a("bottom-name").textContent=d.White||"White",a("top-elo").textContent=d.BlackElo?`${d.BlackElo}`:"",a("bottom-elo").textContent=d.WhiteElo?`${d.WhiteElo}`:"",a("board-turn-indicator").textContent=t?"White to move":"Black to move",a("promote-btn").disabled=!s.parent,a("delete-btn").disabled=!s.parent,R()}function v(e,t=!1){s=e||l,h({focus:t})}function D(e){document.querySelectorAll(".cb-tabbar [data-tab]").forEach(t=>{t.classList.toggle("active",t.dataset.tab===e)}),document.querySelectorAll(".cb-tab-panel").forEach(t=>{t.classList.toggle("active",t.dataset.panel===e)})}function Pe(e){const t=`${e.from}${e.to}${e.promotion||""}`,n=s.children.find(o=>o.uci===t);if(n)v(n,!0),p("Jumped to that move in the tree.");else{const o=!!(s.parent||s.children.length),c=ue(s,t);if(!c)return!1;s=c,p(o?`Saved ${e.san} as a variation.`:`Added ${e.san} to the main line.`,"good"),h({focus:!0})}return!0}function _(e){const t=String(e||"").trim().replace(/^\d+\s*\.\.\.?\s*/,"").replace(/^\d+\.\s*/,"");if(!t)return!1;const n=s.children.find(c=>c.san===t);if(n)return v(n,!0),p(`Jumped to ${n.san}.`),!0;const o=ye(s,t);return o?(p(`Added ${o.san}.`,"good"),s=o,h({focus:!0}),!0):(p(`"${t}" is not legal from this position.`,"bad"),!1)}function ie(e){i[e]&&(L(),r=e,l=i[e].root,d=i[e].headers,s=l,k=new Set,h())}function O(e,t=""){if(!e.length)return;L();const n=e.map((o,c)=>C(e.length>1?`${t||"Game"} ${c+1}`:t||"Imported game",o.headers,o.root,t));i.push(...n),r=i.length-n.length,l=i[r].root,d=i[r].headers,s=l,k=new Set,h()}async function Be(e){const t=await Ee(e),n=Z(t);return O(n.games,e.name),N(e.name),n}async function le(e){var b,g;const t=ge(e);if(!t.length)return;const n=t.filter(f=>q(f)==="pgn"||f.type==="text/plain"),o=t.filter(f=>$e.has(q(f)));let c=0;for(const f of n)try{const y=await Be(f);c+=y.count}catch(y){p(y.message||`Could not open ${f.name}.`,"bad")}if(o.length)try{const{readCbhDatabase:f}=await de(async()=>{const{readCbhDatabase:re}=await import("./cbh-DLSL-sRl.js");return{readCbhDatabase:re}},__vite__mapDeps([0,1,2]),import.meta.url),y=await f(t);O(y.games||[],y.name||K(o[0])),c+=((b=y.games)==null?void 0:b.length)||0,N(y.name||K(o[0])),(g=y.warnings)!=null&&g.length&&console.warn("CBH warnings:",y.warnings)}catch(f){p(f.message||"Could not read that ChessBase database.","bad")}c?E(`Opened ${c} game${c===1?"":"s"}.`,"good"):!n.length&&!o.length&&E("Choose a .pgn file or a complete CBH file set.","bad")}async function ce(){const e=H(l,d),t=await ae(e,J());t.cancelled||(t.name&&(i[r].name=t.name),N(t.name||J()),h(),p(t.downloaded?`Downloaded ${t.name}.`:`Saved ${t.name}.`,"good"))}async function Te(){const e=await ae(ke(i),`${F(d.Event||"games")}-database.pgn`);e.cancelled||(N(e.name),p(`Exported ${i.length} games to ${e.name}.`,"good"))}async function Ae(){const e=await ee(H(l,d));p(e?"PGN copied to the clipboard.":"Clipboard is unavailable here.",e?"good":"bad")}function W(e,t,n){a("cb-dialog-title").textContent=e,a("cb-dialog-body").innerHTML=t,a("cb-dialog").hidden=!1,n==null||n()}function w(){a("cb-dialog").hidden=!0,a("cb-dialog-body").innerHTML=""}function Ge(){W("Load position",`
    <label>FEN<input class="cb-input" id="dialog-fen" value="${u(s.fen)}" /></label>
    <div class="cb-dialog-actions"><button type="button" id="dialog-fen-cancel">Cancel</button><button type="button" id="dialog-fen-apply" class="cb-button-primary">Load FEN</button></div>
  `,()=>{a("dialog-fen-cancel").addEventListener("click",w),a("dialog-fen-apply").addEventListener("click",()=>{try{const e=new Y(a("dialog-fen").value.trim()||void 0).fen();l=ne(e),s=l,k=new Set,w(),h(),p("Position loaded.","good")}catch{p("That FEN is not valid.","bad")}})})}function X(e,t){W(e,`<div class="cb-dialog-copy">${t}</div><div class="cb-dialog-actions"><button type="button" id="dialog-ok" class="cb-button-primary">Close</button></div>`,()=>{a("dialog-ok").addEventListener("click",w)})}function He(){const e=$("analysis.recent",[]),t=e.length?e.map(n=>`<div>• ${u(n)}</div>`).join(""):"<div>No files have been opened yet.</div>";W("Recent files",`<div class="cb-dialog-copy">${t}</div><div class="cb-dialog-actions"><button type="button" id="dialog-ok" class="cb-button-primary">Close</button></div>`,()=>{a("dialog-ok").addEventListener("click",w)})}function m(e){switch(e){case"new":{L(),i.push(C(`New game ${i.length+1}`)),r=i.length-1,l=i[r].root,d=i[r].headers,s=l,k=new Set,h(),p("New game created.","good");break}case"open":a("open-file").click();break;case"save":ce();break;case"save-all":Te();break;case"copy-pgn":case"copy-game":Ae();break;case"copy-fen":ee(s.fen).then(t=>p(t?"FEN copied.":"Clipboard unavailable.",t?"good":"bad"));break;case"flip":B.flip();break;case"promote":s.parent&&(me(s),h({focus:!0}),p("Move promoted to the main line.","good"));break;case"delete-move":if(s.parent){const t=ve(s);v(t,!0),p("Move deleted.")}break;case"first":v(l,!0);break;case"previous":v(s.parent||l,!0);break;case"next":v(s.children[0]||s,!0);break;case"last":v(G(l),!0);break;case"enter-move":D("notation"),a("san-input").focus();break;case"load-fen":Ge();break;case"recent":He();break;case"toggle-games":a("cb-workspace").classList.toggle("hide-games");break;case"toggle-book":D("book");break;case"toggle-notation":a("cb-workspace").classList.toggle("wide-notation"),D("notation");break;case"shortcuts":X("Keyboard shortcuts",`
        <div><strong>← / →</strong> previous / next move</div>
        <div><strong>↑ / ↓</strong> previous / next variation</div>
        <div><strong>1–9</strong> choose a variation at this fork</div>
        <div><strong>Home / End</strong> first / last position</div>
        <div><strong>Ctrl+N / Ctrl+O / Ctrl+S</strong> new / open / save PGN</div>
        <div><strong>Delete</strong> remove the current move</div>
      `);break;case"about":X("About ChessCraft","<div>ChessCraft is a ChessBase-inspired database and notation workspace. It reads multi-game PGN files and classic ChessBase CBH databases directly in the browser.</div>");break}}B=new be(a("analysis-board"),{fen:s.fen,onMove:Pe});se();h();a("new-game-btn").addEventListener("click",()=>m("new"));a("open-btn").addEventListener("click",()=>m("open"));a("save-btn").addEventListener("click",()=>m("save"));a("open-file").addEventListener("change",e=>{le(e.target.files),e.target.value=""});a("game-list").addEventListener("click",e=>{const t=e.target.closest("[data-delete-game]");if(t){e.stopPropagation();const o=Number(t.dataset.deleteGame);if(i.length===1||!window.confirm("Remove this game from the database window?"))return;i.splice(o,1),r=Math.min(r,i.length-1),l=i[r].root,d=i[r].headers,s=l,h();return}const n=e.target.closest("[data-game]");n&&ie(Number(n.dataset.game))});a("doc-tabs").addEventListener("click",e=>{const t=e.target.closest("[data-game]");t&&ie(Number(t.dataset.game))});a("recent-list").addEventListener("click",e=>{const t=e.target.closest("[data-recent]");t&&E(`Recent file: ${t.dataset.recent}. Use Open to load it again.`)});a("analysis-moves").addEventListener("click",e=>{const t=e.target.closest("[data-toggle]");if(t){const o=t.dataset.toggle;k.has(o)?k.delete(o):k.add(o),S(!0);return}const n=e.target.closest("[data-node]");if(n){const o=pe(l,n.dataset.node);o&&v(o,!0)}});a("book-moves").addEventListener("click",e=>{const t=e.target.closest("[data-book-san]");t&&_(t.dataset.bookSan)});document.querySelectorAll("[data-tab]").forEach(e=>{e.addEventListener("click",()=>D(e.dataset.tab))});document.querySelectorAll("[data-header]").forEach(e=>{e.addEventListener("input",()=>{d[e.dataset.header]=e.value,document.querySelectorAll("[data-header]").forEach(t=>{t!==e&&t.dataset.header===e.dataset.header&&(t.value=e.value)}),oe(),M(),R()})});a("analysis-comment").addEventListener("input",e=>{s.comment=e.target.value,S(),M(),R()});a("first-btn").addEventListener("click",()=>v(l,!0));a("prev-btn").addEventListener("click",()=>v(s.parent||l,!0));a("next-btn").addEventListener("click",()=>v(s.children[0]||s,!0));a("last-btn").addEventListener("click",()=>v(G(l),!0));a("flip-btn").addEventListener("click",()=>B.flip());a("copy-fen-btn").addEventListener("click",()=>m("copy-fen"));a("promote-btn").addEventListener("click",()=>m("promote"));a("delete-btn").addEventListener("click",()=>m("delete-move"));a("collapse-all-btn").addEventListener("click",()=>{const e=t=>{t.children.length>1&&k.add(t.id),t.children.forEach(e)};e(l),S(!0)});a("expand-all-btn").addEventListener("click",()=>{k.clear(),S(!0)});a("copy-pgn-btn").addEventListener("click",()=>m("copy-pgn"));a("save-all-btn").addEventListener("click",()=>m("save-all"));a("play-san-btn").addEventListener("click",()=>{_(a("san-input").value)&&(a("san-input").value="")});a("san-input").addEventListener("keydown",e=>{e.key==="Enter"&&(e.preventDefault(),_(e.target.value)&&(e.target.value=""))});a("import-text-btn").addEventListener("click",()=>{try{const e=Z(a("paste-pgn").value);O(e.games,"Pasted PGN"),N("Pasted PGN"),E(`Imported ${e.count} game${e.count===1?"":"s"}.`,"good")}catch(e){E(e.message||"Could not import that PGN.","bad")}});a("cb-dialog-close").addEventListener("click",w);a("cb-dialog").addEventListener("click",e=>{e.target===a("cb-dialog")&&w()});const P=a("cb-workspace");P.addEventListener("dragover",e=>{e.preventDefault(),a("drop-overlay").hidden=!1});P.addEventListener("dragleave",e=>{P.contains(e.relatedTarget)||(a("drop-overlay").hidden=!0)});P.addEventListener("drop",e=>{e.preventDefault(),a("drop-overlay").hidden=!0,le(e.dataTransfer.files)});window.addEventListener("chesscraft:command",e=>m(e.detail));document.addEventListener("keydown",e=>{var o,c;if(e.key==="Escape"&&!a("cb-dialog").hidden){w();return}if(e.ctrlKey||e.metaKey){const b=e.key.toLowerCase();if(b==="n"){e.preventDefault(),m("new");return}if(b==="o"){e.preventDefault(),m("open");return}if(b==="s"){e.preventDefault(),ce();return}return}const t=(o=document.activeElement)==null?void 0:o.tagName;if(["INPUT","TEXTAREA","SELECT"].includes(t)||(c=document.activeElement)!=null&&c.isContentEditable)return;let n=null;switch(e.key){case"ArrowLeft":n=s.parent||l;break;case"ArrowRight":n=s.children[0]||s;break;case"ArrowUp":n=j(s)||j(s.parent)||s;break;case"ArrowDown":n=I(s)||I(s.parent)||s;break;case"Home":n=l;break;case"End":n=G(l);break;case"Delete":s.parent&&(e.preventDefault(),m("delete-move"));return;default:if(/^[1-9]$/.test(e.key)){const b=Number(e.key)-1,g=s.parent||(l.children.length>1?l:null);g&&g.children[b]&&(n=g.children[b])}break}n&&(e.preventDefault(),v(n,!0))});
