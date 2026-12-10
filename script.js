/* =====================================================================
   Chessly: full-rules chess (castling, en passant, promotion, check,
   checkmate, stalemate, 50-move, repetition, insufficient material)
   with a small computer opponent (3 levels). Runs entirely in the browser.
   ===================================================================== */
var START="rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",FILES="abcdefgh";
var KN=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]],KG=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]],DG=[[-1,-1],[-1,1],[1,-1],[1,1]],OR=[[-1,0],[1,0],[0,-1],[0,1]];
var VAL={P:100,N:320,B:330,R:500,Q:900,K:0},MATE=100000;
function fromFen(f){var p=f.split(" "),b=[];p[0].split("/").forEach(function(row){for(var i=0;i<row.length;i++){var ch=row[i];if(/\d/.test(ch)){for(var k=0;k<+ch;k++)b.push("")}else b.push(ch)}});
  var cs=p[2]||"-";return {b:b,t:p[1]==="b"?-1:1,c:{K:cs.indexOf("K")>-1,Q:cs.indexOf("Q")>-1,k:cs.indexOf("k")>-1,q:cs.indexOf("q")>-1},ep:(p[3]&&p[3]!=="-")?(8-+p[3][1])*8+(p[3].charCodeAt(0)-97):-1,hm:+p[4]||0,fm:+p[5]||1}}
function col(p){return p===""?0:(p<"a"?1:-1)}
function sqn(i){return FILES[i&7]+(8-(i>>3))}
function ok(r,c){return r>=0&&r<8&&c>=0&&c<8}
function attacked(b,sq,by){
  var r=sq>>3,c=sq&7,i,rr,cc,p,pr=by===1?r+1:r-1,pc=by===1?"P":"p",n=by===1?"N":"n",k=by===1?"K":"k",q=by===1?"Q":"q",bs=by===1?"B":"b",rk=by===1?"R":"r";
  if(pr>=0&&pr<8){if(c>0&&b[pr*8+c-1]===pc)return true;if(c<7&&b[pr*8+c+1]===pc)return true}
  for(i=0;i<8;i++){rr=r+KN[i][0];cc=c+KN[i][1];if(ok(rr,cc)&&b[rr*8+cc]===n)return true}
  for(i=0;i<8;i++){rr=r+KG[i][0];cc=c+KG[i][1];if(ok(rr,cc)&&b[rr*8+cc]===k)return true}
  for(i=0;i<4;i++){rr=r+DG[i][0];cc=c+DG[i][1];while(ok(rr,cc)){p=b[rr*8+cc];if(p){if(p===bs||p===q)return true;break}rr+=DG[i][0];cc+=DG[i][1]}}
  for(i=0;i<4;i++){rr=r+OR[i][0];cc=c+OR[i][1];while(ok(rr,cc)){p=b[rr*8+cc];if(p){if(p===rk||p===q)return true;break}rr+=OR[i][0];cc+=OR[i][1]}}
  return false;
}
function mk(f,t,p,x,pr,ep,ca){return {f:f,t:t,p:p,x:x||"",pr:pr||"",ep:!!ep,ca:ca||""}}
function gen(S){
  var b=S.b,t=S.t,ms=[],i,j,p,u,r,c,d,k,rr,cc,add=function(f,to,pc,x,pr,ep){ms.push(mk(f,to,pc,x,pr,ep))};
  var addP=function(f,to,pc,x,pr,ep,ca){if(pr)["Q","R","B","N"].forEach(function(z){ms.push(mk(f,to,pc,x,z,false))});else ms.push(mk(f,to,pc,x,"",ep))};
  for(i=0;i<64;i++){p=b[i];if(!p||col(p)!==t)continue;u=p.toUpperCase();r=i>>3;c=i&7;
    if(u==="P"){d=t===1?-1:1;var sr=t===1?6:1,prr=t===1?0:7,r1=r+d;
      if(r1>=0&&r1<8){
        if(!b[r1*8+c]){addP(i,r1*8+c,p,"",r1===prr);if(r===sr&&!b[(r+2*d)*8+c])add(i,(r+2*d)*8+c,p)}
        for(k=-1;k<=1;k+=2){cc=c+k;if(cc<0||cc>7)continue;j=r1*8+cc;
          if(b[j]&&col(b[j])===-t)addP(i,j,p,b[j],r1===prr);else if(j===S.ep)add(i,j,p,t===1?"p":"P","",true)}}
    }else if(u==="N"||u==="K"){var o=u==="N"?KN:KG;
      for(k=0;k<8;k++){rr=r+o[k][0];cc=c+o[k][1];if(!ok(rr,cc))continue;j=rr*8+cc;if(!b[j]||col(b[j])===-t)add(i,j,p,b[j])}
      if(u==="K"){var home=t===1?60:4;
        if(i===home&&!attacked(b,home,-t)){
          if((t===1?S.c.K:S.c.k)&&!b[home+1]&&!b[home+2]&&b[home+3]===(t===1?"R":"r")&&!attacked(b,home+1,-t)&&!attacked(b,home+2,-t))ms.push(mk(i,home+2,p,"","",false,"K"));
          if((t===1?S.c.Q:S.c.q)&&!b[home-1]&&!b[home-2]&&!b[home-3]&&b[home-4]===(t===1?"R":"r")&&!attacked(b,home-1,-t)&&!attacked(b,home-2,-t))ms.push(mk(i,home-2,p,"","",false,"Q"))}}
    }else{var dirs=u==="B"?DG:u==="R"?OR:DG.concat(OR);
      for(k=0;k<dirs.length;k++){rr=r+dirs[k][0];cc=c+dirs[k][1];while(ok(rr,cc)){j=rr*8+cc;if(!b[j])add(i,j,p);else{if(col(b[j])===-t)add(i,j,p,b[j]);break}rr+=dirs[k][0];cc+=dirs[k][1]}}}
  }
  return ms;
}
function make(S,m){
  var b=S.b.slice(),t=S.t,p=m.p,to=m.t,u=p.toUpperCase();b[m.f]="";
  if(m.ep)b[to+(t===1?8:-8)]="";
  b[to]=m.pr?(t===1?m.pr:m.pr.toLowerCase()):p;
  if(m.ca==="K"){b[t===1?63:7]="";b[t===1?61:5]=t===1?"R":"r"}
  if(m.ca==="Q"){b[t===1?56:0]="";b[t===1?59:3]=t===1?"R":"r"}
  var c={K:S.c.K,Q:S.c.Q,k:S.c.k,q:S.c.q};
  if(p==="K"){c.K=c.Q=false}if(p==="k"){c.k=c.q=false}
  if(m.f===63||to===63)c.K=false;if(m.f===56||to===56)c.Q=false;if(m.f===7||to===7)c.k=false;if(m.f===0||to===0)c.q=false;
  return {b:b,t:-t,c:c,ep:(u==="P"&&Math.abs(to-m.f)===16)?(m.f+to)/2:-1,hm:(u==="P"||m.x)?0:S.hm+1,fm:S.fm+(t===-1?1:0)};
}
function kingSq(b,t){return b.indexOf(t===1?"K":"k")}
function inCheck(S){return attacked(S.b,kingSq(S.b,S.t),-S.t)}
function legal(S){var ms=gen(S),out=[],t=S.t,kc=t===1?"K":"k";for(var i=0;i<ms.length;i++){var s2=make(S,ms[i]);if(!attacked(s2.b,s2.b.indexOf(kc),-t))out.push(ms[i])}return out}
function perft(S,d){if(d===0)return 1;var ms=legal(S),n=0;if(d===1)return ms.length;for(var i=0;i<ms.length;i++)n+=perft(make(S,ms[i]),d-1);return n}
function key(S){return S.b.join("|")+S.t+(S.c.K?"K":"")+(S.c.Q?"Q":"")+(S.c.k?"k":"")+(S.c.q?"q":"")+S.ep}
function san(S,m,ms){
  var u=m.p.toUpperCase(),s;
  if(m.ca)s=m.ca==="K"?"O-O":"O-O-O";
  else{var to=sqn(m.t);
    if(u==="P"){s=m.x?FILES[m.f&7]+"x"+to:to;if(m.pr)s+="="+m.pr}
    else{s=u;var oth=ms.filter(function(o){return o.f!==m.f&&o.p===m.p&&o.t===m.t});
      if(oth.length){var sf=oth.some(function(o){return (o.f&7)===(m.f&7)}),sr=oth.some(function(o){return (o.f>>3)===(m.f>>3)});if(!sf)s+=FILES[m.f&7];else if(!sr)s+=8-(m.f>>3);else s+=sqn(m.f)}
      if(m.x)s+="x";s+=to}}
  var n=make(S,m);if(inCheck(n))s+=legal(n).length?"+":"#";return s;
}
function insufficient(b){
  var ps=[];for(var i=0;i<64;i++)if(b[i]&&b[i].toUpperCase()!=="K")ps.push(i);
  if(!ps.length)return true;
  if(ps.length===1)return /[NBnb]/.test(b[ps[0]]);
  if(ps.every(function(i){return /[Bb]/.test(b[i])})){var cl=ps.map(function(i){return ((i>>3)+(i&7))%2});return cl.every(function(x){return x===cl[0]})}
  return false;
}
/* ---------- computer ---------- */
function evalS(S){
  var b=S.b,s=0;for(var i=0;i<64;i++){var p=b[i];if(!p)continue;var u=p.toUpperCase(),c=p<"a"?1:-1,r=i>>3,f=i&7,rel=c===1?7-r:r,cen=7-Math.abs(r-3.5)-Math.abs(f-3.5)-0,v=VAL[u];
    cen=7-(Math.abs(r-3.5)+Math.abs(f-3.5));
    if(u==="P")v+=rel*7+cen*2;else if(u==="N")v+=cen*9;else if(u==="B")v+=cen*5;else if(u==="R")v+=rel===6?15:0;else if(u==="Q")v+=cen*2;else v+=rel===0?15:-cen*6;
    s+=c*v}
  return S.t*s;
}
var nodes=0,deadline=0,aborted=false,QD=4;
function order(ms){ms.sort(function(a,b){return sc(b)-sc(a)});function sc(m){return (m.x?10*VAL[m.x.toUpperCase()]-VAL[m.p.toUpperCase()]/10:0)+(m.pr?800:0)}}
function qs(S,a,b,d){
  var st=evalS(S);if(d===0||st>=b)return Math.min(st,b);if(st>a)a=st;
  var ms=legal(S).filter(function(m){return m.x||m.pr});order(ms);
  for(var i=0;i<ms.length;i++){var s=-qs(make(S,ms[i]),-b,-a,d-1);if(s>=b)return b;if(s>a)a=s}
  return a;
}
function nega(S,d,a,b,ply){
  if((++nodes&1023)===0&&Date.now()>deadline)aborted=true;if(aborted)return 0;
  if(S.hm>=100)return 0;var ms=legal(S);if(!ms.length)return inCheck(S)?-MATE+ply:0;
  if(d===0)return QD?qs(S,a,b,QD):evalS(S);
  order(ms);var best=-Infinity;
  for(var i=0;i<ms.length;i++){var s=-nega(make(S,ms[i]),d-1,-b,-a,ply+1);if(aborted)return 0;if(s>best)best=s;if(s>a)a=s;if(a>=b)break}
  return best;
}
function bestMove(S,level){
  var moves=legal(S);if(!moves.length)return null;
  if(level===1&&Math.random()<.3)return moves[Math.floor(Math.random()*moves.length)];
  var maxD=level===1?1:level===2?2:3,best=moves[0];QD=level>=2?4:0;deadline=Date.now()+(level===3?2400:900);aborted=false;nodes=0;
  for(var d=1;d<=maxD;d++){
    order(moves);var bm=null,ba=-Infinity;
    for(var i=0;i<moves.length;i++){var s=-nega(make(S,moves[i]),d-1,-Infinity,Infinity,1)+Math.random()*(level===1?40:5);if(aborted)break;if(s>ba){ba=s;bm=moves[i]}}
    if(aborted)break;best=bm;if(ba>MATE-100)break;
  }
  return best;
}
/* ===== UI ===== */
var GL={K:"♚",Q:"♛",R:"♜",B:"♝",N:"♞",P:"♟\uFE0E"};
var $=function(i){return document.getElementById(i)};
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function say(m){var t=$("toast");t.textContent=m;t.hidden=false;clearTimeout(say.t);say.t=setTimeout(function(){t.hidden=true},2200)}
var G={S:null,hist:[],keys:[],legal:[],mode:"cpu",me:1,level:2,flip:false,over:false,thinking:false,tok:0,last:null,sel:-1,hint:null,theme:"classic"};
function pcs(i){return G.S.b[i]}
function persist(){try{localStorage.setItem("chessly_v1",JSON.stringify({mode:G.mode,me:G.me,level:G.level,flip:G.flip,theme:G.theme,moves:G.hist.map(function(h){return [h.m.f,h.m.t,h.m.pr]})}))}catch(e){}}
function newGame(o){
  G.tok++;G.mode=o.mode;G.me=o.me;G.level=o.level;G.S=fromFen(START);G.hist=[];G.keys=[key(G.S)];G.legal=legal(G.S);G.over=false;G.thinking=false;G.last=null;G.sel=-1;G.hint=null;G.flip=(G.mode==="cpu"&&G.me===-1);
  render();persist();maybeCpu();
}
function findMove(f,t,pr){return G.legal.filter(function(m){return m.f===f&&m.t===t&&(pr===undefined||m.pr===pr)})}
function apply(m){
  G.hist.push({S:G.S,m:m,san:san(G.S,m,G.legal)});G.S=make(G.S,m);G.keys.push(key(G.S));G.legal=legal(G.S);G.last=m;G.sel=-1;G.hint=null;
  var r=result();if(r)G.over=true;render();persist();if(r){setTimeout(function(){showResult(r)},500)}else maybeCpu();
}
function result(){
  var S=G.S;
  if(!G.legal.length){if(inCheck(S))return {k:"mate",win:-S.t};return {k:"stale"}}
  if(S.hm>=100)return {k:"fifty"};if(insufficient(S.b))return {k:"insuf"};
  var kk=G.keys[G.keys.length-1],n=0;G.keys.forEach(function(x){if(x===kk)n++});if(n>=3)return {k:"rep"};
  return null;
}
function nameOf(c){return G.mode==="cpu"?(c===G.me?"You":"Computer"):(c===1?"White":"Black")}
function status(){
  var el=$("status"),S=G.S,r=G.over?result():null;el.className="status";
  if(r){el.classList.add("end");el.textContent=r.k==="mate"?"Checkmate! "+(r.win===1?"White":"Black")+" wins.":r.k==="stale"?"Draw by stalemate.":r.k==="fifty"?"Draw by the 50-move rule.":r.k==="rep"?"Draw by repetition.":"Draw: not enough pieces to checkmate."}
  else if(G.thinking)el.textContent="Computer is thinking…";
  else{var chk=inCheck(S);if(chk)el.classList.add("chk");el.textContent=(S.t===1?"White":"Black")+" to move"+(G.mode==="cpu"?(S.t===G.me?" (your turn)":""):"")+(chk?" — check!":"")}
}
function showResult(r){
  var win=r.k==="mate"?r.win:0,you=G.mode==="cpu"&&win===G.me;
  $("rIcon").textContent=r.k==="mate"?(G.mode==="cpu"?(you?"🏆":"🤖"):"🏆"):"🤝";
  $("rTitle").textContent=r.k==="mate"?(G.mode==="cpu"?(you?"You win!":"Computer wins"):(win===1?"White wins!":"Black wins!")):"It’s a draw";
  $("rSub").textContent=r.k==="mate"?"Checkmate in "+Math.ceil(G.hist.length/2)+" moves.":r.k==="stale"?"Stalemate: no legal moves but not in check.":r.k==="fifty"?"50 moves without a capture or pawn move.":r.k==="rep"?"The same position happened three times.":"Neither side can force checkmate.";
  $("rm").hidden=false;
}
/* board build + render */
var sqs=[];
(function build(){var b=$("board");for(var d=0;d<64;d++){var e=document.createElement("div");e.className="sq";e.setAttribute("role","gridcell");b.appendChild(e);sqs.push(e)}})();
function render(){
  $("board").dataset.theme=G.theme;var S=G.S,tg={},cap={};
  if(G.sel>-1)findMoves(G.sel).forEach(function(m){tg[m.t]=m.x?"cp":"mv"});
  var ksq=inCheck(S)?kingSq(S.b,S.t):-1;
  for(var d=0;d<64;d++){
    var i=G.flip?63-d:d,e=sqs[d],p=S.b[i],r=i>>3,c=i&7,cls="sq"+(((r+c)%2)?" dk":"");
    if(G.last&&(i===G.last.f||i===G.last.t))cls+=" last";if(i===G.sel)cls+=" sel";if(i===ksq)cls+=" chk";if(tg[i])cls+=" "+tg[i];if(G.hint&&(i===G.hint.f||i===G.hint.t))cls+=" hint";
    e.className=cls;e.dataset.i=i;
    e.innerHTML=(p?'<span class="pc '+(p<"a"?"w":"b")+'">'+GL[p.toUpperCase()]+'</span>':"")+(c===(G.flip?7:0)?'<span class="c r">'+(8-r)+'</span>':"")+(r===(G.flip?0:7)?'<span class="c f">'+FILES[c]+'</span>':"");
    e.setAttribute("aria-label",(p?(p<"a"?"White ":"Black ")+({K:"king",Q:"queen",R:"rook",B:"bishop",N:"knight",P:"pawn"})[p.toUpperCase()]+" on ":"")+sqn(i));
  }
  var botC=G.flip?-1:1;$("nBot").textContent=nameOf(botC)+(G.mode==="cpu"&&botC!==G.me?" ("+["","Easy","Medium","Hard"][G.level]+")":"");$("nTop").textContent=nameOf(-botC)+(G.mode==="cpu"&&-botC!==G.me?" ("+["","Easy","Medium","Hard"][G.level]+")":"");
  var cw=[],cb=[],mat=0;G.hist.forEach(function(h){if(h.m.x){var u=h.m.x.toUpperCase();if(h.S.t===1){cw.push(u);mat+=VAL[u]}else{cb.push(u);mat-=VAL[u]}}});
  var cs=function(a,w){return a.sort(function(x,y){return VAL[y]-VAL[x]}).map(function(u){return '<span class="pc '+(w?"b":"w")+'" style="color:'+(w?"#222":"#eee")+'">'+GL[u]+'</span>'}).join("")};
  var wHtml=cs(cw,true)+(mat>0?"<i>+"+Math.round(mat/100)+"</i>":""),bHtml=cs(cb,false)+(mat<0?"<i>+"+Math.round(-mat/100)+"</i>":"");
  $("capBot").innerHTML=botC===1?wHtml:bHtml;$("capTop").innerHTML=botC===1?bHtml:wHtml;
  var rows="";for(var k=0;k<G.hist.length;k+=2)rows+='<div class="row"><span>'+(k/2+1)+'.</span><b>'+esc(G.hist[k].san)+'</b><b>'+(G.hist[k+1]?esc(G.hist[k+1].san):"")+'</b></div>';
  $("moves").innerHTML=rows||'<div class="e">No moves yet. White moves first.</div>';$("moves").scrollTop=$("moves").scrollHeight;
  $("bUndo").disabled=!G.hist.length||G.thinking;$("bHint").disabled=G.over||G.thinking;status();
}
function findMoves(f){return G.legal.filter(function(m){return m.f===f})}
function humanTurn(){return !G.over&&!G.thinking&&(G.mode==="two"||G.S.t===G.me)}
function maybeCpu(){
  if(G.mode!=="cpu"||G.over||G.S.t===G.me)return;
  G.thinking=true;var tok=++G.tok;render();
  setTimeout(function(){if(tok!==G.tok)return;var m=bestMove(G.S,G.level);G.thinking=false;if(tok!==G.tok)return;if(m)apply(m);else render()},80);
}
/* input: tap to select/move, or drag */
var drag=null;
function sqFrom(el){var s=el&&el.closest?el.closest(".sq"):null;return s?+s.dataset.i:-1}
function tryMove(f,t){
  var ms=findMove(f,t);if(!ms.length)return false;
  if(ms.length>1){promote(ms);return true}
  apply(ms[0]);return true;
}
function promote(ms){
  var w=G.S.t===1;$("proBtns").innerHTML=["Q","R","B","N"].map(function(u){return '<button data-pr="'+u+'" aria-label="Promote">'+GL[u]+'</button>'}).join("");
  $("proBtns").querySelectorAll("button").forEach(function(b){b.style.color=w?"#fff":"#111";b.style.textShadow=w?"0 0 2px #000,0 0 3px #000":"none"});
  $("pm").hidden=false;$("proBtns").onclick=function(e){var u=e.target.dataset.pr;if(!u)return;$("pm").hidden=true;apply(ms.filter(function(m){return m.pr===u})[0])};
}
$("board").addEventListener("pointerdown",function(e){
  if(!humanTurn())return;var i=sqFrom(e.target);if(i<0)return;var p=pcs(i);
  if(p&&col(p)===G.S.t){G.sel=i;render();drag={i:i,x:e.clientX,y:e.clientY,moved:false,g:null};try{$("board").setPointerCapture(e.pointerId)}catch(x){}return}
  if(G.sel>-1&&tryMove(G.sel,i))return;
  if(G.sel>-1){G.sel=-1;render()}
});
$("board").addEventListener("pointermove",function(e){
  if(!drag)return;if(!drag.moved&&Math.abs(e.clientX-drag.x)+Math.abs(e.clientY-drag.y)<6)return;
  if(!drag.g){drag.moved=true;var p=pcs(drag.i),g=document.createElement("div");g.className="ghost";g.textContent=GL[p.toUpperCase()];g.style.color=p<"a"?"#fff":"#151515";g.style.textShadow=p<"a"?"0 0 2px #000,0 0 3px #000":"none";document.body.appendChild(g);drag.g=g;
    var el=sqs[G.flip?63-drag.i:drag.i].querySelector(".pc");if(el)el.style.opacity=".25"}
  drag.g.style.left=e.clientX+"px";drag.g.style.top=e.clientY+"px";
});
function endDrag(e){
  if(!drag)return;var d=drag;drag=null;if(d.g){d.g.remove();var t=sqFrom(document.elementFromPoint(e.clientX,e.clientY));render();if(t>-1&&t!==d.i)tryMove(d.i,t)}
}
$("board").addEventListener("pointerup",endDrag);$("board").addEventListener("pointercancel",function(){if(drag){if(drag.g)drag.g.remove();drag=null;render()}});
/* controls */
$("bNew").onclick=function(){$("nm").hidden=false;$("oColL").hidden=$("oLvL").hidden=($("oMode").value!=="cpu")};
$("oMode").onchange=function(){$("oColL").hidden=$("oLvL").hidden=($("oMode").value!=="cpu")};
$("oCancel").onclick=function(){$("nm").hidden=true};
$("oGo").onclick=function(){var c=$("oCol").value;$("nm").hidden=true;$("rm").hidden=true;newGame({mode:$("oMode").value,me:c==="r"?(Math.random()<.5?1:-1):(c==="w"?1:-1),level:+$("oLv").value})};
$("rAgain").onclick=function(){$("rm").hidden=true;$("nm").hidden=false};$("rClose").onclick=function(){$("rm").hidden=true};
$("bFlip").onclick=function(){G.flip=!G.flip;render();persist()};
$("bUndo").onclick=function(){
  if(!G.hist.length||G.thinking)return;G.tok++;var n=1;if(G.mode==="cpu"&&G.hist.length>1&&G.hist[G.hist.length-1].S.t!==G.me)n=1;
  var h=G.hist.pop();G.S=h.S;G.keys.pop();
  if(G.mode==="cpu"&&G.S.t!==G.me&&G.hist.length){h=G.hist.pop();G.S=h.S;G.keys.pop()}
  G.legal=legal(G.S);G.over=false;G.last=G.hist.length?G.hist[G.hist.length-1].m:null;G.sel=-1;G.hint=null;render();persist();maybeCpu();
};
$("bHint").onclick=function(){
  if(G.over||G.thinking)return;var m=bestMove(G.S,2);if(!m)return;G.hint=m;render();say("Try "+san(G.S,m,G.legal));setTimeout(function(){G.hint=null;render()},2600);
};
$("theme").onchange=function(){G.theme=$("theme").value;render();persist()};
/* learn page */
$("pieces").innerHTML=[["K","King","One square in any direction. Protect it at all costs."],["Q","Queen","Any number of squares in a straight line or diagonal."],["R","Rook","Any number of squares along a row or column."],["B","Bishop","Any number of squares diagonally, always on one colour."],["N","Knight","An “L” shape: two squares one way, one the other. It can jump over pieces."],["P","Pawn","Forward one square (two from the start). Captures diagonally. Promotes on the last row."]].map(function(x){return '<div><span class="g">'+GL[x[0]]+'</span><div><h3>'+x[1]+'</h3><p>'+x[2]+'</p></div></div>'}).join("");
/* contact, images, menu, routing */
$("cs").onclick=function(){location.href="mailto:hello@chessly.example?subject="+encodeURIComponent("Message from "+($("cn").value||"website"))+"&body="+encodeURIComponent($("ct").value)};
document.addEventListener("error",function(e){var im=e.target;if(im.tagName!=="IMG"||im.dataset.failed)return;im.dataset.failed=1;im.src="data:image/svg+xml;utf8,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#3a2e22"/><text x="200" y="175" font-size="90" text-anchor="middle">'+(im.dataset.e||"♟️")+'</text></svg>')},true);
var bg=$("bg"),nav=$("nav");
function closeNav(){nav.classList.remove("open");bg.classList.remove("open");bg.setAttribute("aria-expanded","false");document.body.classList.remove("menu-open")}
bg.onclick=function(e){e.stopPropagation();var o=nav.classList.toggle("open");bg.classList.toggle("open",o);document.body.classList.toggle("menu-open",o);bg.setAttribute("aria-expanded",o)};
document.addEventListener("click",function(e){if(nav.classList.contains("open")&&!e.target.closest("#nav"))closeNav()});
document.addEventListener("keydown",function(e){if(e.key==="Escape"){closeNav();$("nm").hidden=true;$("pm").hidden=true;$("rm").hidden=true;if(G.sel>-1){G.sel=-1;render()}}});
window.addEventListener("resize",function(){if(window.innerWidth>780)closeNav()});
function route(){var p=(location.hash||"#home").slice(1);if(["home","play","learn","about","contact"].indexOf(p)<0)p="home";document.body.dataset.page=p;document.querySelectorAll("nav.links a").forEach(function(a){a.classList.toggle("on",a.dataset.p===p)});closeNav();window.scrollTo(0,0)}
window.addEventListener("hashchange",route);
$("yr").textContent=new Date().getFullYear();
/* start / restore */
(function init(){
  var sv=null;try{sv=JSON.parse(localStorage.getItem("chessly_v1")||"null")}catch(e){}
  G.theme=(sv&&sv.theme)||"classic";$("theme").value=G.theme;
  if(sv&&Array.isArray(sv.moves)){
    G.mode=sv.mode==="two"?"two":"cpu";G.me=sv.me===-1?-1:1;G.level=[1,2,3].indexOf(sv.level)>-1?sv.level:2;G.S=fromFen(START);G.keys=[key(G.S)];G.legal=legal(G.S);var good=true;
    sv.moves.forEach(function(x){if(!good)return;var ms=findMove(x[0],x[1],x[2]||"");if(!ms.length){good=false;return}G.hist.push({S:G.S,m:ms[0],san:san(G.S,ms[0],G.legal)});G.S=make(G.S,ms[0]);G.keys.push(key(G.S));G.legal=legal(G.S);G.last=ms[0]});
    if(good){G.flip=!!sv.flip;G.over=!!result();render();maybeCpu();route();return}
  }
  newGame({mode:"cpu",me:1,level:2});route();
})();
window.CHESS={fromFen:fromFen,legal:legal,make:make,perft:perft,START:START,bestMove:bestMove,san:san,inCheck:inCheck,G:G};