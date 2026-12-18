/* =========================================================
   ¿Cuál es tu esencia cafetera?
   ---------------------------------------------------------
   1) PEGA AQUÍ LOS LINKS DE TUS GRÁFICOS.
      Mientras un campo esté vacío, la página muestra una
      vista previa hecha con los mismos datos.
   ========================================================= */
const EMBEDS = {
  // Flourish → Publish → "Embed": copia la URL que está en el src del iframe
  // ej: "https://flo.uri.sh/visualisation/1234567/embed"
  flourish: "https://flo.uri.sh/visualisation/31286859/embed",
  // RAWGraphs → Export → SVG o PNG. Guarda el archivo en la carpeta img/
  // ej: "img/rawgraphs-alluvial.svg"
  rawgraphs: "img/rawgraphs-alluvial.svg",
  // Datawrapper → Publish → copia el link del iframe
  // ej: "https://datawrapper.dwcdn.net/AbC12/1/"
  datawrapper: "https://datawrapper.dwcdn.net/QoMlZ/1/",
  // Tableau Public → Share → copia el link y agrégale ?:showVizHome=no&:embed=true
  // ej: "https://public.tableau.com/views/MiCafe/Hoja1?:showVizHome=no&:embed=true"
  tableau: "https://public.tableau.com/views/Esenciacafetera/Hoja1?:showVizHome=no&:embed=true&:toolbar=no&:language=es-ES",
};

/* ---------- datos ---------- */
const D = CAFES.map(([fecha, orden, prep, cat, op, col]) => ({ fecha, orden, prep, cat, op, col }));
const CATS = ["En casa", "Delivery", "Afuera"];
const CAT_COLOR = { "En casa": "#2774ae", "Delivery": "#d08a2e", "Afuera": "#9a3b4f" };
const PREPS = ["Espresso", "Latte", "Café con leche", "Cappuccino", "Macchiato"];
const OPS = ["Rico", "Ahí va", "Malo"];
const OP_COLOR = { "Rico": "#5a3418", "Ahí va": "#a8703c", "Malo": "#d6ad7c" };
const OP_INK = { "Rico": "#fffdf9", "Ahí va": "#fffdf9", "Malo": "#2b1d14" };
const DIAS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
const fechas = [...new Set(D.map(d => d.fecha))];
const parse = f => { const [y, m, d] = f.split("-").map(Number); return new Date(y, m - 1, d); };
const count = (arr, fn) => arr.filter(fn).length;
const pct = (a, b) => Math.round(100 * a / b);
const $ = s => document.querySelector(s);

/* ---------- tooltip ---------- */
const tip = $("#tooltip");
function showTip(html, e) {
  tip.innerHTML = html; tip.hidden = false;
  const r = e.target.getBoundingClientRect();
  const x = e.clientX ?? r.left + r.width / 2, y = e.clientY ?? r.top;
  tip.style.left = Math.min(x + 14, innerWidth - 250) + "px";
  tip.style.top = (y + 14) + "px";
}
function hideTip() { tip.hidden = true; }
function bindTip(el, html) {
  el.addEventListener("mousemove", e => showTip(html, e));
  el.addEventListener("mouseleave", hideTip);
  el.addEventListener("focus", e => showTip(html, e));
  el.addEventListener("blur", hideTip);
}

/* =========================================================
   2) EL TEST
   ========================================================= */
const PERFILES = {
  nomade: { emoji: "🧭", nombre: "Nómade del Latte",
    texto: "Para ti el café es una excusa para salir. Conoces la mejor cafetería de cada barrio, pides latte casi sin mirar la carta y tu oficina favorita tiene vapor de leche de fondo." },
  alquimista: { emoji: "⚗️", nombre: "Alquimista Casero",
    texto: "Tu cocina es un laboratorio. Molienda, temperatura y tiempo de extracción: el espresso perfecto se hace en casa y nadie te lo prepara mejor que tú (aunque a veces te salga \"ahí va\")." },
  sofa: { emoji: "🛋️", nombre: "Sibarita del Sofá",
    texto: "¿Para qué salir si el café puede venir a ti? Dominas las apps de delivery, te animas a probar lo raro de la carta y aceptas el riesgo de que llegue tibio." },
  clasico: { emoji: "🫖", nombre: "Clásico de Taza Grande",
    texto: "Nada de modas: café con leche o cappuccino, en taza grande y sin vueltas. Lo tuyo es la constancia: el café es compañía, no espectáculo." },
};
const PREGUNTAS = [
  { q: "Es domingo por la mañana. ¿Dónde está tu café?", o: [
    ["☕", "En mi cafetería de confianza, obvio", { nomade: 2 }],
    ["🏠", "En casa, recién hecho por mí", { alquimista: 2 }],
    ["🛵", "Llegando en una moto, yo sigo en pijama", { sofa: 2 }],
    ["🫖", "Donde sea, mientras sea en taza grande", { clasico: 2 }]] },
  { q: "Te dan la carta. ¿Qué pides?", o: [
    ["🥛", "Latte, con arte en la espuma si se puede", { nomade: 2 }],
    ["⚡", "Espresso. Corto, intenso, sin vueltas", { alquimista: 2 }],
    ["🎲", "Lo más raro que haya: un macchiato de algo", { sofa: 2 }],
    ["🍞", "Un café con leche (y algo para mojar)", { clasico: 2 }]] },
  { q: "¿Cuántos cafés llevas en un día normal?", o: [
    ["1️⃣", "Uno, pero perfecto", { alquimista: 1, clasico: 1 }],
    ["2️⃣", "Dos: mañana y tarde", { clasico: 2 }],
    ["3️⃣", "Tres. ¿Es mucho? No contestes", { nomade: 2, alquimista: 1 }],
    ["♾️", "Perdí la cuenta en algún momento", { sofa: 2, nomade: 1 }]] },
  { q: "Tu café salió \"ahí va\". ¿Qué haces?", o: [
    ["🧐", "Analizo qué falló: molienda, agua, tiempo…", { alquimista: 2 }],
    ["🚶", "Mañana pruebo otra cafetería", { nomade: 2 }],
    ["📱", "Lo califico con una estrella y pido otro", { sofa: 2 }],
    ["🤷", "Me lo tomo igual, el café es café", { clasico: 2 }]] },
  { q: "Última y la más importante: ¿importa de dónde viene el grano?", flare: true, o: [
    ["<span class=\"flag big\"></span>", "Si no es colombiano, no es café", { flare: 100 }],
    ["🌎", "Me gusta saber el origen, y si es colombiano, mejor", { flare: 60 }],
    ["😅", "Ni idea de dónde viene mi café", { flare: 15 }],
    ["🙈", "¿El café viene de algún lado?", { flare: 0 }]] },
];
// mis respuestas reales (según los datos): para calcular la coincidencia
const MIS_RESPUESTAS = [0, 0, 2, 1, 0];

let paso = 0, puntos = {}, respuestas = [];
function startQuiz() {
  paso = 0; puntos = { nomade: 0, alquimista: 0, sofa: 0, clasico: 0, flare: 0 }; respuestas = [];
  $("#resultado").hidden = true;
  $("#test").hidden = false;
  renderPregunta();
  $("#test").scrollIntoView({ behavior: "smooth" });
}
function renderPregunta() {
  const p = PREGUNTAS[paso];
  $("#quiz-step").textContent = `${paso + 1} / ${PREGUNTAS.length}`;
  $("#quiz-fill").style.height = (100 * paso / PREGUNTAS.length) + "%";
  $("#quiz-question").textContent = p.q;
  const box = $("#quiz-options"); box.innerHTML = "";
  p.o.forEach(([emo, txt, pts], i) => {
    const b = document.createElement("button");
    b.className = "opt"; b.innerHTML = `<span class="emo">${emo}</span><span>${txt}</span>`;
    b.onclick = () => {
      for (const k in pts) puntos[k] += pts[k];
      respuestas.push(i);
      paso++;
      paso < PREGUNTAS.length ? renderPregunta() : showResult();
    };
    box.appendChild(b);
  });
  box.querySelector(".opt").focus({ preventScroll: true });
}
function showResult() {
  $("#quiz-fill").style.height = "100%";
  const orden = ["nomade", "alquimista", "sofa", "clasico"];
  const ganador = orden.reduce((a, b) => (puntos[b] > puntos[a] ? b : a));
  const perfil = PERFILES[ganador];
  const flare = puntos.flare;
  $("#result-emoji").textContent = perfil.emoji;
  $("#result-title").textContent = perfil.nombre + (flare >= 60 ? " con Colombian Flare" : "");
  $("#result-text").textContent = perfil.texto;
  $("#flare-label").textContent = flare + "%";
  $("#flare-fill").style.width = "0";
  const coinciden = respuestas.filter((r, i) => r === MIS_RESPUESTAS[i]).length;
  $("#result-match").textContent = ganador === "nomade"
    ? `¡Somos de la misma tribu! Coincidimos en ${coinciden} de 5 respuestas. Mis datos dicen que yo también soy Nómade del Latte.`
    : `Coincidimos en ${coinciden} de 5 respuestas. Según mis datos, yo soy Nómade del Latte con Colombian Flare. Mira por qué ↓`;
  $("#test").hidden = true;
  $("#resultado").hidden = false;
  $("#resultado").scrollIntoView({ behavior: "smooth" });
  requestAnimationFrame(() => setTimeout(() => ($("#flare-fill").style.width = flare + "%"), 50));
}
$("#btn-start").onclick = startQuiz;
$("#btn-retry").onclick = startQuiz;

/* =========================================================
   3) DIARIO DE TAZAS (estilo Dear Data)
   ========================================================= */
// cada preparación tiene su forma de taza
function cupSVG(d, size = 44) {
  const c = CAT_COLOR[d.cat];
  const fill = d.op === "Rico" ? 1 : d.op === "Ahí va" ? 0.5 : 0;
  const stroke = "#2b1d14";
  let body; // forma (x de 6 a 34, y de 6 a 34)
  switch (d.prep) {
    case "Espresso":   body = { x: 13, y: 16, w: 16, h: 14, r: 7 }; break;    // tacita
    case "Latte":      body = { x: 12, y: 4, w: 18, h: 28, r: 3 }; break;     // vaso alto
    case "Café con leche": body = { x: 9, y: 10, w: 22, h: 22, r: 4 }; break; // jarro
    case "Cappuccino": body = { x: 7, y: 14, w: 28, h: 16, r: 10 }; break;    // taza ancha
    default:           body = { x: 14, y: 14, w: 14, h: 16, r: 6 };           // macchiato
  }
  const id = "clip" + Math.random().toString(36).slice(2, 8);
  const level = body.y + body.h * (1 - fill);
  const saucer = d.col
    ? `<rect x="5" y="36" width="12" height="4" fill="#fcd116"/><rect x="17" y="36" width="10" height="4" fill="#003893"/><rect x="27" y="36" width="10" height="4" fill="#ce1126"/>`
    : `<rect x="5" y="36" width="32" height="4" rx="2" fill="#e3d5c2"/>`;
  const handle = d.prep === "Latte" ? "" :
    `<path d="M${body.x + body.w} ${body.y + 3} q 7 0 7 ${body.h / 2 - 2} t -7 ${body.h / 2 - 2}" fill="none" stroke="${stroke}" stroke-width="2"/>`;
  const malo = d.op === "Malo" ? `<path d="M${body.x + 4} ${body.y + 4} l ${body.w - 8} ${body.h - 8} M${body.x + body.w - 4} ${body.y + 4} l ${-(body.w - 8)} ${body.h - 8}" stroke="${c}" stroke-width="2.5" stroke-linecap="round"/>` : "";
  return `<svg viewBox="0 0 44 44" width="${size}" height="${size}" aria-hidden="true">
    <clipPath id="${id}"><rect x="${body.x}" y="${body.y}" width="${body.w}" height="${body.h}" rx="${body.r}" ry="${Math.min(body.r, 4)}"/></clipPath>
    <rect clip-path="url(#${id})" x="${body.x}" y="${level}" width="${body.w}" height="${body.h}" fill="${c}"/>
    <rect x="${body.x}" y="${body.y}" width="${body.w}" height="${body.h}" rx="${body.r}" ry="${Math.min(body.r, 4)}" fill="none" stroke="${c}" stroke-width="2.5"/>
    ${handle.replace(stroke, c)}${malo}${saucer}</svg>`;
}
function cupTip(d) {
  const f = parse(d.fecha);
  return `<b>${d.prep}</b> · café nº ${d.orden} del día<br>${DIAS[f.getDay()]} ${f.getDate()}/${f.getMonth() + 1} · ${d.cat}<br>Opinión: ${d.op}${d.col ? "<br><span class=\"flag\"></span> Colombian Flare" : ""}`;
}
function renderDiary() {
  const total = D.length, n = fechas.length;
  $("#kpis").innerHTML = [
    [total, "cafés registrados"],
    [(total / n).toFixed(1).replace(".", ","), "cafés por día, en promedio"],
    [pct(count(D, d => d.cat === "Afuera"), total) + "%", "los tomé afuera"],
    [count(D, d => d.col), "con Colombian Flare <span class=\"flag\"></span>"],
  ].map(([b, s]) => `<div class="kpi"><b>${b}</b><span>${s}</span></div>`).join("");

  const box = $("#diary");
  fechas.forEach(f => {
    const dt = parse(f);
    const col = document.createElement("div"); col.className = "day";
    col.innerHTML = `<div class="day-label">${DIAS[dt.getDay()]}<b>${dt.getDate()}</b>${dt.getMonth() === 10 ? "nov" : "dic"}</div>`;
    const cups = document.createElement("div"); cups.className = "day-cups";
    D.filter(d => d.fecha === f).forEach(d => {
      const s = document.createElement("div"); s.className = "cup"; s.tabIndex = 0;
      s.setAttribute("aria-label", cupTip(d).replace(/<[^>]+>/g, " "));
      s.innerHTML = cupSVG(d); bindTip(s, cupTip(d)); cups.appendChild(s);
    });
    col.prepend(cups); box.appendChild(col);
  });

  const ej = (o) => cupSVG({ prep: "Latte", cat: "Afuera", op: "Rico", col: false, ...o }, 34);
  $("#diary-legend").innerHTML = `
    <div class="grp"><strong>Forma = preparación</strong>${PREPS.map(p => `${cupSVG({ prep: p, cat: "Afuera", op: "Rico", col: false }, 34)}${p}`).join(" ")}</div>
    <div class="grp"><strong>Color = dónde</strong>${CATS.map(c => `${ej({ cat: c })}${c}`).join(" ")}</div>
    <div class="grp"><strong>Llenado = opinión</strong>${ej({ op: "Rico" })}Rico ${ej({ op: "Ahí va" })}Ahí va ${ej({ op: "Malo" })}Malo</div>
    <div class="grp"><strong>Platito tricolor</strong>${ej({ col: true })}Colombian Flare</div>`;
}

/* =========================================================
   4) VISTAS PREVIAS (se reemplazan por tus embeds)
   ========================================================= */
const NS = "http://www.w3.org/2000/svg";
const svgEl = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent && parent.appendChild(e); return e; };
const legend = (items) => `<div class="chart-legend">${items.map(([c, t]) => `<span><i style="background:${c}"></i>${t}</span>`).join("")}</div>`;

// Flourish → columnas apiladas por día
function previewFlourish(el) {
  el.insertAdjacentHTML("beforeend", legend(CATS.map(c => [CAT_COLOR[c], c])));
  const W = 900, H = 320, m = { t: 16, r: 10, b: 44, l: 34 };
  const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, width: "100%", role: "img", "aria-label": "Cafés por día, apilados por categoría" }, el);
  const bw = (W - m.l - m.r) / fechas.length, y = v => H - m.b - v * (H - m.t - m.b) / 4;
  for (let v = 0; v <= 4; v++) {
    svgEl("line", { x1: m.l, x2: W - m.r, y1: y(v), y2: y(v), stroke: "#e3d5c2", "stroke-width": v ? 1 : 1.5 }, svg);
    svgEl("text", { x: m.l - 10, y: y(v) + 4, "text-anchor": "end", "font-size": 12, fill: "#6b5546" }, svg).textContent = v;
  }
  fechas.forEach((f, i) => {
    const dt = parse(f); let acc = 0;
    const x = m.l + i * bw + bw * 0.18, w = bw * 0.64;
    CATS.forEach(c => {
      const n = count(D, d => d.fecha === f && d.cat === c); if (!n) return;
      const r = svgEl("rect", { x, y: y(acc + n) + 1, width: w, height: y(acc) - y(acc + n) - 2, rx: 4, fill: CAT_COLOR[c] }, svg);
      bindTip(r, `<b>${DIAS[dt.getDay()]} ${dt.getDate()}/${dt.getMonth() + 1}</b><br>${c}: ${n} café${n > 1 ? "s" : ""}`);
      acc += n;
    });
    svgEl("text", { x: x + w / 2, y: H - m.b + 18, "text-anchor": "middle", "font-size": 12, fill: "#2b1d14" }, svg).textContent = dt.getDate();
    svgEl("text", { x: x + w / 2, y: H - m.b + 33, "text-anchor": "middle", "font-size": 10, fill: "#6b5546" }, svg).textContent = DIAS[dt.getDay()];
  });
}

// RAWGraphs → aluvial categoría → preparación → opinión
function previewRaw(el) {
  const W = 900, H = 420, nodeW = 14, pad = 14, cols = [["cat", CATS], ["prep", PREPS], ["op", OPS]];
  const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, width: "100%", role: "img", "aria-label": "Diagrama aluvial: categoría, preparación y opinión" }, el);
  const xs = [150, 450, 750], scale = (H - 40 - pad * 4) / D.length;
  const nodes = {};
  cols.forEach(([k, vals], ci) => {
    let yy = 20;
    vals.forEach(v => {
      const n = count(D, d => d[k] === v); if (!n) return;
      nodes[k + v] = { x: xs[ci], y: yy, h: n * scale, outY: yy, inY: yy, n };
      yy += n * scale + pad;
    });
  });
  const link = (a, b, n, color, label) => {
    const h = n * scale, x0 = a.x + nodeW, x1 = b.x, y0 = a.outY, y1 = b.inY, mx = (x0 + x1) / 2;
    const p = svgEl("path", { d: `M${x0},${y0} C${mx},${y0} ${mx},${y1} ${x1},${y1} L${x1},${y1 + h} C${mx},${y1 + h} ${mx},${y0 + h} ${x0},${y0 + h} Z`, fill: color, opacity: .55 }, svg);
    p.addEventListener("mouseenter", () => p.setAttribute("opacity", .85));
    p.addEventListener("mouseleave", () => p.setAttribute("opacity", .55));
    bindTip(p, label);
    a.outY += h; b.inY += h;
  };
  CATS.forEach(c => PREPS.forEach(p => { const n = count(D, d => d.cat === c && d.prep === p); if (n) link(nodes["cat" + c], nodes["prep" + p], n, CAT_COLOR[c], `<b>${c} → ${p}</b><br>${n} cafés`); }));
  PREPS.forEach(p => CATS.forEach(c => OPS.forEach(o => {
    const n = count(D, d => d.cat === c && d.prep === p && d.op === o);
    if (n) link(nodes["prep" + p], nodes["op" + o], n, CAT_COLOR[c], `<b>${p} (${c}) → ${o}</b><br>${n} cafés`);
  })));
  cols.forEach(([k, vals], ci) => vals.forEach(v => {
    const nd = nodes[k + v]; if (!nd) return;
    svgEl("rect", { x: nd.x, y: nd.y, width: nodeW, height: nd.h, rx: 3, fill: "#2b1d14" }, svg);
    const left = ci === 0;
    svgEl("text", { x: left ? nd.x - 8 : nd.x + nodeW + 8, y: nd.y + nd.h / 2 + 4, "text-anchor": left ? "end" : "start", "font-size": 13, fill: "#2b1d14", "font-weight": 500, "paint-order": "stroke", stroke: "#fffdf9", "stroke-width": 4 }, svg).textContent = `${v} (${nd.n})`;
  }));
}

// Datawrapper → barras 100% Colombian Flare vs opinión
function previewDW(el) {
  el.insertAdjacentHTML("beforeend", legend(OPS.map(o => [OP_COLOR[o], o])));
  const W = 900, rowH = 56, L = 170, svg = svgEl("svg", { viewBox: `0 0 ${W} ${rowH * 2 + 30}`, width: "100%", role: "img", "aria-label": "Opinión según Colombian Flare" }, el);
  [["Colombiano", true], ["No colombiano", false]].forEach(([lab, flag], i) => {
    const sub = D.filter(d => d.col === flag), y = 10 + i * (rowH + 10);
    svgEl("text", { x: L - 12, y: y + rowH / 2 + 5, "text-anchor": "end", "font-size": 15, fill: "#2b1d14", "font-weight": 700 }, svg).textContent = `${lab} (${sub.length})`;
    let x = L;
    OPS.forEach(o => {
      const n = count(sub, d => d.op === o); if (!n) return;
      const w = (W - L - 10) * n / sub.length;
      const r = svgEl("rect", { x: x + 1, y, width: w - 2, height: rowH, rx: 4, fill: OP_COLOR[o] }, svg);
      bindTip(r, `<b>${lab}</b><br>${o}: ${n} de ${sub.length} (${pct(n, sub.length)}%)`);
      if (w > 60) svgEl("text", { x: x + 12, y: y + rowH / 2 + 5, "font-size": 15, "font-weight": 700, fill: OP_INK[o], "pointer-events": "none" }, svg).textContent = pct(n, sub.length) + "%";
      x += w;
    });
  });
}

// Tableau → mapa de calor orden del día × preparación
function previewTableau(el) {
  const maxO = Math.max(...D.map(d => d.orden)), W = 900, L = 150, T = 34, cw = (W - L - 10) / maxO, ch = 50;
  const svg = svgEl("svg", { viewBox: `0 0 ${W} ${T + ch * PREPS.length + 10}`, width: "100%", role: "img", "aria-label": "Preparación según el orden del café en el día" }, el);
  const max = Math.max(...PREPS.flatMap(p => [1, 2, 3, 4].map(o => count(D, d => d.prep === p && d.orden === o))));
  const shade = t => `rgb(${Math.round(251 - t * (251 - 59))},${Math.round(240 - t * (240 - 36))},${Math.round(225 - t * (225 - 22))})`;
  for (let o = 1; o <= maxO; o++)
    svgEl("text", { x: L + (o - .5) * cw, y: 20, "text-anchor": "middle", "font-size": 13, "font-weight": 700, fill: "#2b1d14" }, svg).textContent = `${o}º café del día`;
  PREPS.forEach((p, i) => {
    const y = T + i * ch;
    svgEl("text", { x: L - 12, y: y + ch / 2 + 5, "text-anchor": "end", "font-size": 14, fill: "#2b1d14" }, svg).textContent = p;
    for (let o = 1; o <= maxO; o++) {
      const n = count(D, d => d.prep === p && d.orden === o), t = n / max;
      const r = svgEl("rect", { x: L + (o - 1) * cw + 2, y: y + 2, width: cw - 4, height: ch - 4, rx: 6, fill: n ? shade(.12 + .88 * t) : "#f6efe6" }, svg);
      bindTip(r, `<b>${p}</b> como ${o}º café del día<br>${n} vez${n === 1 ? "" : "es"}`);
      if (n) svgEl("text", { x: L + (o - .5) * cw, y: y + ch / 2 + 5, "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: t > .45 ? "#fffdf9" : "#2b1d14", "pointer-events": "none" }, svg).textContent = n;
    }
  });
}

const PREVIEWS = { flourish: previewFlourish, rawgraphs: previewRaw, datawrapper: previewDW, tableau: previewTableau };
const NOMBRES = { flourish: "Flourish", rawgraphs: "RAWGraphs", datawrapper: "Datawrapper", tableau: "Tableau" };
document.querySelectorAll("[data-embed]").forEach(el => {
  const k = el.dataset.embed, url = EMBEDS[k];
  if (url && k === "rawgraphs") {
    el.innerHTML = `<img src="${url}" alt="Diagrama aluvial hecho en RAWGraphs: categoría, preparación y opinión de cada café">`;
  } else if (url) {
    el.innerHTML = `<iframe class="if-${k}" src="${url}" title="Gráfico de ${NOMBRES[k]}" loading="lazy" scrolling="no" allowfullscreen></iframe>`;
  } else {
    el.innerHTML = `<div class="preview-note">🛠️ Vista previa con los mismos datos. Aquí va tu gráfico de <b>${NOMBRES[k]}</b> (pega el link en <code>EMBEDS.${k}</code>, en js/app.js).</div>`;
    PREVIEWS[k](el);
  }
});

renderDiary();
