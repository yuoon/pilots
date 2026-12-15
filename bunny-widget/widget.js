const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const INK = P("#2A1B3D", "#F4EEFF"), PINK = P("#C21E4E", "#FF8FB0"), PLATE = P("#BFE7FF", "#2B2260");
const { t, second, gray: GRAY, ground: GROUND, root: base } = system({ ground: P("#FFFFFF", "#16131C"), ink: INK, gray: P("#2A1B3DB3", "#F4EEFFB3"), muted: P("#2A1B3D9E", "#F4EEFF8C"), accent: PINK });
const PAGE = "https://claude.ai/artifact/VrHUvskQwykbBDXZejr1um";
const NEEDS = [["food", "Full", 8], ["fun", "Happy", 6], ["energy", "Energy", 4], ["clean", "Clean", 3]];
const OUTFITS = ["none", "blueberry", "carrot", "clown", "specs", "legs"];
const FURS = { blueberry: ["#7584C8", "#6271B6"], carrot: ["#F28B3E", "#E0772C"] };
const num = (v, d = 0) => (typeof v === "number" && isFinite(v) ? v : d);
const clamp = v => Math.max(0, Math.min(100, v));

// the needs now: the copy's values, lowered by the hours since, as on the shared page
const needsAt = (d, now) => {
  const h = Math.max(0, (now - d.statsAt) / 3600000), asleep = now < d.sleepUntil, o = { asleep };
  for (const [k, , rate] of NEEDS) o[k] = clamp(k === "energy" && asleep ? d[k] : d[k] - rate * h * (asleep ? 0.5 : 1));
  return o;
};
const moodOf = s => {
  if (s.asleep) return ["sleep", "Asleep", "Shh, napping"];
  const low = NEEDS.filter(([k]) => s[k] < 25).map(([k]) => k), avg = NEEDS.reduce((a, [k]) => a + s[k], 0) / 4;
  if (low.includes("food")) return ["sad", "Hungry", "So hungry. Feed me?"];
  if (low.includes("energy")) return ["tired", "Sleepy", "Needs a nap"];
  if (low.includes("clean")) return ["tired", "Stinky", "Wants a bath"];
  if (low.includes("fun")) return ["sad", "Bored", "Come play with me"];
  if (avg > 75) return ["happy", "Happy", "Life is good"];
  if (avg > 50) return ["ok", "Content", "Staring politely"];
  return ["ok", "Meh", "Could use some love"];
};
const ago = (at, now) => { const m = Math.round((now - at) / 60000); return m < 1 ? "just now" : m < 60 ? m + " min ago" : m < 1440 ? Math.round(m / 60) + " h ago" : Math.round(m / 1440) + " d ago"; };

// the bunny, drawn from flat shapes; its eyes follow the mood
const bunny = (S, mood, outfit) => {
  const [fur, ear] = FURS[outfit] || ["#F6F1EC", "#DCC5B2"], e = S * 0.09, eyeInk = "#1A1414";
  const eye = x => mood === "happy" ? Path({ d: [["M", 0, 1], ["Q", 0.5, -0.6, 1, 1]], stroke: eyeInk, lineWidth: 2.5, lineCap: "round", width: e * 1.2, height: e * 0.6, offset: { x, y: S * 0.02 } })
    : mood === "sleep" ? Path({ d: [["M", 0, 0], ["Q", 0.5, 1.6, 1, 0]], stroke: eyeInk, lineWidth: 2.5, lineCap: "round", width: e * 1.2, height: e * 0.6, offset: { x, y: S * 0.03 } })
    : mood === "tired" ? Capsule({ fill: eyeInk, width: e * 1.1, height: e * 0.35, offset: { x, y: S * 0.03 } })
    : ZStack({ offset: { x, y: S * 0.02 } }, Circle({ fill: eyeInk, width: e, height: e * 1.1 }), Circle({ fill: "#FFFFFF", width: e * 0.32, height: e * 0.32, offset: { x: -e * 0.18, y: -e * 0.2 } }));
  const top = outfit === "blueberry" ? Icon("star", { style: "fill", color: "#3D3F7A", font: S * 0.16, offset: { y: -S * 0.3 } })
    : outfit === "carrot" ? Icon("leaf", { style: "fill", color: "#3E7A22", font: S * 0.16, offset: { y: -S * 0.32 } })
    : outfit === "clown" ? Circle({ fill: "#E23B36", width: S * 0.1, height: S * 0.1, offset: { y: -S * 0.32 } }) : null;
  return ZStack({ width: S, height: S, opacity: 1 },
    Circle({ fill: PLATE, width: S, height: S }),
    outfit === "legs" ? [-1, 1].map(k => Capsule({ fill: "#ECC6AB", width: S * 0.05, height: S * 0.3, offset: { x: k * S * 0.08, y: S * 0.3 } })) : null,
    Ellipse({ fill: fur, width: S * 0.64, height: outfit === "legs" ? S * 0.5 : S * 0.68, offset: { y: outfit === "legs" ? -S * 0.02 : S * 0.06 } }),
    [-1, 1].map(k => Capsule({ fill: ear, width: S * 0.17, height: S * 0.42, rotation: -k * 14, offset: { x: k * S * 0.29, y: S * 0.04 } })),
    [-1, 1].map(k => Ellipse({ fill: "#F59AA8", opacity: 0.55, width: S * 0.12, height: S * 0.07, offset: { x: k * S * 0.17, y: S * 0.13 } })),
    eye(-S * 0.13), eye(S * 0.13),
    outfit === "clown" ? Circle({ fill: "#E23B36", width: S * 0.08, height: S * 0.08, offset: { y: S * 0.11 } }) : Ellipse({ fill: "#E9A3A8", width: S * 0.07, height: S * 0.045, offset: { y: S * 0.1 } }),
    outfit === "specs" ? [-1, 1].map(k => Circle({ stroke: "#8A7F74", lineWidth: 1.5, width: S * 0.16, height: S * 0.16, offset: { x: k * S * 0.13, y: S * 0.03 } })) : null,
    mood === "sad" ? Icon("drop", { style: "fill", color: "#3A8FD6", font: S * 0.08, offset: { x: S * 0.21, y: S * 0.1 } }) : null,
    top);
};

const bar = (label, v, w) => { const low = v < 25, c = low ? PINK : INK;
  return HStack({ spacing: 8, height: 16, maxWidth: "infinity" },
    t(label, 13, low ? "bold" : "regular", { color: low ? PINK : GRAY, width: 50, frameAlign: "leading" }),
    ZStack({ align: "leading", width: w, height: 8, clip: "capsule" }, Capsule({ fill: { color: INK, opacity: 0.15 }, width: w, height: 8 }), Capsule({ fill: c, width: Math.max(8, w * v / 100), height: 8 })),
    t(Math.round(v), 13, low ? "bold" : "regular", { color: c, monospacedDigit: true, width: 26, frameAlign: "trailing", contentTransition: "numericText" })); };

widget = {
  layout: 2,
  initialState: { d: null },
  refreshMinutes: 180,
  async load(ctx) {
    const d = storage.get("data", null);
    if (!d || typeof d !== "object") return;
    const care = Array.isArray(d.care) ? d.care.filter(c => c && typeof c.what === "string").slice(0, 8).map(c => ({ what: c.what, at: num(c.at) })) : [];
    ctx.state.d = { at: Date.parse(d.at) || 0, name: typeof d.name === "string" ? d.name : "", outfit: OUTFITS[num(d.outfit)] || "none",
      food: num(d.food), fun: num(d.fun), energy: num(d.energy), clean: num(d.clean), statsAt: num(d.statsAt), sleepUntil: num(d.sleepUntil),
      page: typeof d.page === "string" && d.page.startsWith("https://") ? d.page : PAGE, care };
  },
  timeline(ctx) { return Array.from({ length: 10 }, (_, i) => ({ at: ctx.now + (i + 1) * 90 * 60000, state: {} })); },
  lockScreen: {
    circular: ctx => { const v = view(ctx); return v.has ? Gauge({ value: v.low[1], min: 0, max: 100, valueLabel: String(Math.round(v.low[1])), label: v.low[0], style: "circularCapacity" }) : Icon("paw-print", { font: 24, label: "Bunny" }); },
    rectangular: ctx => { const v = view(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text(v.name, { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 }), Text(v.has ? v.mood[1] + ", " + v.low[0].toLowerCase() + " " + Math.round(v.low[1]) : "Waiting for news", { font: 15, lineLimit: 1, minScale: 0.6 }),
      v.has ? Progress({ value: Math.round(v.low[1]), total: 100 }) : null); },
    inline: ctx => { const v = view(ctx); return Text(v.has ? v.name.slice(0, 12) + ": " + v.mood[1] : "Bunny: no news", { lineLimit: 1, minScale: 0.6 }); },
  },
  render(ctx) {
    const v = view(ctx), f = ctx.family, W = ctx.width - 40, H = ctx.height - 40, root = { ...base, design: "rounded" };
    const old = v.d && v.d.at && ctx.now - v.d.at > 10 * 3600000 ? "Copied " + ago(v.d.at, ctx.now) : null;
    const meta = v.has ? (old || (v.d.care.length ? v.d.care[0].what + " " + ago(v.d.care[0].at, ctx.now) : "No care yet")) : "First copy comes soon";
    const pic = S => bunny(S, v.has ? v.mood[0] : "ok", v.d ? v.d.outfit : "none");
    const bars = (w, gap = 6) => VStack({ spacing: gap, maxWidth: "infinity" }, NEEDS.map(([k, label]) => bar(label, v.has ? v.s[k] : 0, w)));
    if (f === "small") return VStack({ ...root, spacing: 4 }, ZStack({ height: 72, maxWidth: "infinity" }, pic(70)),
      t(v.has ? v.mood[1] : "No news yet", 15, "bold", { accentable: true, maxWidth: "infinity", frameAlign: "leading" }),
      second(old ? old : v.has ? v.low[0] + " " + Math.round(v.low[1]) + " · " + v.name : v.name, 13, { minScale: 0.8, ...LEFT }));
    if (f === "medium") return HStack({ ...root, spacing: 16 }, pic(H), VStack({ align: "leading", spacing: 0, ...FULL, frameAlign: "leading" },
      VStack({ align: "leading", spacing: 6, ...LEFT }, t(v.name, 15, "semibold", { minScale: 0.9, ...LEFT }), second(old || (v.has ? v.mood[2] : "No news yet"), 13, LEFT)), Spacer({ minLength: 0 }), bars(W - H - 16 - 100, 4)));
    const S = 120, xl = f === "extraLarge";
    return VStack({ ...root, spacing: 16 },
      Link(v.page, VStack({ spacing: 16, maxWidth: "infinity" },
        HStack({ spacing: 16, height: S, maxWidth: "infinity" }, pic(S), VStack({ align: "leading", spacing: 6, ...LEFT },
          second("Our bunny", 15), t(v.name, 28, "bold", { minScale: 0.6, accentable: true }), t(v.has ? v.mood[2] : "No news yet", 15, "semibold", { color: v.has && v.low[1] < 25 ? PINK : INK, lineLimit: 1 }), second(meta, 13))),
        bars(W - 100))),
      Link(v.page, HStack({ spacing: 6, height: 40, maxWidth: "infinity", background: INK, clip: "capsule", margin: { horizontal: -4 } }, Icon("heart", { font: 17, style: "fill", color: GROUND }), t("Visit " + (v.name.length > 14 ? "the bunny" : v.name), 15, "semibold", { color: GROUND }))),
      xl ? (v.d && v.d.care.length
        ? List({ id: "care", spacing: 0 }, Header({ height: 32 }, t("Recent care", 17, "semibold", { minScale: 0.8, ...LEFT })),
            v.d.care.map(c => HStack({ spacing: 8, height: 36, maxWidth: "infinity" }, Icon("heart", { font: 17, style: "fill", color: PINK }), t(c.what, 15, "semibold", LEFT), second(ago(c.at, ctx.now), 15, { fixedSize: true }))))
        : VStack({ spacing: 6, ...FULL }, Icon("paw-print", { font: 28, style: "duotone", color: INK, fill: PINK }), second("No care yet", 15))) : null);
  },
};

function view(ctx) {
  const d = ctx.state.d, has = !!(d && d.name && d.statsAt), s = has ? needsAt(d, ctx.now) : null;
  const low = has ? NEEDS.map(([k, label]) => [label, s[k]]).sort((a, b) => a[1] - b[1])[0] : ["Full", 0];
  return { d, has, s, low, mood: has ? moodOf(s) : ["ok", "Waiting", "No news yet"], name: d && d.name ? d.name : "Our bunny", page: d ? d.page : PAGE };
}
