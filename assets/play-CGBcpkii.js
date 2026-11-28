import"./main-DRTJFZhE.js";import{C,r as F,a as G,w as j}from"./storage-DiYrGQzg.js";const M={p:100,n:320,b:330,r:500,q:900,k:0},S=[0,4,8,12,12,8,4,0];function R(e){if(e.isCheckmate())return-1e5;if(e.isDraw())return 0;let t=0,s=0;for(const r of e.board())for(const l of r){if(!l)continue;const v=l.color==="w"?1:-1,b=l.square.charCodeAt(0)-97,H=Number(l.square[1])-1,O=S[b]*S[H]/12;t+=v*(M[l.type]+O)}return s=e.moves().length,t+=(e.turn()==="w"?1:-1)*s*2,e.turn()==="w"?t:-t}function P(e){return e.moves({verbose:!0}).sort((t,s)=>{const r=t.captured?M[t.captured]:0;return(s.captured?M[s.captured]:0)+(s.promotion?800:0)-r-(t.promotion?800:0)})}function W(e,t,s,r){if(t===0||e.isGameOver())return R(e);let l=-1/0;for(const v of P(e)){e.move(v);const b=-W(e,t-1,-r,-s);if(e.undo(),b>l&&(l=b),l>s&&(s=l),s>=r)break}return l}function _(e){const t=new C(e),s=P(t);if(!s.length)return null;let r=null,l=-1/0;for(const v of s){t.move(v);const b=-W(t,1,-1/0,1/0)+Math.random()*8;t.undo(),b>l&&(l=b,r=v)}return r?{from:r.from,to:r.to,promotion:r.promotion||"q"}:null}const U={p:"♟",r:"♜",n:"♞",b:"♝",q:"♛",k:"♚"},h=300,V="chesscraft-anonymous-duel";let n=F("play.mode","friend"),o=new C,i=null,c="w",a=null,u=Y(),f=null,w=!1,N=null,$=null,p=!1,m={w:h,b:h},T=Date.now();document.getElementById("play").innerHTML=`
  <div class="section-head">
    <div>
      <p class="eyebrow">No account needed</p>
      <h1>Play</h1>
      <p>A board, a clock and a few ways to find an opponent.</p>
    </div>
    <span class="pill pill-accent">5 + 0</span>
  </div>

  <div class="workspace workspace-two play-layout">
    <div class="board-column">
      <div class="player-strip top" id="top-player">
        <span class="player-name"><span class="player-dot"></span><span id="top-name">Opponent</span></span>
        <span class="clock" id="top-clock">5:00</span>
      </div>
      <div class="board-frame"><div id="play-board"></div></div>
      <div class="player-strip bottom" id="bottom-player">
        <span class="player-name"><span class="player-dot"></span><span id="bottom-name">You</span></span>
        <span class="clock" id="bottom-clock">5:00</span>
      </div>
      <div class="player-strip" style="border:1px solid var(--line); border-radius: var(--radius-md); margin-top: 10px">
        <span id="play-status">Choose a way to play.</span>
      </div>
      <div class="row wrap" style="margin-top: 10px">
        <button class="btn btn-small" type="button" id="new-game-btn">New game</button>
        <button class="btn btn-small" type="button" id="flip-btn">Flip board</button>
        <button class="btn btn-small" type="button" id="resign-btn">Resign</button>
      </div>
      <div class="captured-list" id="captured" aria-label="Captured pieces" style="margin-top: 10px"></div>
    </div>

    <aside class="stack">
      <section class="panel">
        <div class="panel-head"><h2>Choose a game</h2></div>
        <div class="panel-body tight">
          <div class="mode-grid" id="mode-grid">
            <label class="mode-option${n==="friend"?" active":""}">
              <input type="radio" name="mode" value="friend" ${n==="friend"?"checked":""} />
              <span><strong>Play a friend</strong><span>Take turns on this device, with a shared clock.</span></span>
            </label>
            <label class="mode-option${n==="duel"?" active":""}">
              <input type="radio" name="mode" value="duel" ${n==="duel"?"checked":""} />
              <span><strong>Anonymous duel</strong><span>Open this page in a second tab, then pair up. No account or server.</span></span>
            </label>
            <label class="mode-option${n==="computer"?" active":""}">
              <input type="radio" name="mode" value="computer" ${n==="computer"?"checked":""} />
              <span><strong>Play the computer</strong><span>A quick local opponent for a warm-up.</span></span>
            </label>
          </div>
          <button class="btn btn-primary" type="button" id="find-btn" style="margin-top: 10px; width: 100%" ${n==="duel"?"":"hidden"}>Find another tab<span class="search-dots"></span></button>
        </div>
      </section>

      <section class="panel">
        <div class="panel-head"><h2>Move list</h2><span class="pill" id="ply-count">0 moves</span></div>
        <div class="panel-body tight"><div class="moves" id="play-moves"></div></div>
      </section>

      <section class="panel">
        <div class="panel-head"><h3>How the duel works</h3></div>
        <div class="panel-body">
          <p class="small">Two tabs on this browser announce themselves privately. The first pair is connected, and moves are passed directly between them. Nothing is uploaded.</p>
          <p class="small muted">If nobody joins, the computer or a friend beside you is always available.</p>
        </div>
      </section>
    </aside>
  </div>
`;function Y(){return Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4)}function d(e){document.getElementById("play-status").textContent=e}function A(e){const t=Math.max(0,Math.ceil(e));return`${Math.floor(t/60)}:${String(t%60).padStart(2,"0")}`}function y(){const e=i&&i.orientation==="black"?"b":"w",t=document.getElementById("top-clock"),s=document.getElementById("bottom-clock");t.textContent=A(m[e]),s.textContent=A(m[e==="w"?"b":"w"]),t.classList.toggle("low",m[e]<30),s.classList.toggle("low",m[e==="w"?"b":"w"]<30)}function I(){const e=i.orientation==="black"?"b":"w",t=e==="w"?"b":"w",s=r=>n==="duel"?a?r===c?"You":"Anonymous":r===c?"You":"Waiting…":n==="computer"?r===c?"You":"Computer":r==="w"?"White":"Black";document.getElementById("top-name").textContent=s(e),document.getElementById("bottom-name").textContent=s(t),document.getElementById("top-player").classList.toggle("active",!p&&o.turn()===e),document.getElementById("bottom-player").classList.toggle("active",!p&&o.turn()===t)}function g(){const e=o.history({verbose:!0}),t={w:[],b:[]};for(const l of e)l.captured&&t[l.color].push(U[l.captured]);const s=t.w.join(""),r=t.b.join("");document.getElementById("captured").innerHTML=`<span class="pill" title="Pieces taken by White">${s||"—"}</span>
     <span class="pill" title="Pieces taken by Black">${r||"—"}</span>`}function k(){const e=o.history();document.getElementById("ply-count").textContent=`${e.length} move${e.length===1?"":"s"}`;const t=[];for(let s=0;s<e.length;s+=2)t.push(`<div class="move-row"><span class="move-num">${Math.floor(s/2)+1}.</span>
      <span class="move">${e[s]||""}</span><span class="move">${e[s+1]||""}</span></div>`);document.getElementById("play-moves").innerHTML=t.length?t.join(""):'<div class="empty-state">The game starts with White.</div>'}function E(){if(o.isCheckmate()){p=!0,i.setInteractive(!1);const e=o.turn()==="w"?"Black":"White";return d(`Checkmate — ${e} wins.`),!0}return o.isDraw()?(p=!0,i.setInteractive(!1),d(o.isStalemate()?"Stalemate — drawn.":"Draw."),!0):!1}function z(){return p?!1:n==="friend"?!0:o.turn()===c}function L(){i.setInteractive(z(),n==="friend"?null:c),I()}function q(){n!=="computer"||p||o.turn()===c||(i.setInteractive(!1),clearTimeout($),$=setTimeout(()=>{const e=_(o.fen());if(!e){E();return}const t=o.move(e);i.setPosition(o.fen(),{from:t.from,to:t.to}),k(),g(),I(),y(),E()||(i.setInteractive(!0,c),d("Computer moved. Your turn."))},420))}function J(e){return E()||(n==="duel"&&a?(f.postMessage({type:"move",id:u,to:a,move:{from:e.from,to:e.to,promotion:e.promotion||"q"},before:o.history({verbose:!0}).slice(-1)[0]?o.history({verbose:!0}).slice(-1)[0].before:new C().fen()}),d("Move sent. Waiting for the other player…"),i.setInteractive(!1)):n==="computer"?(d("Computer is thinking…"),q()):d(`${e.san} played.`)),k(),g(),I(),y(),!0}function B(e=!1){clearTimeout($),o=new C,p=!1,m={w:h,b:h},T=Date.now(),n==="duel"&&a&&(c=u<a?"w":"b"),i.setPosition(o.fen()),i.orientation!==(c==="b"?"black":"white")&&i.flip(),L(),k(),g(),y(),n==="friend"&&d("Play a friend — White begins."),n==="computer"&&d(c==="w"?"You are White. Make the first move.":"Computer opens. Watch the board."),n==="duel"&&(d(a?`Paired as ${c==="w"?"White":"Black"}.`:"Open a second tab and choose Find another tab."),a&&e&&c==="w"&&f.postMessage({type:"new",id:u,to:a})),n==="computer"&&c==="b"&&q()}function D(){return f||typeof BroadcastChannel>"u"||(f=new BroadcastChannel(V),f.onmessage=e=>K(e.data)),f}function x(e){a||(a=e,w=!1,clearTimeout(N),document.getElementById("find-btn").disabled=!1,document.getElementById("find-btn").textContent="Find another tab",c=u<a?"w":"b",B(!1),c==="w"&&f.postMessage({type:"start",id:u,to:a,fen:o.fen()}),d(`Anonymous opponent found — you are ${c==="w"?"White":"Black"}.`))}function K(e){if(!(!e||e.id===u)){if(e.type==="seek"&&w&&!a){D().postMessage({type:"accept",id:u,to:e.id}),x(e.id);return}if(e.type==="accept"&&e.to===u&&w&&!a){x(e.id);return}if(e.to===u){if(e.type==="start"||e.type==="new"){a=e.id,c=u<a?"w":"b",o=new C(e.fen||void 0),p=!1,m={w:h,b:h},i.setPosition(o.fen()),L(),k(),g(),y(),d(e.type==="new"?"A new game was started.":`Anonymous opponent found — you are ${c==="w"?"White":"Black"}.`);return}if(e.type==="move"&&e.move){try{e.before&&o.fen()!==e.before&&o.load(e.before);const t=o.move(e.move);i.setPosition(o.fen(),{from:t.from,to:t.to}),k(),g(),I(),y(),E()||(L(),d(`${t.san} received. Your turn.`))}catch{d("The incoming move did not fit this position.")}return}e.type==="resign"&&(p=!0,i.setInteractive(!1),d("Your opponent resigned. You win."))}}}function Q(){if(n==="duel"){if(!D()){d("This browser does not support private tab-to-tab play.");return}w=!0,a=null,u=Y(),d("Looking for another open tab"),f.postMessage({type:"seek",id:u}),N=setTimeout(()=>{a||(w=!1,d("No second tab answered. Open this page again in another tab, or choose the computer."),document.getElementById("find-btn").disabled=!1)},15e3)}}function X(e){n=e,j("play.mode",n),document.querySelectorAll(".mode-option").forEach(t=>{t.classList.toggle("active",t.querySelector("input").value===n)}),document.getElementById("find-btn").hidden=n!=="duel",n!=="duel"&&(w=!1,a=null,c="w"),B(n==="duel")}i=new G(document.getElementById("play-board"),{fen:o.fen(),onMove:J});document.querySelectorAll('input[name="mode"]').forEach(e=>{e.addEventListener("change",()=>X(e.value))});document.getElementById("find-btn").addEventListener("click",()=>{const e=document.getElementById("find-btn");e.disabled=!0,e.firstChild.textContent="Searching",Q(),setTimeout(()=>{e.firstChild&&(e.firstChild.textContent="Find another tab")},15e3)});document.getElementById("new-game-btn").addEventListener("click",()=>B(!0));document.getElementById("flip-btn").addEventListener("click",()=>{i.flip(),I(),y()});document.getElementById("resign-btn").addEventListener("click",()=>{p=!0,i.setInteractive(!1),d(n==="duel"?"You resigned.":"Game over — you resigned."),n==="duel"&&a&&f.postMessage({type:"resign",id:u,to:a})});setInterval(()=>{const e=Date.now(),t=(e-T)/1e3;T=e,!(p||n==="duel"&&!a)&&(m[o.turn()]-=t,m[o.turn()]<=0&&(m[o.turn()]=0,p=!0,i.setInteractive(!1),d(`${o.turn()==="w"?"White":"Black"} ran out of time.`)),y())},250);B(!1);
