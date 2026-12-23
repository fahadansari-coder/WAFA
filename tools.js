// Size comparison
document.querySelectorAll("[data-close-tool]").forEach(b=>b.onclick=()=>b.closest("dialog").close());
// Only print confirmed dimensions. The remaining silhouettes illustrate relative size.
const formats=[
 ["l-small",86,54,"ID card • example"],["l-aadhaar",86,170,"Tall card • example"],
 ["l-medium",148,210,"Medium • example"],["l-a4",210,297,"210 × 297 mm"],
 ["l-legal",215.9,355.6,"US Legal • 8½ × 14 in"],["l-jumbo",297,420,"Jumbo • example"]
].filter(([id])=>services.has(id));
function compare(){
  $("formats").innerHTML=formats.map(([id,w,h,desc])=>{
    const s=services.get(id);
    return `<button type="button" data-format="${id}" aria-pressed="false"><span class="stage"><i style="width:${w/4.2}%;height:${h/4.2}%"></i></span><b>${escapeHTML(s.name)}</b><small>${desc}</small><strong>${money(priceFor(s,1))}</strong></button>`;
  }).join("");
}
$("sizeOpen").onclick=()=>{compare();$("sizeAdd").disabled=true;$("sizeAdd").textContent="Choose a size";$("sizes").showModal()};
$("formats").onclick=e=>{
  const b=e.target.closest("[data-format]");if(!b)return;
  for(const item of $("formats").children)item.setAttribute("aria-pressed",String(item===b));
  const s=services.get(b.dataset.format);
  $("sizeAdd").disabled=false;$("sizeAdd").textContent="Add "+s.name+" · "+money(priceFor(s,1));
  $("sizeAdd").onclick=()=>{$("sizes").close();addService(s.id)};
};
