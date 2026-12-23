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
const backgroundSections=()=>[document.querySelector(".topbar"),document.querySelector(".hero"),document.querySelector(".section-title"),document.querySelector(".quick"),$("filters"),$("catalog"),document.querySelector("footer"),$("mobile-dock")].filter(Boolean);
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
const iconPaths={xerox:'<rect x="8" y="3" width="12" height="15" rx="2"/><path d="M16 21H6a2 2 0 0 1-2-2V7"/><path d="M11 8h6m-6 4h6"/>',bw:'<path d="M7 8V3h10v5M7 17H4V9h16v8h-3"/><rect x="7" y="14" width="10" height="7" rx="1"/><path d="M16 11h1"/>',colour:'<circle cx="8" cy="9" r="5"/><circle cx="16" cy="9" r="5"/><circle cx="12" cy="16" r="5"/>',lamination:'<rect x="3" y="5" width="18" height="14" rx="3"/><rect x="6" y="8" width="12" height="8" rx="1"/>',photos:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="12" cy="9" r="3"/><path d="M6 18c0-6 12-6 12 0"/>',custom:'<path d="M5 3h10l4 4v14H5zM8 9h5m-5 4h8m-8 4h6"/>'};
const categoryIcon=c=>iconPaths[c.id]?`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[c.id]}</svg>`:escapeHTML(c.mark||"+");
function renderFilters(){
  $("filters").innerHTML=[{id:"all",name:"All services"},...config.categories].map(c=>`<button class="filter ${state.category===c.id?"active":""}" type="button" data-category="${c.id}" aria-label="${escapeHTML(c.name)}" aria-pressed="${state.category===c.id}">${c.id==="all"?'<span class="filter-grid" aria-hidden="true">▦</span>':categoryIcon(c)}<span class="long-label">${escapeHTML(c.name)}</span><span class="short-label">${escapeHTML(c.short||c.name)}</span></button>`).join("");
}
function ordinal(n) {
  return n + (n%100>=11 && n%100<=13 ? "th" : ({1:"st",2:"nd",3:"rd"}[n%10] || "th"));
}
function nextLabel(s,n) {
  if (n>=maxQty) return "Limit reached";
  return ordinal(n+1)+" "+s.unit+" +"+money(nextCharge(s,n));
}
function quantityInput(line,label){
  return `<input class="manual" type="text" inputmode="numeric" enterkeyhint="done" autocomplete="off" pattern="[0-9]*" data-qty="${line.id}" value="${line.qty}" aria-label="Quantity for ${label}">`;
}
function controls(s) {
  const lines=state.cart.filter(l=>l.service===s.id);
  const first=money(priceFor(s,1));
  const title='<div class="row-name">'+escapeHTML(s.name)+'</div>';
  const detail=s.detail?'<div class="row-detail">'+escapeHTML(s.detail)+'</div>':"";
  const button='<button class="add" data-add="'+s.id+'" aria-label="Add '+escapeHTML(s.name)+' for '+first+'">+</button>';
  if(!s.tiers && !lines.length) return '<div class="service-row">'+previewButton(s)+'<div class="row-text">'+title+detail+'</div><div class="price">'+first+'<small>per '+s.unit+'</small></div>'+button+'</div>';
  const heading='<div class="linehead">'+previewButton(s)+'<div>'+title+detail+'</div>'+(s.tiers?'':'<small>'+first+' / '+s.unit+'</small>')+'</div>';
  const rates=s.tiers?'<div class="rates">1 copy '+first+' · 2 copies '+money(priceFor(s,2))+' total · 3+ '+money(s.bulk)+' each</div>':'';
  const rows=lines.map(l=>{
    const name=s.tiers?'Document '+l.doc:escapeHTML(s.name);
    const count=l.qty+' '+(l.qty===1?s.unit:s.unit==='copy'?'copies':s.unit+'s');
    return `<div class="order" data-order="${l.id}">
      <div class="summary"><span>${s.tiers?name+' · ':''}${count}</span><b>${money(priceFor(s,l.qty))}</b></div>
      <div class="actions"><button data-minus="${l.id}" aria-label="Subtract one from ${name}">−</button>
      ${quantityInput(l,name)}<button class="more" data-plus="${l.id}" aria-label="${name}, ${nextLabel(s,l.qty)}" ${l.qty>=maxQty?'disabled':''}>${nextLabel(s,l.qty)}</button></div>
      ${s.tiers?'<small class="tier-tip" '+(l.qty===2?"":"hidden")+'>At 3 copies, all three cost '+money(s.bulk)+' each.</small>':''}</div>`;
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
  document.body.dataset.category=state.category;
  const query=normalize(state.query);
  let visible=0;
  $("catalog").innerHTML=config.categories.filter(c=>state.category==="all"||state.category===c.id).map((c,i)=>{
    const list=c.services.filter(s=>query.split(" ").every(word=>normalize([s.name,s.detail,c.name,c.sub,c.short,s.keywords].join(" ")).includes(word)));
    if(!list.length)return "";
    visible+=list.length;
    return `<article class="service-card" style="animation-delay:${Math.min(i,4)*35}ms">
      <div class="card-head"><div data-icon="${c.id}" class="cat-icon ${c.color}" aria-hidden="true">${categoryIcon(c)}</div><div><h3>${escapeHTML(c.name)}</h3><p>${escapeHTML(c.sub)}</p></div></div>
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
let previousBill=0;
function animateBill(value){
  const delta=value-previousBill;
  previousBill=value;
  if(!delta || window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const direction=Math.sign(delta);
  for(const node of [$("dock-total"),$("total")]){
    if(!node.animate)continue;
    node.getAnimations().forEach(a=>a.cancel());
    node.animate([
      {opacity:.55,transform:"translateY("+direction*8+"px) scale(.93)"},
      {opacity:1,transform:"translateY("+(-2*direction)+"px) scale(1.06)",offset:.58},
      {transform:"none"}
    ],{duration:310,easing:"cubic-bezier(.2,.75,.28,1)"});
  }
  const target=mobile.matches&&!sheetOpen?$("open-bill"):$("total").parentElement;
  target.querySelector(".bill-delta")?.remove();
  const chip=document.createElement("span");
  chip.className="bill-delta";
  chip.setAttribute("aria-hidden","true");
  chip.textContent=(delta>0?"+":"−")+money(Math.abs(delta));
  target.append(chip);
  setTimeout(()=>chip.remove(),920);
}
function renderTotals(editing=false){
  if(!editing)syncCatalog();
  for(const line of state.cart){
    const el=$("next-"+line.id);
    if(el)el.textContent=nextLabel(services.get(line.service),line.qty);
  }
  const subtotal=state.cart.reduce((n,line)=>n+priceFor(services.get(line.service),line.qty),0);
  const applied=Math.max(0,Math.min(subtotal,Math.round(Number(state.discount)||0)));
  if(!editing)state.discount=applied;
  $("discount").max=subtotal;
  if(document.activeElement!==$("discount"))$("discount").value=applied;
  $("subtotal").textContent=money(subtotal);$("total").textContent=money(subtotal-applied);
  const quantity=state.cart.reduce((n,l)=>n+l.qty,0);
  const countLabel=quantity+" "+(quantity===1?"item":"items");
  $("bill-count").textContent=quantity;
  $("calc-count").textContent=countLabel;
  $("dock-count").textContent=countLabel;
  const amount=money(subtotal-applied);
  const dock=$("dock-total");
  animateBill(subtotal-applied);
  dock.textContent=amount;
  $("mobile-dock").classList.toggle("filled",quantity>0);
  $("calculator").classList.toggle("filled",quantity>0);
  $("discount").parentElement.dataset.printDiscount=money(applied);
  $("discount-note").textContent=applied?"Discount applied: "+money(applied)+". Shop approval required.":"Apply only if approved by the shop.";
  $("print").disabled=!state.cart.length;
  $("reset").disabled=!state.cart.length&&!applied;
}
function renderCart(){
  const nextSingle=nextDocument("x-single");
  $("cart").innerHTML=state.cart.length?state.cart.map(line=>{
    const s=services.get(line.service); const original=s.tiers?line.doc:0;
    return `<div class="cart-item" data-line="${line.id}">
      <div class="item-top"><div><small>${escapeHTML(s.category)}${original?" · Document "+original:""}</small><strong>${escapeHTML(s.name)}</strong></div><button type="button" class="remove" data-remove="${line.id}" aria-label="Remove ${escapeHTML(s.name)}">×</button></div>
      <div class="item-bottom"><div class="qty"><button type="button" class="qty-btn" data-step="-1" data-id="${line.id}" aria-label="Decrease quantity">−</button>${quantityInput(line,escapeHTML(s.name)+(original?" document "+original:""))}<button type="button" class="qty-btn" data-step="1" data-id="${line.id}" aria-label="Increase quantity">+</button></div><span class="line-total" id="line-total-${line.id}">${money(priceFor(s,line.qty))}</span></div>
      <div class="next-cost" id="next-${line.id}"></div>
      ${s.tiers && original===nextSingle-1?`<button class="text-btn" data-new-original="${s.id}" type="button">Add ${ordinal(nextDocument(s.id))} document +${money(priceFor(s,1))}</button>`:""}</div>`;
  }).join(""):'<div class="empty"><span class="empty-icon" aria-hidden="true">▤</span><strong>Your bill is empty</strong><p>Tap + beside any service to get started.</p></div>';
  renderTotals();
}
$("filters").addEventListener("click",e=>{const b=e.target.closest("[data-category]");if(!b)return;state.category=b.dataset.category;state.query="";$("search").value="";renderFilters();renderCatalog();$("filters").querySelector("[data-category=\""+state.category+"\"]")?.focus({preventScroll:true})});
$("search").addEventListener("input",e=>{state.query=e.target.value;if(state.category!=="all"){state.category="all";renderFilters()}renderCatalog()});
$("catalog").addEventListener("click",e=>{
  const button=e.target.closest("button");
  if(!button)return;
  if(button.dataset.preview){
    const s=services.get(button.dataset.preview);
    $("drawing").innerHTML=artwork(s.id);
    $("caption").textContent=s.name;
    $("description").textContent=s.category+" · "+money(priceFor(s,1))+" per "+s.unit+(s.tiers?" for the first copy":"")+". "+(s.detail||"")+(s.id.startsWith("l-")?" Illustration, sizes approximate.":"");
    $("picture").showModal();return;
  }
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
// Keep the active field mounted so mobile keyboards stay open as totals change.
function editQuantity(field){
  const line=state.cart.find(l=>l.id===Number(field.dataset.qty));
  if(!line)return;
  if(!/^[0-9]*$/.test(field.value)||Number(field.value)>maxQty){
    field.value=line.qty;field.select();showToast("Enter a whole number from 1 to 999,999");return;
  }
  if(!Number(field.value))return;
  line.qty=Number(field.value);
  const service=services.get(line.service);
  const total=money(priceFor(service,line.qty));
  for(const peer of document.querySelectorAll('[data-qty="'+line.id+'"]')){
    if(peer!==field)peer.value=line.qty;
  }
  $("line-total-"+line.id).textContent=total;
  const row=document.querySelector('[data-order="'+line.id+'"]');
  if(row){
    const n=line.qty;
    const unit=n===1?service.unit:service.unit==="copy"?"copies":service.unit+"s";
    row.querySelector(".summary span").textContent=(service.tiers?"Document "+line.doc+" · ":"")+n+" "+unit;
    row.querySelector(".summary b").textContent=total;
    const more=row.querySelector(".more");
    more.textContent=nextLabel(service,n);more.disabled=n>=maxQty;
    more.setAttribute("aria-label",service.name+", "+more.textContent);
    const tip=row.querySelector(".tier-tip");if(tip)tip.hidden=n!==2;
    row.closest(".product")._last=null;
  }
  renderTotals(true);
}
for(const root of [$("catalog"),$("cart")]){
  root.addEventListener("focusin",e=>{if(e.target.matches("[data-qty]"))e.target.select()});
  root.addEventListener("click",e=>{if(e.target.matches("[data-qty]"))e.target.select()});
  root.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.matches("[data-qty]"))e.target.blur()});
  root.addEventListener("input",e=>{if(e.target.matches("[data-qty]"))editQuantity(e.target)});
  root.addEventListener("focusout",e=>{
    if(!e.target.matches("[data-qty]"))return;
    const line=state.cart.find(l=>l.id===Number(e.target.dataset.qty));
    if(line)e.target.value=line.qty;
    state.discount=Math.min(state.discount,Number($("discount").max));
  });
}
$("discount").addEventListener("input",e=>{state.discount=Number(e.target.value)||0;renderTotals()});
$("discount").addEventListener("blur",()=>{$("discount").value=state.discount});
$("reset").addEventListener("click",()=>{state.cart=[];state.discount=0;renderCart();showToast("Bill cleared")});
$("print").addEventListener("click",saveBill);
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

$("dismiss").onclick=()=>$("picture").close();
$("picture").onclick=e=>{if(e.target===$("picture"))$("picture").close()};
