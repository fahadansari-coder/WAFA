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
function renderCatalog(){
  const query=normalize(state.query);
  let visible=0;
  $("catalog").innerHTML=config.categories.filter(c=>state.category==="all"||state.category===c.id).map((c,i)=>{
    const list=c.services.filter(s=>query.split(" ").every(word=>normalize([s.name,s.detail,c.name,c.sub,c.short,s.keywords].join(" ")).includes(word)));
    if(!list.length)return "";
    visible+=list.length;
    return `<article class="service-card" style="animation-delay:${Math.min(i,4)*35}ms">
      <div class="card-head"><div data-icon="${c.id}" class="cat-icon ${c.color}" aria-hidden="true">${c.mark}</div><div><h3>${escapeHTML(c.name)}</h3><p>${escapeHTML(c.sub)}</p></div></div>
      ${list.map(s=>`<div class="service-row"><div class="row-text"><div class="row-name">${escapeHTML(s.name)}</div>${s.detail?`<div class="row-detail">${escapeHTML(s.detail)}</div>`:""}</div><div class="price">${money(priceFor(s,1))}<small>${s.tiers?"1 copy":"per "+s.unit}</small></div><button class="add" data-add="${s.id}" aria-label="Add ${escapeHTML(s.name)}" title="Add to calculator" type="button">+</button></div>
      ${s.tiers?`<div class="tiers"><div class="tier"><b>${money(s.tiers[0][1])}</b><small>1 copy</small></div><div class="tier"><b>${money(s.tiers[1][1])}</b><small>2 copies total</small></div><div class="tier"><b>${money(s.bulk)}</b><small>3+ · per copy</small></div></div>`:""}`).join("")}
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
  else state.cart.push({id:nextId++,service:id,qty:1});
  renderCart();
  const last = existing || state.cart[state.cart.length-1];
  showToast(services.get(id).name+" × "+last.qty+" · "+money(priceFor(services.get(id),last.qty)));
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    $(mobile.matches?"dock-total":"total").animate([{transform:"translateY(3px)",opacity:.55},{transform:"none",opacity:1}],{duration:240});
}
function renderTotals(){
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
  $("dock-total").textContent=money(subtotal-state.discount);
  $("discount").parentElement.dataset.printDiscount=money(state.discount);
  $("discount-note").textContent=state.discount?"Discount applied: "+money(state.discount)+". Shop approval required.":"Apply only if approved by the shop.";
  $("print").disabled=!state.cart.length;
  $("reset").disabled=!state.cart.length&&!state.discount;
}
function renderCart(){
  $("cart").innerHTML=state.cart.length?state.cart.map(line=>{
    const s=services.get(line.service); const original=s.tiers?state.cart.filter(l=>l.service===line.service).findIndex(l=>l.id===line.id)+1:0;
    return `<div class="cart-item" data-line="${line.id}">
      <div class="item-top"><div><small>${escapeHTML(s.category)}${original?" · Original "+original:""}</small><strong>${escapeHTML(s.name)}</strong></div><button type="button" class="remove" data-remove="${line.id}" aria-label="Remove ${escapeHTML(s.name)}">×</button></div>
      <div class="item-bottom"><div class="qty"><button type="button" class="qty-btn" data-step="-1" data-id="${line.id}" aria-label="Decrease quantity">−</button><input type="number" min="1" max="${maxQty}" inputmode="numeric" step="1" data-qty="${line.id}" value="${line.qty}" aria-label="Quantity for ${escapeHTML(s.name)}"><button type="button" class="qty-btn" data-step="1" data-id="${line.id}" aria-label="Increase quantity">+</button></div><span class="line-total" id="line-total-${line.id}">${money(priceFor(s,line.qty))}</span></div>
      ${s.tiers?`<button class="text-btn" data-new-original="${s.id}" type="button">+ Another original document</button>`:""}</div>`;
  }).join(""):'<div class="empty"><span class="empty-icon" aria-hidden="true">▤</span><strong>Your bill is empty</strong><p>Tap + beside any service to get started.</p></div>';
  renderTotals();
}
$("filters").addEventListener("click",e=>{const b=e.target.closest("[data-category]");if(!b)return;state.category=b.dataset.category;state.query="";$("search").value="";renderFilters();renderCatalog();$("filters").querySelector("[data-category=\""+state.category+"\"]")?.focus({preventScroll:true})});
$("search").addEventListener("input",e=>{state.query=e.target.value;if(state.category!=="all"){state.category="all";renderFilters()}renderCatalog()});
$("catalog").addEventListener("click",e=>{const b=e.target.closest("[data-add]");if(b){addService(b.dataset.add);b.classList.add("added");b.textContent="✓";setTimeout(()=>{b.classList.remove("added");b.textContent="+"},420)}});
$("cart").addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;
  if(b.dataset.remove){state.cart=state.cart.filter(l=>l.id!==Number(b.dataset.remove));renderCart()}
  else if(b.dataset.step){const line=state.cart.find(l=>l.id===Number(b.dataset.id));if(line){line.qty=Math.max(1,Math.min(maxQty,line.qty+Number(b.dataset.step)));const step=b.dataset.step, id=b.dataset.id;renderCart();$("cart").querySelector('[data-step="'+step+'"][data-id="'+id+'"]')?.focus({preventScroll:true})}}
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
