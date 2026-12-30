/* ================= Placeholders (no need to edit below) ================= */
const STOCK = ["1600585154340-be6161a56a0c","1486406146926-c627a92ad1ab","1487958449943-2429e8be8625","1600596542815-ffad4c1539a9",
  "1518005020951-eccb494ad742","1497366216548-37526070297c","1600607687939-ce8a6c25118c","1479839672679-a46483c0e7c8",
  "1512917774080-9991f1c4c750","1580587771525-78b9dba3b914","1511818966892-d7d671e672a2","1564013799919-ab600027ffc6"];
const stock = i => `https://images.unsplash.com/photo-${STOCK[i % STOCK.length]}?auto=format&fit=crop&w=1600&q=75`;

// Drawn stand-in used if a photo cannot load
function fallback(i){
  const t = 200 + (i*37)%90, w = 260 + (i*53)%180;
  return "data:image/svg+xml," + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><rect width="800" height="600" fill="#c9c8c1"/><rect y="440" width="800" height="160" fill="#8d8b83"/>
   <path d="M${400-w/2} 440V${t}H${400+w/2}V440Z" fill="#a9a69c"/><path d="M${400+w/2} 440V${t}l80 40V440Z" fill="#6f6d66"/>
   <path d="M${430-w/2} ${t+40}h${w-60}v45h-${w-60}zM${430-w/2} ${t+125}h${w-60}v45h-${w-60}z" fill="#3b3a36"/></svg>`);
}

// Procedural orthographic floor plan: walls, doors, windows, stair. No text.
function planSVG(seed, level){
  let s = seed*97 + 13;
  const rnd = () => (s = (s*16807) % 2147483647) / 2147483647;
  const W = 280 + Math.floor(rnd()*60), H = 190 + Math.floor(rnd()*50), x0 = (400-W)/2, y0 = (300-H)/2;
  s += level*7919;                     // same outline, different rooms per level
  const rooms = [], walls = [];
  (function split(x,y,w,h,d){
    const vert = w > h*1.15;
    if (d > 2 || (vert ? w : h) < 120){ rooms.push([x,y,w,h]); return; }
    const c = Math.round((vert ? w : h) * (.38 + rnd()*.24));
    walls.push({vert, x: vert ? x+c : x, y: vert ? y : y+c, len: vert ? h : w});
    if (vert){ split(x,y,c,h,d+1); split(x+c,y,w-c,h,d+1); }
    else     { split(x,y,w,c,d+1); split(x,y+c,w,h-c,d+1); }
  })(x0,y0,W,H,0);
  let o = `<rect x="${x0}" y="${y0}" width="${W}" height="${H}" stroke-width="6"/>`;
  walls.forEach(q => {
    const a = q.len*.18, g = 22;
    o += q.vert
      ? `<path d="M${q.x} ${q.y}v${a}M${q.x} ${q.y+a+g}V${q.y+q.len}" stroke-width="4"/><path d="M${q.x} ${q.y+a}h${g}A${g} ${g} 0 0 1 ${q.x} ${q.y+a+g}" stroke-width=".8"/>`
      : `<path d="M${q.x} ${q.y}h${a}M${q.x+a+g} ${q.y}H${q.x+q.len}" stroke-width="4"/><path d="M${q.x+a} ${q.y}v${g}A${g} ${g} 0 0 0 ${q.x+a+g} ${q.y}" stroke-width=".8"/>`;
  });
  rooms.forEach(([x,y,w,h], i) => {
    if (i === 0){                                                   // stair
      const n = Math.min(9, Math.floor((w-16)/8));
      for (let k=0;k<=n;k++) o += `<path d="M${x+8+k*8} ${y+8}v${Math.min(38,h-16)}" stroke-width=".8"/>`;
      o += `<path d="M${x+8} ${y+8+Math.min(19,(h-16)/2)}h${n*8}" stroke-width=".8"/>`;
    } else if (w>50 && h>50){
      o += rnd() > .5
        ? `<rect x="${x+w*.3}" y="${y+h*.35}" width="${w*.4}" height="${h*.3}" stroke-width=".8"/>`
        : `<rect x="${x+w-38}" y="${y+h-48}" width="28" height="38" stroke-width=".8"/><path d="M${x+w-38} ${y+h-38}h28" stroke-width=".8"/>`;
    }
    const win = (px,py,hz) => o += `<rect x="${px}" y="${py}" width="${hz?32:6}" height="${hz?6:32}" fill="var(--bg)" stroke-width=".8"/>`;
    if (Math.abs(y-y0)<1)       win(x+w/2-16, y0-3, true);
    if (Math.abs(y+h-y0-H)<1)   win(x+w/2-16, y0+H-3, true);
    if (Math.abs(x-x0)<1)       win(x0-3, y+h/2-16, false);
    if (Math.abs(x+w-x0-W)<1)   win(x0+W-3, y+h/2-16, false);
  });
  return `<svg class="layer plan" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet" style="background:var(--bg)" fill="none" stroke="var(--ink)" aria-hidden="true">${o}</svg>`;
}

/* ================= App ================= */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const pad = n => String(n).padStart(2,"0");
const store = { get(k){ try{return localStorage.getItem(k)}catch(e){return null} }, set(k,v){ try{localStorage.setItem(k,v)}catch(e){} } };
const num = p => projects.indexOf(p);

// Placeholders appear only while a project has none of its own media
const isReal = p => !!(p.localRender || p.localPlan || p.localVideo || p.gallery.length || p.floorPlans.length);
const planImg = (src, alt) => `<img class="layer plan plan-img" src="${src}" alt="${alt}">`;
const render = p => p.localRender || p.gallery[0] || (isReal(p) ? fallback(num(p)) : stock(num(p)));
const photos = p => p.gallery.length ? p.gallery : p.localRender ? [p.localRender]
  : isReal(p) ? [] : [stock(num(p)), stock(num(p)+4), stock(num(p)+7)];
const plans  = p => {
  const own = p.floorPlans.length ? p.floorPlans : p.localPlan ? [p.localPlan] : [];
  return own.length || isReal(p) ? own.map(src => planImg(src, "Floor plan"))
                                 : [0,1,2].map(l => planSVG(num(p)+1, l));
};
const tilePlan = p => {
  const own = p.localPlan || p.floorPlans[0];
  return own ? planImg(own, "") : isReal(p) ? "" : planSVG(num(p)+1, 0);
};
const img = (src, i, alt, extra="") => `<img class="layer ${extra}" src="${src}" alt="${alt}" loading="lazy" draggable="false" data-fb="${i}">`;
document.addEventListener("error", e => {
  const t = e.target;
  if (t.tagName === "IMG" && t.dataset.fb !== undefined){ t.src = fallback(+t.dataset.fb); delete t.dataset.fb; }
}, true);

let filter = "ALL", view = "grid", current = null, tab = "images", slide = 0, lastFocus = null, pushed = false;
const list = () => projects.filter(p => filter === "ALL" || p.category === filter);
const stage = $("#stage");

// draw each tile's outline once, when it first scrolls into view
const seen = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting){ e.target.classList.add("seen"); seen.unobserve(e.target); }
}), {threshold:.35});
function drawTiles(){
  const items = list();
  stage.innerHTML = items.map(p => `
    <button class="tile" style="--d:${(items.indexOf(p)%4)*.12}s" data-id="${p.id}" aria-label="${p.title}, ${p.location}, ${p.year}">
      ${img(render(p), num(p), "")}
      ${tilePlan(p)}
      <span class="cap"><span class="font-semibold text-sm">${p.title}</span><span class="mono" style="font-size:10px;text-align:right">${p.location}<br>${p.year}</span></span>
      <svg class="trace" aria-hidden="true"><rect class="intro" pathLength="100"/><rect class="over" pathLength="100"/></svg>
    </button>`).join("");
  [...stage.children].forEach(t => seen.observe(t));
  if (!items.length) stage.innerHTML = `<p class="mono muted col-span-full" style="padding:96px 16px;text-align:center">Projects coming soon</p>`;
  $("#footRange").textContent = filter === "ALL" ? "Selected Works" : `Selected Works — ${filter}`;
  stage.scrollLeft = 0;
}
stage.addEventListener("click", e => { const t = e.target.closest(".tile"); if (t) openProject(t.dataset.id); });

/* Theme, plan, view, filter */
function setTheme(dark){
  document.documentElement.classList.toggle("dark", dark);
  $("#theme").textContent = dark ? "Light" : "Dark";
  store.set("cas-theme", dark ? "dark" : "light");
}
$("#theme").onclick = () => setTheme(!document.documentElement.classList.contains("dark"));
$("#planToggle").onclick = e => {
  const on = stage.classList.toggle("plan-on");
  e.currentTarget.setAttribute("aria-pressed", on);
  e.currentTarget.textContent = "Plan: " + (on ? "On" : "Off");
};
$$("[data-view]").forEach(b => b.onclick = () => {
  view = b.dataset.view;
  const strip = view === "strip";
  $$("[data-view]").forEach(x => x.setAttribute("aria-pressed", x === b));
  stage.classList.toggle("strip", strip);
  document.body.classList.toggle("is-strip", strip);
  $("#footer").hidden = strip;
  stage.scrollLeft = 0; window.scrollTo(0,0);
});
$$("[data-filter]").forEach(b => b.onclick = () => {
  filter = b.dataset.filter;
  $$("[data-filter]").forEach(x => x.setAttribute("aria-pressed", x === b));
  drawTiles(); window.scrollTo(0,0);
});

/* Strip: one project per mouse-wheel step */
let wheelSum = 0, lockUntil = 0;
stage.addEventListener("wheel", e => {
  if (view !== "strip" || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
  e.preventDefault();
  if (Date.now() < lockUntil) return;
  wheelSum += e.deltaY * (e.deltaMode === 1 ? 40 : 1);
  if (Math.abs(wheelSum) < 40) return;
  const tiles = [...stage.children], x = stage.scrollLeft;
  const at = tiles.reduce((best,t,i) => Math.abs(t.offsetLeft-x) < Math.abs(tiles[best].offsetLeft-x) ? i : best, 0);
  const to = tiles[Math.max(0, Math.min(tiles.length-1, at + Math.sign(wheelSum)))];
  stage.scrollTo({left:to.offsetLeft, behavior:"smooth"});
  wheelSum = 0; lockUntil = Date.now() + 550;
}, {passive:false});

/* Drawers */
function showDrawer(d){
  if (!$(".drawer.open")) lastFocus = document.activeElement;
  $$(".drawer").forEach(x => { x.classList.toggle("open", x===d); x.inert = x!==d; });
  $("#scrim").classList.add("open");
  $("main").inert = true; $$(".corner").forEach(c => c.inert = true);
  document.documentElement.style.overflow = "hidden";
  setTimeout(() => d.querySelector("[data-close]").focus(), 60);
}
function hideDrawers(){
  closeZoom();
  if (!$(".drawer.open")) return;
  $$(".drawer").forEach(x => { x.classList.remove("open"); x.inert = true; });
  $("#scrim").classList.remove("open");
  $("main").inert = false; $$(".corner").forEach(c => c.inert = false);
  document.documentElement.style.overflow = "";
  $("#media").innerHTML = ""; current = null;
  if (lastFocus && lastFocus.isConnected) lastFocus.focus({preventScroll:true});
}
function closeAll(){
  if (current && pushed){ pushed = false; history.back(); return; }
  if (current) history.replaceState(null, "", location.pathname + location.search);
  hideDrawers();
}
$("#openStudio").onclick = e => { e.currentTarget.classList.add("opened"); showDrawer($("#studio")); $("#studio").scrollTop = 0; };

/* Studio panel: moving headings */
$("#scrim").onclick = closeAll;
$$("[data-close]").forEach(b => b.onclick = closeAll);

/* Project detail + direct links (#project/id) */
function openProject(id, fromLink){
  if (!projects.some(p => p.id === id)) return;
  if (!fromLink){ history.pushState(null, "", "#project/" + id); pushed = true; }
  current = projects.find(p => p.id === id);
  tab = "images"; slide = 0;
  drawProject(); showDrawer($("#project"));
  $("#project").scrollTop = 0;
}
function step(dir){
  const set = list().includes(current) ? list() : projects;
  current = set[(set.indexOf(current) + dir + set.length) % set.length];
  history.replaceState(null, "", "#project/" + current.id);
  slide = 0; drawProject();
}
$("#prev").onclick = () => step(-1);
$("#next").onclick = () => step(1);

function drawProject(){
  const p = current, set = list().includes(p) ? list() : projects;
  $("#pIndex").textContent = `${pad(set.indexOf(p)+1)} / ${pad(set.length)} — ${p.category}`;
  $("#pTitle").textContent = p.title;
  $("#pNote").textContent = p.note;
  $("#pMeta").innerHTML = [["Location",p.location],["Category",p.category],["Area",p.area],["Year",p.year]]
    .map(([k,v]) => `<div class="row"><dt class="muted">${k}</dt><dd>${v}</dd></div>`).join("");
  $("#ytTop").href = p.youtubeUrl || STUDIO.youtube;
  $("[data-tab=images]").textContent = `Images (${photos(p).length})`;
  $("[data-tab=plans]").textContent = `Floor Plans (${plans(p).length})`;
  const has = { images: photos(p).length, plans: plans(p).length, motion: p.localVideo || !isReal(p) };
  $$("[data-tab]").forEach(t => t.hidden = !has[t.dataset.tab]);
  if (!has[tab]) tab = Object.keys(has).find(k => has[k]);
  drawMedia();
}
$$("[data-tab]").forEach(b => b.onclick = () => { tab = b.dataset.tab; slide = 0; drawMedia(); });

const TRACE = `<svg class="trace" aria-hidden="true"><rect class="base"/><rect class="run" pathLength="100"/></svg>`;
function slides(){
  const p = current;
  return tab === "plans"
    ? plans(p).map(h => h.replace('class="layer plan', 'class="layer'))
    : photos(p).map((src,i) => img(src, num(p)+i, `${p.title}, view ${i+1}`));
}
function drawMedia(){
  const p = current, m = $("#media");
  $$("[data-tab]").forEach(b => b.setAttribute("aria-selected", b.dataset.tab === tab));
  if (tab === "motion"){
    m.innerHTML = `<div class="viewer">${TRACE}<div class="frame" style="cursor:default">
        ${p.localVideo ? `<video class="layer" style="object-fit:cover" src="${p.localVideo}" autoplay muted loop playsinline></video>`
                       : img(render(p), num(p), p.title, "ken")}
        </div><span class="vcap mono">● Looping walkthrough preview</span></div>
      <div class="p-3"><a class="btn" target="_blank" rel="noopener" href="${p.youtubeUrl || STUDIO.youtube}">Watch full walkthrough ↗</a></div>`;
    return;
  }
  const all = slides();
  m.innerHTML = `<div class="viewer" id="viewer">${TRACE}<div id="slide" class="frame"></div>
      <button class="btn arrow" style="left:12px" data-go="-1" aria-label="Previous">←</button>
      <button class="btn arrow" style="right:12px" data-go="1" aria-label="Next">→</button>
      <button class="btn" id="vFull" style="position:absolute;top:12px;right:12px">⤢ Full screen</button>
      <div class="vcap mono"><span id="vText"></span><span id="vNum"></span></div></div>
    <div class="thumbs">${all.map((h,i) => `<button class="thumb" data-i="${i}" aria-label="Show ${pad(i+1)}">${h}</button>`).join("")}</div>`;
  m.querySelectorAll("[data-go]").forEach(b => b.onclick = () => go(slide + +b.dataset.go));
  m.querySelectorAll("[data-i]").forEach(b => b.onclick = () => go(+b.dataset.i));
  let x = null, y = null;                                  // swipe
  const v = $("#viewer");
  v.onpointerdown = e => { if (!e.target.closest("button")){ x = e.clientX; y = e.clientY; } };
  v.onpointerup = e => {
    if (x === null) return;
    const dx = e.clientX - x, dy = e.clientY - y; x = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(slide + (dx < 0 ? 1 : -1));
    else if (Math.hypot(dx,dy) < 8 && e.button === 0) setTimeout(openZoom, 0);
  };
  v.onpointercancel = () => x = null;
  $("#vFull").onclick = openZoom;
  go(slide);
}
function go(i){
  const all = slides();
  slide = (i + all.length) % all.length;
  $("#slide").innerHTML = all[slide];
  $("#vNum").textContent = `${pad(slide+1)} / ${pad(all.length)}`;
  $("#vText").textContent = tab === "plans" ? "" : current.title;
  $$(".thumb").forEach((t,k) => t.setAttribute("aria-current", k === slide));
}

/* Full-screen zoom: pinch, tap or click, mouse wheel, drag to pan, swipe to change */
const zoom = $("#zoom"), area = $("#zArea"), content = $("#zContent"), pts = new Map();
let z = 1, tx = 0, ty = 0, moved = 0, start = null, pinched = false;
function apply(){
  const mx = (z-1)*area.clientWidth/2, my = (z-1)*area.clientHeight/2;
  tx = Math.max(-mx, Math.min(mx, tx)); ty = Math.max(-my, Math.min(my, ty));
  content.style.transform = `translate(${tx}px,${ty}px) scale(${z})`;
  $("#zReset").textContent = Math.round(z*100) + "%";
  area.classList.toggle("zoomed", z > 1);
}
const fromCentre = (x,y) => { const r = area.getBoundingClientRect(); return [x-r.left-r.width/2, y-r.top-r.height/2]; };
function zoomAt(next, px=0, py=0){                 // keeps the point under the finger or cursor still
  next = Math.max(1, Math.min(6, next));
  tx = px - (px-tx)*next/z; ty = py - (py-ty)*next/z; z = next; apply();
}
function showZoom(){
  content.innerHTML = slides()[slide];
  content.querySelectorAll("img").forEach(i => i.loading = "eager");
  $("#zNum").textContent = `${current.title} — ${pad(slide+1)} / ${pad(slides().length)}`;
  z = 1; tx = ty = 0; apply();
}
function openZoom(){
  if (!current || tab === "motion") return;
  zoom.hidden = false; $("#project").inert = true; pts.clear(); showZoom(); $("#zClose").focus();
}
function closeZoom(){
  if (zoom.hidden) return;
  zoom.hidden = true; content.innerHTML = ""; $("#project").inert = false;
  if ($("#vFull")) $("#vFull").focus({preventScroll:true});
}
const zStep = d => { go(slide+d); showZoom(); };
$("#zClose").onclick = closeZoom;
$("#zPrev").onclick = () => zStep(-1);  $("#zNext").onclick = () => zStep(1);
$("#zIn").onclick = () => zoomAt(z*1.5); $("#zOut").onclick = () => zoomAt(z/1.5);
$("#zReset").onclick = () => zoomAt(1);
area.addEventListener("wheel", e => { e.preventDefault(); zoomAt(z*Math.exp(-e.deltaY*.002), ...fromCentre(e.clientX,e.clientY)); }, {passive:false});
area.onpointerdown = e => {
  try{ area.setPointerCapture(e.pointerId); }catch(err){}
  pts.set(e.pointerId, {x:e.clientX, y:e.clientY});
  if (pts.size === 1){ moved = 0; pinched = false; start = {x:e.clientX, y:e.clientY}; } else pinched = true;
};
area.onpointermove = e => {
  const p = pts.get(e.pointerId); if (!p) return;
  const before = [...pts.values()].map(q => ({...q}));
  const dx = e.clientX-p.x, dy = e.clientY-p.y; p.x = e.clientX; p.y = e.clientY;
  moved += Math.abs(dx)+Math.abs(dy);
  if (pts.size === 2){
    const [a,b] = before, [c,d] = [...pts.values()];
    const mid = fromCentre((c.x+d.x)/2, (c.y+d.y)/2);
    tx += (c.x+d.x-a.x-b.x)/2; ty += (c.y+d.y-a.y-b.y)/2;
    zoomAt(z*Math.hypot(c.x-d.x,c.y-d.y)/(Math.hypot(a.x-b.x,a.y-b.y) || 1), ...mid);
  } else if (z > 1){ tx += dx; ty += dy; apply(); }
};
area.onpointerup = e => {
  if (!pts.delete(e.pointerId) || pts.size || pinched) return;
  const dx = e.clientX-start.x, dy = e.clientY-start.y;
  if (moved < 10) zoomAt(z > 1 ? 1 : 2.5, ...fromCentre(e.clientX,e.clientY));      // tap or click
  else if (z === 1 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) zStep(dx < 0 ? 1 : -1);
};
area.onpointercancel = e => pts.delete(e.pointerId);
window.addEventListener("resize", () => { if (!zoom.hidden) apply(); });

$("#share").onclick = async e => {
  const b = e.currentTarget, url = location.href;
  if (navigator.share && matchMedia("(pointer:coarse)").matches){
    try{ await navigator.share({title:current.title + " — CAS", url}); }catch(err){}
    return;
  }
  try{ await navigator.clipboard.writeText(url); b.textContent = "Copied"; }
  catch(err){ prompt("Copy this link:", url); return; }
  setTimeout(() => b.textContent = "Share", 1500);
};

document.addEventListener("keydown", e => {
  if (!zoom.hidden){
    if (e.key === "Escape") closeZoom();
    else if (e.key === "ArrowLeft") zStep(-1);
    else if (e.key === "ArrowRight") zStep(1);
    else if (e.key === "+" || e.key === "=") zoomAt(z*1.5);
    else if (e.key === "-") zoomAt(z/1.5);
    return;
  }
  if (e.key === "Escape") closeAll();
  if (current && tab !== "motion" && (e.key === "ArrowLeft" || e.key === "ArrowRight")){
    e.preventDefault(); go(slide + (e.key === "ArrowRight" ? 1 : -1));
  }
});

function syncLink(){
  const m = location.hash.match(/^#project\/(.+)$/);
  if (m){ if (!current || current.id !== m[1]) openProject(m[1], true); }
  else { pushed = false; if (current) hideDrawers(); }
}
window.addEventListener("popstate", syncLink);
window.addEventListener("hashchange", syncLink);

/* Headings: labels type out, the studio name rises word by word, one line keeps changing */
const heads = $$("#studio .sec > p.mono.muted:first-child");
heads.forEach(h => {
  const text = h.textContent;
  h.classList.add("head"); h.setAttribute("aria-label", text);
  h.innerHTML = `<span aria-hidden="true">${[...text].map((c,i) => `<i style="--i:${i}">${c}</i>`).join("")}</span>`;
});
const name = $("#studioName");
name.setAttribute("aria-label", name.textContent);
name.innerHTML = name.textContent.split(" ").map((w,i) => `<span class="word" aria-hidden="true"><b style="--i:${i}">${w}</b></span>`).join(" ");
const headWatch = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("go", e.isIntersecting)));
[...heads, name].forEach(h => headWatch.observe(h));
let w = 0;
setInterval(() => {
  if (!$("#studio").classList.contains("open") || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const el = $("#rotate"); w = (w+1) % WORDS.length; el.textContent = WORDS[w];
  el.style.animation = "none"; void el.offsetWidth; el.style.animation = "";
}, 2200);

/* Large logo and browser-tab icon, built from the logo above */
const navyD = $("#casNavy").getAttribute("d"), goldD = $("#casGold").getAttribute("d");
$("#bigMark").innerHTML = `<path class="body" d="${navyD}"/><path class="draw" pathLength="1" d="${goldD}"/>`;
const icon = document.createElement("link");
icon.rel = "icon";
icon.href = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -72 646 646"><path fill="#232833" d="${navyD}"/><path fill="#B8955F" d="${goldD}"/></svg>`);
document.head.appendChild(icon);

/* Fill studio details */
$("#email").href = "mailto:" + STUDIO.email; $("#email").textContent = STUDIO.email;
$("#phone").href = "tel:" + STUDIO.phone.replace(/[^+\d]/g,""); $("#phone").textContent = STUDIO.phone;
$("#map").href = STUDIO.mapUrl;
const me = STUDIO.architect;
if (me.name || me.photo){
  $("#architect").hidden = false;
  $("#architect").innerHTML = `${me.photo ? `<img class="avatar w-20 h-20 object-cover shrink-0" src="${me.photo}" alt="${me.name || "Principal Architect"}">` : ""}
    <div>${me.name ? `<p class="font-semibold text-sm m-0">${me.name}</p>` : ""}<p class="mono muted m-0 mt-1">Principal Architect${me.nec ? " · NEC " + me.nec : ""}</p></div>`;
}
$$("[data-chat]").forEach(a => a.href = STUDIO[a.dataset.chat]);
$("#whatsapp").href = STUDIO.whatsapp; $("#viber").href = STUDIO.viber;
$$("[data-social]").forEach(a => { a.href = STUDIO[a.dataset.social]; a.target = "_blank"; a.rel = "noopener"; });
$("#quotes").innerHTML = testimonials.map(t => `
  <figure class="flex gap-4 py-4 m-0" style="border-bottom:1px solid var(--line)">
    ${t.photo ? `<img class="avatar w-14 h-14 object-cover shrink-0" style="filter:grayscale(1)" src="${t.photo}" alt="${t.name}">`
              : `<span class="avatar mono w-14 h-14 shrink-0 flex items-center justify-center" style="border:1px solid var(--line)">${t.name.split(" ").map(w=>w[0]).join("").slice(0,2)}</span>`}
    <div><blockquote class="italic text-sm leading-relaxed m-0">“${t.quote}”</blockquote>
    <figcaption class="mono muted mt-2">${t.sample ? "Sample — " : ""}${t.name} · ${t.project}</figcaption></div>
  </figure>`).join("");

/* Add the moving line: circles for pictures, squares for step numbers */
$$("#architect img, #studio .svc-icon, #studio .timeline b, #quotes .avatar").forEach(el => {
  let host = el;
  if (el.tagName === "IMG"){ host = document.createElement("span"); host.className = "ring"; el.replaceWith(host); host.append(el); }
  const shape = el.matches(".timeline b")
    ? '<rect x="0" y="0" width="100%" height="100%" pathLength="100"/>'
    : '<circle cx="50%" cy="50%" r="50%" pathLength="100"/>';
  host.insertAdjacentHTML("beforeend", `<svg class="ring-line" aria-hidden="true">${shape}</svg>`);
});

setTheme(store.get("cas-theme") === "dark");
drawTiles();
syncLink();
