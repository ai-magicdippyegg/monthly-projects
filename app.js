"use strict";
const STORAGE_KEY = "layerlog.data.v1";
const $ = (selector) => document.querySelector(selector);
const el = { printForm: $("#print-form"), spoolForm: $("#spool-form"), spoolDialog: $("#spool-dialog"), spoolSelect: $("#print-spool"), spoolHint: $("#spool-hint"), spoolList: $("#spool-list"), spoolEmpty: $("#spool-empty"), printList: $("#print-list"), printsEmpty: $("#prints-empty"), search: $("#search-prints"), filter: $("#filter-status"), toast: $("#toast") };
const blank = () => ({ spools: [], prints: [] });
let state = loadState(), toastTimer;
function uid() { return window.crypto?.randomUUID?.() || "id-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 9); }
function todayISO() { const d = new Date(); return [d.getFullYear(), String(d.getMonth()+1).padStart(2,"0"), String(d.getDate()).padStart(2,"0")].join("-"); }
function loadState() {
  try { const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null"); if (!saved || !Array.isArray(saved.spools) || !Array.isArray(saved.prints)) return blank(); return { spools: saved.spools.filter(x => x && typeof x.id === "string"), prints: saved.prints.filter(x => x && typeof x.id === "string") }; }
  catch { return blank(); }
}
function saveState(message) { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); render(); if (message) toast(message); } catch { toast("Could not save. Browser storage may be full or disabled.", true); } }
function esc(value) { return String(value ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" })[c]); }
function num(value, fallback=0) { const n = Number(value); return Number.isFinite(n) ? n : fallback; }
function money(value) { return new Intl.NumberFormat("en-AU", {style:"currency",currency:"AUD"}).format(num(value)); }
function dateLabel(value) { if (!value) return "Date not set"; const d = new Date(value+"T00:00:00"); return Number.isNaN(d.getTime()) ? "Date not set" : new Intl.DateTimeFormat("en-AU",{day:"numeric",month:"short",year:"numeric"}).format(d); }
function durationLabel(value) { const m = Math.max(0,Math.round(num(value))); if (!m) return "Time not recorded"; const h=Math.floor(m/60),r=m%60; return h ? h+"h "+(r?r+"m":"") : m+" min"; }
function toast(message,error=false) { clearTimeout(toastTimer); el.toast.textContent=message; el.toast.classList.toggle("error",error); el.toast.classList.add("show"); toastTimer=setTimeout(()=>el.toast.classList.remove("show"),2800); }
function statusLabel(s) { return ({completed:"Completed",failed:"Failed",stopped:"Stopped"})[s] || "Logged"; }
function renderMetrics() {
  const grams=state.prints.reduce((s,p)=>s+Math.max(0,num(p.grams)),0);
  const cost=state.prints.reduce((s,p)=>s+Math.max(0,num(p.grams))*Math.max(0,num(p.costPerKg))/1000,0);
  $("#metric-prints").textContent=String(state.prints.length);
  $("#metric-grams").innerHTML=esc(new Intl.NumberFormat("en-AU",{maximumFractionDigits:1}).format(grams))+" <small>g</small>";
  $("#metric-cost").textContent=money(cost);
  $("#metric-spools").textContent=String(state.spools.filter(s=>num(s.remainingGrams)>0).length);
}
function renderSpoolSelect() {
  const previous=el.spoolSelect.value;
  el.spoolSelect.innerHTML='<option value="">No spool selected</option>'+state.spools.map(s=>'<option value="'+esc(s.id)+'">'+esc(s.name)+" · "+esc(Math.max(0,num(s.remainingGrams)).toFixed(0))+" g left</option>").join("");
  if (state.spools.some(s=>s.id===previous)) el.spoolSelect.value=previous;
  updateSpoolHint();
}
function updateSpoolHint() {
  const s=state.spools.find(x=>x.id===el.spoolSelect.value);
  el.spoolHint.textContent=s ? "This print will be deducted from "+s.name+". "+Math.max(0,num(s.remainingGrams)).toFixed(1)+" g currently remaining." : "Choose a spool to deduct the filament from its remaining amount.";
}
function renderSpools() {
  el.spoolList.innerHTML=state.spools.map(s=>{
    const remaining=Math.max(0,num(s.remainingGrams)),total=Math.max(remaining,num(s.totalGrams,remaining)),pct=total>0?Math.max(0,Math.min(100,remaining/total*100)):0;
    return '<article class="spool-card"><div class="spool-topline"><div class="spool-title"><strong>'+esc(s.name)+'</strong><span class="spool-subtitle">'+esc(s.material||"Other")+(s.colour?" · "+esc(s.colour):"")+'</span></div><span class="spool-amount">'+remaining.toFixed(1)+' g</span></div><div class="progress-track" role="progressbar" aria-label="'+esc(s.name)+' remaining" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.round(pct)+'"><div class="progress-fill" style="width:'+pct+'%"></div></div><div class="spool-bottomline"><span>'+money(s.costPerKg)+' / kg · '+Math.round(pct)+'% left</span><button class="delete-spool" type="button" data-delete-spool="'+esc(s.id)+'" aria-label="Remove '+esc(s.name)+'">Remove</button></div></article>';
  }).join("");
  el.spoolEmpty.hidden=state.spools.length>0;
}
function renderPrints() {
  const q=el.search.value.trim().toLowerCase(),filter=el.filter.value;
  const matches=[...state.prints].sort((a,b)=>String(b.date||"").localeCompare(String(a.date||""))||num(b.createdAt)-num(a.createdAt))
    .filter(p=>filter==="all"||p.status===filter)
    .filter(p=>[p.model,p.printer,p.spoolName,p.material,p.notes].join(" ").toLowerCase().includes(q));
  el.printList.innerHTML=matches.map(p=>{
    const details=[p.printer,p.material,p.colour].filter(Boolean).map(esc).join(" · "),cost=Math.max(0,num(p.grams))*Math.max(0,num(p.costPerKg))/1000;
    return '<article class="print-row"><div class="print-main"><strong title="'+esc(p.model)+'">'+esc(p.model)+'</strong><small>'+esc(dateLabel(p.date))+(details?" · "+details:"")+'</small>'+(p.notes?'<small>'+esc(p.notes)+'</small>':"")+'</div><div class="print-meta"><strong>'+esc(num(p.grams).toFixed(1))+' g · '+esc(durationLabel(p.duration))+'</strong><small>'+money(cost)+' estimated</small></div><span class="status status-'+esc(p.status||"completed")+'">'+esc(statusLabel(p.status))+'</span><button class="delete-print" type="button" data-delete-print="'+esc(p.id)+'" aria-label="Delete print '+esc(p.model)+'">Delete</button></article>';
  }).join("");
  el.printsEmpty.hidden=state.prints.length>0;
  if (state.prints.length && !matches.length) el.printList.innerHTML='<div class="no-matches">No prints match that search.</div>';
  $("#list-count").textContent=state.prints.length?"Showing "+matches.length+" of "+state.prints.length+" prints":"";
}
function render() { renderMetrics(); renderSpoolSelect(); renderSpools(); renderPrints(); }
function openSpoolDialog() { el.spoolForm.reset(); el.spoolDialog.showModal(); $("#spool-name").focus(); }
function addSpool(event) {
  event.preventDefault(); const f=new FormData(el.spoolForm),grams=num(f.get("grams"),-1),cost=num(f.get("cost"));
  if (!String(f.get("name")||"").trim()||grams<0||cost<0) { toast("Enter a spool name and valid amounts.",true); return; }
  state.spools.unshift({id:uid(),name:String(f.get("name")).trim(),material:String(f.get("material")||"Other"),colour:String(f.get("colour")||"").trim(),totalGrams:grams,remainingGrams:grams,costPerKg:cost,createdAt:Date.now()});
  el.spoolDialog.close(); saveState("Spool added to your shelf.");
}
function addPrint(event) {
  event.preventDefault(); const f=new FormData(el.printForm),model=String(f.get("model")||"").trim(),grams=num(f.get("grams"),-1),spool=state.spools.find(s=>s.id===String(f.get("spool")||""));
  if (!model||grams<=0) { toast("Add a print name and a filament amount greater than zero.",true); return; }
  if (spool&&grams>num(spool.remainingGrams)) { toast("That spool only has "+num(spool.remainingGrams).toFixed(1)+" g left.",true); return; }
  if (spool) spool.remainingGrams=Math.max(0,num(spool.remainingGrams)-grams);
  state.prints.unshift({id:uid(),model,printer:String(f.get("printer")||"").trim(),spoolId:spool?.id||null,spoolName:spool?.name||"",material:spool?.material||"",colour:spool?.colour||"",grams,costPerKg:spool?num(spool.costPerKg):0,duration:Math.max(0,num(f.get("duration"))),date:String(f.get("date")||todayISO()),status:String(f.get("status")||"completed"),notes:String(f.get("notes")||"").trim(),createdAt:Date.now()});
  el.printForm.reset(); $("#print-date").value=todayISO(); saveState("Print saved to your log.");
}
function deletePrint(id) {
  const i=state.prints.findIndex(p=>p.id===id); if(i<0)return;
  const [p]=state.prints.splice(i,1),spool=state.spools.find(s=>s.id===p.spoolId);
  if(spool)spool.remainingGrams=Math.min(num(spool.totalGrams),num(spool.remainingGrams)+num(p.grams));
  saveState(spool?"Print removed. Its filament was returned to the spool.":"Print removed from your log.");
}
function deleteSpool(id) {
  const spool=state.spools.find(s=>s.id===id); if(!spool||!confirm('Remove "'+spool.name+'" from your shelf? Past print records will be kept.'))return;
  state.spools=state.spools.filter(s=>s.id!==id); state.prints.forEach(p=>{if(p.spoolId===id)p.spoolId=null;});
  saveState("Spool removed. Past print records were kept.");
}
function exportData() {
  const payload={format:"layerlog-backup",version:1,exportedAt:new Date().toISOString(),data:state};
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),link=document.createElement("a");
  link.href=url;link.download="layerlog-backup-"+todayISO()+".json";document.body.append(link);link.click();link.remove();URL.revokeObjectURL(url);toast("Backup exported.");
}
function importData(event) {
  const file=event.target.files?.[0];if(!file)return;const reader=new FileReader();
  reader.onload=()=>{
    try {
      const payload=JSON.parse(String(reader.result)),incoming=payload?.format==="layerlog-backup"?payload.data:payload;
      if(!incoming||!Array.isArray(incoming.spools)||!Array.isArray(incoming.prints))throw new Error("This file is not a LayerLog backup.");
      const goodSpools=incoming.spools.every(x=>x&&typeof x.id==="string"&&typeof x.name==="string"),goodPrints=incoming.prints.every(x=>x&&typeof x.id==="string"&&typeof x.model==="string");
      if(!goodSpools||!goodPrints)throw new Error("The backup data is incomplete.");
      if(!confirm("Import "+incoming.prints.length+" prints and "+incoming.spools.length+" spools? This replaces the data currently in this browser."))return;
      state={spools:incoming.spools,prints:incoming.prints};saveState("Backup imported.");
    } catch(error) { toast(error.message||"Could not read that backup file.",true); }
    finally { event.target.value=""; }
  };
  reader.onerror=()=>{toast("Could not read that file.",true);event.target.value="";};reader.readAsText(file);
}
el.printForm.addEventListener("submit",addPrint);el.spoolForm.addEventListener("submit",addSpool);el.spoolSelect.addEventListener("change",updateSpoolHint);
el.search.addEventListener("input",renderPrints);el.filter.addEventListener("change",renderPrints);
el.spoolList.addEventListener("click",event=>{const b=event.target.closest("[data-delete-spool]");if(b)deleteSpool(b.dataset.deleteSpool);});
el.printList.addEventListener("click",event=>{const b=event.target.closest("[data-delete-print]");if(b)deletePrint(b.dataset.deletePrint);});
$("#add-spool-button").addEventListener("click",openSpoolDialog);$("#empty-add-spool").addEventListener("click",openSpoolDialog);
$("#close-spool-dialog").addEventListener("click",()=>el.spoolDialog.close());$("#cancel-spool").addEventListener("click",()=>el.spoolDialog.close());
$("#export-button").addEventListener("click",exportData);$("#import-file").addEventListener("change",importData);
document.addEventListener("keydown",event=>{if(event.key==="/"&&!["INPUT","TEXTAREA","SELECT"].includes(document.activeElement?.tagName)){event.preventDefault();el.search.focus();}});
$("#print-date").value=todayISO();render();
