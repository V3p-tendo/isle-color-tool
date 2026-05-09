import { useState, useCallback } from "react";

const SLOTS = [
  { key: "underbelly", label: "Underbelly" },
  { key: "body",       label: "Body" },
  { key: "flank",      label: "Flank" },
  { key: "markings",   label: "Markings" },
  { key: "maleDisplay",label: "Male Display" },
];

const VARIATIONS = ["Small", "Medium", "Large", "XLarge"];
const THEMES = ["Default", "Theme2", "Theme3", "Theme4"];

const hexToRgb = (hex) => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return { r, g, b };
};

const toHex2 = (n) => n.toString(16).toUpperCase().padStart(2, "0");

const rgbaToCode = (hex, alpha) => {
  const { r, g, b } = hexToRgb(hex);
  return `${toHex2(r)}${toHex2(g)}${toHex2(b)}${toHex2(alpha)}`;
};

const parseCode = (code) => {
  const match = code.match(/^([A-Za-z]+)(\d)(\d)(\d)(.{40})$/);
  if (!match) return null;
  const [, species, p, v, t, colors] = match;
  const slots = {};
  const keys = SLOTS.map(s => s.key);
  for (let i = 0; i < 5; i++) {
    const chunk = colors.slice(i * 8, i * 8 + 8);
    const r = parseInt(chunk.slice(0, 2), 16);
    const g = parseInt(chunk.slice(2, 4), 16);
    const b = parseInt(chunk.slice(4, 6), 16);
    const a = parseInt(chunk.slice(6, 8), 16);
    const hex = `#${toHex2(r)}${toHex2(g)}${toHex2(b)}`;
    slots[keys[i]] = { hex, alpha: a };
  }
  return { species, pattern: parseInt(p), variation: parseInt(v), theme: parseInt(t), slots };
};

const defaultSlots = () =>
  Object.fromEntries(SLOTS.map(s => [s.key, { hex: "#000000", alpha: 255 }]));

export default function IsleColorTool() {
  const [species, setSpecies] = useState("Kentrosaurus");
  const [pattern, setPattern] = useState(0);
  const [variation, setVariation] = useState(1);
  const [theme, setTheme] = useState(0);
  const [slots, setSlots] = useState(() => ({
    underbelly:  { hex: "#BBAC97", alpha: 255 },
    body:        { hex: "#B5955D", alpha: 255 },
    flank:       { hex: "#5D534A", alpha: 255 },
    markings:    { hex: "#2E2A23", alpha: 255 },
    maleDisplay: { hex: "#C75C2E", alpha: 255 },
  }));
  const [importCode, setImportCode] = useState("");
  const [importError, setImportError] = useState("");
  const [copied, setCopied] = useState(false);

  const exportCode = `${species}${pattern}${variation}${theme}${SLOTS.map(s => rgbaToCode(slots[s.key].hex, slots[s.key].alpha)).join("")}`;

  const updateSlot = (key, field, value) =>
    setSlots(prev => ({ ...prev, [key]: { ...prev[key], [field]: value } }));

  const handleImport = () => {
    const parsed = parseCode(importCode.trim());
    if (!parsed) { setImportError("コードが読み取れませんでした"); return; }
    setSpecies(parsed.species);
    setPattern(parsed.pattern);
    setVariation(parsed.variation);
    setTheme(parsed.theme);
    setSlots(parsed.slots);
    setImportError("");
    setImportCode("");
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(exportCode).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

  return (
    <div style={{ background: "#050d14", minHeight: "100vh", fontFamily: "'Courier New', monospace", color: "#00cfff", padding: "20px", boxSizing: "border-box" }}>
      <h2 style={{ fontSize: 15, fontWeight: 700, letterSpacing: 3, color: "#00cfff", margin: "0 0 18px", textTransform: "uppercase", borderBottom: "1px solid #0a3a50", paddingBottom: 10 }}>
        ◈ The Isle — Color Code Tool
      </h2>

      {/* Import */}
      <div style={{ marginBottom: 18, background: "#071820", border: "1px solid #0a3a50", borderRadius: 6, padding: "12px 14px" }}>
        <div style={{ fontSize: 11, color: "#4a8fa8", marginBottom: 8, letterSpacing: 2 }}>IMPORT EXISTING CODE</div>
        <div style={{ display: "flex", gap: 8 }}>
          <input
            value={importCode}
            onChange={e => { setImportCode(e.target.value); setImportError(""); }}
            placeholder="KentrosaurusXXX..."
            style={{ flex: 1, background: "#030a10", border: "1px solid #0a3a50", borderRadius: 4, color: "#00cfff", padding: "6px 10px", fontSize: 12, fontFamily: "inherit", outline: "none" }}
          />
          <button onClick={handleImport} style={{ background: "#0a3a50", border: "1px solid #00cfff44", borderRadius: 4, color: "#00cfff", padding: "6px 14px", fontSize: 12, cursor: "pointer", fontFamily: "inherit", letterSpacing: 1 }}>
            LOAD
          </button>
        </div>
        {importError && <div style={{ color: "#ff4455", fontSize: 11, marginTop: 6 }}>{importError}</div>}
      </div>

      {/* Species + ID fields */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 10, marginBottom: 18 }}>
        <div style={{ gridColumn: "1 / 2" }}>
          <div style={{ fontSize: 11, color: "#4a8fa8", marginBottom: 5, letterSpacing: 2 }}>SPECIES</div>
          <input
            value={species}
            onChange={e => setSpecies(e.target.value)}
            style={{ width: "100%", background: "#030a10", border: "1px solid #0a3a50", borderRadius: 4, color: "#00cfff", padding: "6px 10px", fontSize: 12, fontFamily: "inherit", outline: "none", boxSizing: "border-box" }}
          />
        </div>
        <div>
          <div style={{ fontSize: 11, color: "#4a8fa8", marginBottom: 5, letterSpacing: 2 }}>PATTERN</div>
          <input type="number" min="0" max="9" value={pattern} onChange={e => setPattern(Number(e.target.value))}
            style={{ width: "100%", background: "#030a10", border: "1px solid #0a3a50", borderRadius: 4, color: "#00cfff", padding: "6px 10px", fontSize: 12, fontFamily: "inherit", outline: "none", boxSizing: "border-box" }} />
        </div>
        <div>
          <div style={{ fontSize: 11, color: "#4a8fa8", marginBottom: 5, letterSpacing: 2 }}>VARIATION</div>
          <select value={variation} onChange={e => setVariation(Number(e.target.value))}
            style={{ width: "100%", background: "#030a10", border: "1px solid #0a3a50", borderRadius: 4, color: "#00cfff", padding: "6px 10px", fontSize: 12, fontFamily: "inherit", outline: "none", boxSizing: "border-box" }}>
            {VARIATIONS.map((v, i) => <option key={i} value={i}>{i} = {v}</option>)}
          </select>
        </div>
        <div>
          <div style={{ fontSize: 11, color: "#4a8fa8", marginBottom: 5, letterSpacing: 2 }}>THEME</div>
          <select value={theme} onChange={e => setTheme(Number(e.target.value))}
            style={{ width: "100%", background: "#030a10", border: "1px solid #0a3a50", borderRadius: 4, color: "#00cfff", padding: "6px 10px", fontSize: 12, fontFamily: "inherit", outline: "none", boxSizing: "border-box" }}>
            {THEMES.map((t, i) => <option key={i} value={i}>{i} = {t}</option>)}
          </select>
        </div>
      </div>

      {/* Color slots */}
      <div style={{ background: "#071820", border: "1px solid #0a3a50", borderRadius: 6, overflow: "hidden", marginBottom: 18 }}>
        <div style={{ display: "grid", gridTemplateColumns: "130px 48px 1fr 80px 48px", gap: 0, padding: "8px 14px", borderBottom: "1px solid #0a3a50", fontSize: 11, color: "#4a8fa8", letterSpacing: 2 }}>
          <span>SLOT</span><span>COLOR</span><span style={{ paddingLeft: 12 }}>HEX</span><span style={{ textAlign: "center" }}>ALPHA %</span><span style={{ textAlign: "center" }}>HEX</span>
        </div>
        {SLOTS.map((slot, idx) => {
          const s = slots[slot.key];
          const alphaPct = Math.round((s.alpha / 255) * 100);
          return (
            <div key={slot.key} style={{ display: "grid", gridTemplateColumns: "130px 48px 1fr 80px 48px", alignItems: "center", gap: 0, padding: "10px 14px", borderBottom: idx < 4 ? "1px solid #0a2030" : "none", transition: "background 0.15s" }}>
              <span style={{ fontSize: 13, color: slot.key === "maleDisplay" ? "#ff9944" : "#00cfff", letterSpacing: 1 }}>{slot.label}</span>
              <input type="color" value={s.hex} onChange={e => updateSlot(slot.key, "hex", e.target.value)}
                style={{ width: 36, height: 36, border: "2px solid #0a3a50", borderRadius: 4, background: "none", cursor: "pointer", padding: 2 }} />
              <div style={{ paddingLeft: 12 }}>
                <input value={s.hex.toUpperCase()} onChange={e => { if (/^#[0-9A-Fa-f]{0,6}$/.test(e.target.value)) updateSlot(slot.key, "hex", e.target.value); }}
                  style={{ background: "#030a10", border: "1px solid #0a3a50", borderRadius: 4, color: "#00cfff", padding: "4px 8px", fontSize: 12, fontFamily: "inherit", outline: "none", width: 90 }} />
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, justifyContent: "center" }}>
                <input type="range" min="0" max="255" value={s.alpha} onChange={e => updateSlot(slot.key, "alpha", Number(e.target.value))}
                  style={{ width: 54, accentColor: "#00cfff" }} />
                <span style={{ fontSize: 11, color: "#4a8fa8", minWidth: 28, textAlign: "right" }}>{alphaPct}%</span>
              </div>
              <div style={{ textAlign: "center", fontSize: 12, color: "#4a8fa8", fontFamily: "monospace" }}>{toHex2(s.alpha)}</div>
            </div>
          );
        })}
      </div>

      {/* Color preview strip */}
      <div style={{ display: "flex", height: 32, borderRadius: 4, overflow: "hidden", marginBottom: 18, border: "1px solid #0a3a50" }}>
        {SLOTS.map(slot => {
          const s = slots[slot.key];
          const { r, g, b } = hexToRgb(s.hex);
          return (
            <div key={slot.key} style={{ flex: 1, background: `rgba(${r},${g},${b},${s.alpha / 255})`, transition: "background 0.2s" }} title={slot.label} />
          );
        })}
      </div>

      {/* Export code */}
      <div style={{ background: "#071820", border: "1px solid #0a3a50", borderRadius: 6, padding: "14px" }}>
        <div style={{ fontSize: 11, color: "#4a8fa8", marginBottom: 8, letterSpacing: 2 }}>EXPORT CODE</div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <div style={{ flex: 1, background: "#030a10", border: "1px solid #0a3a50", borderRadius: 4, padding: "10px 12px", fontSize: 12, letterSpacing: 1, wordBreak: "break-all", lineHeight: 1.7 }}>
            <span style={{ color: "#00cfff88" }}>{species}</span>
            <span style={{ color: "#ffcc44" }}>{pattern}{variation}{theme}</span>
            {SLOTS.map((slot, i) => (
              <span key={slot.key} style={{ color: slot.key === "maleDisplay" ? "#ff9944" : "#7fdfff" }}>
                {rgbaToCode(slots[slot.key].hex, slots[slot.key].alpha)}
              </span>
            ))}
          </div>
          <button onClick={handleCopy} style={{ background: copied ? "#0a5a30" : "#0a3a50", border: `1px solid ${copied ? "#00ff88" : "#00cfff44"}`, borderRadius: 4, color: copied ? "#00ff88" : "#00cfff", padding: "10px 16px", fontSize: 12, cursor: "pointer", fontFamily: "inherit", letterSpacing: 1, transition: "all 0.2s", minWidth: 70 }}>
            {copied ? "✓ OK" : "COPY"}
          </button>
        </div>

        {/* Breakdown */}
        <div style={{ marginTop: 10, display: "flex", gap: 4, flexWrap: "wrap" }}>
          <span style={{ fontSize: 10, color: "#00cfff44", background: "#030a10", borderRadius: 3, padding: "3px 6px" }}>{species} = 種名</span>
          <span style={{ fontSize: 10, color: "#ffcc44", background: "#030a10", borderRadius: 3, padding: "3px 6px" }}>{pattern}{variation}{theme} = Pattern/Var/Theme</span>
          {SLOTS.map(slot => (
            <span key={slot.key} style={{ fontSize: 10, color: slot.key === "maleDisplay" ? "#ff9944" : "#7fdfff", background: "#030a10", borderRadius: 3, padding: "3px 6px" }}>
              {rgbaToCode(slots[slot.key].hex, slots[slot.key].alpha)} = {slot.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
