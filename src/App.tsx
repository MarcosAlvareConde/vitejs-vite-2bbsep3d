// @ts-nocheck
import { useState, useEffect, useRef, useCallback } from “react”;

// ================================================================
// ⚙️  CONFIGURATION — pega aquí la URL de tu Google Apps Script
// ================================================================
const API_URL = “”;
// Ejemplo: “https://script.google.com/macros/s/AKfycb…/exec”

// ================================================================
// 📱 CONFIGURACIÓN DE TIPOS DE MÁQUINA
// Edita aquí para añadir/modificar tipos, apartados y campos
// ================================================================
const MACHINE_CONFIG = {
Cafe: {
label: “Café”, icon: “☕”, color: “#7c3aed”, light: “#f5f3ff”, border: “#ddd6fe”,
sections: [
{
id: “counters”, name: “Contadores y Efectivo”, icon: “🔢”,
fields: [
{ id: “totalCounter”,   label: “Contador Total”,    type: “number”, placeholder: “0” },
{ id: “partialCounter”, label: “Contador Parcial”,  type: “number”, placeholder: “0” },
{ id: “changeBalance”,  label: “Cambio en Máquina (€)”, type: “number”, placeholder: “0.00” },
],
},
{
id: “aviso”, name: “Aviso”, icon: “⚠️”,
fields: [{ id: “description”, label: “Descripción”, type: “textarea”, placeholder: “Describe el aviso…” }],
},
{
id: “photo”, name: “Subir Foto”, icon: “📷”,
fields: [{ id: “photo”, label: “Foto de la máquina”, type: “photo” }],
},
{
id: “comments”, name: “Comentarios”, icon: “💬”,
fields: [{ id: “comment”, label: “Comentario”, type: “textarea”, placeholder: “Añade un comentario…” }],
},
{
id: “machineInfo”, name: “Información de la Máquina”, icon: “ℹ️”, isInfo: true,
fields: [
{ id: “ubicacion”,    label: “Ubicación”,          type: “text” },
{ id: “precioCafe”,   label: “Precio Café”,        type: “text” },
{ id: “direccion”,    label: “Dirección”,          type: “text” },
{ id: “contacto”,     label: “Contacto”,           type: “text” },
{ id: “serialNumber”, label: “Número de Serie”,    type: “text” },
{ id: “serialBreasy”, label: “N/S Breasy”,         type: “text” },
{ id: “serialTPV”,    label: “N/S TPV”,            type: “text” },
{ id: “notas”,        label: “Notas”,              type: “textarea” },
],
},
],
},
Snacks: {
label: “Snacks”, icon: “🍟”, color: “#d97706”, light: “#fffbeb”, border: “#fde68a”,
sections: [
{
id: “counters”, name: “Contadores y Efectivo”, icon: “🔢”,
fields: [
{ id: “totalCounter”,   label: “Contador Total”,       type: “number”, placeholder: “0” },
{ id: “partialCounter”, label: “Contador Parcial”,     type: “number”, placeholder: “0” },
{ id: “changeBalance”,  label: “Cambio en Máquina (€)”, type: “number”, placeholder: “0.00” },
],
},
{
id: “photoBefore”, name: “Foto Antes de Reposición”, icon: “📸”,
fields: [{ id: “photoBefore”, label: “Foto antes”, type: “photo” }],
},
{
id: “photoAfter”, name: “Foto Después de Reposición”, icon: “📷”,
fields: [{ id: “photoAfter”, label: “Foto después”, type: “photo” }],
},
{
id: “aviso”, name: “Avisos”, icon: “⚠️”,
fields: [{ id: “description”, label: “Descripción”, type: “textarea”, placeholder: “Describe el aviso…” }],
},
{
id: “comments”, name: “Comentarios”, icon: “💬”,
fields: [{ id: “comment”, label: “Comentario”, type: “textarea”, placeholder: “Añade un comentario…” }],
},
{
id: “machineInfo”, name: “Información de la Máquina”, icon: “ℹ️”, isInfo: true,
fields: [
{ id: “ubicacion”,    label: “Ubicación”,       type: “text” },
{ id: “direccion”,    label: “Dirección”,       type: “text” },
{ id: “contacto”,     label: “Contacto”,        type: “text” },
{ id: “serialNumber”, label: “Número de Serie”, type: “text” },
{ id: “notas”,        label: “Notas”,           type: “textarea” },
],
},
],
},
Refrescos: {
label: “Refrescos”, icon: “🥤”, color: “#0284c7”, light: “#f0f9ff”, border: “#bae6fd”,
sections: [
{
id: “counters”, name: “Contadores y Efectivo”, icon: “🔢”,
fields: [
{ id: “totalCounter”,   label: “Contador Total”,       type: “number”, placeholder: “0” },
{ id: “partialCounter”, label: “Contador Parcial”,     type: “number”, placeholder: “0” },
{ id: “changeBalance”,  label: “Cambio en Máquina (€)”, type: “number”, placeholder: “0.00” },
],
},
{
id: “photoBefore”, name: “Foto Antes de Reposición”, icon: “📸”,
fields: [{ id: “photoBefore”, label: “Foto antes”, type: “photo” }],
},
{
id: “photoAfter”, name: “Foto Después de Reposición”, icon: “📷”,
fields: [{ id: “photoAfter”, label: “Foto después”, type: “photo” }],
},
{
id: “aviso”, name: “Avisos”, icon: “⚠️”,
fields: [{ id: “description”, label: “Descripción”, type: “textarea”, placeholder: “Describe el aviso…” }],
},
{
id: “comments”, name: “Comentarios”, icon: “💬”,
fields: [{ id: “comment”, label: “Comentario”, type: “textarea”, placeholder: “Añade un comentario…” }],
},
{
id: “machineInfo”, name: “Información de la Máquina”, icon: “ℹ️”, isInfo: true,
fields: [
{ id: “ubicacion”,    label: “Ubicación”,       type: “text” },
{ id: “direccion”,    label: “Dirección”,       type: “text” },
{ id: “contacto”,     label: “Contacto”,        type: “text” },
{ id: “serialNumber”, label: “Número de Serie”, type: “text” },
{ id: “notas”,        label: “Notas”,           type: “textarea” },
],
},
],
},
};

// ================================================================
// 🧪 DATOS DE PRUEBA (activos cuando API_URL está vacío)
// ================================================================
const MOCK_LOCATIONS = [
{ code: “LOC001”, name: “Oficinas Repsol”, address: “C/ Méndez Álvaro 44”, city: “Madrid”, contactName: “Ana García”, contactPhone: “91 123 4567” },
{ code: “LOC002”, name: “CC Xanadú”, address: “Autopista A-5, km 23”, city: “Arroyomolinos”, contactName: “Carlos Martín”, contactPhone: “” },
{ code: “LOC003”, name: “Hospital La Paz”, address: “Pº de la Castellana 261”, city: “Madrid”, contactName: “Administración”, contactPhone: “91 727 7000” },
{ code: “LOC004”, name: “Aeropuerto T4”, address: “Av. de la Hispanidad s/n”, city: “Madrid”, contactName: “”, contactPhone: “” },
];

const MOCK_MACHINES = [
{ code: “CAF001”, name: “Café — Recepción”,    model: “Necta Kikko ES4”,  machineType: “Cafe”,     locationCode: “LOC001”, serialNumber: “NK12345”, tpv: “TPV001”, breasy: “BR001”, comments: “” },
{ code: “CAF002”, name: “Café — Comedor”,      model: “Azkoyen Vitro S2”, machineType: “Cafe”,     locationCode: “LOC001”, serialNumber: “AZ67890”, tpv: “”,        breasy: “BR002”, comments: “Revisar monedas” },
{ code: “SNK001”, name: “Snacks — Planta 1”,   model: “Crane Merchant 6”, machineType: “Snacks”,   locationCode: “LOC002”, serialNumber: “CM11111”, tpv: “TPV002”, breasy: “”,       comments: “” },
{ code: “REF001”, name: “Refrescos — Entrada”, model: “Sielaff Robimat”,  machineType: “Refrescos”,locationCode: “LOC002”, serialNumber: “SR22222”, tpv: “”,        breasy: “”,       comments: “” },
{ code: “CAF003”, name: “Café — Urgencias”,    model: “Necta Colibri”,    machineType: “Cafe”,     locationCode: “LOC003”, serialNumber: “NC33333”, tpv: “TPV003”, breasy: “BR003”, comments: “” },
{ code: “SNK002”, name: “Snacks — Sala Esp.”,  model: “Wurlitzer 4700”,   machineType: “Snacks”,   locationCode: “LOC003”, serialNumber: “WU44444”, tpv: “”,        breasy: “”,       comments: “” },
{ code: “REF002”, name: “Refrescos — T4”,      model: “Sielaff 100”,      machineType: “Refrescos”,locationCode: “LOC004”, serialNumber: “SR55555”, tpv: “TPV004”, breasy: “”,       comments: “Zona segura” },
];

const MOCK_USERS = [
{ username: “juan”,  password: “1234”,     name: “Juan Pérez”,     type: “reponedor” },
{ username: “maria”, password: “5678”,     name: “María López”,    type: “reponedor” },
{ username: “admin”, password: “admin123”, name: “Administrador”,  type: “admin” },
];

// ================================================================
// 🔌 CAPA DE API
// ================================================================
async function apiGetData() {
if (!API_URL) return { locations: MOCK_LOCATIONS, machines: MOCK_MACHINES, users: MOCK_USERS };
try {
const r = await fetch(`${API_URL}?action=getData`);
return await r.json();
} catch {
return { locations: MOCK_LOCATIONS, machines: MOCK_MACHINES, users: MOCK_USERS };
}
}
async function apiSubmitEntry(entry) {
if (!API_URL) { console.log(“📋 Entry (mock):”, entry); return { ok: true }; }
try {
const r = await fetch(API_URL, { method: “POST”, headers: { “Content-Type”: “application/json” }, body: JSON.stringify({ action: “addEntry”, data: entry }) });
return await r.json();
} catch (e) { return { ok: false, error: e.message }; }
}
async function apiUpdateMachine(code, updates) {
if (!API_URL) { console.log(“🔧 Machine update (mock):”, code, updates); return { ok: true }; }
try {
const r = await fetch(API_URL, { method: “POST”, headers: { “Content-Type”: “application/json” }, body: JSON.stringify({ action: “updateMachine”, code, data: updates }) });
return await r.json();
} catch (e) { return { ok: false, error: e.message }; }
}
async function apiUploadPhoto(base64, filename, machineType, machineCode) {
if (!API_URL) { console.log(“📷 Photo upload (mock):”, filename); return { ok: true, url: “” }; }
try {
const r = await fetch(API_URL, { method: “POST”, headers: { “Content-Type”: “application/json” }, body: JSON.stringify({ action: “uploadPhoto”, base64, filename, machineType, machineCode }) });
return await r.json();
} catch (e) { return { ok: false, error: e.message }; }
}

// ================================================================
// 🛠️  HELPERS
// ================================================================
function sectionHasData(sectionData, sectionId) {
const data = sectionData[sectionId];
if (!data) return false;
return Object.values(data).some(v => v !== null && v !== undefined && v !== “”);
}
function anyDataEntered(sectionData) {
return Object.keys(sectionData).some(id => sectionHasData(sectionData, id));
}
function conf(machineType) {
return MACHINE_CONFIG[machineType] || { label: machineType, icon: “🔧”, color: “#64748b”, light: “#f8fafc”, border: “#e2e8f0” };
}

// ================================================================
// 🖼️  STYLES (shared)
// ================================================================
const S = {
screen: { display:“flex”, flexDirection:“column”, height:“100%”, background:”#f8fafc”, overflow:“hidden” },
header: { background:“white”, padding:“14px 16px 12px”, borderBottom:“1px solid #f1f5f9”, flexShrink:0 },
scroll: { flex:1, overflowY:“auto”, WebkitOverflowScrolling:“touch” },
card: { background:“white”, borderRadius:16, border:“1px solid #f1f5f9”, overflow:“hidden” },
btn: (bg, color, disabled) => ({
padding:“14px 20px”, borderRadius:14, border:“none”, fontWeight:700, fontSize:15,
cursor: disabled ? “not-allowed” : “pointer”, background: disabled ? “#f1f5f9” : bg,
color: disabled ? “#94a3b8” : color, transition:“all 0.15s”, fontFamily:“inherit”,
}),
input: (readonly) => ({
width:“100%”, padding:“12px 14px”, borderRadius:10, fontSize:15, fontFamily:“inherit”, outline:“none”,
border: readonly ? “1.5px solid #f1f5f9” : “1.5px solid #e2e8f0”,
background: readonly ? “#fafafa” : “white”, color:”#1e293b”, boxSizing:“border-box”,
transition:“border-color 0.15s”,
}),
label: { fontSize:11, fontWeight:700, color:”#94a3b8”, textTransform:“uppercase”, letterSpacing:“0.08em”, display:“block”, marginBottom:6 },
};

// ================================================================
// 🔐 LoginScreen
// ================================================================
function LoginScreen({ users, onLogin }) {
const [u, setU] = useState(””); const [p, setP] = useState(””); const [err, setErr] = useState(””); const [loading, setLoading] = useState(false); const [showPw, setShowPw] = useState(false);

const login = () => {
setErr(””); setLoading(true);
setTimeout(() => {
const user = users.find(x => x.username.toLowerCase() === u.toLowerCase() && x.password === p);
if (user) { onLogin(user); } else { setErr(“Usuario o contraseña incorrectos”); setLoading(false); }
}, 500);
};

return (
<div style={{ height:“100%”, background:”#0f172a”, display:“flex”, alignItems:“center”, justifyContent:“center”, padding:24 }}>
<style>{`@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700;800&display=swap'); * { font-family: 'Outfit', system-ui, sans-serif; } input:focus { border-color: #6366f1 !important; box-shadow: 0 0 0 3px rgba(99,102,241,0.15); }`}
</style>
<div style={{ width:“100%”, maxWidth:380 }}>
<div style={{ textAlign:“center”, marginBottom:32 }}>
<div style={{ width:72, height:72, borderRadius:20, background:“linear-gradient(135deg,#6366f1,#8b5cf6)”, display:“flex”, alignItems:“center”, justifyContent:“center”, fontSize:36, margin:“0 auto 16px”, boxShadow:“0 12px 32px rgba(99,102,241,0.4)” }}>🤖</div>
<h1 style={{ margin:0, fontSize:26, fontWeight:800, color:“white”, letterSpacing:”-0.5px” }}>Vending Manager</h1>
<p style={{ margin:“6px 0 0”, color:”#64748b”, fontSize:13 }}>Grupo Mendaval · Reponedores</p>
</div>
<div style={{ background:“rgba(255,255,255,0.05)”, borderRadius:20, padding:24, border:“1px solid rgba(255,255,255,0.08)” }}>
<div style={{ marginBottom:16 }}>
<label style={{ …S.label, color:”#64748b” }}>Usuario</label>
<input value={u} onChange={e=>setU(e.target.value)} onKeyDown={e=>e.key===“Enter”&&login()} placeholder=“tu_usuario” autoCapitalize=“none” spellCheck=“false” style={{ …S.input(false), background:“rgba(255,255,255,0.07)”, border:“1.5px solid rgba(255,255,255,0.12)”, color:“white” }} />
</div>
<div style={{ marginBottom:16 }}>
<label style={{ …S.label, color:”#64748b” }}>Contraseña</label>
<div style={{ position:“relative” }}>
<input type={showPw?“text”:“password”} value={p} onChange={e=>setP(e.target.value)} onKeyDown={e=>e.key===“Enter”&&login()} placeholder=”••••••••” style={{ …S.input(false), background:“rgba(255,255,255,0.07)”, border:“1.5px solid rgba(255,255,255,0.12)”, color:“white”, paddingRight:44 }} />
<button onClick={()=>setShowPw(s=>!s)} style={{ position:“absolute”, right:12, top:“50%”, transform:“translateY(-50%)”, background:“none”, border:“none”, cursor:“pointer”, fontSize:18, padding:0, lineHeight:1, color:”#64748b” }}>{showPw?“🙈”:“👁”}</button>
</div>
</div>
{err && <div style={{ background:“rgba(239,68,68,0.15)”, border:“1px solid rgba(239,68,68,0.3)”, borderRadius:10, padding:“10px 14px”, color:”#fca5a5”, fontSize:13, marginBottom:16 }}>⚠️ {err}</div>}
<button onClick={login} disabled={loading||!u||!p} style={{ …S.btn(“linear-gradient(135deg,#6366f1,#8b5cf6)”,“white”, loading||!u||!p), width:“100%”, opacity: loading||!u||!p ? 0.5 : 1, fontSize:16, padding:“15px” }}>
{loading ? “Iniciando sesión…” : “Iniciar Sesión →”}
</button>
</div>
<p style={{ textAlign:“center”, marginTop:16, color:”#334155”, fontSize:12 }}>Demo: usuario <strong style={{color:”#64748b”}}>juan</strong> / contraseña <strong style={{color:”#64748b”}}>1234</strong></p>
</div>
</div>
);
}

// ================================================================
// 📍 LocationsScreen (Pantalla 1)
// ================================================================
function LocationsScreen({ locations, machines, user, onSelectMachine, onLogout }) {
const [search, setSearch] = useState(””);
const [expanded, setExpanded] = useState({});
const [confirmLogout, setConfirmLogout] = useState(false);

const filtered = locations.filter(loc =>
`${loc.name} ${loc.city} ${loc.address}`.toLowerCase().includes(search.toLowerCase())
);

const machinasFor = code => machines.filter(m => m.locationCode === code);
const toggle = code => setExpanded(e => ({ …e, [code]: !e[code] }));
const openMaps = (e, loc) => {
e.stopPropagation();
window.open(`https://maps.google.com/?q=${encodeURIComponent(`${loc.address}, ${loc.city}`)}`, “_blank”);
};

return (
<div style={S.screen}>
{/* Logout confirm dialog */}
{confirmLogout && (
<div style={{ position:“fixed”, inset:0, background:“rgba(0,0,0,0.5)”, display:“flex”, alignItems:“flex-end”, justifyContent:“center”, zIndex:500, padding:“0 0 20px” }}>
<div style={{ background:“white”, borderRadius:20, padding:24, width:“calc(100% - 32px)”, maxWidth:420 }}>
<p style={{ margin:“0 0 6px”, fontSize:17, color:”#0f172a”, fontWeight:800, textAlign:“center” }}>¿Cerrar sesión?</p>
<p style={{ margin:“0 0 22px”, fontSize:14, color:”#64748b”, textAlign:“center” }}>¿Estás seguro de que quieres salir de la sesión?</p>
<div style={{ display:“flex”, gap:10 }}>
<button onClick={()=>setConfirmLogout(false)} style={{ …S.btn(“white”,”#64748b”,false), flex:1, border:“1.5px solid #e2e8f0” }}>Cancelar</button>
<button onClick={onLogout} style={{ …S.btn(”#ef4444”,“white”,false), flex:1 }}>Sí, salir</button>
</div>
</div>
</div>
)}

```
  {/* Header */}
  <div style={{ background:"#0f172a", padding:"16px 16px 14px", flexShrink:0 }}>
    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:14 }}>
      <div>
        <p style={{ margin:"0 0 2px", fontSize:11, color:"#475569", fontWeight:600, textTransform:"uppercase", letterSpacing:"0.08em" }}>Hola, {user.name}</p>
        <h1 style={{ margin:0, fontSize:20, fontWeight:800, color:"white", letterSpacing:"-0.5px" }}>Ubicaciones</h1>
      </div>
      <button onClick={()=>setConfirmLogout(true)} style={{ padding:"8px 14px", borderRadius:10, border:"1px solid rgba(255,255,255,0.1)", background:"rgba(255,255,255,0.05)", color:"#94a3b8", fontWeight:600, fontSize:13, cursor:"pointer", fontFamily:"inherit" }}>Salir</button>
    </div>
    <div style={{ position:"relative" }}>
      <span style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", fontSize:16, pointerEvents:"none" }}>🔍</span>
      <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar ubicación…"
        style={{ width:"100%", padding:"11px 14px 11px 38px", borderRadius:12, border:"1.5px solid rgba(255,255,255,0.1)", background:"rgba(255,255,255,0.07)", fontSize:14, outline:"none", color:"white", boxSizing:"border-box", fontFamily:"inherit" }} />
    </div>
  </div>

  {/* List */}
  <div style={{ ...S.scroll, padding:"12px 12px 24px" }}>
    {filtered.length === 0 && (
      <div style={{ textAlign:"center", padding:"60px 20px", color:"#94a3b8" }}>
        <div style={{ fontSize:40, marginBottom:8 }}>📭</div>
        <p style={{ margin:0, fontWeight:600 }}>Sin resultados</p>
      </div>
    )}
    {filtered.map(loc => {
      const macs = machinasFor(loc.code);
      const open = expanded[loc.code];
      return (
        <div key={loc.code} style={{ ...S.card, marginBottom:10, border: open ? "1.5px solid #6366f1" : "1px solid #f1f5f9" }}>
          <div onClick={()=>macs.length>0&&toggle(loc.code)} style={{ padding:"14px 16px", display:"flex", alignItems:"center", gap:12, cursor:macs.length>0?"pointer":"default" }}>
            <div style={{ width:44, height:44, borderRadius:12, background:"#f8fafc", display:"flex", alignItems:"center", justifyContent:"center", fontSize:22, flexShrink:0, border:"1px solid #f1f5f9" }}>🏢</div>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ fontWeight:700, fontSize:16, color:"#0f172a", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{loc.name}</div>
              <div style={{ fontSize:12, color:"#64748b", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", marginTop:3 }}>📍 {loc.address}, {loc.city}</div>
            </div>
            <div style={{ display:"flex", alignItems:"center", gap:8, flexShrink:0 }}>
              <button onClick={e=>openMaps(e,loc)} style={{ width:36, height:36, borderRadius:10, border:"none", background:"#eff6ff", color:"#3b82f6", fontSize:18, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }} title="Google Maps">🗺️</button>
              {macs.length>0 && (
                <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:1 }}>
                  <span style={{ fontSize:10, color:"#94a3b8", fontWeight:600 }}>{macs.length}</span>
                  <span style={{ fontSize:13, color: open ? "#6366f1" : "#94a3b8", transition:"transform 0.25s", display:"block", transform: open ? "rotate(180deg)" : "rotate(0deg)" }}>▼</span>
                </div>
              )}
            </div>
          </div>
          {open && macs.length > 0 && (
            <div style={{ borderTop:"1px solid #f8fafc" }}>
              {macs.map((machine, idx) => {
                const c = conf(machine.machineType);
                return (
                  <div key={machine.code} onClick={()=>onSelectMachine(machine, loc)}
                    style={{ padding:"12px 16px", display:"flex", alignItems:"center", gap:12, cursor:"pointer", background: idx%2===0 ? "#fafafa" : "white", borderBottom: idx<macs.length-1 ? "1px solid #f8fafc" : "none", transition:"background 0.1s", userSelect:"none" }}
                    onTouchStart={e=>{e.currentTarget.style.background="#f1f5f9"}}
                    onTouchEnd={e=>{e.currentTarget.style.background=idx%2===0?"#fafafa":"white"}}
                  >
                    <div style={{ width:40, height:40, borderRadius:10, background:c.light, display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, flexShrink:0, border:`1px solid ${c.border}` }}>{c.icon}</div>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ fontWeight:600, fontSize:13, color:"#1e293b", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{machine.name}</div>
                      <div style={{ fontSize:11, color:"#94a3b8", marginTop:1 }}>{machine.model} · {machine.code}</div>
                    </div>
                    <span style={{ fontSize:11, fontWeight:700, padding:"3px 9px", borderRadius:99, background:c.light, color:c.color, border:`1px solid ${c.border}`, whiteSpace:"nowrap" }}>{c.label}</span>
                    <span style={{ color:"#cbd5e1", fontSize:20, marginLeft:2 }}>›</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      );
    })}
  </div>
</div>
```

);
}

// ================================================================
// 🤖 MachineScreen (Pantalla 2)
// ================================================================
function MachineScreen({ machine, location, sectionData, onSectionTap, onComplete, onBack, submitting, onCancelConfirm }) {
const c = conf(machine.machineType);
const hasData = anyDataEntered(sectionData);

return (
<div style={{ …S.screen }}>
{/* Header */}
<div style={{ background:“white”, padding:“14px 16px 12px”, borderBottom:“1px solid #f1f5f9”, flexShrink:0 }}>
<div style={{ display:“flex”, alignItems:“center”, gap:12 }}>
{!hasData && (
<button onClick={onBack} style={{ width:36, height:36, borderRadius:10, border:“1px solid #f1f5f9”, background:“white”, cursor:“pointer”, fontSize:20, display:“flex”, alignItems:“center”, justifyContent:“center”, color:”#64748b”, flexShrink:0 }}>‹</button>
)}
<div style={{ flex:1, minWidth:0 }}>
<div style={{ fontWeight:800, fontSize:15, color:”#0f172a”, overflow:“hidden”, textOverflow:“ellipsis”, whiteSpace:“nowrap” }}>{machine.name}</div>
<div style={{ fontSize:11, color:”#94a3b8”, marginTop:1 }}>{location.name} · {machine.code}</div>
</div>
<div style={{ width:40, height:40, borderRadius:12, background:c.light, display:“flex”, alignItems:“center”, justifyContent:“center”, fontSize:22, border:`1.5px solid ${c.border}`, flexShrink:0 }}>{c.icon}</div>
</div>
</div>

```
  {/* Section cards */}
  <div style={{ ...S.scroll, padding:"12px 12px 110px" }}>
    {(MACHINE_CONFIG[machine.machineType]?.sections || []).map(section => {
      const done = sectionHasData(sectionData, section.id);
      return (
        <div key={section.id} onClick={()=>onSectionTap(section)}
          style={{ ...S.card, marginBottom:10, padding:"14px 16px", display:"flex", alignItems:"center", gap:12, cursor:"pointer", border: done ? `2px solid ${c.color}` : "1px solid #f1f5f9", transition:"all 0.15s" }}
        >
          <div style={{ width:44, height:44, borderRadius:12, background:done?c.light:"#f8fafc", display:"flex", alignItems:"center", justifyContent:"center", fontSize:22, flexShrink:0, border:`1px solid ${done?c.border:"#f1f5f9"}` }}>{section.icon}</div>
          <div style={{ flex:1 }}>
            <div style={{ fontWeight:700, color: done ? c.color : "#1e293b", fontSize:14 }}>{section.name}</div>
            <div style={{ fontSize:11, color:"#94a3b8", marginTop:2 }}>
              {section.fields.length} campo{section.fields.length!==1?"s":""}{section.isInfo?" · Información":" · Datos de visita"}
            </div>
          </div>
          {done
            ? <div style={{ width:30, height:30, borderRadius:99, background:c.color, display:"flex", alignItems:"center", justifyContent:"center", color:"white", fontSize:16, flexShrink:0 }}>✓</div>
            : <span style={{ color:"#cbd5e1", fontSize:22, flexShrink:0 }}>›</span>
          }
        </div>
      );
    })}
  </div>

  {/* Bottom bar */}
  <div style={{ position:"absolute", bottom:0, left:0, right:0, background:"white", borderTop:"1px solid #f1f5f9", padding:"12px 16px 28px", display:"flex", gap:10, zIndex:20 }}>
    <button onClick={onCancelConfirm} style={{ ...S.btn("white","#64748b",false), flex:1, border:"1.5px solid #e2e8f0" }}>Cancelar</button>
    <button onClick={hasData&&!submitting ? onComplete : undefined} style={{ ...S.btn(`linear-gradient(135deg,${c.color},${c.color}cc)`,"white", !hasData||submitting), flex:2 }}>
      {submitting ? "Enviando…" : "✓ Completada"}
    </button>
  </div>
</div>
```

);
}

// ================================================================
// 📝 SectionScreen (Pantalla 3)
// ================================================================
function SectionScreen({ section, machine, savedData, onSave, onBack }) {
const c = conf(machine.machineType);
const photoInputRef = useRef();
const activePhotoField = useRef(””);

// For isInfo sections, compute the initial (pre-populated) values from machine data
const initialInfoFields = section.isInfo ? {
ubicacion: machine.locationName || “”, precioCafe: machine.precioCafe || “”,
direccion: machine.address || “”, contacto: machine.contactName || “”,
serialNumber: machine.serialNumber || “”, serialBreasy: machine.breasy || “”,
serialTPV: machine.tpv || “”, notas: machine.comments || “”,
} : null;

const [fields, setFields] = useState(() => {
if (section.isInfo) {
return { …initialInfoFields, …savedData };
}
return savedData || {};
});
const [editMode, setEditMode] = useState(!section.isInfo);

const set = (id, val) => setFields(f => ({ …f, [id]: val }));

const handlePhoto = e => {
const file = e.target.files?.[0]; if (!file) return;
const reader = new FileReader();
reader.onload = ev => set(activePhotoField.current, ev.target.result);
reader.readAsDataURL(file);
e.target.value = “”;
};

const triggerPhoto = (fieldId) => {
activePhotoField.current = fieldId;
photoInputRef.current?.click();
};

const handleSave = () => {
if (section.isInfo) {
// Only pass data back if the user actually changed something vs initial values
const modified = Object.keys(fields).some(k => String(fields[k] ?? “”) !== String(initialInfoFields[k] ?? “”));
onSave(section.id, fields, modified);
} else {
onSave(section.id, fields, true);
}
onBack();
};

const readonly = section.isInfo && !editMode;

return (
<div style={S.screen}>
{/* Header */}
<div style={{ background:“white”, padding:“14px 16px 12px”, borderBottom:“1px solid #f1f5f9”, flexShrink:0 }}>
<div style={{ display:“flex”, alignItems:“center”, gap:12 }}>
<button onClick={onBack} style={{ width:36, height:36, borderRadius:10, border:“1px solid #f1f5f9”, background:“white”, cursor:“pointer”, fontSize:20, display:“flex”, alignItems:“center”, justifyContent:“center”, color:”#64748b”, flexShrink:0 }}>‹</button>
<div style={{ flex:1, minWidth:0 }}>
<div style={{ fontWeight:800, fontSize:15, color:”#0f172a” }}>{section.icon} {section.name}</div>
<div style={{ fontSize:11, color:”#94a3b8”, marginTop:1 }}>{machine.name}</div>
</div>
{section.isInfo && (
<button onClick={()=>setEditMode(e=>!e)}
style={{ padding:“7px 14px”, borderRadius:9, border:`1.5px solid ${editMode?c.color:"#e2e8f0"}`, background:editMode?c.light:“white”, color:editMode?c.color:”#64748b”, fontWeight:700, fontSize:13, cursor:“pointer”, fontFamily:“inherit” }}>
{editMode ? “✏️ Editando” : “✏️ Editar”}
</button>
)}
</div>
</div>

```
  {/* Fields */}
  <div style={{ ...S.scroll, padding:"16px 14px 110px" }}>
    {section.fields.map(field => {
      const val = fields[field.id] ?? "";

      if (field.type === "photo") return (
        <div key={field.id} style={{ marginBottom:20 }}>
          <label style={S.label}>{field.label}</label>
          {val ? (
            <div style={{ position:"relative" }}>
              <img src={val} alt="foto" style={{ width:"100%", borderRadius:14, maxHeight:300, objectFit:"cover", border:"2px solid #e2e8f0" }} />
              <button onClick={()=>set(field.id, "")} style={{ position:"absolute", top:8, right:8, background:"rgba(0,0,0,0.6)", color:"white", border:"none", borderRadius:99, width:32, height:32, cursor:"pointer", fontSize:16, display:"flex", alignItems:"center", justifyContent:"center" }}>✕</button>
              <button onClick={()=>triggerPhoto(field.id)} style={{ position:"absolute", bottom:8, right:8, background:"rgba(0,0,0,0.6)", color:"white", border:"none", borderRadius:10, padding:"6px 12px", cursor:"pointer", fontSize:12, fontWeight:700, fontFamily:"inherit" }}>Cambiar</button>
            </div>
          ) : (
            <div onClick={()=>triggerPhoto(field.id)} style={{ background:"white", border:"2px dashed #cbd5e1", borderRadius:16, padding:"44px 20px", textAlign:"center", cursor:"pointer", transition:"all 0.15s" }}>
              <div style={{ fontSize:44, marginBottom:10 }}>📷</div>
              <p style={{ margin:0, fontWeight:700, color:"#475569", fontSize:14 }}>Toca para tomar foto</p>
              <p style={{ margin:"4px 0 0", fontSize:12, color:"#94a3b8" }}>Cámara o galería del móvil</p>
            </div>
          )}
        </div>
      );

      if (field.type === "textarea") return (
        <div key={field.id} style={{ marginBottom:20 }}>
          <label style={S.label}>{field.label}</label>
          <textarea value={val} onChange={e=>set(field.id, e.target.value)} placeholder={field.placeholder||""} readOnly={readonly} rows={4}
            style={{ ...S.input(readonly), resize:"vertical", fontFamily:"inherit", lineHeight:1.6 }} />
        </div>
      );

      return (
        <div key={field.id} style={{ marginBottom:20 }}>
          <label style={S.label}>{field.label}</label>
          <input type={field.type==="number"?"number":"text"} inputMode={field.type==="number"?"decimal":"text"} value={val} onChange={e=>set(field.id, e.target.value)} placeholder={field.placeholder||""} readOnly={readonly}
            style={S.input(readonly)} />
        </div>
      );
    })}
  </div>

  {/* Photo input (hidden) */}
  <input ref={photoInputRef} type="file" accept="image/*" capture="environment" style={{ display:"none" }} onChange={handlePhoto} />

  {/* Bottom */}
  <div style={{ position:"absolute", bottom:0, left:0, right:0, background:"white", borderTop:"1px solid #f1f5f9", padding:"12px 16px 28px", zIndex:20 }}>
    <button onClick={handleSave} style={{ ...S.btn(`linear-gradient(135deg,${c.color},${c.color}cc)`,"white",false), width:"100%", fontSize:16, padding:"15px" }}>
      Hecho ✓
    </button>
  </div>
</div>
```

);
}

// ================================================================
// ✅ SuccessOverlay
// ================================================================
function SuccessOverlay({ visible }) {
return visible ? (
<div style={{ position:“fixed”, inset:0, background:”#16a34a”, display:“flex”, flexDirection:“column”, alignItems:“center”, justifyContent:“center”, zIndex:1000 }}>
<style>{`@keyframes checkPop{0%{transform:scale(0) rotate(-15deg)}60%{transform:scale(1.15) rotate(3deg)}100%{transform:scale(1) rotate(0)}} @keyframes fadeIn{from{opacity:0}to{opacity:1}}`}</style>
<div style={{ animation:“checkPop 0.6s cubic-bezier(0.175,0.885,0.32,1.275)”, marginBottom:24, lineHeight:1 }}>
<svg width="100" height="100" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="rgba(255,255,255,0.2)"/><path d="M28 52l15 15 29-30" stroke="white" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none"/></svg>
</div>
<h1 style={{ margin:0, color:“white”, fontSize:36, fontWeight:900, letterSpacing:”-1px”, animation:“fadeIn 0.4s 0.3s both” }}>Completado</h1>
<p style={{ margin:“10px 0 0”, color:“rgba(255,255,255,0.8)”, fontSize:16, fontWeight:500, animation:“fadeIn 0.4s 0.5s both” }}>Datos guardados correctamente</p>
</div>
) : null;
}

// ================================================================
// ❓ Confirm Dialog
// ================================================================
function ConfirmDialog({ message, onConfirm, onCancel }) {
return (
<div style={{ position:“fixed”, inset:0, background:“rgba(0,0,0,0.5)”, display:“flex”, alignItems:“flex-end”, justifyContent:“center”, zIndex:500, padding:“0 0 20px” }}>
<div style={{ background:“white”, borderRadius:20, padding:24, width:“calc(100% - 32px)”, maxWidth:420 }}>
<p style={{ margin:“0 0 20px”, fontSize:15, color:”#1e293b”, fontWeight:600, textAlign:“center” }}>{message}</p>
<div style={{ display:“flex”, gap:10 }}>
<button onClick={onCancel} style={{ …S.btn(“white”,”#64748b”,false), flex:1, border:“1.5px solid #e2e8f0” }}>No, quedarme</button>
<button onClick={onConfirm} style={{ …S.btn(”#ef4444”,“white”,false), flex:1 }}>Sí, salir</button>
</div>
</div>
</div>
);
}

// ================================================================
// 🚀 MAIN APP
// ================================================================
export default function App() {
const [appData,    setAppData]    = useState(null);
const [user,       setUser]       = useState(null);
const [screen,     setScreen]     = useState(“login”);
const [machine,    setMachine]    = useState(null);
const [location,   setLocation]   = useState(null);
const [section,    setSection]    = useState(null);
const [sectionData,setSectionData]= useState({});
const [showSuccess,setShowSuccess]= useState(false);
const [submitting, setSubmitting] = useState(false);
const [confirmBack,setConfirmBack]= useState(false);

// Load data
useEffect(() => {
apiGetData().then(d => setAppData(d));
// SESSION: In production deployment, uncomment to persist login:
// try { const s=localStorage.getItem(“vending_user”); if(s){setUser(JSON.parse(s));setScreen(“locations”);} } catch{}
}, []);

const login = (u) => {
setUser(u); setScreen(“locations”);
// try { localStorage.setItem(“vending_user”, JSON.stringify(u)); } catch{}
};
const logout = () => {
setUser(null); setScreen(“login”);
// try { localStorage.removeItem(“vending_user”); } catch{}
};

const selectMachine = (mac, loc) => {
setMachine(mac); setLocation(loc); setSectionData({}); setScreen(“machine”);
};

const complete = async () => {
if (submitting) return;
setSubmitting(true);
const now = new Date();
const entry = {
fecha: now.toLocaleDateString(“es-ES”),
hora: now.toLocaleTimeString(“es-ES”, { hour:“2-digit”, minute:“2-digit” }),
ubicacion: location.name, ubicacionCode: location.code,
maquina: machine.name, maquinaCode: machine.code, maquinaTipo: machine.machineType,
reponedor: user.name, reponedorUser: user.username,
contadorTotal: sectionData.counters?.totalCounter ?? “”,
contadorParcial: sectionData.counters?.partialCounter ?? “”,
balanceCambio: sectionData.counters?.changeBalance ?? “”,
aviso: sectionData.aviso?.description ?? “”,
fotoSubida: [sectionData.photo?.photo, sectionData.photoBefore?.photoBefore, sectionData.photoAfter?.photoAfter].some(Boolean) ? “Y” : “N”,
comentarios: sectionData.comments?.comment ?? “”,
cambioInfoMaquina: sectionData.machineInfo ? “Y” : “N”,
};
// Upload photos
const photos = [
{ sid:“photo”,        fid:“photo”        },
{ sid:“photoBefore”,  fid:“photoBefore”  },
{ sid:“photoAfter”,   fid:“photoAfter”   },
];
for (const { sid, fid } of photos) {
const b64 = sectionData[sid]?.[fid];
if (b64?.startsWith(“data:image”)) {
const fn = `${machine.machineType}_${machine.code}_${sid}_${now.toISOString().slice(0,10)}.jpg`;
await apiUploadPhoto(b64, fn, machine.machineType, machine.code);
}
}
if (sectionData.machineInfo) await apiUpdateMachine(machine.code, sectionData.machineInfo);
await apiSubmitEntry(entry);
setSubmitting(false);
setShowSuccess(true);
setTimeout(() => {
setShowSuccess(false);
setScreen(“locations”);
setMachine(null); setLocation(null); setSectionData({});
}, 3000);
};

// Loading
if (!appData) return (
<div style={{ height:“100%”, display:“flex”, alignItems:“center”, justifyContent:“center”, flexDirection:“column”, gap:12, background:”#0f172a” }}>
<style>{`@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;700&display=swap'); *{font-family:'Outfit',system-ui,sans-serif;}`}</style>
<div style={{ fontSize:40 }}>⚙️</div>
<p style={{ color:”#64748b”, fontWeight:600, margin:0 }}>Cargando…</p>
</div>
);

return (
<div style={{ maxWidth:430, margin:“0 auto”, height:“100vh”, position:“relative”, overflow:“hidden”, fontFamily:”‘Outfit’,system-ui,sans-serif” }}>
<style>{`@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap'); *{box-sizing:border-box;-webkit-tap-highlight-color:transparent;} input,textarea,button{font-family:inherit;}`}</style>
<SuccessOverlay visible={showSuccess} />
{confirmBack && (
<ConfirmDialog
message=”¿Salir sin guardar? Se perderán los datos introducidos en esta visita.”
onConfirm={() => { setConfirmBack(false); setScreen(“locations”); setMachine(null); setLocation(null); setSectionData({}); }}
onCancel={() => setConfirmBack(false)}
/>
)}
{screen === “login” && <LoginScreen users={appData.users} onLogin={login} />}
{screen === “locations” && <LocationsScreen locations={appData.locations} machines={appData.machines} user={user} onSelectMachine={selectMachine} onLogout={logout} />}
{screen === “machine” && machine && (
<MachineScreen
machine={machine} location={location} sectionData={sectionData}
onSectionTap={sec => { setSection(sec); setScreen(“section”); }}
onComplete={complete}
onBack={() => setScreen(“locations”)}
onCancelConfirm={() => anyDataEntered(sectionData) ? setConfirmBack(true) : setScreen(“locations”)}
submitting={submitting}
/>
)}
{screen === “section” && section && (
<SectionScreen
section={section} machine={machine}
savedData={sectionData[section.id] || {}}
onSave={(id, data, wasModified) => {
// For isInfo sections, only store if the user actually changed something
if (section.isInfo && !wasModified) return;
setSectionData(prev => ({ …prev, [id]: data }));
}}
onBack={() => setScreen(“machine”)}
/>
)}
</div>
);
}