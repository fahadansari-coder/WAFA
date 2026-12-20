"use strict";
const config=window.WAFA;
const $=id=>document.getElementById(id);
const money=n=>"₹"+n.toLocaleString("en-IN",{maximumFractionDigits:2});
const services=new Map(config.categories.flatMap(c=>c.services.map(s=>[s.id,{...s,category:c.name}])));
const state={category:"all",query:"",cart:[],discount:0};
let nextId=1,toastTimer;
const mobile = window.matchMedia("(max-width: 900px)");
let sheetOpen=false,previousFocus=null;
const normalize = text => text.toLowerCase().replaceAll("aadhar","aadhaar").replaceAll("color","colour").replaceAll("b&w","black & white").replace(/[^a-z0-9]+/g," ").trim();
document.querySelectorAll("[data-shop]").forEach(el=>el.textContent=config.shop);
document.title=config.shop+" — Service prices";
const backgroundSections=()=>[document.querySelector(".topbar"),document.querySelector(".hero"),document.querySelector(".section-title"),$("filters"),$("catalog"),document.querySelector("footer"),$("mobile-dock")].filter(Boolean);
function syncSheet(){
  const active=mobile.matches&&sheetOpen;
  document.body.classList.toggle("sheet-open",active);
  $("open-bill").setAttribute("aria-expanded",String(active));
  $("calculator").inert=mobile.matches&&!active;
  for(const el of backgroundSections())el.inert=active;
  if(mobile.matches){
    $("calculator").setAttribute("role","dialog");
    $("calculator").setAttribute("aria-labelledby","calc-title");
    $("calculator").setAttribute("aria-hidden",String(!active));
    if(active)$("calculator").setAttribute("aria-modal","true");
    else $("calculator").removeAttribute("aria-modal");
  }else{
    for(const attr of ["role","aria-labelledby","aria-hidden","aria-modal"])$("calculator").removeAttribute(attr);
  }
}
function openBill(){
  if(!mobile.matches){$("calculator").scrollIntoView({block:"nearest",behavior:"auto"});return}
  previousFocus=document.activeElement;
  sheetOpen=true;syncSheet();
  $("close-bill").focus({preventScroll:true});
}
function closeBill(){
  if(!sheetOpen)return;
  sheetOpen=false;
  // Move focus outside the modal before hiding it from assistive technology.
  $("close-bill").blur();
  syncSheet();
  if(previousFocus&&previousFocus.isConnected)previousFocus.focus({preventScroll:true});
  else if(mobile.matches)$("open-bill").focus({preventScroll:true});
}

const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const maxQty=999999;
function renderFilters(){
  $("filters").innerHTML=[{id:"all",name:"All services"},...config.categories].map(c=>`<button class="filter ${state.category===c.id?"active":""}" type="button" data-category="${c.id}" aria-label="${escapeHTML(c.name)}" aria-pressed="${state.category===c.id}"><span class="long-label">${escapeHTML(c.name)}</span><span class="short-label">${escapeHTML(c.short||c.name)}</span></button>`).join("");
}
function ordinal(n) {
  return n + (n%100>=11 && n%100<=13 ? "th" : ({1:"st",2:"nd",3:"rd"}[n%10] || "th"));
}
function nextLabel(s,n) {
  if (n>=maxQty) return "Limit reached";
  return ordinal(n+1)+" "+s.unit+" +"+money(nextCharge(s,n));
}
function controls(s) {
  const lines=state.cart.filter(l=>l.service===s.id);
  const first=money(priceFor(s,1));
  const title='<div class="row-name">'+escapeHTML(s.name)+'</div>';
  const detail=s.detail?'<div class="row-detail">'+escapeHTML(s.detail)+'</div>':"";
  const button='<button class="add" data-add="'+s.id+'" aria-label="Add '+escapeHTML(s.name)+' for '+first+'">+</button>';
  if(!s.tiers && !lines.length) return '<div class="service-row"><div class="row-text">'+title+detail+'</div><div class="price">'+first+'<small>per '+s.unit+'</small></div>'+button+'</div>';
  const heading='<div class="linehead"><div>'+title+detail+'</div>'+(s.tiers?'':'<small>'+first+' / '+s.unit+'</small>')+'</div>';
  const rates=s.tiers?'<div class="rates">1 copy '+first+' · 2 copies '+money(priceFor(s,2))+' total · 3+ '+money(s.bulk)+' each</div>':'';
  const rows=lines.map(l=>{
    const name=s.tiers?'Document '+l.doc:escapeHTML(s.name);
    const count=l.qty+' '+(l.qty===1?s.unit:s.unit==='copy'?'copies':s.unit+'s');
    return `<div class="order" data-order="${l.id}">
      <div class="summary"><span>${s.tiers?name+' · ':''}${count}</span><b>${money(priceFor(s,l.qty))}</b></div>
      <div class="actions"><button data-minus="${l.id}" aria-label="Subtract one from ${name}">−</button>
      <button class="more" data-plus="${l.id}" aria-label="${name}, ${nextLabel(s,l.qty)}" ${l.qty>=maxQty?'disabled':''}>${nextLabel(s,l.qty)}</button></div>
      ${s.tiers&&l.qty===2?'<small>At 3 copies, all three cost '+money(s.bulk)+' each.</small>':''}</div>`;
  }).join("");
  return heading+rates+rows+(s.tiers?`<button class="newdoc" data-original="${s.id}"><span>＋ ${lines.length?'Add '+ordinal(nextDocument(s.id))+' document':'Add first copy'}</span><b>+${first}</b></button>`:'');
}
function nextDocument(id){
  return state.cart.reduce((n,l)=>l.service===id?Math.max(n,l.doc+1):n,1);
}
function syncCatalog(){
  document.querySelectorAll("[data-service]").forEach(el=>{
    const html=controls(services.get(el.dataset.service));
    if(el._last===html)return;
    el._last=html;
    const before=el.offsetHeight;
    const old=el.querySelectorAll(".order").length;
    el.innerHTML=html;
    const after=el.offsetHeight;
    if(!el.animate||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    if(before!==after)el.animate([{height:before+"px"},{height:after+"px"}],{duration:280,easing:"cubic-bezier(.2,.8,.2,1)"});
    if(el.querySelectorAll(".order").length>old)el.querySelector(".order:last-of-type")?.animate([{opacity:0,transform:"translateY(6px)"},{opacity:1,transform:"none"}],{duration:270});
  });
}

function renderCatalog(){
  const query=normalize(state.query);
  let visible=0;
  $("catalog").innerHTML=config.categories.filter(c=>state.category==="all"||state.category===c.id).map((c,i)=>{
    const list=c.services.filter(s=>query.split(" ").every(word=>normalize([s.name,s.detail,c.name,c.sub,c.short,s.keywords].join(" ")).includes(word)));
    if(!list.length)return "";
    visible+=list.length;
    return `<article class="service-card" style="animation-delay:${Math.min(i,4)*35}ms">
      <div class="card-head"><div data-icon="${c.id}" class="cat-icon ${c.color}" aria-hidden="true">${c.mark}</div><div><h3>${escapeHTML(c.name)}</h3><p>${escapeHTML(c.sub)}</p></div></div>
      ${list.map(s=>`<section class="product" data-service="${s.id}">${controls(s)}</section>`).join("")}
      ${c.id==="xerox"?'<p class="card-note">Single-sided discounts apply to copies of the same original.</p>':c.discount?'<p class="card-note">Bulk discounts may be available. Ask at the counter.</p>':""}
      </article>`;
  }).join("");
  if(!visible)$("catalog").innerHTML='<div class="no-results">No matching services. Try a different search or category.</div>';
}
function showToast(msg){clearTimeout(toastTimer);$("toast").textContent=msg;$("toast").classList.add("show");toastTimer=setTimeout(()=>$("toast").classList.remove("show"),1600)}
function addService(id,newOriginal=false){
  if(!services.has(id))return;
  const existing=!newOriginal&&[...state.cart].reverse().find(x=>x.service===id);
  if(existing)existing.qty=Math.min(maxQty,existing.qty+1);
  else state.cart.push({id:nextId++,service:id,qty:1,doc:nextDocument(id)});
  renderCart();
  if(sheetOpen) $("cart").scrollTop=$("cart").scrollHeight;
}
function renderTotals(){
  syncCatalog();
  for(const line of state.cart){
    const el=$("next-"+line.id);
    if(el)el.textContent=nextLabel(services.get(line.service),line.qty);
  }
  const subtotal=state.cart.reduce((n,line)=>n+priceFor(services.get(line.service),line.qty),0);
  state.discount=Math.max(0,Math.min(subtotal,Math.round(Number(state.discount)||0)));
  $("discount").max=subtotal;
  if(document.activeElement!==$("discount"))$("discount").value=state.discount;
  $("subtotal").textContent=money(subtotal);$("total").textContent=money(subtotal-state.discount);
  const quantity=state.cart.reduce((n,l)=>n+l.qty,0);
  const countLabel=quantity+" "+(quantity===1?"item":"items");
  $("bill-count").textContent=quantity;
  $("calc-count").textContent=countLabel;
  $("dock-count").textContent=countLabel;
  const amount=money(subtotal-state.discount);
  const dock=$("dock-total");
  if(dock.textContent!==amount && dock.animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches){
    for(const el of [dock,$("total")]) el.animate([{opacity:.5,transform:"translateY(4px)"},{opacity:1,transform:"none"}],{duration:200});
  }
  dock.textContent=amount;
  $("discount").parentElement.dataset.printDiscount=money(state.discount);
  $("discount-note").textContent=state.discount?"Discount applied: "+money(state.discount)+". Shop approval required.":"Apply only if approved by the shop.";
  $("print").disabled=!state.cart.length;
  $("reset").disabled=!state.cart.length&&!state.discount;
}
function renderCart(){
  $("cart").innerHTML=state.cart.length?state.cart.map(line=>{
    const s=services.get(line.service); const original=s.tiers?line.doc:0;
    return `<div class="cart-item" data-line="${line.id}">
      <div class="item-top"><div><small>${escapeHTML(s.category)}${original?" · Document "+original:""}</small><strong>${escapeHTML(s.name)}</strong></div><button type="button" class="remove" data-remove="${line.id}" aria-label="Remove ${escapeHTML(s.name)}">×</button></div>
      <div class="item-bottom"><div class="qty"><button type="button" class="qty-btn" data-step="-1" data-id="${line.id}" aria-label="Decrease quantity">−</button><input type="number" min="1" max="${maxQty}" inputmode="numeric" step="1" data-qty="${line.id}" value="${line.qty}" aria-label="Quantity for ${escapeHTML(s.name)}"><button type="button" class="qty-btn" data-step="1" data-id="${line.id}" aria-label="Increase quantity">+</button></div><span class="line-total" id="line-total-${line.id}">${money(priceFor(s,line.qty))}</span></div>
      <div class="next-cost" id="next-${line.id}"></div>
      ${s.tiers && original===nextDocument(s.id)-1?`<button class="text-btn" data-new-original="${s.id}" type="button">Add ${ordinal(nextDocument(s.id))} document +${money(priceFor(s,1))}</button>`:""}</div>`;
  }).join(""):'<div class="empty"><span class="empty-icon" aria-hidden="true">▤</span><strong>Your bill is empty</strong><p>Tap + beside any service to get started.</p></div>';
  renderTotals();
}
$("filters").addEventListener("click",e=>{const b=e.target.closest("[data-category]");if(!b)return;state.category=b.dataset.category;state.query="";$("search").value="";renderFilters();renderCatalog();$("filters").querySelector("[data-category=\""+state.category+"\"]")?.focus({preventScroll:true})});
$("search").addEventListener("input",e=>{state.query=e.target.value;if(state.category!=="all"){state.category="all";renderFilters()}renderCatalog()});
$("catalog").addEventListener("click",e=>{
  const button=e.target.closest("button");
  if(!button)return;
  const {original,add,plus,minus}=button.dataset;
  const section=button.closest(".product");
  if(original||add)addService(original||add,!!original);
  else {
    const line=state.cart.find(l=>l.id===Number(plus||minus));
    if(!line)return;
    line.qty=Math.min(maxQty,line.qty+(plus?1:-1));
    if(!line.qty)state.cart=state.cart.filter(l=>l!==line);
    renderCart();
  }
  if(e.detail===0)(section.querySelector(plus?'[data-plus="'+plus+'"]':minus?'[data-minus="'+minus+'"]':'.newdoc')||section.querySelector("button"))?.focus({preventScroll:true});
});
$("cart").addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;
  if(b.dataset.remove){state.cart=state.cart.filter(l=>l.id!==Number(b.dataset.remove));renderCart()}
  else if(b.dataset.step){const line=state.cart.find(l=>l.id===Number(b.dataset.id));if(line){line.qty=Math.max(0,Math.min(maxQty,line.qty+Number(b.dataset.step)));if(!line.qty)state.cart=state.cart.filter(l=>l!==line);const step=b.dataset.step, id=b.dataset.id;renderCart();$("cart").querySelector('[data-step="'+step+'"][data-id="'+id+'"]')?.focus({preventScroll:true})}}
  else if(b.dataset.newOriginal)addService(b.dataset.newOriginal,true);
});
$("cart").addEventListener("input",e=>{
  if(!e.target.matches("[data-qty]"))return;
  const line=state.cart.find(l=>l.id===Number(e.target.dataset.qty));
  const qty=Number(e.target.value);
  if(!line||!Number.isFinite(qty)||qty<1)return;
  line.qty=Math.min(maxQty,Math.floor(qty));
  $("line-total-"+line.id).textContent=money(priceFor(services.get(line.service),line.qty));
  renderTotals();
});
$("cart").addEventListener("change",e=>{if(e.target.matches("[data-qty]"))e.target.value=state.cart.find(l=>l.id===Number(e.target.dataset.qty)).qty});
$("discount").addEventListener("input",e=>{state.discount=Number(e.target.value)||0;renderTotals()});
$("discount").addEventListener("blur",()=>{$("discount").value=state.discount});
$("reset").addEventListener("click",()=>{state.cart=[];state.discount=0;renderCart();showToast("Bill cleared")});
$("print").addEventListener("click",()=>window.print());
function applyTheme(theme){
  document.documentElement.dataset.theme=theme;
  $("theme").textContent=theme==="dark"?"☀":"☾";
  $("theme").setAttribute("aria-label",theme==="dark"?"Switch to light mode":"Switch to dark mode");
  try{localStorage.setItem("wafa-theme",theme)}catch{}
}
let initial="light";try{initial=localStorage.getItem("wafa-theme")||"light"}catch{}
applyTheme(initial==="dark"?"dark":"light");
$("theme").addEventListener("click",()=>applyTheme(document.documentElement.dataset.theme==="dark"?"light":"dark"));
$("kiosk").addEventListener("click",async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{showToast("Fullscreen not available in this browser")}});
document.addEventListener("fullscreenchange",()=>{$("kiosk").setAttribute("aria-label",document.fullscreenElement?"Exit fullscreen":"Fullscreen price chart")});
$("open-bill").addEventListener("click",openBill);
$("top-bill").addEventListener("click",openBill);
$("close-bill").addEventListener("click",closeBill);
$("backdrop").addEventListener("click",closeBill);
$("browse").addEventListener("click",()=>$("services").scrollIntoView({block:"start",behavior:"auto"}));
const onViewportChange=()=>{sheetOpen=false;syncSheet()};
if(mobile.addEventListener)mobile.addEventListener("change",onViewportChange);else mobile.addListener(onViewportChange);
document.addEventListener("keydown",e=>{
  if(!sheetOpen||!mobile.matches)return;
  if(e.key==="Escape"){e.preventDefault();closeBill();return}
  if(e.key==="Tab"){
    const focusable=[...$("calculator").querySelectorAll('button:not([disabled]),input:not([disabled]),a[href],[tabindex="0"]')].filter(el=>el.getClientRects().length);
    if(!focusable.length)return;
    const first=focusable[0],last=focusable[focusable.length-1];
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
  }
});
renderFilters();renderCatalog();renderCart();syncSheet();
