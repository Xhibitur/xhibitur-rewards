import React, { useState, useEffect, useRef, createContext, useContext } from "react";

(() => {
  if (document.getElementById("xr-g")) return;
  const l = document.createElement("link");
  l.rel = "stylesheet";
  l.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=DM+Mono:wght@400;500&display=swap";
  document.head.appendChild(l);
  const s = document.createElement("style");
  s.id = "xr-g";
  s.textContent = `
    *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
    html,body{-webkit-text-size-adjust:100%;scroll-behavior:smooth;width:100%;overflow-x:hidden}
    body{font-family:'Inter',-apple-system,sans-serif;-webkit-font-smoothing:antialiased;background:#000;color:#fff;min-height:100vh;margin:0;padding:0}
    #root{width:100%;min-height:100vh;background:#000}
    input,select,button,textarea{font-family:inherit;-webkit-appearance:none;appearance:none}
    select{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 10 10'%3E%3Cpath fill='%23666' d='M5 7L0 2h10z'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 10px center;padding-right:28px!important}
    button{touch-action:manipulation}
    *{-webkit-tap-highlight-color:transparent}
    ::-webkit-scrollbar{width:3px;height:3px}
    ::-webkit-scrollbar-thumb{background:#333;border-radius:99px}
    @keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
    @keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
    @keyframes sheetUp{from{transform:translateY(100%)}to{transform:translateY(0)}}
    @keyframes xbPulse{0%,100%{opacity:1}50%{opacity:.35}}
  `;
  document.head.appendChild(s);
})();

function useW() {
  const [w, setW] = useState(window.innerWidth);
  useEffect(() => {
    const fn = () => setW(window.innerWidth);
    window.addEventListener("resize", fn, { passive: true });
    return () => window.removeEventListener("resize", fn);
  }, []);
  return w;
}

const C = {
  bg:"#000",bg1:"#0a0a0a",bg2:"#111",bg3:"#171717",bg4:"#1c1c1c",
  b1:"#1a1a1a",b2:"#252525",b3:"#333",b4:"#444",
  t1:"#fff",t2:"#d4d4d4",t3:"#a3a3a3",t4:"#7a7a7a",
  vi:"#d4a017",viL:"#e8b84b",viD:"#b8860b",viDim:"rgba(212,160,23,0.1)",viGlo:"rgba(212,160,23,0.22)",
  fu:"#f59e0b",cy:"#06b6d4",em:"#10b981",am:"#e07b39",ro:"#f43f5e",bl:"#3b82f6",
  ok:"#22c55e",warn:"#f59e0b",err:"#ef4444",
};

const PLAN = { name:"Pro", price:49, priceAnn:490, col:C.vi };

// Picks black or white text for a background so the label stays readable.
// Gold at #d4a017 scores 2.38:1 against white and 8.84:1 against black.
const fgOn = (bg) => {
  if (typeof bg !== "string") return "#fff";
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(bg.trim());
  if (!m) return "#fff";                       // transparent, rgba(), gradients
  let h = m[1];
  if (h.length === 3) h = h.split("").map(c=>c+c).join("");
  const ch = [0,2,4].map(i => {
    const v = parseInt(h.slice(i,i+2),16)/255;
    return v <= 0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055, 2.4);
  });
  const L = 0.2126*ch[0] + 0.7152*ch[1] + 0.0722*ch[2];
  const vsBlack = (L + 0.05) / 0.05;
  const vsWhite = 1.05 / (L + 0.05);
  return vsBlack >= vsWhite ? "#000" : "#fff";
};

const btnP = (color=C.vi, full=false) => ({
  display:"inline-flex",alignItems:"center",justifyContent:"center",gap:6,
  padding:"11px 20px",background:color,color:fgOn(color),border:"none",
  borderRadius:10,fontSize:14,fontWeight:600,cursor:"pointer",
  letterSpacing:"-0.01em",whiteSpace:"nowrap",width:full?"100%":"auto",minHeight:44,
  transition:"opacity .15s",
});
const btnG = (full=false) => ({
  ...btnP("transparent",full),color:C.t3,border:`1px solid ${C.b3}`,
});
const inp = {
  width:"100%",padding:"12px 14px",background:C.bg3,border:`1px solid ${C.b2}`,
  borderRadius:10,fontSize:15,color:C.t1,outline:"none",
  fontFamily:"inherit",boxSizing:"border-box",minHeight:48,transition:"border-color .15s",
};
const lbl = { display:"block",fontSize:11,fontWeight:700,color:C.t4,textTransform:"uppercase",letterSpacing:".07em",marginBottom:6 };
const card = (e) => ({ background:e?C.bg3:C.bg2, borderRadius:14, border:`1px solid ${e?C.b2:C.b1}` });

function PwInput({ value, onChange, placeholder="••••••••", style={} }) {
  const [show, setShow] = React.useState(false);
  return (
    <div style={{ position:"relative" }}>
      <input
        type={show ? "text" : "password"}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        style={{ ...style, paddingRight:52 }}
        onFocus={e=>e.target.style.borderColor=C.vi}
        onBlur={e=>e.target.style.borderColor=C.b2}
      />
      <button type="button" onClick={()=>setShow(s=>!s)}
        style={{ position:"absolute",right:12,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",color:C.t4,cursor:"pointer",fontSize:12,fontWeight:600,padding:"4px",userSelect:"none",minHeight:0 }}>
        {show ? "Hide" : "Show"}
      </button>
    </div>
  );
}

const AuthCtx = createContext(null);
const DEMOS = {
  "demo@xhibitur.com":  { pw:"demo1234",  name:"Demo Business", plan:"pro"   },
  "trial@xhibitur.com": { pw:"trial1234", name:"Trial Account",  plan:"trial" },
};

async function callAuth(body) {
  const res = await fetch("/.netlify/functions/auth", {
    method:"POST", headers:{ "Content-Type":"application/json" }, body: JSON.stringify(body),
  });
  return res.json();
}

function AuthProvider({ children }) {
  const [user, setU] = useState(null);
  const [loading, setL] = useState(true);
  useEffect(() => { try { const s = localStorage.getItem("xr_u"); if (s) setU(JSON.parse(s)); } catch{} setL(false); },[]);
  const save = u => { setU(u); localStorage.setItem("xr_u", JSON.stringify(u)); };
  const signIn = async (em, pw) => {
    const demo = DEMOS[em.toLowerCase()];
    if (demo && demo.pw === pw) {
      let plan = demo.plan;
      try { const r = await fetch("/.netlify/functions/check-plan", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ email: em.toLowerCase() }) }); const d = await r.json(); if (d.plan) plan = d.plan; } catch{}
      save({ id:"demo_"+btoa(em).slice(0,8), email:em.toLowerCase(), name:demo.name, plan, isDemo:true }); return;
    }
    const data = await callAuth({ action:"signin", email:em, password:pw });
    if (data.error) throw new Error(data.error);
    if (data.token) localStorage.setItem("xr_token", data.token);
    if (data.refreshToken) localStorage.setItem("xr_refresh", data.refreshToken);
    let plan = data.user.plan;
    try { const r = await fetch("/.netlify/functions/check-plan", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ email: em.toLowerCase() }) }); const d = await r.json(); if (d.plan) plan = d.plan; } catch{}
    save({ id:data.user.id, email:data.user.email, name:data.user.name, plan });
  };
  const signUp = async (em, pw, nm) => {
    if (!em||!pw||!nm) throw new Error("All fields required");
    if (pw.length<8) throw new Error("Password must be at least 8 characters");
    const partnerId = getPartner();
    const data = await callAuth({ action:"signup", email:em, password:pw, name:nm, partnerId });
    if (data.error) throw new Error(data.error);
    if (data.token) localStorage.setItem("xr_token", data.token);
    if (data.refreshToken) localStorage.setItem("xr_refresh", data.refreshToken);
    try { if (partnerId && window.gtag) window.gtag("event","partner_signup",{ partner: partnerId }); } catch{}
    save({ id:data.user.id, email:data.user.email, name:data.user.name, plan:"trial", trialStart:new Date().toISOString() });
  };
  const signOut = () => { setU(null); localStorage.removeItem("xr_u"); localStorage.removeItem("xr_token"); localStorage.removeItem("xr_refresh"); };
  const setPlan = p => save({ ...user, plan:p });
  const updateName = async nm => { if (user && !user.isDemo) { await callAuth({ action:"update-name", email:user.email, name:nm }); } save({ ...user, name:nm }); };
  return <AuthCtx.Provider value={{ user,loading,signIn,signUp,signOut,setPlan,updateName }}>{children}</AuthCtx.Provider>;
}
const useAuth = () => useContext(AuthCtx);

const RouteCtx = createContext(null);

// ── Partner referral attribution ──────────────────────────────────────────────
const PARTNER_KEY = "xr_partner";
const PARTNER_DAYS = 60;
function capturePartner(pid) {
  if (!pid || !/^[a-z0-9-]{2,50}$/i.test(pid)) return;
  const rec = { id: pid.toLowerCase(), exp: Date.now() + PARTNER_DAYS*864e5 };
  try { localStorage.setItem(PARTNER_KEY, JSON.stringify(rec)); } catch{}
  try { if (window.gtag) window.gtag("event","partner_visit",{ partner: rec.id }); } catch{}
}
function getPartner() {
  try {
    const rec = JSON.parse(localStorage.getItem(PARTNER_KEY)||"null");
    if (rec && rec.id && rec.exp > Date.now()) return rec.id;
    if (rec) localStorage.removeItem(PARTNER_KEY);
  } catch{}
  return null;
}

function RouterProvider({ children }) {
  const get = () => {
    let h = window.location.hash.replace(/^#\/?/,"") || "home";
    // Partner referral links: rewards.xhibitur.com/#/p/<partner> → capture, land on home
    if (h.toLowerCase().startsWith("p/")) {
      capturePartner(h.slice(2).split("?")[0].split("/")[0]);
      window.location.hash = "#/";
      return "home";
    }
    return h;
  };
  const [page, setPage] = useState(get);
  const nav = to => { const p=to.replace(/^\//,""); window.location.hash="#/"+p; setPage(p); window.scrollTo(0,0); };
  useEffect(() => { const h = () => { setPage(get()); window.scrollTo(0,0); }; window.addEventListener("hashchange",h); return () => window.removeEventListener("hashchange",h); },[]);
  return <RouteCtx.Provider value={{ page,nav }}>{children}</RouteCtx.Provider>;
}
const useNav = () => useContext(RouteCtx);

function useQR() {
  const [ok,setOk] = useState(!!window.__xqr);
  useEffect(() => { if (window.__xqr) return; const s = document.createElement("script"); s.src = "https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"; s.onload = () => { window.__xqr=true; setOk(true); }; document.head.appendChild(s); },[]);
  return ok;
}
function QRBox({ value, fg=C.t1, bg=C.bg3, size=160, onUrl }) {
  const ref = useRef(null); const ready = useQR();
  useEffect(() => {
    if (!ready||!ref.current||!window.QRCode) return;
    ref.current.innerHTML = "";
    new window.QRCode(ref.current,{ text:value||"https://xhibitur.com",width:size,height:size,colorDark:fg,colorLight:bg,correctLevel:window.QRCode.CorrectLevel.M });
    if (onUrl) setTimeout(() => { const c=ref.current?.querySelector("canvas"); if(c) onUrl(c.toDataURL("image/png")); },160);
  },[ready,value,fg,size]);
  if (!ready) return <div style={{ width:size,height:size,background:C.bg3,borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",color:C.t4,fontSize:12 }}>Loading…</div>;
  return <div ref={ref} style={{ width:size,height:size,borderRadius:6,overflow:"hidden" }}/>;
}

// The Collection symbol: stamp, bubble, doorway, X. One path, one colour,
// taken straight from the brand guide. Per the guide it is only ever Ink on
// light or White on dark - never gold, never recoloured piece by piece.
function XMark({ size=26, color="#FFFFFF" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 82.2 82.2" role="img" aria-label="Xhibitur"
         style={{ display:"block",flexShrink:0,color }}>
      <path fill="currentColor" fillRule="nonzero" d="M-0.049 19.576 C-0.049 18.933 -0.017 18.292 0.046 17.652 C0.109 17.013 0.203 16.378 0.329 15.747 C0.454 15.117 0.61 14.494 0.797 13.879 C0.983 13.264 1.199 12.659 1.445 12.065 C1.691 11.472 1.966 10.891 2.269 10.324 C2.572 9.757 2.902 9.207 3.259 8.672 C3.616 8.138 3.999 7.622 4.406 7.125 C4.814 6.629 5.245 6.153 5.7 5.698 C6.154 5.244 6.63 4.813 7.127 4.405 C7.624 3.997 8.139 3.615 8.674 3.258 C9.208 2.9 9.759 2.57 10.326 2.267 C10.893 1.964 11.473 1.69 12.067 1.444 C12.661 1.198 13.265 0.982 13.88 0.795 C14.495 0.608 15.118 0.453 15.749 0.327 C16.379 0.202 17.014 0.108 17.654 0.044 C18.293 -0.019 18.935 -0.05 19.577 -0.05 C20.22 -0.05 20.861 -0.019 21.501 0.044 C22.141 0.108 22.776 0.202 23.406 0.327 C24.037 0.453 24.659 0.608 25.275 0.795 C25.89 0.982 26.494 1.198 27.088 1.444 C27.682 1.69 28.262 1.964 28.829 2.267 C29.396 2.57 29.947 2.9 30.481 3.258 C31.015 3.615 31.531 3.997 32.028 4.405 C32.525 4.813 33.001 5.244 33.455 5.698 C33.91 6.153 34.341 6.629 34.749 7.125 C35.156 7.622 35.539 8.138 35.896 8.672 C36.253 9.207 36.583 9.757 36.886 10.324 C37.189 10.891 37.463 11.472 37.709 12.065 C37.955 12.659 38.172 13.264 38.358 13.879 C38.545 14.494 38.701 15.117 38.826 15.747 C38.952 16.378 39.046 17.013 39.109 17.652 C39.172 18.292 39.203 18.933 39.203 19.576 C39.203 20.219 39.172 20.86 39.109 21.5 C39.046 22.139 38.952 22.774 38.826 23.405 C38.701 24.035 38.545 24.658 38.358 25.273 C38.172 25.888 37.955 26.493 37.709 27.087 C37.463 27.68 37.189 28.261 36.886 28.828 C36.583 29.394 36.253 29.945 35.896 30.48 C35.539 31.014 35.156 31.53 34.749 32.027 C34.341 32.523 33.91 32.999 33.455 33.454 C33.001 33.908 32.525 34.339 32.028 34.747 C31.531 35.155 31.015 35.537 30.481 35.894 C29.947 36.251 29.396 36.582 28.829 36.885 C28.262 37.188 27.682 37.462 27.088 37.708 C26.494 37.954 25.89 38.17 25.275 38.357 C24.659 38.543 24.037 38.699 23.406 38.825 C22.776 38.95 22.141 39.044 21.501 39.107 C20.861 39.17 20.22 39.202 19.577 39.202 C18.935 39.202 18.293 39.17 17.654 39.107 C17.014 39.044 16.379 38.95 15.749 38.825 C15.118 38.699 14.495 38.543 13.88 38.357 C13.265 38.17 12.661 37.954 12.067 37.708 C11.473 37.462 10.893 37.188 10.326 36.885 C9.759 36.582 9.208 36.251 8.674 35.894 C8.139 35.537 7.624 35.155 7.127 34.747 C6.63 34.339 6.154 33.908 5.7 33.454 C5.245 32.999 4.814 32.523 4.406 32.027 C3.999 31.53 3.616 31.014 3.259 30.48 C2.902 29.945 2.572 29.394 2.269 28.828 C1.966 28.261 1.691 27.68 1.445 27.087 C1.199 26.493 0.983 25.888 0.797 25.273 C0.61 24.658 0.454 24.035 0.329 23.405 C0.203 22.774 0.109 22.139 0.046 21.5 C-0.017 20.86 -0.049 20.219 -0.049 19.576 M11.166 19.576 C11.166 20.128 11.22 20.675 11.327 21.217 C11.435 21.759 11.594 22.285 11.806 22.796 C12.017 23.306 12.276 23.791 12.583 24.25 C12.89 24.71 13.238 25.135 13.629 25.525 C14.019 25.916 14.444 26.265 14.904 26.572 C15.363 26.879 15.848 27.138 16.358 27.349 C16.868 27.561 17.394 27.721 17.936 27.828 C18.478 27.936 19.025 27.99 19.577 27.99 C20.13 27.99 20.677 27.936 21.219 27.828 C21.76 27.721 22.287 27.561 22.797 27.349 C23.307 27.138 23.792 26.879 24.251 26.572 C24.711 26.265 25.135 25.916 25.526 25.525 C25.917 25.135 26.265 24.71 26.572 24.25 C26.879 23.791 27.138 23.306 27.349 22.796 C27.56 22.285 27.72 21.759 27.827 21.217 C27.935 20.675 27.989 20.128 27.989 19.576 C27.989 19.024 27.935 18.476 27.827 17.935 C27.72 17.393 27.56 16.867 27.349 16.356 C27.138 15.846 26.879 15.361 26.572 14.902 C26.265 14.442 25.917 14.017 25.526 13.627 C25.135 13.236 24.711 12.887 24.251 12.58 C23.792 12.273 23.307 12.014 22.797 11.802 C22.287 11.591 21.76 11.431 21.219 11.324 C20.677 11.216 20.13 11.162 19.577 11.162 C19.025 11.162 18.478 11.216 17.936 11.324 C17.394 11.431 16.868 11.591 16.358 11.802 C15.848 12.014 15.363 12.273 14.904 12.58 C14.444 12.887 14.019 13.236 13.629 13.627 C13.238 14.017 12.89 14.442 12.583 14.902 C12.276 15.361 12.017 15.846 11.806 16.356 C11.594 16.867 11.435 17.393 11.327 17.935 C11.22 18.476 11.166 19.024 11.166 19.576 M42.942 39.202 L42.942 19.576 C42.942 18.933 42.973 18.292 43.036 17.652 C43.099 17.013 43.193 16.378 43.319 15.747 C43.444 15.117 43.6 14.494 43.787 13.879 C43.973 13.264 44.19 12.659 44.436 12.065 C44.682 11.472 44.956 10.891 45.259 10.324 C45.562 9.757 45.892 9.207 46.249 8.672 C46.606 8.138 46.989 7.622 47.397 7.125 C47.804 6.629 48.236 6.153 48.69 5.698 C49.145 5.244 49.62 4.813 50.117 4.405 C50.614 3.997 51.13 3.615 51.664 3.258 C52.199 2.9 52.749 2.57 53.316 2.267 C53.883 1.964 54.463 1.69 55.057 1.444 C55.651 1.198 56.255 0.982 56.871 0.795 C57.486 0.608 58.108 0.453 58.739 0.327 C59.369 0.202 60.004 0.108 60.644 0.044 C61.284 -0.019 61.925 -0.05 62.568 -0.05 C63.21 -0.05 63.852 -0.019 64.491 0.044 C65.131 0.108 65.766 0.202 66.397 0.327 C67.027 0.453 67.65 0.608 68.265 0.795 C68.88 0.982 69.484 1.198 70.078 1.444 C70.672 1.69 71.252 1.964 71.819 2.267 C72.386 2.57 72.937 2.9 73.471 3.258 C74.006 3.615 74.521 3.997 75.018 4.405 C75.515 4.813 75.991 5.244 76.445 5.698 C76.9 6.153 77.331 6.629 77.739 7.125 C78.147 7.622 78.529 8.138 78.886 8.672 C79.243 9.207 79.573 9.757 79.876 10.324 C80.179 10.891 80.454 11.472 80.7 12.065 C80.946 12.659 81.162 13.264 81.349 13.879 C81.535 14.494 81.691 15.117 81.817 15.747 C81.942 16.378 82.036 17.013 82.099 17.652 C82.162 18.292 82.194 18.933 82.194 19.576 C82.194 20.219 82.162 20.86 82.099 21.5 C82.036 22.139 81.942 22.774 81.817 23.405 C81.691 24.035 81.535 24.658 81.349 25.273 C81.162 25.888 80.946 26.493 80.7 27.087 C80.454 27.68 80.179 28.261 79.876 28.828 C79.573 29.394 79.243 29.945 78.886 30.48 C78.529 31.014 78.147 31.53 77.739 32.027 C77.331 32.523 76.9 32.999 76.445 33.454 C75.991 33.908 75.515 34.339 75.018 34.747 C74.521 35.155 74.006 35.537 73.471 35.894 C72.937 36.251 72.386 36.582 71.819 36.885 C71.252 37.188 70.672 37.462 70.078 37.708 C69.484 37.954 68.88 38.17 68.265 38.357 C67.65 38.543 67.027 38.699 66.397 38.825 C65.766 38.95 65.131 39.044 64.491 39.107 C63.852 39.17 63.21 39.202 62.568 39.202 L42.942 39.202 M-0.049 82.192 L-0.049 62.566 C-0.049 61.923 -0.017 61.282 0.046 60.643 C0.109 60.003 0.203 59.368 0.329 58.737 C0.454 58.107 0.61 57.484 0.797 56.869 C0.983 56.254 1.199 55.65 1.445 55.056 C1.691 54.462 1.966 53.881 2.269 53.315 C2.572 52.748 2.902 52.197 3.259 51.663 C3.616 51.128 3.999 50.612 4.406 50.116 C4.814 49.619 5.245 49.143 5.7 48.689 C6.154 48.234 6.63 47.803 7.127 47.395 C7.624 46.987 8.139 46.605 8.674 46.248 C9.208 45.891 9.759 45.561 10.326 45.258 C10.893 44.955 11.473 44.68 12.067 44.434 C12.661 44.188 13.265 43.972 13.88 43.785 C14.495 43.599 15.118 43.443 15.749 43.317 C16.379 43.192 17.014 43.098 17.654 43.035 C18.293 42.972 18.935 42.94 19.577 42.94 C20.22 42.94 20.861 42.972 21.501 43.035 C22.141 43.098 22.776 43.192 23.406 43.317 C24.037 43.443 24.659 43.599 25.275 43.785 C25.89 43.972 26.494 44.188 27.088 44.434 C27.682 44.68 28.262 44.955 28.829 45.258 C29.396 45.561 29.947 45.891 30.481 46.248 C31.015 46.605 31.531 46.987 32.028 47.395 C32.525 47.803 33.001 48.234 33.455 48.689 C33.91 49.143 34.341 49.619 34.749 50.116 C35.156 50.612 35.539 51.128 35.896 51.663 C36.253 52.197 36.583 52.748 36.886 53.315 C37.189 53.881 37.463 54.462 37.709 55.056 C37.955 55.65 38.172 56.254 38.358 56.869 C38.545 57.484 38.701 58.107 38.826 58.737 C38.952 59.368 39.046 60.003 39.109 60.643 C39.172 61.282 39.203 61.923 39.203 62.566 L39.203 82.192 L-0.049 82.192 M73.272 82.192 L82.194 73.271 L71.489 62.566 L82.194 51.862 L73.272 42.94 L62.568 53.645 L51.863 42.94 L42.942 51.862 L53.646 62.566 L42.942 73.271 L51.863 82.192 L62.568 71.488 L73.272 82.192 Z"/>
    </svg>
  );
}

function Wordmark({ sm }) {
  const sz = sm ? 15 : 18;
  return (
    <div style={{ display:"flex",alignItems:"center",gap:sm?7:9,letterSpacing:"-0.005em",userSelect:"none" }}>
      <XMark size={sm?20:24}/>
      <div style={{ fontSize:sz,whiteSpace:"nowrap",color:C.t1 }}>
        <span style={{ fontWeight:500 }}>Xhibitur</span>{" "}
        <span style={{ fontWeight:400 }}>Rewards</span>
      </div>
    </div>
  );
}
function Tag({ children, color=C.vi, dot }) {
  return <span style={{ display:"inline-flex",alignItems:"center",gap:4,background:color+"18",color,border:`1px solid ${color}30`,borderRadius:99,padding:"2px 8px",fontSize:10,fontWeight:700,whiteSpace:"nowrap",letterSpacing:".02em" }}>{dot && <span style={{ width:5,height:5,borderRadius:"50%",background:color,flexShrink:0 }}/>}{children}</span>;
}
function Stat({ icon, label:lb, value, delta, accent=C.vi }) {
  return (
    <div style={{ ...card(),padding:16,borderTop:`2px solid ${accent}` }}>
      <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10 }}>
        <div style={{ width:34,height:34,borderRadius:8,background:accent+"18",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16 }}>{icon}</div>
        {delta && <Tag color={delta.startsWith("+")?C.ok:C.err}>{delta}</Tag>}
      </div>
      <div style={{ fontSize:24,fontWeight:800,color:C.t1,letterSpacing:"-0.04em",marginBottom:2 }}>{value}</div>
      <div style={{ fontSize:12,color:C.t4 }}>{lb}</div>
    </div>
  );
}
function Empty({ icon, title, body, cta }) {
  return (
    <div style={{ textAlign:"center",padding:"52px 20px",...card(),border:`1.5px dashed ${C.b3}` }}>
      <div style={{ fontSize:40,marginBottom:14 }}>{icon}</div>
      <div style={{ fontSize:17,fontWeight:700,color:C.t1,marginBottom:8 }}>{title}</div>
      <div style={{ fontSize:14,color:C.t4,marginBottom:24,maxWidth:280,margin:"0 auto 24px",lineHeight:1.6 }}>{body}</div>
      {cta}
    </div>
  );
}

const ADMIN_EMAIL = "info@xhibitur.com";

// One stroke-icon family. Emoji can't take the active colour and render
// differently on every device, so none are used in navigation.
const ICON_PATHS = {
  home:      <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/>,
  customers: <><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><path d="M16.5 5.6a3.2 3.2 0 0 1 0 5.9M18.5 14.9c1.6.8 2.5 2.4 2.5 4.6"/></>,
  rewards:   <path d="M20 12v9H4v-9M2 7h20v5H2zM12 21V7M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/>,
  campaigns: <><path d="M3.5 9.5v5a1 1 0 0 0 1 1H8l5.5 4V4.5L8 8.5H4.5a1 1 0 0 0-1 1z"/><path d="M17.5 9a4 4 0 0 1 0 6"/><path d="M20 6.5a7.5 7.5 0 0 1 0 11"/></>,
  more:      <><circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/></>,
  qr:        <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 17.5h3.5M17.5 14v7M21 14v.01M21 21v.01"/></>,
  sticker:   <><path d="M20.6 13.4 12.4 21.6a2 2 0 0 1-2.8 0l-7.2-7.2a2 2 0 0 1-.6-1.4V4a2 2 0 0 1 2-2h9a2 2 0 0 1 1.4.6l6.4 6.4a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.3"/></>,
  account:   <><circle cx="12" cy="8" r="3.5"/><path d="M4.5 20c0-3.6 3.4-6 7.5-6s7.5 2.4 7.5 6"/></>,
  admin:     <><path d="M7 11V8a5 5 0 0 1 10 0v3"/><rect x="4.5" y="11" width="15" height="9.5" rx="2"/></>,
  gift:      <path d="M20 12v9H4v-9M2 7h20v5H2zM12 21V7M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/>,
  chevron:   <path d="m9 6 6 6-6 6"/>,
};

function Ico({ name, size=22, filled=false, sw=1.75 }) {
  const p = ICON_PATHS[name]; if (!p) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"
         fill={filled?"currentColor":"none"} fillOpacity={filled?0.22:undefined}
         stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round"
         style={{ display:"block",flexShrink:0 }}>
      {p}
    </svg>
  );
}

// Five destinations, ordered by how often an owner actually opens them.
// `match` lists every route that should light this tab up, so Rewards stays
// lit on the QR screen and Campaigns on both Broadcast and Mystery Box.
const NAV = [
  { id:"dashboard",           icon:"home",      label:"Home",      match:["dashboard"] },
  { id:"dashboard/analytics", icon:"customers", label:"Customers", match:["dashboard/analytics","dashboard/customers"] },
  { id:"dashboard/rewards",   icon:"rewards",   label:"Rewards",   match:["dashboard/rewards","dashboard/qr"] },
  { id:"dashboard/broadcast", icon:"campaigns", label:"Campaigns", match:["dashboard/broadcast"] },
];

// Everything set up once and then forgotten lives behind More.
const MORE_ITEMS = [
  { id:"dashboard/stickers", icon:"sticker", label:"Order stickers",    sub:"Co-branded vinyl for your counter" },
  { id:"dashboard/account",  icon:"account", label:"Account & billing", sub:"Profile, plan, payment method" },
];
const MORE_IDS = MORE_ITEMS.map(m=>m.id).concat("dashboard/admin");
const moreFor = email => email===ADMIN_EMAIL
  ? [...MORE_ITEMS, { id:"dashboard/admin", icon:"admin", label:"Admin", sub:"Only visible on your account" }]
  : MORE_ITEMS;

// Routes are flat, so an exact match is right and avoids Home lighting up everywhere.
const navActive = (t, page) => t.match.includes(page);

// Two-up switcher used where one section holds two screens.
function Segments({ items }) {
  const { page,nav } = useNav();
  return (
    <div role="tablist" style={{ display:"grid",gridTemplateColumns:`repeat(${items.length},minmax(0,1fr))`,
                gap:4,background:C.bg2,border:`1px solid ${C.b2}`,borderRadius:11,padding:4,marginBottom:18 }}>
      {items.map(it=>{
        const on = page===it.to;
        return (
          <button key={it.to} type="button" role="tab" aria-selected={on} onClick={()=>!on&&nav(it.to)}
            style={{ minHeight:44,border:"none",borderRadius:8,cursor:on?"default":"pointer",
                     background:on?C.vi:"transparent",color:on?"#000":C.t3,
                     fontSize:13,fontWeight:on?800:600,fontFamily:"inherit",letterSpacing:"-0.01em" }}>
            {it.label}
          </button>
        );
      })}
    </div>
  );
}
const RewardSegs   = () => <Segments items={[{label:"Programs",to:"dashboard/rewards"},{label:"QR codes",to:"dashboard/qr"}]}/>;
// Mystery Box is hidden until its backend function is deployed, so Campaigns
// is a single screen for now and needs no switcher.
const CampaignSegs = () => null;

function TopNav() {
  const { user } = useAuth(); const { nav } = useNav(); const w=useW(); const mob=w<768;
  return (
    <header style={{ position:"sticky",top:0,zIndex:200,background:"rgba(0,0,0,.94)",backdropFilter:"blur(16px)",borderBottom:`1px solid ${C.b1}`,padding:`0 ${mob?16:28}px`,height:56,display:"flex",alignItems:"center",justifyContent:"space-between" }}>
      <div onClick={()=>nav("home")} style={{ cursor:"pointer" }}><Wordmark/></div>
      <div style={{ display:"flex",gap:8,alignItems:"center" }}>
        {!mob && <button onClick={()=>nav("pricing")} style={{ ...btnG(),padding:"7px 14px",fontSize:13,minHeight:36 }}>Pricing</button>}
        {user ? <button onClick={()=>nav("dashboard")} style={{ ...btnP(),fontSize:13,padding:"8px 16px",minHeight:36 }}>Dashboard →</button>
          : <><button onClick={()=>nav("login")} style={{ ...btnG(),fontSize:13,padding:"7px 14px",minHeight:36 }}>Log in</button><button onClick={()=>nav("signup")} style={{ ...btnP(),fontSize:13,padding:"8px 16px",minHeight:36 }}>Start free trial</button></>}
      </div>
    </header>
  );
}

function MoreSheet({ onClose }) {
  const { user,signOut } = useAuth(); const { page,nav } = useNav();
  const items = moreFor(user?.email);
  const go = id => { nav(id); onClose(); };
  return (
    <>
      <div onClick={onClose} style={{ position:"fixed",inset:0,zIndex:310,background:"rgba(0,0,0,.6)",backdropFilter:"blur(3px)" }}/>
      <div role="dialog" aria-label="More"
           style={{ position:"fixed",left:0,right:0,bottom:0,zIndex:320,background:C.bg2,
                    borderTop:`1px solid ${C.b3}`,borderRadius:"20px 20px 0 0",
                    padding:`10px 16px calc(20px + env(safe-area-inset-bottom,0px))`,
                    boxShadow:"0 -24px 60px rgba(0,0,0,.85)",animation:"sheetUp .25s ease" }}>
        <div style={{ width:38,height:4,background:C.b4,borderRadius:4,margin:"0 auto 16px" }}/>
        {items.map(m=>{
          const on = page===m.id;
          return (
            <button key={m.id} onClick={()=>go(m.id)}
              style={{ width:"100%",display:"flex",alignItems:"center",gap:13,padding:"13px 12px",marginBottom:8,
                       minHeight:52,borderRadius:11,cursor:"pointer",textAlign:"left",fontFamily:"inherit",
                       background:C.bg3,border:`1px solid ${on?C.vi+"55":C.b2}`,color:on?C.vi:C.t3 }}>
              <Ico name={m.icon} size={20}/>
              <span style={{ flex:1,minWidth:0 }}>
                <span style={{ display:"block",fontSize:14,fontWeight:600,color:C.t1 }}>{m.label}</span>
                <span style={{ display:"block",fontSize:11,color:C.t3,marginTop:1 }}>{m.sub}</span>
              </span>
              <span style={{ color:C.t4 }}><Ico name="chevron" size={16} sw={2}/></span>
            </button>
          );
        })}
        <button onClick={()=>{signOut();nav("home");onClose();}}
          style={{ width:"100%",minHeight:48,marginTop:12,borderRadius:11,cursor:"pointer",fontFamily:"inherit",
                   background:"transparent",border:`1px solid ${C.b3}`,color:C.t3,fontSize:13,fontWeight:600 }}>
          Sign out
        </button>
      </div>
    </>
  );
}

function BottomTabs() {
  const { page,nav } = useNav();
  const [more,setMore] = useState(false);
  const moreOn = MORE_IDS.includes(page);
  const tab = (key, on, icon, label, onClick, current) => (
    <button key={key} onClick={onClick} aria-current={current?"page":undefined}
      style={{ display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:5,
               minHeight:52,padding:"9px 0 7px",background:"none",border:"none",cursor:"pointer",
               color:on?C.vi:C.t3,position:"relative",fontFamily:"inherit" }}>
      {on && <span style={{ position:"absolute",top:0,left:"50%",transform:"translateX(-50%)",width:26,height:2,background:C.vi,borderRadius:"0 0 2px 2px" }}/>}
      <Ico name={icon} filled={on}/>
      <span style={{ fontSize:10,fontWeight:on?700:600,letterSpacing:"-0.01em" }}>{label}</span>
    </button>
  );
  return (
    <>
      {more && <MoreSheet onClose={()=>setMore(false)}/>}
      <nav aria-label="Main" style={{ position:"fixed",bottom:0,left:0,right:0,zIndex:300,background:C.bg1,
                  borderTop:`1px solid ${C.b1}`,display:"grid",gridTemplateColumns:"repeat(5,minmax(0,1fr))",
                  paddingBottom:"env(safe-area-inset-bottom,0px)" }}>
        {NAV.map(t=>{
          const on = navActive(t,page);
          return tab(t.id, on, t.icon, t.label, ()=>nav(t.id), on);
        })}
        {tab("more", moreOn||more, "more", "More", ()=>setMore(v=>!v), moreOn)}
      </nav>
    </>
  );
}

function Sidebar() {
  const { user,signOut } = useAuth(); const { page,nav } = useNav();
  const isTrial = user?.plan==="trial";
  // Desktop has the vertical room, so the groups are shown open rather than
  // collapsed behind segments.
  const groups = [
    { label:null, items:[
      { id:"dashboard",           icon:"home",      label:"Home" },
      { id:"dashboard/analytics", icon:"customers", label:"Customers" },
    ]},
    { label:"Rewards", items:[
      { id:"dashboard/rewards", icon:"rewards", label:"Programs" },
      { id:"dashboard/qr",      icon:"qr",      label:"QR codes" },
    ]},
    { label:"Campaigns", items:[
      { id:"dashboard/broadcast", icon:"campaigns", label:"Broadcast" },
    ]},
    { label:"Settings", items:moreFor(user?.email) },
  ];
  return (
    <aside style={{ width:216,background:C.bg1,borderRight:`1px solid ${C.b1}`,display:"flex",flexDirection:"column",padding:"20px 0",flexShrink:0,minHeight:"100%" }}>
      <div style={{ padding:"0 16px 24px",cursor:"pointer" }} onClick={()=>nav("home")}><Wordmark sm/></div>
      <nav style={{ flex:1,padding:"0 8px" }}>
        {groups.map((g,gi)=>(
          <div key={g.label||gi} style={{ marginBottom:gi<groups.length-1?14:0 }}>
            {g.label && (
              <div style={{ fontSize:9.5,fontWeight:700,letterSpacing:".1em",textTransform:"uppercase",
                            color:C.t4,padding:"0 12px 6px" }}>{g.label}</div>
            )}
            {g.items.map(t=>{
              const active = page===t.id;
              return (
                <div key={t.id} onClick={()=>nav(t.id)} style={{ display:"flex",alignItems:"center",gap:10,padding:"9px 12px",borderRadius:10,marginBottom:2,cursor:"pointer",background:active?C.viDim:"transparent",color:active?C.vi:C.t3,fontSize:13,fontWeight:active?600:400,transition:"all .12s" }}
                  onMouseEnter={e=>{ if(!active){e.currentTarget.style.background=C.bg3;e.currentTarget.style.color=C.t2;} }}
                  onMouseLeave={e=>{ if(!active){e.currentTarget.style.background="transparent";e.currentTarget.style.color=C.t3;} }}>
                  <Ico name={t.icon} size={16} filled={active}/>{t.label}
                </div>
              );
            })}
          </div>
        ))}
      </nav>
      <div style={{ padding:"14px 10px 8px",borderTop:`1px solid ${C.b1}` }}>
        <div style={{ ...card(true),padding:"12px",marginBottom:12 }}>
          <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10 }}>
            <span style={{ fontSize:10,fontWeight:700,color:C.t4,textTransform:"uppercase",letterSpacing:".07em" }}>Plan</span>
            <Tag color={C.vi}>{isTrial?"Trial":"Pro"}</Tag>
          </div>
          <button onClick={()=>nav("pricing")} style={{ ...btnP(C.vi,true),fontSize:11,padding:"7px",minHeight:34 }}>View plan details</button>
        </div>
        <div style={{ display:"flex",alignItems:"center",gap:10,padding:"4px 2px" }}>
          <div style={{ width:30,height:30,borderRadius:"50%",background:`linear-gradient(135deg,${C.vi},${C.fu})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:700,flexShrink:0 }}>{user?.name?.[0]?.toUpperCase()||"U"}</div>
          <div style={{ flex:1,minWidth:0 }}>
            <div style={{ fontSize:12,fontWeight:600,color:C.t2,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{user?.name}</div>
            <div style={{ fontSize:10,color:C.t4,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{user?.email}</div>
          </div>
          <button onClick={()=>{signOut();nav("home");}} style={{ background:"none",border:"none",color:C.t4,cursor:"pointer",fontSize:16,padding:4,minWidth:32,minHeight:32,display:"flex",alignItems:"center",justifyContent:"center" }}>⏏</button>
        </div>
      </div>
    </aside>
  );
}

function MobAvatar() {
  const { user,signOut } = useAuth(); const { nav } = useNav();
  const [open,setOpen] = useState(false);
  return (
    <div style={{ position:"relative" }}>
      <div onClick={()=>setOpen(!open)} style={{ width:32,height:32,borderRadius:"50%",background:`linear-gradient(135deg,${C.vi},${C.fu})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:700,cursor:"pointer" }}>{user?.name?.[0]?.toUpperCase()||"U"}</div>
      {open && <>
        <div style={{ position:"fixed",inset:0,zIndex:298 }} onClick={()=>setOpen(false)}/>
        <div style={{ position:"absolute",top:40,right:0,background:C.bg3,border:`1px solid ${C.b2}`,borderRadius:12,padding:8,minWidth:190,zIndex:299,boxShadow:"0 8px 32px rgba(0,0,0,.7)" }}>
          <div style={{ padding:"8px 12px 10px",borderBottom:`1px solid ${C.b1}`,marginBottom:4 }}>
            <div style={{ fontSize:13,fontWeight:600,color:C.t1 }}>{user?.name}</div>
            <div style={{ fontSize:11,color:C.t4 }}>{user?.email}</div>
          </div>
          <button onClick={()=>{nav("pricing");setOpen(false);}} style={{ width:"100%",padding:"10px 12px",background:"none",border:"none",color:C.t2,fontSize:14,cursor:"pointer",textAlign:"left",borderRadius:8,minHeight:40 }}>Plan details</button>
          <button onClick={()=>{signOut();nav("home");setOpen(false);}} style={{ width:"100%",padding:"10px 12px",background:"none",border:"none",color:C.err,fontSize:14,cursor:"pointer",textAlign:"left",borderRadius:8,minHeight:40 }}>Sign out</button>
        </div>
      </>}
    </div>
  );
}

function DashShell({ children }) {
  const w = useW();
  if (w<1024) return (
    <div style={{ minHeight:"100vh",background:C.bg1 }}>
      <div style={{ position:"sticky",top:0,zIndex:100,background:"rgba(10,10,10,.96)",backdropFilter:"blur(12px)",borderBottom:`1px solid ${C.b1}`,padding:"0 16px",height:52,display:"flex",alignItems:"center",justifyContent:"space-between" }}>
        <Wordmark sm/><MobAvatar/>
      </div>
      <main style={{ padding:"20px 16px 96px" }}>{children}</main>
      <BottomTabs/>
    </div>
  );
  return (
    <div style={{ display:"flex",minHeight:"100vh",background:C.bg1 }}>
      <div style={{ position:"sticky",top:0,height:"100vh",overflowY:"auto",flexShrink:0 }}><Sidebar/></div>
      <main style={{ flex:1,minWidth:0,padding:"32px 40px 56px",overflowX:"hidden" }}>{children}</main>
    </div>
  );
}

function PgHead({ title, sub, action }) {
  const w=useW(); const mob=w<768;
  return (
    <div style={{ display:"flex",alignItems:mob?"flex-start":"center",justifyContent:"space-between",marginBottom:mob?20:28,gap:12,flexWrap:"wrap",animation:"fadeUp .25s ease" }}>
      <div style={{ flex:1 }}>
        <h1 style={{ fontSize:mob?20:22,fontWeight:800,color:C.t1,letterSpacing:"-0.03em",marginBottom:2 }}>{title}</h1>
        {sub && <p style={{ fontSize:13,color:C.t4,margin:0 }}>{sub}</p>}
      </div>
      {action && <div style={{ flexShrink:0 }}>{action}</div>}
    </div>
  );
}

const PRIVACY = [
  { h:"1. Introduction", b:"Xhibitur LLC (\"we\", \"us\", \"our\") operates Xhibitur Rewards. This Privacy Policy explains how we collect, use, and protect your information. By using Xhibitur Rewards you agree to this policy." },
  { h:"2. Information We Collect", b:"We collect your email when you sign up or claim a reward, plus device and browser info, visit data (timestamp, business ID, visit count), promotion play and prize claim history, and usage data. We also store a randomly generated device identifier in your browser to apply entry limits. We do not collect payment card numbers or government ID." },
  { h:"3. How We Use Your Information", b:"We use your info to: (a) operate your loyalty account; (b) send messages you have consented to receive; (c) administer promotions, apply entry limits, and verify prize eligibility; (d) generate analytics for the business; (e) comply with legal and record-keeping obligations; (f) detect and prevent fraud and abuse." },
  { h:"4. Sharing of Information", b:"We share your contact info with the business whose QR code you scanned. If you claim a prize, we share your email and claim details with that promotion's Sponsor so they can honour the prize. We use service providers who process data on our behalf under contract: Supabase (database), Netlify (hosting and serverless functions), Cloudflare (QR routing and storage), Resend (email delivery), and Stripe (business subscription billing). We do not sell your personal information. We may disclose information where required by law." },
  { h:"5. Promotional Communications", b:"Where you have opted in, you may receive promotional messages from Xhibitur and the businesses you have visited. Opt out at any time: reply STOP to SMS, use the unsubscribe link in any email, or email info@xhibitur.com." },
  { h:"6. SMS and Email", b:"You consent to recurring automated promotional SMS and emails only where you have checked a box to receive them. Consent is not a condition of purchase or of entering any promotion. Msg and data rates may apply. Reply STOP to opt out. Reply HELP for help." },
  { h:"7. Promotions and Prize Claims", b:"When you enter a promotion we record the entry, the outcome, and the device identifier used. If you win and choose to claim, we record your email address, your acceptance of the Official Rules, and the date and time of that acceptance. We retain these records for as long as needed to administer the promotion and to meet record-keeping obligations. Each promotion is governed by its own Official Rules, published by that promotion's Sponsor." },
  { h:"8. Data Retention", b:"We retain your info while your account is active. Visit and promotion history is kept for at least 24 months. Request deletion at info@xhibitur.com — processed within 30 days, except where we must retain records to comply with law." },
  { h:"9. Local Storage and Device Identifier", b:"We use browser localStorage to store a randomly generated device identifier, your stamp counts, and recent activity timestamps. This identifier is not linked to your name and is used to apply entry and check-in limits. We do not use third-party advertising or tracking cookies. Clearing your browser storage resets your stamps." },
  { h:"10. Security", b:"We use TLS encryption, hashed identifiers, and access controls. Prize links are held server-side and released only after a valid claim. No internet transmission is 100% secure." },
  { h:"11. Children", b:"Xhibitur Rewards is not directed to persons under 13 years of age, and we do not knowingly collect personal information from children under 13. Promotions are open only to entrants 18 years of age or older. Contact info@xhibitur.com if you believe we collected data from a child." },
  { h:"12. Your Rights", b:"You may access, correct, delete, or port your data. Contact info@xhibitur.com. We respond within 30 days." },
  { h:"13. California Residents", b:"If you are a California resident you may request to know the categories and specific pieces of personal information we have collected, request correction or deletion, and request details of any disclosure. We do not sell or share personal information as those terms are defined under the CCPA/CPRA, and we do not use sensitive personal information for inferring characteristics. We will not discriminate against you for exercising these rights. Submit requests to info@xhibitur.com." },
  { h:"14. New York Residents", b:"Under the NY SHIELD Act and NY GBL Section 899-aa, we maintain reasonable administrative, technical, and physical safeguards. We will notify you of any breach of private information as required by New York law." },
  { h:"15. Changes", b:"We may update this policy. Material changes will be reflected in the date below. Continued use constitutes acceptance." },
  { h:"16. Contact", b:"info@xhibitur.com · Xhibitur LLC · New York, NY" },
];
const TERMS = [
  { h:"1. Acceptance", b:"By using Xhibitur Rewards you agree to these Terms. If you do not agree, do not use the platform." },
  { h:"2. Service", b:"Xhibitur Rewards is a QR-based loyalty and promotions platform operated by Xhibitur LLC. We are a technology provider. We are not a party to any transaction between a business and its customers, and we do not sell, award, or fulfil any reward or prize." },
  { h:"3. Eligibility", b:"You must be at least 13 years old to create an account or use Xhibitur Rewards, and at least 18 years old to enter any promotion run on the platform. Business owners represent that they have authority to bind their business. We may terminate any account found to belong to a person under 13." },
  { h:"4. Check-In and Rewards", b:"Check-in creates a loyalty record. Rewards are offered and honoured at the business's sole discretion. Xhibitur LLC is not responsible for the value, availability, or fulfilment of any reward." },
  { h:"5. Promotions and Giveaways", b:"Businesses may run promotions, giveaways, or sweepstakes using the platform. In every such promotion the business is the Sponsor: it selects and funds the prizes, awards and fulfils them, and is solely responsible for the promotion's legality, including publishing Official Rules and completing any registration or bonding required by state law. Xhibitur LLC acts only as Administrator, supplying the technology that records entries and releases prize codes. Xhibitur LLC does not award prizes and is not liable for their delivery, value, or redemption. Each promotion is governed by its own Official Rules." },
  { h:"6. No Purchase Necessary", b:"Promotions run on Xhibitur Rewards must be free to enter. No purchase or payment of any kind may be required to enter or to win, and a purchase must not improve a person's chance of winning. Sponsors are responsible for ensuring their promotion meets this requirement." },
  { h:"7. Prizes", b:"Unless the Sponsor states otherwise in the Official Rules, prizes are awarded as-is, have no cash value, are not transferable, and may not be substituted. Entrants are responsible for all taxes arising from a prize. Sponsors are responsible for any tax reporting their jurisdiction requires." },
  { h:"8. Promotional Consent", b:"Where you check a box to receive them, you consent to promotional SMS and emails from Xhibitur LLC and the businesses you have visited. Opt out at any time. Msg and data rates may apply." },
  { h:"9. Business Responsibilities", b:"Businesses agree to: provide accurate information; honour advertised rewards and prizes; publish accurate Official Rules for any promotion; comply with all applicable sweepstakes, contest, lottery, advertising, and consumer protection laws; use customer data lawfully and only for the purposes disclosed; and keep dashboard access confidential. We may suspend any account in violation." },
  { h:"10. Intellectual Property", b:"All platform content and branding is owned by Xhibitur LLC or its licensors. Xhibitur is a trademark of Xhibitur LLC." },
  { h:"11. Prohibited Conduct", b:"Do not: use the platform unlawfully; manipulate stamps, entries, or outcomes; create fraudulent check-ins or entries; use multiple identities or devices to exceed entry limits; reverse engineer the platform; use bots; or impersonate others." },
  { h:"12. Disclaimer", b:"The platform is provided as-is with no warranties of any kind, express or implied." },
  { h:"13. Limitation of Liability", b:"Xhibitur LLC is not liable for indirect, incidental, or consequential damages. Total liability is capped at $100 USD or the amounts you paid us in the prior 12 months, whichever is greater." },
  { h:"14. Indemnification", b:"You indemnify Xhibitur LLC from claims arising from your use of the platform, your violation of these Terms, or, if you are a business, from any promotion you run." },
  { h:"15. Compliance", b:"We comply with the TCPA, CAN-SPAM, New York General Business Law, and the NY SHIELD Act." },
  { h:"16. Class Action Waiver", b:"Disputes are resolved individually. No class action or class arbitration may be brought against Xhibitur LLC." },
  { h:"17. Governing Law", b:"Governed by the laws of the State of New York. Disputes shall be brought in the state or federal courts located in New York County, New York." },
  { h:"18. Changes", b:"We may update these Terms. Continued use constitutes acceptance." },
  { h:"19. Contact", b:"info@xhibitur.com · Xhibitur LLC · New York, NY" },
];

// Full-page versions of the policies so they have real, linkable URLs
// (#/privacy and #/terms) for email footers, Stripe and app listings.
function LegalPage({ type }) {
  const { nav } = useNav();
  const w=useW(); const mob=w<640;
  const sections = type==="privacy" ? PRIVACY : TERMS;
  const title = type==="privacy" ? "Privacy Policy" : "Terms of Use";
  useEffect(()=>{ document.title = title + " — Xhibitur Rewards"; },[title]);
  return (
    <div style={{ minHeight:"100vh",background:C.bg,padding:mob?"28px 18px 60px":"48px 24px 80px" }}>
      <div style={{ maxWidth:720,margin:"0 auto" }}>
        <div onClick={()=>nav("home")} style={{ display:"inline-flex",alignItems:"center",gap:8,cursor:"pointer",marginBottom:28 }}>
          <XMark size={24}/>
          <span style={{ fontSize:15,color:C.t1 }}><span style={{fontWeight:500}}>Xhibitur</span> <span style={{fontWeight:400}}>Rewards</span></span>
        </div>
        <h1 style={{ fontSize:mob?28:34,fontWeight:900,color:C.t1,letterSpacing:"-.03em",marginBottom:6 }}>{title}</h1>
        <div style={{ fontSize:12,color:C.t4,marginBottom:34 }}>Xhibitur LLC · Effective January 1, 2026</div>
        {sections.map((s,i)=>(
          <div key={i} style={{ marginBottom:24 }}>
            <div style={{ fontSize:13,fontWeight:700,color:C.vi,marginBottom:7 }}>{s.h}</div>
            <div style={{ fontSize:14,color:C.t3,lineHeight:1.75 }}>{s.b}</div>
          </div>
        ))}
        <div style={{ borderTop:`1px solid ${C.b1}`,marginTop:34,paddingTop:20,display:"flex",gap:18,flexWrap:"wrap" }}>
          <span onClick={()=>nav(type==="privacy"?"terms":"privacy")} style={{ fontSize:13,color:C.vi,cursor:"pointer",textDecoration:"underline",fontWeight:600 }}>
            {type==="privacy" ? "Terms of Use" : "Privacy Policy"}
          </span>
          <span onClick={()=>nav("home")} style={{ fontSize:13,color:C.t3,cursor:"pointer",textDecoration:"underline" }}>Back to home</span>
        </div>
      </div>
    </div>
  );
}

function NotFound() {
  const { nav } = useNav();
  useEffect(()=>{ document.title = "Page not found — Xhibitur Rewards"; },[]);
  return (
    <div style={{ minHeight:"100vh",background:C.bg,display:"flex",alignItems:"center",justifyContent:"center",padding:24 }}>
      <div style={{ textAlign:"center",maxWidth:400 }}>
        <div style={{ fontSize:52,fontWeight:900,color:C.vi,letterSpacing:"-.04em",marginBottom:10 }}>404</div>
        <div style={{ fontSize:19,fontWeight:700,color:C.t1,marginBottom:10 }}>This page doesn't exist</div>
        <div style={{ fontSize:14,color:C.t3,lineHeight:1.65,marginBottom:26 }}>
          The link may be mistyped or out of date. If you scanned a QR sticker and landed here, ask the business for a fresh one.
        </div>
        <button onClick={()=>nav("home")} style={{ ...btnP(),fontSize:14,padding:"12px 26px" }}>Go to home</button>
      </div>
    </div>
  );
}

// Consent gate for Google Analytics. index.html loads nothing from Google
// until accept() is called here, so no cookie is set before a choice.
function CookieBanner() {
  const { nav } = useNav();
  const w=useW(); const mob=w<640;
  const [show,setShow] = useState(false);
  useEffect(()=>{
    const t = setTimeout(()=>{
      try { if (!window.xbConsent || !window.xbConsent.status) setShow(true); }
      catch { /* storage blocked: stay hidden */ }
    }, 700);
    return ()=>clearTimeout(t);
  },[]);
  if (!show) return null;
  const close = (fn) => { try { window.xbConsent && window.xbConsent[fn](); } catch {} setShow(false); };
  return (
    <div role="dialog" aria-label="Cookie choices"
         style={{ position:"fixed",left:0,right:0,bottom:0,zIndex:900,padding:mob?12:18,
                  display:"flex",justifyContent:"center",pointerEvents:"none" }}>
      <div style={{ pointerEvents:"auto",maxWidth:620,width:"100%",background:C.bg2,
                    border:`1px solid ${C.b3}`,borderRadius:14,padding:mob?"15px 16px":"17px 20px",
                    boxShadow:"0 20px 60px rgba(0,0,0,.75)",display:"flex",gap:14,
                    alignItems:mob?"stretch":"center",flexDirection:mob?"column":"row" }}>
        <div style={{ fontSize:13,color:C.t3,lineHeight:1.6,flex:1 }}>
          We use analytics cookies to see how the site is used. Nothing loads until you choose.{" "}
          <span onClick={()=>nav("privacy")} style={{ color:C.vi,cursor:"pointer",textDecoration:"underline",fontWeight:600 }}>Privacy Policy</span>
        </div>
        <div style={{ display:"flex",gap:9,flexShrink:0 }}>
          <button onClick={()=>close("decline")}
            style={{ fontSize:13,fontWeight:700,padding:"10px 16px",background:"transparent",color:C.t2,
                     border:`1px solid ${C.b3}`,borderRadius:9,cursor:"pointer",flex:mob?1:undefined,minHeight:40 }}>
            Decline
          </button>
          <button onClick={()=>close("accept")}
            style={{ fontSize:13,fontWeight:800,padding:"10px 18px",background:C.vi,color:"#000",
                     border:"none",borderRadius:9,cursor:"pointer",flex:mob?1:undefined,minHeight:40 }}>
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}

function LegalModal({ type, onClose }) {
  const sections = type==="privacy" ? PRIVACY : TERMS;
  const title = type==="privacy" ? "Privacy Policy" : "Terms of Use";
  const w=useW(); const mob=w<640;
  return (
    <div style={{ position:"fixed",inset:0,zIndex:600,background:"rgba(0,0,0,.9)",backdropFilter:"blur(8px)",display:"flex",alignItems:mob?"flex-end":"center",justifyContent:"center",padding:mob?0:20 }}>
      <div style={{ background:C.bg2,border:`1px solid ${C.b2}`,borderRadius:mob?"20px 20px 0 0":18,width:"100%",maxWidth:mob?undefined:620,maxHeight:mob?"92vh":"88vh",overflow:"hidden",display:"flex",flexDirection:"column",boxShadow:"0 32px 80px rgba(0,0,0,.9)",animation:mob?"sheetUp .3s ease":"fadeUp .2s ease" }}>
        <div style={{ padding:"18px 20px",background:C.bg3,borderBottom:`1px solid ${C.b1}`,display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0 }}>
          <div><div style={{ fontWeight:800,fontSize:16,color:C.t1 }}>{title}</div><div style={{ fontSize:11,color:C.t4,marginTop:2 }}>Xhibitur LLC · Effective January 1, 2026</div></div>
          <button onClick={onClose} style={{ background:C.bg4,border:`1px solid ${C.b3}`,color:C.t4,width:36,height:36,borderRadius:"50%",fontSize:18,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center" }}>×</button>
        </div>
        <div style={{ flex:1,overflowY:"auto",padding:mob?"20px 18px":"24px 28px",WebkitOverflowScrolling:"touch" }}>
          {sections.map((s,i) => (
            <div key={i} style={{ marginBottom:22 }}>
              <div style={{ fontSize:13,fontWeight:700,color:C.vi,marginBottom:6 }}>{s.h}</div>
              <div style={{ fontSize:13,color:C.t3,lineHeight:1.75 }}>{s.b}</div>
            </div>
          ))}
        </div>
        <div style={{ padding:"14px 20px",borderTop:`1px solid ${C.b1}`,background:C.bg3,flexShrink:0 }}>
          <button onClick={onClose} style={{ ...btnP(C.vi,true),fontSize:14,padding:"12px" }}>Close</button>
        </div>
      </div>
    </div>
  );
}

function AuthShell({ title, sub, children }) {
  const { nav } = useNav(); const w=useW(); const mob=w<640;
  return (
    <div style={{ minHeight:"100vh",background:C.bg,display:"flex",flexDirection:"column" }}>
      <div style={{ padding:`16px ${mob?16:28}px`,borderBottom:`1px solid ${C.b1}` }}>
        <div onClick={()=>nav("home")} style={{ cursor:"pointer",display:"inline-block" }}><Wordmark/></div>
      </div>
      <div style={{ flex:1,display:"flex",alignItems:"center",justifyContent:"center",padding:mob?"20px 16px 48px":"24px" }}>
        <div style={{ width:"100%",maxWidth:440,animation:"fadeUp .28s ease" }}>
          <h1 style={{ fontSize:24,fontWeight:800,color:C.t1,letterSpacing:"-0.04em",marginBottom:5 }}>{title}</h1>
          <p style={{ color:C.t4,fontSize:14,marginBottom:24 }}>{sub}</p>
          <div style={{ ...card(true),padding:mob?"22px 18px":"28px 24px",border:`1px solid ${C.b2}` }}>{children}</div>
        </div>
      </div>
    </div>
  );
}
const dInp = { ...inp,background:C.bg3,border:`1px solid ${C.b2}` };

function Login() {
  const { signIn } = useAuth(); const { nav } = useNav();
  const [em,setEm]=useState(""); const [pw,setPw]=useState(""); const [err,setErr]=useState(""); const [busy,setBusy]=useState(false);
  const go = async e => { e.preventDefault(); setErr(""); setBusy(true); try { await signIn(em,pw); nav("dashboard"); } catch(x){ setErr(x.message); } finally{ setBusy(false); } };
  return (
    <AuthShell title="Welcome back" sub="Sign in to your Xhibitur Rewards account">
      <form onSubmit={go} style={{ display:"flex",flexDirection:"column",gap:14 }}>
        <div><label style={lbl}>Email</label><input type="email" value={em} onChange={e=>setEm(e.target.value)} placeholder="you@business.com" style={dInp} required onFocus={e=>e.target.style.borderColor=C.vi} onBlur={e=>e.target.style.borderColor=C.b2}/></div>
        <div><label style={lbl}>Password</label><PwInput value={pw} onChange={e=>setPw(e.target.value)} style={dInp}/></div>
        {err && <div style={{ background:C.err+"15",border:`1px solid ${C.err}30`,borderRadius:8,padding:"10px 13px",color:C.err,fontSize:13 }}>{err}</div>}
        <button type="submit" disabled={busy} style={{ ...btnP(C.vi,true),fontSize:15,padding:"13px",opacity:busy?.7:1 }}>{busy?"Signing in…":"Sign in →"}</button>
      </form>
      <p style={{ textAlign:"center",marginTop:18,fontSize:14,color:C.t4 }}>No account? <span onClick={()=>nav("signup")} style={{ color:C.vi,fontWeight:600,cursor:"pointer" }}>Start free trial</span></p>
      <p style={{ textAlign:"center",marginTop:8,fontSize:13,color:C.t4 }}><span onClick={()=>nav("forgot-password")} style={{ color:C.t4,cursor:"pointer",textDecoration:"underline" }}>Forgot password?</span></p>
    </AuthShell>
  );
}

function ForgotPassword() {
  const { nav } = useNav();
  const [em,setEm]=useState(""); const [err,setErr]=useState(""); const [busy,setBusy]=useState(false); const [sent,setSent]=useState(false);
  const go = async e => {
    e.preventDefault(); setErr(""); setBusy(true);
    try {
      const res = await fetch("/.netlify/functions/auth", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ action:"forgot-password", email:em }) });
      const data = await res.json();
      if (data.error) setErr(data.error); else setSent(true);
    } catch { setErr("Something went wrong. Please try again."); }
    setBusy(false);
  };
  return (
    <AuthShell title="Reset your password" sub="Enter your email and we'll send a reset link.">
      {sent
        ? <div style={{ textAlign:"center" }}>
            <div style={{ fontSize:40,marginBottom:16 }}>📧</div>
            <div style={{ fontSize:16,fontWeight:700,color:C.t1,marginBottom:8 }}>Check your inbox</div>
            <div style={{ fontSize:14,color:C.t4,marginBottom:20,lineHeight:1.6 }}>We sent a password reset link to <strong style={{ color:C.t2 }}>{em}</strong>. Check your inbox and click the link.</div>
            <button onClick={()=>nav("login")} style={{ ...btnP(C.vi,true),fontSize:14,padding:"12px" }}>Back to sign in</button>
          </div>
        : <form onSubmit={go} style={{ display:"flex",flexDirection:"column",gap:14 }}>
            <div><label style={lbl}>Email</label><input type="email" value={em} onChange={e=>setEm(e.target.value)} placeholder="you@business.com" style={dInp} required onFocus={e=>e.target.style.borderColor=C.vi} onBlur={e=>e.target.style.borderColor=C.b2}/></div>
            {err && <div style={{ background:C.err+"15",border:`1px solid ${C.err}30`,borderRadius:8,padding:"10px 13px",color:C.err,fontSize:13 }}>{err}</div>}
            <button type="submit" disabled={busy} style={{ ...btnP(C.vi,true),fontSize:15,padding:"13px",opacity:busy?.7:1 }}>{busy?"Sending…":"Send reset link →"}</button>
            <button type="button" onClick={()=>nav("login")} style={{ ...btnG(true),fontSize:14,padding:"12px" }}>Back to sign in</button>
          </form>
      }
    </AuthShell>
  );
}

function ResetPassword() {
  const { nav } = useNav();
  const [pw,setPw]=useState(""); const [pw2,setPw2]=useState(""); const [err,setErr]=useState(""); const [busy,setBusy]=useState(false); const [done,setDone]=useState(false);
  const hashParams = new URLSearchParams(window.location.hash.replace(/^#\/?reset-password\??/,"").replace(/^#/,""));
  const token = hashParams.get("access_token") || new URLSearchParams(window.location.search).get("access_token") || "";
  const go = async e => {
    e.preventDefault(); setErr("");
    if (pw !== pw2) { setErr("Passwords don't match."); return; }
    if (pw.length < 8) { setErr("Password must be at least 8 characters."); return; }
    setBusy(true);
    try {
      const res = await fetch("/.netlify/functions/auth", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ action:"reset-password", token, newPassword:pw }) });
      const data = await res.json();
      if (data.error) setErr(data.error); else setDone(true);
    } catch { setErr("Something went wrong. Please try again."); }
    setBusy(false);
  };
  return (
    <AuthShell title="Set new password" sub="Choose a strong password for your account.">
      {done
        ? <div style={{ textAlign:"center" }}>
            <div style={{ fontSize:40,marginBottom:16 }}>✅</div>
            <div style={{ fontSize:16,fontWeight:700,color:C.t1,marginBottom:8 }}>Password updated!</div>
            <div style={{ fontSize:14,color:C.t4,marginBottom:20 }}>Your password has been changed. Sign in with your new password.</div>
            <button onClick={()=>nav("login")} style={{ ...btnP(C.vi,true),fontSize:14,padding:"12px" }}>Sign in →</button>
          </div>
        : <form onSubmit={go} style={{ display:"flex",flexDirection:"column",gap:14 }}>
            <div><label style={lbl}>New password</label><PwInput value={pw} onChange={e=>setPw(e.target.value)} placeholder="8+ characters" style={dInp}/></div>
            <div><label style={lbl}>Confirm password</label><PwInput value={pw2} onChange={e=>setPw2(e.target.value)} placeholder="Same password again" style={dInp}/></div>
            {err && <div style={{ background:C.err+"15",border:`1px solid ${C.err}30`,borderRadius:8,padding:"10px 13px",color:C.err,fontSize:13 }}>{err}</div>}
            <button type="submit" disabled={busy} style={{ ...btnP(C.vi,true),fontSize:15,padding:"13px",opacity:busy?.7:1 }}>{busy?"Updating…":"Set new password →"}</button>
          </form>
      }
    </AuthShell>
  );
}

function Signup() {
  const { signUp } = useAuth(); const { nav } = useNav();
  const [nm,setNm]=useState(""); const [em,setEm]=useState(""); const [pw,setPw]=useState("");
  const [ageOk,setAgeOk]=useState(false); const [termsOk,setTermsOk]=useState(false);
  const [err,setErr]=useState(""); const [busy,setBusy]=useState(false);
  const [legal,setLegal]=useState(null);
  const go = async e => {
    e.preventDefault();
    if (!ageOk) { setErr("You must confirm you are 13 years of age or older to create an account."); return; }
    if (!termsOk) { setErr("You must agree to the Terms of Use and Privacy Policy to continue."); return; }
    setErr(""); setBusy(true);
    try { await signUp(em,pw,nm); nav("dashboard"); } catch(x){ setErr(x.message); } finally{ setBusy(false); }
  };
  const row = { display:"flex",alignItems:"flex-start",gap:12,padding:"14px",background:C.bg4,border:`1px solid ${C.b2}`,borderRadius:10 };
  const CustomCheckbox = ({ checked, onChange }) => (
    <div onClick={()=>onChange({ target:{ checked:!checked } })} style={{ width:22,height:22,borderRadius:6,flexShrink:0,marginTop:1,border:`2px solid ${checked?C.vi:C.b3}`,background:checked?C.vi:"transparent",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",transition:"all .15s" }}>
      {checked && <span style={{ color:"#000",fontSize:13,fontWeight:900,lineHeight:1 }}>✓</span>}
    </div>
  );
  return (
    <AuthShell title="Start your free trial" sub="14 days free. No credit card. $49.99/month after.">
      <form onSubmit={go} style={{ display:"flex",flexDirection:"column",gap:14 }}>
        <div><label style={lbl}>Business name</label><input type="text" value={nm} onChange={e=>setNm(e.target.value)} placeholder="Acme Coffee Co." style={dInp} required onFocus={e=>e.target.style.borderColor=C.vi} onBlur={e=>e.target.style.borderColor=C.b2}/></div>
        <div><label style={lbl}>Email</label><input type="email" value={em} onChange={e=>setEm(e.target.value)} placeholder="you@business.com" style={dInp} required onFocus={e=>e.target.style.borderColor=C.vi} onBlur={e=>e.target.style.borderColor=C.b2}/></div>
        <div><label style={lbl}>Password</label><PwInput value={pw} onChange={e=>setPw(e.target.value)} placeholder="8+ characters" style={dInp}/></div>
        <div style={row}>
          <CustomCheckbox checked={ageOk} onChange={e=>setAgeOk(e.target.checked)}/>
          <label onClick={()=>setAgeOk(!ageOk)} style={{ fontSize:13,color:C.t3,lineHeight:1.55,cursor:"pointer",flex:1 }}>I confirm I am <strong style={{ color:C.t2 }}>13 years of age or older</strong>. Xhibitur Rewards is not intended for persons under 13.</label>
        </div>
        <div style={row}>
          <CustomCheckbox checked={termsOk} onChange={e=>setTermsOk(e.target.checked)}/>
          <label style={{ fontSize:13,color:C.t3,lineHeight:1.55,flex:1 }}>
            <span onClick={()=>setTermsOk(!termsOk)} style={{ cursor:"pointer" }}>I agree to Xhibitur LLC's </span>
            <span onClick={e=>{e.preventDefault();setLegal("terms");}} style={{ color:C.vi,fontWeight:600,cursor:"pointer",textDecoration:"underline" }}>Terms of Use</span>
            <span onClick={()=>setTermsOk(!termsOk)} style={{ cursor:"pointer" }}> and </span>
            <span onClick={e=>{e.preventDefault();setLegal("privacy");}} style={{ color:C.vi,fontWeight:600,cursor:"pointer",textDecoration:"underline" }}>Privacy Policy</span>
            <span onClick={()=>setTermsOk(!termsOk)} style={{ cursor:"pointer" }}>, and consent to receive promotional SMS and email from Xhibitur LLC. Msg &amp; data rates may apply. Reply STOP to opt out.</span>
          </label>
        </div>
        {err && <div style={{ background:C.err+"15",border:`1px solid ${C.err}30`,borderRadius:8,padding:"10px 13px",color:C.err,fontSize:13 }}>{err}</div>}
        <button type="submit" disabled={busy} style={{ ...btnP(C.vi,true),fontSize:15,padding:"13px",opacity:busy?.7:1 }}>{busy?"Creating…":"Start free trial →"}</button>
      </form>
      <p style={{ textAlign:"center",marginTop:16,fontSize:14,color:C.t4 }}>Have an account? <span onClick={()=>nav("login")} style={{ color:C.vi,fontWeight:600,cursor:"pointer" }}>Sign in</span></p>
      {legal && <LegalModal type={legal} onClose={()=>setLegal(null)}/>}
    </AuthShell>
  );
}

const FEATS = [
  { icon:"▦", title:"Smart QR Codes", desc:"One code, infinite destinations. Route by device, time, weather, location, loyalty and more.", col:C.vi },
  { icon:"◆", title:"Customer Rewards", desc:"Points, stamps, cashback and VIP tiers that keep customers coming back on autopilot.", col:C.fu },
  { icon:"◈", title:"Live Analytics", desc:"Scan volume, device split, redemptions and member growth in real time.", col:C.em },
  { icon:"⚡", title:"Win-Back Automation", desc:"Customers inactive 60+ days automatically get a custom offer. Runs itself 24/7.", col:C.cy },
  { icon:"📱", title:"Mobile Dashboard", desc:"Manage everything from your phone. Built mobile-first for busy owners.", col:C.am },
  { icon:"🖨", title:"Instant Print-Ready Sign", desc:"Download a professional loyalty sign in seconds. Print at any printer and display at your counter today — no design skills needed.", col:C.bl },
];
const ALL_FEATURES = [
  "Unlimited Smart QR codes","Unlimited Rewards programs","Unlimited monthly scans",
  "Full analytics dashboard","Win-back automation","Mobile-first dashboard",
  "All 10 smart rule types","Email broadcast messaging","CSV data export",
  "Auto-pilot templates","Priority email support","Instant print-ready QR sign",
];

function Landing() {
  const { nav } = useNav(); const w=useW(); const mob=w<640; const tab=w<1024;
  const px = mob?18:tab?32:48;
  const [footerLegal,setFooterLegal] = useState(null);
  const [stampCount,setStampCount] = useState(3);
  const [stamping,setStamping] = useState(false);
  const [activeRule,setActiveRule] = useState(0);
  const [winbackPlaying,setWinbackPlaying] = useState(false);
  const [winbackStep,setWinbackStep] = useState(0);

  const doStamp = () => {
    if (stamping||stampCount>=10) return;
    setStamping(true);
    setTimeout(()=>{ setStampCount(s=>s+1); setStamping(false); },600);
  };

  const rules = [
    { icon:"⏰", trigger:"It's 11am–2pm", action:"→ Shows lunch specials menu", biz:"Restaurant", color:"#06b6d4" },
    { icon:"🌧️", trigger:"It's raining outside", action:"→ Promotes hot drinks & soups", biz:"Cafe", color:"#3b82f6" },
    { icon:"📅", trigger:"It's Friday night", action:"→ Shows weekend event page", biz:"Bar / Lounge", color:"#8b5cf6" },
    { icon:"👤", trigger:"First-time scan ever", action:"→ Unlocks welcome discount", biz:"Boutique", color:"#10b981" },
    { icon:"🏋️", trigger:"It's 6am–9am", action:"→ Shows morning class schedule", biz:"Gym", color:"#f59e0b" },
  ];

  useEffect(()=>{
    const t = setInterval(()=>setActiveRule(r=>(r+1)%rules.length),2800);
    return ()=>clearInterval(t);
  },[]);

  useEffect(()=>{
    if (!winbackPlaying) return;
    setWinbackStep(0);
    const t1=setTimeout(()=>setWinbackStep(1),700);
    const t2=setTimeout(()=>setWinbackStep(2),1600);
    const t3=setTimeout(()=>setWinbackStep(3),2800);
    return ()=>{ clearTimeout(t1);clearTimeout(t2);clearTimeout(t3); };
  },[winbackPlaying]);

  const sec = (extra={}) => ({ padding:`clamp(56px,8vw,96px) ${px}px`, ...extra });
  const maxW = (n=1100,extra={}) => ({ maxWidth:n,margin:"0 auto",...extra });
  const phoneFrame = (children, accent) => (
    <div style={{ width:mob?"100%":220,maxWidth:280,flexShrink:0,background:"#0a0a0a",borderRadius:32,border:`2px solid ${(accent||C.vi)}30`,boxShadow:`0 0 60px ${(accent||C.vi)}20, 0 24px 64px rgba(0,0,0,.8)`,overflow:"hidden",position:"relative" }}>
      <div style={{ background:"#000",padding:"8px 0 6px",display:"flex",justifyContent:"center" }}>
        <div style={{ width:72,height:6,background:"#222",borderRadius:99 }}/>
      </div>
      {children}
    </div>
  );

  return (
    <div style={{ background:C.bg,minHeight:"100vh",overflowX:"hidden" }}>
      <TopNav/>

      <section style={{ ...sec(),textAlign:"center",position:"relative",borderBottom:`1px solid ${C.b1}` }}>
        <div style={{ position:"absolute",top:"20%",left:"50%",transform:"translateX(-50%)",width:700,height:480,background:`radial-gradient(ellipse,rgba(212,160,23,.16) 0%,transparent 68%)`,pointerEvents:"none" }}/>
        <div style={{ ...maxW(720),position:"relative" }}>
          <div style={{ display:"flex",alignItems:"center",justifyContent:"center",gap:8,background:C.bg2,border:`1px solid ${C.b2}`,borderRadius:99,padding:"7px 18px",marginBottom:24,whiteSpace:"nowrap",overflow:"hidden" }}>
            <span style={{ width:6,height:6,borderRadius:"50%",background:C.ok,boxShadow:`0 0 8px ${C.ok}`,display:"inline-block",flexShrink:0 }}/>
            <span style={{ fontSize:`clamp(9px,2.2vw,12px)`,fontWeight:700,color:C.t1,letterSpacing:".07em",whiteSpace:"nowrap" }}>XHIBITUR REWARDS — RETAIN AND REWARD YOUR CUSTOMERS</span>
          </div>
          <h1 style={{ fontSize:`clamp(36px,7.5vw,76px)`,fontWeight:900,letterSpacing:"-.05em",lineHeight:1,marginBottom:20,color:C.t1 }}>
            Turn walk-ins into <span style={{ background:`linear-gradient(135deg,${C.vi},#f97316)`,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent" }}>regulars. Automatically.</span>
          </h1>
          <p style={{ fontSize:`clamp(15px,2.2vw,19px)`,color:C.t3,lineHeight:1.7,maxWidth:480,margin:"0 auto 36px" }}>
            Your customers scan a code and earn stamps every visit towards a reward. When a customer hasn't visited in 30 days, we automatically send emails to win them back. No app to download. No staff training. Just results.
          </p>
          <div style={{ display:"flex",gap:10,justifyContent:"center",flexWrap:"wrap",marginBottom:16 }}>
            <button onClick={()=>nav("signup")} style={{ ...btnP(),fontSize:mob?15:16,padding:"15px 32px",boxShadow:`0 0 40px ${C.viGlo}`,width:mob?"100%":"auto",maxWidth:mob?320:undefined }}>Start free — 14 days on us</button>
            <button onClick={()=>nav("pricing")} style={{ ...btnG(),fontSize:mob?15:16,padding:"15px 24px",width:mob?"100%":"auto",maxWidth:mob?320:undefined }}>See pricing →</button>
          </div>
          <p style={{ fontSize:12,color:C.t4 }}>No credit card · No app download · $49.99/mo after trial · Cancel any time</p>
        </div>
      </section>

      <section style={{ ...sec(),borderBottom:`1px solid ${C.b1}`,background:C.bg1 }}>
        <div style={{ ...maxW(900) }}>
          <div style={{ textAlign:"center",marginBottom:mob?36:52 }}>
            <div style={{ fontSize:11,fontWeight:700,color:C.vi,letterSpacing:".1em",marginBottom:10 }}>HOW IT WORKS</div>
            <h2 style={{ fontSize:`clamp(24px,4vw,42px)`,fontWeight:900,letterSpacing:"-.04em",color:C.t1 }}>Set up in 5 minutes. Runs forever.</h2>
          </div>
          <div style={{ display:"grid",gridTemplateColumns:mob?"1fr":tab?"1fr 1fr":"repeat(4,1fr)",gap:1,background:C.b1,borderRadius:16,overflow:"hidden",border:`1px solid ${C.b1}` }}>
            {[
              { n:"1", icon:"▦", title:"Create your QR code", desc:"Name your campaign. Your check-in page goes live instantly. No design work needed.", col:C.vi },
              { n:"2", icon:"📋", title:"Set your reward", desc:"10 visits = free coffee. 8 stamps = 20% off. You choose the goal and the reward.", col:C.cy },
              { n:"3", icon:"📲", title:"Customer scans & earns", desc:"They scan with their phone camera. No app. No download. Just their email and a tap.", col:C.em },
              { n:"4", icon:"🔄", title:"Win-back runs itself", desc:"Gone 60 days? They get an automatic 'we miss you' offer. You do nothing.", col:C.am },
            ].map(s=>(
              <div key={s.n} style={{ background:C.bg2,padding:mob?"20px":tab?"22px":"28px 24px" }}>
                <div style={{ width:32,height:32,borderRadius:8,background:s.col+"20",border:`1px solid ${s.col}30`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,marginBottom:16 }}>{s.icon}</div>
                <div style={{ fontSize:11,fontWeight:700,color:s.col,letterSpacing:".06em",marginBottom:6 }}>STEP {s.n}</div>
                <div style={{ fontSize:14,fontWeight:700,color:C.t1,marginBottom:8 }}>{s.title}</div>
                <div style={{ fontSize:13,color:C.t4,lineHeight:1.65 }}>{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={{ ...sec(),borderBottom:`1px solid ${C.b1}` }}>
        <div style={{ ...maxW(1000),display:"flex",alignItems:"center",gap:mob?32:56,flexDirection:mob?"column":"row" }}>
          <div style={{ flex:1 }}>
            <div style={{ fontSize:11,fontWeight:700,color:C.vi,letterSpacing:".1em",marginBottom:12 }}>DEMO — TRY IT NOW</div>
            <h2 style={{ fontSize:`clamp(22px,3.5vw,38px)`,fontWeight:900,letterSpacing:"-.04em",color:C.t1,marginBottom:14,lineHeight:1.1 }}>Your customers earn stamps every visit</h2>
            <p style={{ fontSize:14,color:C.t4,lineHeight:1.75,marginBottom:24 }}>Every time a customer scans your QR code, they earn a stamp. When they hit your goal, they get a reward code to show at the counter. Simple for them. Automatic for you.</p>
            <div style={{ display:"flex",gap:8,flexWrap:"wrap" }}>
              {["10 stamps = free coffee","8 stamps = 20% off","5 stamps = free side","Visit 12x = VIP status"].map(ex=>(
                <div key={ex} style={{ background:C.bg2,border:`1px solid ${C.b2}`,borderRadius:8,padding:"6px 12px",fontSize:12,color:C.t3 }}>{ex}</div>
              ))}
            </div>
          </div>
          {phoneFrame(
            <div style={{ padding:"16px 14px",background:"#000",minHeight:320 }}>
              <div style={{ fontSize:11,fontWeight:700,color:C.vi,textAlign:"center",letterSpacing:".06em",marginBottom:4 }}>HARLEM CAFE</div>
              <div style={{ fontSize:10,color:C.t4,textAlign:"center",marginBottom:16 }}>Collect 10 stamps · Get a free coffee</div>
              <div style={{ display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:5,marginBottom:16 }}>
                {Array.from({length:10}).map((_,i)=>(
                  <div key={i} style={{ aspectRatio:"1",borderRadius:8,background:i<stampCount?C.vi:C.bg3,border:`1px solid ${i<stampCount?C.vi:C.b3}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,transition:"all .3s",boxShadow:i<stampCount?`0 0 8px ${C.viGlo}`:undefined }}>
                    {i<stampCount?"☕":""}
                  </div>
                ))}
              </div>
              <div style={{ textAlign:"center",fontSize:11,color:C.t4,marginBottom:12 }}>{stampCount}/10 stamps collected</div>
              {stampCount>=10
                ? <div style={{ background:C.vi,borderRadius:10,padding:"10px",textAlign:"center" }}>
                    <div style={{ fontSize:13,fontWeight:800,color:"#000" }}>🎉 Free coffee earned!</div>
                    <div style={{ fontSize:10,color:"#00000099",marginTop:2 }}>Show this to your barista</div>
                    <div style={{ fontSize:16,fontWeight:900,color:"#000",marginTop:4,letterSpacing:".1em",fontFamily:"monospace" }}>HARL-X7K2</div>
                  </div>
                : <button onClick={doStamp} style={{ width:"100%",background:stamping?C.vi+"88":C.vi,border:"none",borderRadius:10,padding:"10px",fontSize:13,fontWeight:700,color:"#000",cursor:"pointer",transition:"all .3s",transform:stamping?"scale(.97)":"scale(1)" }}>
                    {stamping?"✓ Stamped!":"Check in & earn stamp"}
                  </button>
              }
              {stampCount<10 && stampCount>3 && <button onClick={()=>setStampCount(3)} style={{ width:"100%",background:"transparent",border:"none",padding:"6px",fontSize:10,color:C.t4,cursor:"pointer",marginTop:4 }}>reset demo</button>}
            </div>
          ,C.vi)}
        </div>
      </section>

      <section style={{ ...sec(),borderBottom:`1px solid ${C.b1}`,background:C.bg1 }}>
        <div style={{ ...maxW(1000),display:"flex",alignItems:"center",gap:mob?32:56,flexDirection:mob?"column":"row-reverse" }}>
          <div style={{ flex:1 }}>
            <div style={{ fontSize:11,fontWeight:700,color:C.cy,letterSpacing:".1em",marginBottom:12 }}>SMART QR RULES</div>
            <h2 style={{ fontSize:`clamp(22px,3.5vw,38px)`,fontWeight:900,letterSpacing:"-.04em",color:C.t1,marginBottom:14,lineHeight:1.1 }}>One QR code that knows what to show and when</h2>
            <p style={{ fontSize:14,color:C.t4,lineHeight:1.75,marginBottom:20 }}>Your QR code reads the situation — time of day, weather, whether it's a new customer — and routes them to exactly the right page. You set the rules once. It runs forever.</p>
            <div style={{ display:"flex",flexDirection:"column",gap:8 }}>
              {rules.map((r,i)=>(
                <div key={i} onClick={()=>setActiveRule(i)} style={{ display:"flex",alignItems:"center",gap:12,padding:"10px 14px",borderRadius:10,border:`1px solid ${activeRule===i?r.color+"50":C.b2}`,background:activeRule===i?r.color+"12":C.bg2,cursor:"pointer",transition:"all .25s" }}>
                  <span style={{ fontSize:18,flexShrink:0 }}>{r.icon}</span>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:12,fontWeight:600,color:activeRule===i?C.t1:C.t3 }}>{r.trigger} <span style={{ color:r.color }}>{r.action}</span></div>
                    <div style={{ fontSize:11,color:C.t4 }}>{r.biz}</div>
                  </div>
                  {activeRule===i && <div style={{ width:6,height:6,borderRadius:"50%",background:r.color,boxShadow:`0 0 8px ${r.color}`,flexShrink:0 }}/>}
                </div>
              ))}
            </div>
          </div>
          {phoneFrame(
            <div style={{ padding:"14px",background:"#000",minHeight:340 }}>
              <div style={{ textAlign:"center",marginBottom:12 }}>
                <div style={{ fontSize:10,color:C.t4,marginBottom:4 }}>Smart QR scanned at</div>
                <div style={{ fontSize:13,fontWeight:700,color:rules[activeRule].color }}>{rules[activeRule].biz}</div>
              </div>
              <div key={activeRule} style={{ background:rules[activeRule].color+"15",border:`1px solid ${rules[activeRule].color}30`,borderRadius:12,padding:"14px",marginBottom:12,animation:"fadeUp .35s ease" }}>
                <div style={{ fontSize:24,textAlign:"center",marginBottom:8 }}>{rules[activeRule].icon}</div>
                <div style={{ fontSize:11,fontWeight:600,color:C.t3,textAlign:"center",marginBottom:4 }}>Rule matched:</div>
                <div style={{ fontSize:12,fontWeight:700,color:rules[activeRule].color,textAlign:"center",marginBottom:8 }}>{rules[activeRule].trigger}</div>
                <div style={{ background:rules[activeRule].color,borderRadius:8,padding:"8px",textAlign:"center" }}>
                  <div style={{ fontSize:12,fontWeight:800,color:"#000" }}>{rules[activeRule].action.replace("→ ","")}</div>
                </div>
              </div>
              <div style={{ display:"flex",gap:4 }}>
                {rules.map((_,i)=>(
                  <div key={i} style={{ flex:1,height:2,borderRadius:99,background:i===activeRule?rules[activeRule].color:C.b3,transition:"background .3s" }}/>
                ))}
              </div>
              <div style={{ fontSize:10,color:C.t4,textAlign:"center",marginTop:8 }}>Auto-checks every rule on every scan</div>
            </div>
          ,rules[activeRule].color)}
        </div>
      </section>

      <section style={{ ...sec(),borderBottom:`1px solid ${C.b1}` }}>
        <div style={{ ...maxW(1000),display:"flex",alignItems:"center",gap:mob?32:56,flexDirection:mob?"column":"row" }}>
          <div style={{ flex:1 }}>
            <div style={{ fontSize:11,fontWeight:700,color:C.am,letterSpacing:".1em",marginBottom:12 }}>WIN-BACK EMAILS</div>
            <h2 style={{ fontSize:`clamp(22px,3.5vw,38px)`,fontWeight:900,letterSpacing:"-.04em",color:C.t1,marginBottom:14,lineHeight:1.1 }}>Customers who ghost you get a reason to come back</h2>
            <p style={{ fontSize:14,color:C.t4,lineHeight:1.75,marginBottom:20 }}>When a customer hasn't visited in 60 days, they automatically receive a personal email from your business with a custom offer. No manual work. It fires while you sleep.</p>
            <div style={{ display:"flex",flexDirection:"column",gap:10,marginBottom:24 }}>
              {[
                { icon:"📍",text:"You set the threshold — 30, 60, or 90 days, your call" },
                { icon:"✍️",text:"You write the offer — we send it in your voice" },
                { icon:"🔁",text:"Won't resend to the same customer for 30 days" },
                { icon:"📊",text:"Customers who return after win-back earn stamps normally" },
              ].map(f=>(
                <div key={f.icon} style={{ display:"flex",gap:12,alignItems:"flex-start" }}>
                  <span style={{ fontSize:16,flexShrink:0,marginTop:1 }}>{f.icon}</span>
                  <span style={{ fontSize:13,color:C.t3,lineHeight:1.6 }}>{f.text}</span>
                </div>
              ))}
            </div>
            <button onClick={()=>{ setWinbackPlaying(false); setTimeout(()=>setWinbackPlaying(true),50); }} style={{ ...btnP(C.am),fontSize:13,padding:"10px 20px" }}>▶ See it in action</button>
          </div>
          <div style={{ flexShrink:0,width:mob?"100%":280,maxWidth:320 }}>
            <div style={{ background:"#0d0d0d",border:`1px solid ${C.b2}`,borderRadius:16,overflow:"hidden",boxShadow:"0 24px 64px rgba(0,0,0,.8)" }}>
              <div style={{ background:"#111",padding:"10px 14px",borderBottom:`1px solid ${C.b2}`,display:"flex",alignItems:"center",gap:8 }}>
                <div style={{ width:8,height:8,borderRadius:"50%",background:"#ef4444" }}/>
                <div style={{ width:8,height:8,borderRadius:"50%",background:"#f59e0b" }}/>
                <div style={{ width:8,height:8,borderRadius:"50%",background:"#22c55e" }}/>
                <div style={{ flex:1,background:"#1a1a1a",borderRadius:4,padding:"3px 8px",marginLeft:4 }}>
                  <span style={{ fontSize:9,color:C.t4 }}>Inbox</span>
                </div>
              </div>
              <div style={{ padding:"16px 14px" }}>
                <div style={{ display:"flex",alignItems:"center",gap:8,marginBottom:12 }}>
                  <div style={{ width:28,height:28,borderRadius:"50%",background:`linear-gradient(135deg,${C.vi},${C.am})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,color:"#000",flexShrink:0 }}>H</div>
                  <div>
                    <div style={{ fontSize:10,fontWeight:700,color:C.t1 }}>Harlem Cafe</div>
                    <div style={{ fontSize:9,color:C.t4 }}>via Xhibitur Rewards</div>
                  </div>
                  <div style={{ marginLeft:"auto",fontSize:9,color:C.t4 }}>2m ago</div>
                </div>
                <div style={{ fontSize:11,fontWeight:700,color:C.t1,marginBottom:10,lineHeight:1.4 }}>We miss you, Sarah ☕</div>
                <div style={{ display:"flex",flexDirection:"column",gap:8 }}>
                  <div style={{ fontSize:11,color:C.t3,lineHeight:1.6,opacity:winbackStep>=1?1:0.15,transition:"opacity .5s" }}>
                    Hey Sarah! It's been a while since your last visit. You still have <strong style={{ color:C.vi }}>7 stamps</strong> — just 3 away from your free coffee!
                  </div>
                  <div style={{ background:C.am+"15",border:`1px solid ${C.am}30`,borderRadius:8,padding:"8px 10px",opacity:winbackStep>=2?1:0,transform:winbackStep>=2?"translateY(0)":"translateY(8px)",transition:"all .5s" }}>
                    <div style={{ fontSize:10,fontWeight:700,color:C.am,marginBottom:3 }}>YOUR OFFER</div>
                    <div style={{ fontSize:11,color:C.t1 }}>Come back this week and get a <strong>free pastry</strong> with any order 🥐</div>
                  </div>
                  <div style={{ opacity:winbackStep>=3?1:0,transition:"opacity .5s .2s" }}>
                    <div style={{ background:C.vi,borderRadius:8,padding:"8px",textAlign:"center" }}>
                      <div style={{ fontSize:11,fontWeight:800,color:"#000" }}>Claim my offer →</div>
                    </div>
                    <div style={{ fontSize:9,color:C.t4,textAlign:"center",marginTop:6 }}>Tap to check in and earn your stamp</div>
                  </div>
                </div>
              </div>
            </div>
            {!winbackPlaying && <div style={{ textAlign:"center",marginTop:10,fontSize:11,color:C.t4 }}>Press the button to see the email animate ↑</div>}
          </div>
        </div>
      </section>

      <section style={{ ...sec(),borderBottom:`1px solid ${C.b1}`,background:C.bg1 }}>
        <div style={{ ...maxW(900),textAlign:"center" }}>
          <div style={{ fontSize:11,fontWeight:700,color:C.fu,letterSpacing:".1em",marginBottom:12 }}>LOYALTY TIERS</div>
          <h2 style={{ fontSize:`clamp(22px,3.5vw,38px)`,fontWeight:900,letterSpacing:"-.04em",color:C.t1,marginBottom:12,lineHeight:1.1 }}>Bronze. Silver. Gold. Customers keep climbing.</h2>
          <p style={{ fontSize:14,color:C.t4,lineHeight:1.75,maxWidth:560,margin:"0 auto 40px" }}>Give your best customers status. As they earn more stamps, they unlock bigger rewards — automatically.</p>
          <div style={{ display:"grid",gridTemplateColumns:mob?"1fr":tab?"1fr 1fr 1fr":"repeat(3,1fr)",gap:16 }}>
            {[
              { tier:"Bronze", icon:"🥉", stamps:"5 stamps", reward:"Free drink upgrade", col:"#cd7f32", desc:"Every new customer starts here" },
              { tier:"Silver", icon:"🥈", stamps:"10 stamps", reward:"15% off your order", col:"#9e9e9e", desc:"They're coming back — reward it" },
              { tier:"Gold",   icon:"🥇", stamps:"20 stamps", reward:"Free item of choice", col:C.vi,     desc:"VIP treatment for your regulars" },
            ].map((t,i)=>(
              <div key={i} style={{ background:C.bg2,border:`1px solid ${t.col}30`,borderRadius:16,padding:"24px 20px",position:"relative",overflow:"hidden" }}>
                <div style={{ position:"absolute",top:-20,right:-20,fontSize:80,opacity:.06 }}>{t.icon}</div>
                <div style={{ fontSize:32,marginBottom:10 }}>{t.icon}</div>
                <div style={{ fontSize:16,fontWeight:800,color:t.col,marginBottom:4 }}>{t.tier}</div>
                <div style={{ fontSize:12,color:C.t4,marginBottom:12 }}>{t.desc}</div>
                <div style={{ background:t.col+"15",border:`1px solid ${t.col}30`,borderRadius:8,padding:"8px 12px" }}>
                  <div style={{ fontSize:11,color:t.col,fontWeight:700 }}>{t.stamps}</div>
                  <div style={{ fontSize:13,color:C.t1,fontWeight:600 }}>{t.reward}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={{ ...sec(),borderBottom:`1px solid ${C.b1}` }}>
        <div style={{ ...maxW(900) }}>
          <div style={{ textAlign:"center",marginBottom:mob?32:48 }}>
            <h2 style={{ fontSize:`clamp(20px,3vw,34px)`,fontWeight:900,letterSpacing:"-.04em",color:C.t1,marginBottom:10 }}>Built for every business</h2>
            <p style={{ fontSize:14,color:C.t4 }}>If you have walk-in customers, Xhibitur Rewards works for you.</p>
          </div>
          <div style={{ display:"grid",gridTemplateColumns:mob?"repeat(2,1fr)":"repeat(4,1fr)",gap:10 }}>
            {["☕ Cafes","🍽️ Restaurants","🍸 Bars","💪 Gyms","✂️ Salons","🛍️ Boutiques","🥗 Juice Bars","🏪 Delis"].map(b=>(
              <div key={b} style={{ background:C.bg2,border:`1px solid ${C.b2}`,borderRadius:12,padding:"14px",textAlign:"center",fontSize:13,color:C.t3,fontWeight:500 }}>{b}</div>
            ))}
          </div>
        </div>
      </section>

      <section style={{ ...sec(),borderBottom:`1px solid ${C.b1}`,background:C.bg1 }}>
        <div style={{ ...maxW(680),textAlign:"center" }}>
          <div style={{ fontSize:11,fontWeight:700,color:C.vi,letterSpacing:".1em",marginBottom:12 }}>PRICING</div>
          <h2 style={{ fontSize:`clamp(24px,4vw,44px)`,fontWeight:900,letterSpacing:"-.04em",color:C.t1,marginBottom:12 }}>One price. Everything included.</h2>
          <p style={{ fontSize:15,color:C.t4,marginBottom:36 }}>No feature tiers. No add-ons. Everything unlocked from day one.</p>
          <div style={{ background:C.bg2,border:`1px solid ${C.vi}40`,borderRadius:20,overflow:"hidden",boxShadow:`0 0 80px ${C.viGlo}`,marginBottom:20 }}>
            <div style={{ padding:mob?"28px 20px":"40px 48px",borderBottom:`1px solid ${C.b2}` }}>
              <div style={{ fontSize:11,fontWeight:700,color:C.vi,letterSpacing:".1em",marginBottom:16 }}>PRO PLAN — EVERYTHING INCLUDED</div>
              <div style={{ display:"flex",alignItems:"flex-end",justifyContent:"center",gap:4,marginBottom:4 }}>
                <span style={{ fontSize:mob?64:84,fontWeight:900,letterSpacing:"-.05em",color:C.t1,lineHeight:1 }}>$49</span>
                <span style={{ fontSize:mob?28:34,fontWeight:900,color:C.vi,lineHeight:1,marginBottom:6 }}>.99</span>
                <span style={{ fontSize:16,color:C.t3,marginBottom:10 }}>/mo</span>
              </div>
              <div style={{ fontSize:13,color:C.t4,marginBottom:28 }}>or $490.99/year — 2 months free</div>
              <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:mob?8:10,marginBottom:28,textAlign:"left" }}>
                {ALL_FEATURES.map(f=>(<div key={f} style={{ display:"flex",alignItems:"center",gap:9 }}><span style={{ color:C.vi,fontSize:13,fontWeight:700,flexShrink:0 }}>✓</span><span style={{ fontSize:mob?12:13,color:C.t2 }}>{f}</span></div>))}
              </div>
              <button onClick={()=>nav("signup")} style={{ ...btnP(C.vi,true),fontSize:mob?15:16,padding:"15px",boxShadow:`0 0 40px ${C.viGlo}`,maxWidth:380 }}>Start 14-day free trial</button>
              <div style={{ marginTop:12,fontSize:12,color:C.t4 }}>No credit card required · Cancel any time</div>
            </div>
          </div>
          <button onClick={()=>nav("pricing")} style={{ ...btnG(),fontSize:14 }}>See full details & FAQ →</button>
        </div>
      </section>

      <section style={{ ...sec(),textAlign:"center",background:"#000",position:"relative",overflow:"hidden" }}>
        <div style={{ position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-50%)",width:600,height:400,background:`radial-gradient(ellipse,rgba(212,160,23,.14) 0%,transparent 68%)`,pointerEvents:"none" }}/>
        <div style={{ ...maxW(600),position:"relative" }}>
          <h2 style={{ fontSize:`clamp(28px,5vw,58px)`,fontWeight:900,letterSpacing:"-.05em",marginBottom:14,lineHeight:1.05,color:C.t1 }}>Ready to build loyalty<br/><span style={{ color:C.vi }}>that runs itself?</span></h2>
          <p style={{ color:C.t4,fontSize:mob?14:15,marginBottom:32,lineHeight:1.7 }}>Set up in 5 minutes. No app. No tech skills. Just customers coming back.</p>
          <button onClick={()=>nav("signup")} style={{ ...btnP(),fontSize:mob?15:17,padding:mob?"15px 28px":"17px 44px",boxShadow:`0 0 60px ${C.viGlo}`,width:mob?"100%":"auto",maxWidth:mob?320:undefined }}>Start free — 14 days on us →</button>
          <div style={{ marginTop:14,fontSize:12,color:C.t4 }}>$49.99/month after · Cancel any time · No credit card needed</div>
        </div>
      </section>

      <footer style={{ background:C.bg,borderTop:`1px solid ${C.b1}`,padding:`20px ${px}px` }}>
        <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:10,marginBottom:12 }}>
          <Wordmark sm/><span style={{ color:C.t4,fontSize:11 }}>© 2026 Xhibitur LLC. All rights reserved.</span>
        </div>
        <div style={{ display:"flex",gap:16,flexWrap:"wrap",borderTop:`1px solid ${C.b1}`,paddingTop:12 }}>
          <span onClick={()=>setFooterLegal("privacy")} style={{ fontSize:11,color:C.t4,cursor:"pointer",textDecoration:"underline" }}>Privacy Policy</span>
          <span onClick={()=>setFooterLegal("terms")} style={{ fontSize:11,color:C.t4,cursor:"pointer",textDecoration:"underline" }}>Terms of Use</span>
          <span style={{ fontSize:11,color:C.t4 }}>info@xhibitur.com</span>
          <span style={{ fontSize:11,color:C.t4 }}>Eligibility: 13+</span>
        </div>
        {footerLegal && <LegalModal type={footerLegal} onClose={()=>setFooterLegal(null)}/>}
      </footer>
    </div>
  );
}
const FAQ = [
  { q:"What happens after the 14-day trial?", a:"Your account converts to $49.99/month. We send a reminder 3 days before — you're never surprised. Cancel any time before then and you won't be charged a penny." },
  { q:"Do I need a credit card to start?", a:"No. Start with just your email. We only ask for payment details when your trial ends." },
  { q:"Is there a contract or commitment?", a:"None. Month-to-month, cancel any time from your account settings. No cancellation fees, no questions asked." },
  { q:"What does the annual plan cost?", a:"$490.99/year — that's 2 months free compared to paying monthly. Your savings of $108.89 shows up immediately." },
  { q:"Can I use this for multiple locations?", a:"Yes. One account covers all your locations. Create a separate Smart QR and Rewards program per location — all under one $49.99/month subscription." },
  { q:"What if I need help setting up?", a:"Email info@xhibitur.com and we'll get you live within 24 hours. We also offer a $149 white-glove setup where we configure everything for you." },
  { q:"How does the win-back rule work?", a:"You set a threshold — say 60 days. Any loyalty member who hasn't visited in that time automatically receives a custom offer you define. It runs silently in the background with zero effort from you." },
  { q:"What are the 10 smart rule types?", a:"Device, Time of day, Day of week, Weather, Language, Location, Scan count, Customer loyalty status, Event stage, and Inventory level. Mix and match to create any routing logic you need." },
];

function PricingPage() {
  const { user } = useAuth(); const { nav } = useNav();
  const w=useW(); const mob=w<640;
  const [ann,setAnn] = useState(false);
  const [legalModal,setLegalModal] = useState(null);
  const [loading,setLoading] = useState(false);
  const [err,setErr] = useState("");
  const price = ann ? 40.99 : 49.99;
  const px = mob?18:28;
  const startCheckout = async () => {
    if (!user) { nav("signup"); return; }
    if (user.plan === "pro") { nav("dashboard"); return; }
    setLoading(true); setErr("");
    try {
      const res = await fetch("/.netlify/functions/create-checkout", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ priceId:ann?"price_1TSjbIId1xxQI6ctdhI42SiU":"price_1TSjbIId1xxQI6cthyjPZG9f", email:user.email }) });
      const data = await res.json();
      if (data.url) { window.location.href = data.url; }
      else { setErr("Something went wrong. Please try again or email info@xhibitur.com"); }
    } catch(e) { setErr("Something went wrong. Please try again or email info@xhibitur.com"); }
    finally { setLoading(false); }
  };
  return (
    <div style={{ minHeight:"100vh",background:C.bg }}>
      <TopNav/>
      <div style={{ maxWidth:1000,margin:"0 auto",padding:`clamp(40px,6vw,80px) ${px}px` }}>
        <div style={{ textAlign:"center",marginBottom:48 }}>
          <Tag color={C.vi}>Simple pricing</Tag>
          <h1 style={{ fontSize:`clamp(30px,5vw,56px)`,fontWeight:900,letterSpacing:"-.05em",color:C.t1,marginBottom:14,marginTop:16,lineHeight:1.05 }}>One plan.<br/>Everything included.</h1>
          <p style={{ color:C.t4,fontSize:mob?15:17,maxWidth:460,margin:"0 auto 28px",lineHeight:1.65 }}>No tiers. No feature locks. No surprises. Everything your business needs for one flat price.</p>
          <div style={{ display:"inline-flex",background:C.bg2,border:`1px solid ${C.b2}`,borderRadius:99,padding:4 }}>
            {[["Monthly",false],["Annual (2 months free)",true]].map(([lb,v])=>(
              <button key={lb} onClick={()=>setAnn(v)} style={{ padding:mob?"8px 14px":"8px 22px",borderRadius:99,border:"none",background:ann===v?C.vi:"transparent",color:ann===v?"#fff":C.t4,fontSize:mob?12:13,fontWeight:600,cursor:"pointer",transition:"all .2s",minHeight:40 }}>{lb}</button>
            ))}
          </div>
        </div>
        <div style={{ ...card(true),border:`1px solid ${C.vi}50`,boxShadow:`0 0 80px ${C.viGlo}`,borderRadius:20,overflow:"hidden",marginBottom:56 }}>
          <div style={{ background:`linear-gradient(135deg,${C.bg3},${C.bg4})`,padding:mob?"32px 24px":"52px 64px",textAlign:"center",borderBottom:`1px solid ${C.b2}` }}>
            <div style={{ fontSize:11,fontWeight:700,color:C.vi,letterSpacing:".1em",marginBottom:16 }}>PRO PLAN — EVERYTHING INCLUDED</div>
            <div style={{ display:"flex",alignItems:"flex-end",justifyContent:"center",gap:6,marginBottom:6 }}>
              <span style={{ fontSize:mob?68:96,fontWeight:900,letterSpacing:"-.05em",color:C.t1,lineHeight:1 }}>${price}</span>
              <div style={{ paddingBottom:14,textAlign:"left" }}>
                <div style={{ fontSize:17,color:C.t3,fontWeight:400 }}>/month</div>
                {ann && <div style={{ fontSize:12,color:C.vi,fontWeight:600 }}>Save $108.89/yr</div>}
              </div>
            </div>
            {ann ? <div style={{ fontSize:14,color:C.t4,marginBottom:32 }}>Billed as $490.99/year</div> : <div style={{ fontSize:14,color:C.t4,marginBottom:32 }}>or $490.99/year — 2 months free</div>}
            {err && <div style={{ background:C.err+"15",border:`1px solid ${C.err}30`,borderRadius:8,padding:"10px 14px",color:C.err,fontSize:13,marginBottom:16,maxWidth:400,margin:"0 auto 16px" }}>{err}</div>}
            <button onClick={startCheckout} disabled={loading} style={{ ...btnP(C.vi,mob),fontSize:mob?15:17,padding:mob?"14px 28px":"16px 52px",boxShadow:`0 0 40px ${C.viGlo}`,maxWidth:400,opacity:loading?.7:1 }}>
              {loading?"Redirecting to checkout…":user?.plan==="pro"?"Go to dashboard →":"Start 14-day free trial"}
            </button>
            <div style={{ marginTop:14,fontSize:13,color:C.t4 }}>No credit card required · Cancel any time</div>
          </div>
          <div style={{ borderTop:`1px solid ${C.b2}`,padding:mob?"24px 20px":"36px 64px",background:C.bg3,textAlign:"center" }}>
            <div style={{ fontSize:mob?18:22,fontWeight:800,color:C.t1,marginBottom:8,letterSpacing:"-.02em" }}>One customer brought back pays for the whole month.</div>
            <div style={{ fontSize:14,color:C.t4,marginBottom:24,maxWidth:500,margin:"0 auto 24px",lineHeight:1.65 }}>The win-back rule generates more than $49.99 in recovered revenue for most businesses within their first 30 days.</div>
            <button onClick={startCheckout} disabled={loading} style={{ ...btnP(C.vi,mob),fontSize:15,padding:"13px 32px",maxWidth:340,opacity:loading?.7:1 }}>
              {loading?"Redirecting…":"Start free trial — no card needed"}
            </button>
          </div>
        </div>
        <div style={{ maxWidth:680,margin:"0 auto" }}>
          <h2 style={{ fontSize:mob?22:30,fontWeight:800,color:C.t1,letterSpacing:"-.03em",marginBottom:28,textAlign:"center" }}>Common questions</h2>
          {FAQ.map((f,i)=>(
            <div key={i} style={{ borderBottom:`1px solid ${C.b1}`,padding:"20px 0" }}>
              <div style={{ fontSize:mob?14:15,fontWeight:700,color:C.t1,marginBottom:8 }}>{f.q}</div>
              <div style={{ fontSize:mob?13:14,color:C.t4,lineHeight:1.72 }}>{f.a}</div>
            </div>
          ))}
          <div style={{ marginTop:36,padding:mob?"20px":"28px 32px",...card(),border:`1px solid ${C.b2}`,textAlign:"center" }}>
            <div style={{ fontSize:15,fontWeight:700,color:C.t1,marginBottom:6 }}>Still have questions?</div>
            <div style={{ fontSize:13,color:C.t4,marginBottom:16 }}>We're real people and we respond fast.</div>
            <a href="mailto:info@xhibitur.com" style={{ ...btnP(),fontSize:13,textDecoration:"none" }}>Email info@xhibitur.com</a>
          </div>
        </div>
      </div>
      <footer style={{ background:C.bg,borderTop:`1px solid ${C.b1}`,padding:`20px ${px}px`,marginTop:56 }}>
        <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:10,marginBottom:10 }}>
          <Wordmark sm/><span style={{ color:C.t4,fontSize:11 }}>© 2026 Xhibitur LLC. All rights reserved.</span>
        </div>
        <div style={{ display:"flex",gap:16,flexWrap:"wrap",borderTop:`1px solid ${C.b1}`,paddingTop:10 }}>
          <span onClick={()=>setLegalModal("privacy")} style={{ fontSize:11,color:C.t4,cursor:"pointer",textDecoration:"underline" }}>Privacy Policy</span>
          <span onClick={()=>setLegalModal("terms")} style={{ fontSize:11,color:C.t4,cursor:"pointer",textDecoration:"underline" }}>Terms of Use</span>
          <span style={{ fontSize:11,color:C.t4 }}>info@xhibitur.com</span>
          <span style={{ fontSize:11,color:C.t4 }}>Eligibility: 13+</span>
        </div>
        {legalModal && <LegalModal type={legalModal} onClose={()=>setLegalModal(null)}/>}
      </footer>
    </div>
  );
}

function DashHome() {
  const { user } = useAuth(); const { nav } = useNav();
  const w=useW(); const mob=w<640;
  const hr = new Date().getHours();
  const greet = hr<12?"Good morning":hr<17?"Good afternoon":"Good evening";
  const isTrial = user?.plan==="trial";
  const [stats,setStats] = useState({ members:0, redemptions:0, scans:0,
    bands:{active:0,cooling:0,risk:0,lapsed:0}, winback:{sent:0,returned:0,recovered:0}, avgCheck:0, people:[] });
  const [loading,setLoading] = useState(true);

  useEffect(()=>{
    if (!user?.email) return;
    fetch("/.netlify/functions/analytics-data", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ userEmail:user.email }) })
      .then(r=>r.json()).then(d=>{ if(!d.error) setStats(d); }).finally(()=>setLoading(false));
  },[user?.email]);

  return (
    <DashShell>
      <PgHead title={`${greet}, ${user?.name?.split(" ")[0]||"there"} 👋`} sub="Your Xhibitur Rewards overview."/>
      {isTrial && (
        <div style={{ ...card(),padding:"16px 18px",marginBottom:18,display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,flexWrap:"wrap",border:`1px solid ${C.vi}30`,background:C.viDim }}>
          <div>
            <div style={{ fontWeight:700,color:C.t1,fontSize:14,marginBottom:2 }}>🎉 You're on your free trial — all features unlocked</div>
            <div style={{ color:C.t4,fontSize:13 }}>$49.99/month after your 14-day trial. No surprises. Cancel any time.</div>
          </div>
          <button onClick={()=>nav("pricing")} style={{ ...btnP(),fontSize:13,padding:"9px 18px",width:mob?"100%":"auto" }}>Activate plan →</button>
        </div>
      )}
      {/* Recovered revenue: the number the whole product is judged on. */}
      {(() => {
        const wb = stats.winback || { sent:0,returned:0,recovered:0 };
        const bd = stats.bands || { active:0,cooling:0,risk:0,lapsed:0 };
        const avg = Number(stats.avgCheck)||0;
        const atRisk = (bd.risk||0) + (bd.lapsed||0);
        const rate = wb.sent>0 ? Math.round((wb.returned/wb.sent)*100) : 0;
        return (
          <div onClick={()=>nav("dashboard/analytics")} style={{ ...card(),padding:mob?18:22,marginBottom:14,cursor:"pointer",
                        border:`1px solid ${C.vi}33`,background:`linear-gradient(135deg, ${C.viDim} 0%, ${C.bg2} 70%)` }}>
            <div style={{ fontSize:11,color:C.t4,textTransform:"uppercase",letterSpacing:".08em",fontWeight:700,marginBottom:8 }}>
              Revenue recovered by win-back
            </div>
            {loading ? (
              <div style={{ fontSize:mob?30:38,fontWeight:900,color:C.t4,lineHeight:1 }}>–</div>
            ) : avg<=0 ? (
              <>
                <div style={{ fontSize:mob?20:24,fontWeight:800,color:C.t2,letterSpacing:"-.02em",lineHeight:1.25 }}>
                  Add your average check to start tracking this
                </div>
                <div style={{ fontSize:13,color:C.t4,marginTop:8 }}>Takes one field in Analytics →</div>
              </>
            ) : (
              <>
                <div style={{ fontSize:mob?34:44,fontWeight:900,color:C.vi,letterSpacing:"-.035em",lineHeight:1 }}>
                  ${Math.round(wb.recovered).toLocaleString()}
                </div>
                <div style={{ fontSize:13,color:C.t3,marginTop:9 }}>
                  {wb.returned} of {wb.sent} came back after a win-back email · {rate}% return rate
                </div>
              </>
            )}
            {!loading && atRisk>0 && (
              <div style={{ fontSize:12.5,color:"#f97316",marginTop:12,fontWeight:700 }}>
                ⚠ {atRisk} customer{atRisk===1?"":"s"} haven't been in for 30+ days
              </div>
            )}
          </div>
        );
      })()}
      <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:16 }}>
        <Stat icon="▦" label="Check-In Visits" value={loading?"–":stats.scans.toLocaleString()} accent={C.vi}/>
        <Stat icon="◆" label="Redeemed" value={loading?"–":stats.redemptions.toLocaleString()} accent={C.fu}/>
        <Stat icon="👥" label="Known Customers" value={loading?"–":(stats.people?stats.people.length:stats.members).toLocaleString()} accent={C.em}/>
        <Stat icon="⚠" label="At Risk" value={loading?"–":(((stats.bands||{}).risk||0)+((stats.bands||{}).lapsed||0)).toLocaleString()} accent="#f97316"/>
      </div>
      <div style={{ ...card(),padding:mob?16:20,marginBottom:14 }}>
        <div style={{ fontSize:13,fontWeight:700,color:C.t2,marginBottom:14 }}>Quick actions</div>
        <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:10 }}>
          {[
            { icon:"qr",        lbl:"New Smart QR",   desc:"Dynamic routing",     to:"dashboard/qr",        col:C.vi },
            { icon:"rewards",   lbl:"New Rewards",    desc:"Points & stamps",     to:"dashboard/rewards",   col:C.fu },
            { icon:"customers", lbl:"Customers",      desc:"Who's slipping away", to:"dashboard/analytics", col:C.em },
            { icon:"sticker",   lbl:"Order Stickers", desc:"Co-branded vinyl",    to:"dashboard/stickers",  col:C.am },
          ].map(a=>(
            <div key={a.to} onClick={()=>nav(a.to)} style={{ display:"flex",alignItems:"flex-start",gap:10,padding:mob?12:14,background:C.bg3,border:`1px solid ${C.b1}`,borderRadius:10,cursor:"pointer",borderLeft:`2px solid ${a.col}`,minHeight:56,transition:"background .12s" }}
              onMouseEnter={e=>e.currentTarget.style.background=a.col+"10"}
              onMouseLeave={e=>e.currentTarget.style.background=C.bg3}>
              <span style={{ color:a.col,marginTop:1 }}><Ico name={a.icon} size={18}/></span>
              <div><div style={{ fontSize:mob?12:13,fontWeight:600,color:C.t1 }}>{a.lbl}</div><div style={{ fontSize:11,color:C.t4 }}>{a.desc}</div></div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ ...card(),padding:mob?16:20 }}>
        <div style={{ fontSize:13,fontWeight:700,color:C.t2,marginBottom:14 }}>Recent activity</div>
        {(() => {
          const recent = (stats.people||[])
            .filter(p=>p.lastVisit)
            .sort((a,b)=> new Date(b.lastVisit) - new Date(a.lastVisit))
            .slice(0,6);
          if (loading) return <div style={{ fontSize:13,color:C.t4,textAlign:"center",padding:"24px 0" }}>Loading…</div>;
          if (recent.length===0) return <div style={{ fontSize:13,color:C.t4,textAlign:"center",padding:"24px 0" }}>No activity yet. Check-ins will appear here as customers scan your QR codes.</div>;
          return (
            <div style={{ display:"flex",flexDirection:"column",gap:7 }}>
              {recent.map(p=>{
                const col = p.band==="active"?"#10b981":p.band==="cooling"?"#eab308":p.band==="risk"?"#f97316":"#ef4444";
                const ago = p.days==null?"—":p.days===0?"today":p.days===1?"yesterday":`${p.days} days ago`;
                return (
                  <div key={p.email+p.slug} style={{ display:"flex",alignItems:"center",gap:10,padding:"10px 12px",
                                background:C.bg3,border:`1px solid ${C.b2}`,borderRadius:9,borderLeft:`2px solid ${col}` }}>
                    <div style={{ minWidth:0,flex:1 }}>
                      <div style={{ fontSize:13,fontWeight:600,color:C.t1,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis" }}>{p.email}</div>
                      <div style={{ fontSize:11,color:C.t4 }}>{p.location} · {p.visits} visit{p.visits===1?"":"s"}</div>
                    </div>
                    <div style={{ fontSize:11,color:C.t4,flexShrink:0 }}>{ago}</div>
                  </div>
                );
              })}
            </div>
          );
        })()}
      </div>
    </DashShell>
  );
}

const RT=[{id:"device",lb:"Device",icon:"📱",col:C.vi},{id:"time",lb:"Time",icon:"🕐",col:C.am},{id:"day",lb:"Day",icon:"📅",col:C.em},{id:"weather",lb:"Weather",icon:"🌤",col:C.cy},{id:"language",lb:"Language",icon:"🌐",col:C.fu},{id:"location",lb:"Location",icon:"📍",col:C.ro},{id:"scan_count",lb:"Scan Count",icon:"🔢",col:C.am},{id:"loyalty",lb:"Customer",icon:"⭐",col:C.vi},{id:"event",lb:"Event",icon:"🎪",col:C.cy},{id:"inventory",lb:"Inventory",icon:"📦",col:C.em}];
const RO={device:["iPhone / iOS","Android","Desktop / PC","Tablet"],day:["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday","Weekdays","Weekends"],weather:["Sunny / Clear","Rainy","Snowing","Hot (85°F+)","Cold (50°F-)"],language:["English","Spanish","French","Mandarin","Arabic","Portuguese","German","Japanese"],location:["United States","United Kingdom","Canada","Europe (EU)","Latin America","Asia Pacific"],scan_count:["First scan ever","First 50 scans","First 100 scans","Every 10th scan","After 500 scans"],loyalty:["New visitor","Returning visitor","Loyalty member","VIP / Premium","Inactive (60+ days)"],event:["Before event","Day of event","During event","After event","Event cancelled"],inventory:["In stock","Low stock (< 10)","Out of stock","Back in stock","Discontinued"]};
const gid=()=>Math.random().toString(36).slice(2,9);
const mkR=(t="device")=>({id:gid(),type:t,cond:RO[t]?.[0]||"",tf:"09:00",tt:"17:00"});
const mkD=()=>({id:gid(),label:"",url:"",rules:[mkR()]});
const PILOTS={restaurant:[{label:"Lunch",url:"",rules:[{...mkR("time"),tf:"11:00",tt:"14:30"}]},{label:"Dinner",url:"",rules:[{...mkR("time"),tf:"17:00",tt:"22:00"}]},{label:"Brunch",url:"",rules:[{...mkR("day"),cond:"Weekends"}]}],app:[{label:"iOS",url:"",rules:[{...mkR("device"),cond:"iPhone / iOS"}]},{label:"Android",url:"",rules:[{...mkR("device"),cond:"Android"}]},{label:"Desktop",url:"",rules:[{...mkR("device"),cond:"Desktop / PC"}]}],event:[{label:"Tickets",url:"",rules:[{...mkR("event"),cond:"Before event"}]},{label:"Day-Of",url:"",rules:[{...mkR("event"),cond:"Day of event"}]},{label:"Live",url:"",rules:[{...mkR("event"),cond:"During event"}]},{label:"Recap",url:"",rules:[{...mkR("event"),cond:"After event"}]}]};

// Shrinks an uploaded image to a small square JPEG data URL.
// Keeps the payload around 10-20KB so it fits comfortably in a function POST.
const LOGO_PX = 256;
function shrinkImage(file, cb, onErr) {
  if (!file) return;
  if (!/^image\//.test(file.type)) { onErr && onErr("That file isn't an image."); return; }
  if (file.size > 10*1024*1024) { onErr && onErr("Image is too large. Use one under 10MB."); return; }
  const reader = new FileReader();
  reader.onerror = () => onErr && onErr("Couldn't read that file.");
  reader.onload = ev => {
    const img = new Image();
    img.onerror = () => onErr && onErr("Couldn't read that image.");
    img.onload = () => {
      try {
        // Center-crop to a square, then scale down.
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side)/2, sy = (img.height - side)/2;
        const cv = document.createElement("canvas");
        cv.width = LOGO_PX; cv.height = LOGO_PX;
        const ctx = cv.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0,0,LOGO_PX,LOGO_PX);
        ctx.drawImage(img, sx, sy, side, side, 0, 0, LOGO_PX, LOGO_PX);
        cb(cv.toDataURL("image/jpeg", 0.82));
      } catch (e) { onErr && onErr("Couldn't process that image."); }
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
}

function QRModal({ init, onSave, onClose, programs=[] }) {
  const [name,setName]=useState(init?.name||"");
  const [dests,setDests]=useState(init?.destinations||[mkD()]);
  const [fb,setFb]=useState(init?.fallback||"");
  const [fg,setFg]=useState(init?.fg||C.t1);
  const [tab,setTab]=useState("build");
  const [png,setPng]=useState(null);
  const [saving,setSaving]=useState(false);
  const [linkedProgram,setLinkedProgram]=useState(init?.linkedProgram||"");
  const [promoTitle,setPromoTitle]=useState(init?.promoTitle||"");
  const [promoDesc,setPromoDesc]=useState(init?.promoDesc||"");
  const [promoButtonText,setPromoButtonText]=useState(init?.promoButtonText||"");
  const [promoButtonLink,setPromoButtonLink]=useState(init?.promoButtonLink||"");
  const [logoImage,setLogoImage]=useState(init?.logoImage||"");
  const [logoErr,setLogoErr]=useState("");
  const [loadingExtras,setLoadingExtras]=useState(false);
  const w=useW(); const mob=w<640;

  // The logo, promo copy and tier link live in Cloudflare KV, not in the
  // qr_codes table the dashboard list is built from. Pull them back in when
  // editing an existing code so the form shows what's actually live.
  useEffect(()=>{
    if (!init?.name) return;
    const s = init.name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,50);
    if (!s) return;
    let cancelled = false;
    setLoadingExtras(true);
    fetch(`/.netlify/functions/get-qr-rules?slug=${s}`)
      .then(r=>r.json())
      .then(d=>{
        if (cancelled || !d) return;
        if (d.logoImage) setLogoImage(d.logoImage);
        if (d.promoTitle) setPromoTitle(d.promoTitle);
        if (d.promoDesc) setPromoDesc(d.promoDesc);
        if (d.promoButtonText) setPromoButtonText(d.promoButtonText);
        if (d.promoButtonLink) setPromoButtonLink(d.promoButtonLink);
      })
      .catch(()=>{})
      .finally(()=>{ if(!cancelled) setLoadingExtras(false); });
    return ()=>{ cancelled = true; };
  },[init?.id]);
  const upd=(id,u)=>setDests(d=>d.map(x=>x.id===id?u:x));
  const rem=id=>setDests(d=>d.filter(x=>x.id!==id));
  const si={...inp,fontSize:14,padding:"11px 13px",background:C.bg3,border:`1px solid ${C.b2}`};

  const handleSave = async () => {
    if (!name) return;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,50);
    const autoUrl = `https://${slug}.qr.xhibitur.com`;
    const autoFallback = fb || `https://rewards.xhibitur.com/#/checkin/${slug}`;
    const prog = programs.find(p=>p.id===linkedProgram);
    let rewardSettings = { goal:10, reward:"Free item", programName:"", tiers:null };
    if (prog && prog.type === "tiers") {
      // Sort by stamp count so the check-in page can trust the order.
      const tiers = [...(prog.cfg?.tiers||[])]
        .filter(t=>t && t.stamps>0 && t.reward)
        .sort((a,b)=>a.stamps-b.stamps);
      const top = tiers[tiers.length-1];
      rewardSettings = {
        goal: top?.stamps || 10,
        reward: top?.reward || "Free item",
        programName: prog.name,
        tiers: tiers.length ? tiers : null,
      };
    } else if (prog) {
      rewardSettings = { goal:prog.cfg?.stampsRequired||10, reward:prog.cfg?.reward||"Free item", programName:prog.name, tiers:null };
    }
    setSaving(true);
    try {
      await fetch("/.netlify/functions/save-qr-rules", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ slug, name, destinations:dests, fallback:autoFallback, rewardGoal:rewardSettings.goal, rewardName:rewardSettings.reward, programName:rewardSettings.programName, tiers:rewardSettings.tiers, promoTitle, promoDesc, promoButtonText, promoButtonLink, logoImage }) });
    } catch(e) { console.error("KV save failed:", e); }
    setSaving(false);
    onSave({ id:init?.id||gid(), name, workerUrl:autoUrl, destinations:dests, fallback:autoFallback, fg, linkedProgram });
  };

  return (
    <div style={{ position:"fixed",inset:0,zIndex:500,background:"rgba(0,0,0,.85)",backdropFilter:"blur(8px)",display:"flex",alignItems:mob?"flex-end":"center",justifyContent:"center",padding:mob?0:20 }}>
      <div style={{ background:C.bg2,border:`1px solid ${C.b2}`,borderRadius:mob?"20px 20px 0 0":18,width:"100%",maxWidth:mob?undefined:680,maxHeight:mob?"92vh":"90vh",overflow:"hidden",display:"flex",flexDirection:"column",boxShadow:"0 32px 80px rgba(0,0,0,.8)",animation:mob?"sheetUp .3s ease":"fadeUp .2s ease" }}>
        <div style={{ padding:"16px 18px",background:C.bg3,borderBottom:`1px solid ${C.b1}`,display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:8,flexShrink:0 }}>
          <span style={{ color:C.t1,fontWeight:700,fontSize:15 }}>{init?"Edit Smart QR":"New Smart QR"}</span>
          <div style={{ display:"flex",gap:4 }}>
            {["build","preview"].map(t=><button key={t} onClick={()=>setTab(t)} style={{ padding:"7px 12px",borderRadius:8,border:"none",background:tab===t?C.vi:"transparent",color:tab===t?"#fff":C.t4,fontSize:12,fontWeight:600,cursor:"pointer",minHeight:36 }}>{t==="build"?"✏ Build":"👁 Preview"}</button>)}
            <button onClick={onClose} style={{ background:C.bg4,border:`1px solid ${C.b3}`,color:C.t4,width:36,height:36,borderRadius:"50%",fontSize:18,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",marginLeft:4 }}>×</button>
          </div>
        </div>
        <div style={{ flex:1,overflowY:"auto",padding:mob?16:20,WebkitOverflowScrolling:"touch" }}>
          {tab==="build" && (
            <div style={{ display:"flex",flexDirection:"column",gap:16 }}>
              <div>
                <label style={lbl}>Campaign name</label>
                <input value={name} onChange={e=>{ setName(e.target.value); const slug=e.target.value.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,50); if(slug&&!fb) setFb(`https://rewards.xhibitur.com/#/checkin/${slug}`); }} placeholder="e.g. Harlem Cafe Loyalty" style={si} onFocus={e=>e.target.style.borderColor=C.vi} onBlur={e=>e.target.style.borderColor=C.b2}/>
                {name && <div style={{ fontSize:11,color:C.t4,marginTop:6 }}>Your QR URL will be: <span style={{ color:C.vi,fontFamily:"DM Mono,monospace" }}>https://{name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,50)}.qr.xhibitur.com</span></div>}
              </div>
              <div style={{ background:C.em+"0c",border:`1px solid ${C.em}22`,borderRadius:10,padding:"10px 14px" }}>
                <div style={{ fontSize:12,color:C.em,fontWeight:600,marginBottom:2 }}>✓ Automatic setup</div>
                <div style={{ fontSize:12,color:C.t4 }}>Your QR code URL is assigned automatically when you save. No technical setup required.</div>
              </div>

              <div style={{ background:C.vi+"0c",border:`1px solid ${C.vi}22`,borderRadius:10,padding:"14px",marginBottom:16 }}>
                <div style={{ fontSize:12,fontWeight:700,color:C.vi,marginBottom:10 }}>BUSINESS LOGO (OPTIONAL){loadingExtras && <span style={{fontWeight:500,color:C.t4,marginLeft:8}}>loading…</span>}</div>
                <div style={{ display:"flex",gap:14,alignItems:"center",flexWrap:"wrap" }}>
                  <div style={{ width:64,height:64,borderRadius:12,background:C.vi,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,overflow:"hidden",border:`1px solid ${C.b2}` }}>
                    {logoImage
                      ? <img src={logoImage} alt="" style={{width:"100%",height:"100%",objectFit:"cover",display:"block"}}/>
                      : <span style={{fontSize:22,fontWeight:900,color:"#000"}}>{(name||"XB").split(" ").map(x=>x[0]).join("").slice(0,2).toUpperCase()}</span>}
                  </div>
                  <div style={{ flex:1,minWidth:180 }}>
                    <label style={{...btnG(),fontSize:12,padding:"8px 14px",display:"inline-block",cursor:"pointer"}}>
                      {logoImage ? "Replace image" : "Choose image"}
                      <input type="file" accept="image/png,image/jpeg,image/webp" style={{display:"none"}}
                        onChange={e=>{
                          const f=e.target.files && e.target.files[0];
                          e.target.value="";
                          setLogoErr("");
                          shrinkImage(f, url=>setLogoImage(url), msg=>setLogoErr(msg));
                        }}/>
                    </label>
                    {logoImage && <button onClick={()=>{setLogoImage("");setLogoErr("");}} style={{...btnG(),fontSize:12,padding:"8px 14px",marginLeft:8}}>Remove</button>}
                    <div style={{fontSize:11,color:C.t4,marginTop:8,lineHeight:1.5}}>
                      Square PNG or JPG. Resized automatically — anything 256px or larger is fine.
                    </div>
                    {logoErr && <div style={{fontSize:11,color:C.err,marginTop:6}}>{logoErr}</div>}
                  </div>
                </div>
              </div>
              <div style={{ background:C.vi+"0c",border:`1px solid ${C.vi}22`,borderRadius:10,padding:"14px",marginBottom:16 }}>
                <div style={{ fontSize:12,fontWeight:700,color:C.vi,marginBottom:10 }}>📢 OPTIONAL PROMOTIONAL SECTION</div>
                <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
                  <div>
                    <label style={lbl}>Section title (e.g. "TODAY'S SPECIAL")</label>
                    <input value={promoTitle} onChange={e=>setPromoTitle(e.target.value)} placeholder="Leave blank to hide this section" style={si} onFocus={e=>e.target.style.borderColor=C.vi} onBlur={e=>e.target.style.borderColor=C.b2}/>
                  </div>
                  <div>
                    <label style={lbl}>Description</label>
                    <input value={promoDesc} onChange={e=>setPromoDesc(e.target.value)} placeholder="Tell them what's special" style={si} onFocus={e=>e.target.style.borderColor=C.vi} onBlur={e=>e.target.style.borderColor=C.b2}/>
                  </div>
                  <div>
                    <label style={lbl}>Button text (optional)</label>
                    <input value={promoButtonText} onChange={e=>setPromoButtonText(e.target.value)} placeholder="e.g. VIEW MENU, BOOK NOW, LEARN MORE" style={si} onFocus={e=>e.target.style.borderColor=C.vi} onBlur={e=>e.target.style.borderColor=C.b2}/>
                  </div>
                  <div>
                    <label style={lbl}>Button link (optional)</label>
                    <input value={promoButtonLink} onChange={e=>setPromoButtonLink(e.target.value)} placeholder="https://..." style={si} onFocus={e=>e.target.style.borderColor=C.vi} onBlur={e=>e.target.style.borderColor=C.b2}/>
                  </div>
                </div>
              </div>
              <div>
                <label style={lbl}>Link to rewards program</label>
                <select value={linkedProgram} onChange={e=>setLinkedProgram(e.target.value)} style={{ ...si,width:"100%",color:linkedProgram?C.t1:C.t4 }}>
                  <option value="">— No program linked (default: 10 stamps, Free item) —</option>
                  {programs.filter(p=>p.type==="stamps"||p.type==="tiers").map(p=>{
                    const top = p.type==="tiers" ? (p.cfg?.tiers||[])[(p.cfg?.tiers||[]).length-1] : null;
                    const label = p.type==="tiers"
                      ? `${p.name} — ${(p.cfg?.tiers||[]).length} tiers → ${top?.reward||"reward"}`
                      : `${p.name} — ${p.cfg?.stampsRequired} stamps → ${p.cfg?.reward}`;
                    return <option key={p.id} value={p.id}>{label}</option>;
                  })}
                </select>
              </div>
              <div>
                <label style={lbl}>Quick-start templates</label>
                <div style={{ display:"flex",gap:8,flexWrap:"wrap" }}>
                  {[{k:"restaurant",l:"🍕 Restaurant"},{k:"app",l:"📲 App"},{k:"event",l:"🎪 Event"}].map(p=><button key={p.k} onClick={()=>setDests((PILOTS[p.k]||[]).map(t=>({...mkD(),...t,id:gid()})))} style={{ ...btnG(),padding:"9px 14px",fontSize:13 }}>{p.l}</button>)}
                </div>
              </div>
              <div>
                <div style={{ display:"flex",justifyContent:"space-between",marginBottom:10 }}><label style={{ ...lbl,margin:0 }}>Smart destinations</label><span style={{ fontSize:11,color:C.t4 }}>First match wins</span></div>
                {dests.map((d,i)=>(
                  <div key={d.id} style={{ border:`1px solid ${C.b2}`,borderRadius:12,overflow:"hidden",marginBottom:12 }}>
                    <div style={{ background:C.bg4,padding:"10px 14px",display:"flex",alignItems:"center",gap:10,borderBottom:`1px solid ${C.b1}` }}>
                      <div style={{ width:22,height:22,borderRadius:"50%",background:C.vi,color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,flexShrink:0 }}>{i+1}</div>
                      <input value={d.label} onChange={e=>upd(d.id,{...d,label:e.target.value})} placeholder={`Destination ${i+1}`} style={{ flex:1,border:"none",background:"transparent",fontSize:14,fontWeight:600,outline:"none",color:C.t1,minHeight:36 }}/>
                      {dests.length>1 && <button onClick={()=>rem(d.id)} style={{ background:"none",border:"none",color:C.t4,fontSize:22,cursor:"pointer",minWidth:36,minHeight:36,display:"flex",alignItems:"center",justifyContent:"center" }}>×</button>}
                    </div>
                    <div style={{ padding:14,background:C.bg2,display:"flex",flexDirection:"column",gap:10 }}>
                      <input value={d.url} onChange={e=>upd(d.id,{...d,url:e.target.value})} onBlur={e=>{ let v=e.target.value.trim(); if(v&&!v.startsWith("http")) upd(d.id,{...d,url:"https://"+v}); e.target.style.borderColor=C.b2; }} placeholder="https://destination-url.com" style={si} onFocus={e=>e.target.style.borderColor=C.vi}/>
                      {d.rules.map(r=>{
                        const rt=RT.find(x=>x.id===r.type);
                        return (
                          <div key={r.id} style={{ background:C.bg3,borderRadius:8,padding:"10px 12px",borderLeft:`2px solid ${rt?.col||C.vi}`,display:"flex",flexDirection:mob?"column":"row",gap:8,flexWrap:"wrap" }}>
                            <select value={r.type} onChange={e=>upd(d.id,{...d,rules:d.rules.map(x=>x.id===r.id?{...r,type:e.target.value,cond:RO[e.target.value]?.[0]||""}:x)})} style={{...si,width:mob?"100%":"auto",fontSize:13,padding:"9px 11px"}}>{RT.map(rt=><option key={rt.id} value={rt.id}>{rt.icon} {rt.lb}</option>)}</select>
                            {r.type==="time"
                              ?<div style={{ display:"flex",gap:8,flex:1,alignItems:"center",flexWrap:"wrap" }}>
                                  <input type="time" value={r.tf} onChange={e=>upd(d.id,{...d,rules:d.rules.map(x=>x.id===r.id?{...r,tf:e.target.value}:x)})} style={{...si,flex:1,fontSize:13,padding:"9px 11px"}}/>
                                  <span style={{color:C.t4,fontSize:13}}>→</span>
                                  <input type="time" value={r.tt} onChange={e=>upd(d.id,{...d,rules:d.rules.map(x=>x.id===r.id?{...r,tt:e.target.value}:x)})} style={{...si,flex:1,fontSize:13,padding:"9px 11px"}}/>
                                </div>
                              :<select value={r.cond} onChange={e=>upd(d.id,{...d,rules:d.rules.map(x=>x.id===r.id?{...r,cond:e.target.value}:x)})} style={{...si,flex:1,width:mob?"100%":"auto",fontSize:13,padding:"9px 11px"}}>{(RO[r.type]||[]).map(o=><option key={o}>{o}</option>)}</select>
                            }
                            <button onClick={()=>upd(d.id,{...d,rules:d.rules.filter(x=>x.id!==r.id)})} style={{background:"none",border:"none",color:C.t4,fontSize:20,cursor:"pointer",minWidth:36,minHeight:36,display:"flex",alignItems:mob?"flex-end":"center",justifyContent:"center"}}>×</button>
                          </div>
                        );
                      })}
                      <div style={{ display:"flex",gap:6,flexWrap:"wrap" }}>
                        {RT.map(rt=><button key={rt.id} onClick={()=>upd(d.id,{...d,rules:[...d.rules,mkR(rt.id)]})} style={{ background:C.bg4,border:`1px solid ${C.b2}`,borderRadius:99,padding:"5px 11px",fontSize:11,cursor:"pointer",color:C.t4,minHeight:30 }}>+ {rt.icon} {rt.lb}</button>)}
                      </div>
                    </div>
                  </div>
                ))}
                <button onClick={()=>setDests([...dests,mkD()])} style={{ width:"100%",padding:"12px",border:`1px dashed ${C.b3}`,borderRadius:12,background:"transparent",cursor:"pointer",color:C.t4,fontSize:14,minHeight:48 }}>+ Add destination</button>
              </div>
              <div style={{ background:C.am+"0c",border:`1px solid ${C.am}22`,borderRadius:10,padding:14 }}>
                <label style={{ ...lbl,color:C.am }}>Fallback URL — when no rules match</label>
                <input value={fb} onChange={e=>setFb(e.target.value)} onBlur={e=>{ let v=e.target.value.trim(); if(v&&!v.startsWith("http")) setFb("https://"+v); }} placeholder="https://yoursite.com" style={si} onFocus={e=>e.target.style.borderColor=C.am}/>
                <div style={{ fontSize:11,color:C.t4,marginTop:5 }}>If no rules match, customers go here. Leave blank to use your check-in page.</div>
              </div>
              <div>
                <label style={lbl}>QR foreground color</label>
                <div style={{ display:"flex",gap:10,flexWrap:"wrap",alignItems:"center" }}>
                  {[C.t1,C.vi,C.em,C.ro,C.am,C.cy].map(c=><div key={c} onClick={()=>setFg(c)} style={{ width:30,height:30,borderRadius:"50%",background:c,cursor:"pointer",border:`2.5px solid ${fg===c?C.bg2:"transparent"}`,outline:fg===c?`2px solid ${c}`:"none" }}/>)}
                  <input type="color" value={fg} onChange={e=>setFg(e.target.value)} style={{ width:30,height:30,border:"none",borderRadius:"50%",cursor:"pointer",padding:0 }}/>
                </div>
              </div>
            </div>
          )}
          {tab==="preview" && (
            <div style={{ textAlign:"center" }}>
              <div style={{ background:C.bg3,borderRadius:16,padding:"28px 24px",marginBottom:16,border:`1px solid ${C.b2}` }}>
                <div style={{ color:C.t4,fontSize:10,fontWeight:600,letterSpacing:".1em",marginBottom:12 }}>{(name||"SMART QR CODE").toUpperCase()}</div>
                <div style={{ display:"inline-block",background:C.bg3,padding:14,borderRadius:14,border:`1px solid ${C.b2}`,boxShadow:`0 0 40px ${C.viGlo}` }}>
                  <QRBox value={name?`https://${name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,50)}.qr.xhibitur.com`:"https://xhibitur.com"} fg={fg} bg={C.bg3} size={180} onUrl={setPng}/>
                </div>
                <div style={{ color:C.t4,fontSize:11,marginTop:12,wordBreak:"break-all" }}>
                  {name?`https://${name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,50)}.qr.xhibitur.com`:"Enter a campaign name to generate URL"}
                </div>
                {png && <a href={png} download={`${name||"qr"}.png`} style={{ display:"inline-flex",alignItems:"center",gap:6,marginTop:14,...btnP(),textDecoration:"none",fontSize:13 }}>↓ Download QR PNG</a>}
              </div>
              {dests.map((d,i)=>(
                <div key={d.id} style={{ ...card(),padding:12,marginBottom:8,display:"flex",gap:10,textAlign:"left" }}>
                  <div style={{ width:20,height:20,borderRadius:"50%",background:C.vi,color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,fontWeight:700,flexShrink:0 }}>{i+1}</div>
                  <div>
                    <div style={{ fontWeight:600,fontSize:13,color:C.t1,marginBottom:5 }}>{d.label||`Destination ${i+1}`}</div>
                    <div style={{ display:"flex",flexWrap:"wrap",gap:4,marginBottom:4 }}>{d.rules.map(r=>{const rt=RT.find(x=>x.id===r.type);return <Tag key={r.id} color={rt?.col||C.vi}>{rt?.icon} {r.type==="time"?`${r.tf}-${r.tt}`:r.cond}</Tag>;})}</div>
                    <div style={{ fontSize:11,color:C.t4,wordBreak:"break-all" }}>{d.url||"(no URL)"}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div style={{ padding:"14px 18px",borderTop:`1px solid ${C.b1}`,display:"flex",gap:10,background:C.bg3,flexShrink:0 }}>
          <button onClick={onClose} style={{ ...btnG(mob),flex:mob?1:0,padding:"10px 18px",fontSize:14 }}>Cancel</button>
          <button onClick={handleSave} disabled={saving} style={{ ...btnP(C.vi,mob),flex:mob?1:0,padding:"10px 20px",fontSize:14,opacity:saving?.7:1 }}>{saving?"Saving…":init?"Save changes":"Create QR code"}</button>
        </div>
      </div>
    </div>
  );
}

function generatePrintableSign(qr, qrDataUrl, bizName) {
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"/><title>Loyalty Sign</title><style>@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&display=swap');*{box-sizing:border-box;margin:0;padding:0}body{font-family:'Inter',sans-serif;background:#f5f5f5;display:flex;align-items:center;justify-content:center;min-height:100vh;padding:24px}.sign{background:#000;border-radius:24px;padding:48px 40px;width:360px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.3)}.star-row{color:#D4A017;font-size:22px;font-weight:900;margin-bottom:20px}.headline{font-size:28px;font-weight:900;color:#fff;line-height:1.15;margin-bottom:6px}.headline span{color:#D4A017}.subline{font-size:16px;font-weight:600;color:#a3a3a3;margin-bottom:28px;line-height:1.5}.qr-wrap{background:#fff;border-radius:16px;padding:16px;display:inline-block;margin-bottom:28px;box-shadow:0 0 0 4px #D4A017}.qr-wrap img{display:block;width:200px;height:200px}.badge{background:#D4A017;color:#000;font-size:11px;font-weight:800;padding:6px 16px;border-radius:99px;display:inline-block;margin-bottom:20px;text-transform:uppercase}.footer{font-size:11px;color:#525252;line-height:1.6}.footer strong{color:#D4A017}.divider{border:none;border-top:1px solid #1a1a1a;margin:20px 0}.print-note{display:block;margin-top:32px;font-size:12px;color:#888;text-align:center}@media print{body{background:white;padding:0}.sign{box-shadow:none;border:2px solid #D4A017}.print-note{display:none}}</style></head><body><div><div class="sign"><div class="star-row">⭐ SCAN TO JOIN ⭐</div><div class="headline">Our <span>FREE</span> loyalty<br/>rewards program</div><div class="subline">Earn rewards every time you visit.<br/>No app needed.</div><div class="qr-wrap"><img src="${qrDataUrl}" alt="QR Code"/></div><br/><div class="badge">Scan with your phone camera</div><hr class="divider"/><div class="footer"><strong>Powered by Xhibitur Rewards</strong><br/>rewards.xhibitur.com</div></div><span class="print-note">Print this page and display it at your counter, door, or table.<br/>Use Ctrl+P (Windows) or Cmd+P (Mac) to print.</span></div></body></html>`;
  const blob = new Blob([html], { type:"text/html" });
  const url = URL.createObjectURL(blob);
  const win = window.open(url, "_blank");
  if (win) { win.onload = () => { setTimeout(()=>URL.revokeObjectURL(url),5000); }; }
}

function QRCard({ qr, onEdit, onDelete, mob }) {
  const [du,setDu]=useState(null);
  return (
    <div style={{ ...card(),padding:mob?14:18 }}>
      <div style={{ display:"flex",gap:12,alignItems:"flex-start" }}>
        <div style={{ background:C.bg3,borderRadius:8,padding:6,flexShrink:0,border:`1px solid ${C.b2}` }}>
          <QRBox value={qr.workerUrl||"https://xhibitur.com"} fg={qr.fg||C.t1} bg={C.bg3} size={mob?64:76} onUrl={setDu}/>
        </div>
        <div style={{ flex:1,minWidth:0 }}>
          <div style={{ display:"flex",alignItems:"center",gap:7,marginBottom:5,flexWrap:"wrap" }}>
            <span style={{ fontWeight:700,fontSize:mob?14:15,color:C.t1 }}>{qr.name}</span>
            <Tag color={C.ok} dot>Active</Tag>
          </div>
          <div style={{ fontSize:11,color:C.t4,marginBottom:7,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{qr.workerUrl||"QR URL not set"}</div>
          <div style={{ display:"flex",flexWrap:"wrap",gap:4 }}>{qr.destinations?.flatMap(d=>d.rules).slice(0,3).map((r,i)=>{const rt=RT.find(x=>x.id===r.type);return <Tag key={i} color={rt?.col||C.vi}>{rt?.icon} {r.type==="time"?`${r.tf}-${r.tt}`:r.cond}</Tag>;})}</div>
        </div>
      </div>
      <div style={{ display:"flex",gap:8,marginTop:12,paddingTop:12,borderTop:`1px solid ${C.b1}`,flexWrap:"wrap" }}>
        {du && <a href={du} download={`${qr.name||"qr"}.png`} style={{ ...btnP(),flex:mob?1:0,padding:"9px 14px",fontSize:13,textDecoration:"none" }}>↓ QR PNG</a>}
        {du && <button onClick={()=>generatePrintableSign(qr,du,qr.name)} style={{ ...btnP(C.em),flex:mob?1:0,padding:"9px 14px",fontSize:13 }}>🖨 Print Sign</button>}
        <button onClick={()=>onEdit(qr)} style={{ ...btnG(),flex:mob?1:0,padding:"9px 14px",fontSize:13 }}>Edit</button>
        <button onClick={()=>onDelete(qr.id)} style={{ padding:"9px 14px",fontSize:13,background:"none",border:`1px solid ${C.err}28`,color:C.err,borderRadius:10,cursor:"pointer",flex:mob?1:0,minHeight:44 }}>Delete</button>
      </div>
      <div style={{ marginTop:12,background:C.em+"0c",border:`1px solid ${C.em}22`,borderRadius:10,padding:"10px 14px",display:"flex",alignItems:"center",gap:10,flexWrap:"wrap" }}>
        <span style={{ fontSize:18 }}>💡</span>
        <div style={{ flex:1 }}>
          <div style={{ fontSize:12,fontWeight:600,color:C.em,marginBottom:2 }}>Display at your counter today</div>
          <div style={{ fontSize:11,color:C.t4 }}>Tap "Print Sign" to get a ready-to-print loyalty sign. Works at any printer — free.</div>
        </div>
        {du && <button onClick={()=>generatePrintableSign(qr,du,qr.name)} style={{ ...btnP(C.em),padding:"8px 14px",fontSize:12,whiteSpace:"nowrap" }}>Print now →</button>}
      </div>
    </div>
  );
}

const ProgramsCtx = createContext([]);
const usePrograms = () => useContext(ProgramsCtx);

function QRPage() {
  const { user } = useAuth();
  const { nav } = useNav();
  const w=useW(); const mob=w<640;
  const programs = usePrograms();
  const [codes,setCodes] = useState([]);
  const [loading,setLoading] = useState(true);
  const [modal,setModal] = useState(false);
  const [ed,setEd] = useState(null);

  useEffect(()=>{
    if (!user?.email) return;
    fetch("/.netlify/functions/qr-data", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ action:"load", userEmail:user.email }) })
      .then(r=>r.json()).then(d=>{ if(d.codes) setCodes(d.codes); }).finally(()=>setLoading(false));
  },[user?.email]);

  const save = async qr => {
    const updated = ed ? codes.map(x=>x.id===qr.id?qr:x) : [...codes,qr];
    setCodes(updated); setModal(false); setEd(null);
    await fetch("/.netlify/functions/qr-data", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ action:"save", userEmail:user.email, qr }) });
  };

  const remove = async id => {
    setCodes(codes.filter(x=>x.id!==id));
    await fetch("/.netlify/functions/qr-data", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ action:"delete", userEmail:user.email, qrId:id }) });
  };

  return (
    <DashShell>
      <PgHead title="Rewards" sub="What customers earn, and the codes that start it."
        action={<button onClick={()=>setModal(true)} style={{ ...btnP(),fontSize:13,padding:"10px 18px" }}>+ New QR</button>}/>
      <RewardSegs/>
      <div style={{ display:"flex",flexDirection:"column",gap:12 }}>
        {loading
          ? <div style={{ textAlign:"center",padding:"40px 0",color:C.t4 }}>Loading…</div>
          : codes.length===0
            ? <Empty icon="▦" title="No Smart QR codes yet" body="Create your first dynamic QR code." cta={<button onClick={()=>setModal(true)} style={{ ...btnP(),padding:"12px 24px" }}>Create first QR</button>}/>
            : codes.map(qr=>(<QRCard key={qr.id} qr={qr} mob={mob} onEdit={q=>{setEd(q);setModal(true);}} onDelete={remove}/>))
        }
      </div>
      {modal && <QRModal init={ed} onSave={save} programs={programs} onClose={()=>{setModal(false);setEd(null);}}/>}
    </DashShell>
  );
}

const RWD = [
  { id:"stamps",   icon:"🎯", lb:"Stamp Card",    desc:"Scan to earn stamps. Redeem at goal." },
  { id:"tiers",    icon:"👑", lb:"Loyalty Tiers", desc:"Bronze, Silver, Gold — stamp milestones." },
];
const RPAL=[C.am,C.vi,C.cy];

function RwdModal({ init,onSave,onClose }) {
  const [name,setName]=useState(init?.name||"");
  const [type,setType]=useState(init?.type||"stamps");
  const w=useW(); const mob=w<640;
  const si={...inp,fontSize:14,padding:"11px 13px",background:C.bg3,border:`1px solid ${C.b2}`};
  const [sr,setSr]=useState(init?.cfg?.stampsRequired||10);
  const [rw,setRw]=useState(init?.cfg?.reward||"Free item");
  const [wbd,setWbd]=useState(init?.cfg?.winbackDays||60);
  const [wbo,setWbo]=useState(init?.cfg?.winbackOffer||"We miss you — come back for a free visit");
  const [t1stamps,setT1stamps]=useState(init?.cfg?.tiers?.[0]?.stamps||5);
  const [t1reward,setT1reward]=useState(init?.cfg?.tiers?.[0]?.reward||"Free drink upgrade");
  const [t2stamps,setT2stamps]=useState(init?.cfg?.tiers?.[1]?.stamps||15);
  const [t2reward,setT2reward]=useState(init?.cfg?.tiers?.[1]?.reward||"20% off any purchase");
  const [t3stamps,setT3stamps]=useState(init?.cfg?.tiers?.[2]?.stamps||30);
  const [t3reward,setT3reward]=useState(init?.cfg?.tiers?.[2]?.reward||"Free meal or service");
  const [refReward,setRefReward]=useState(init?.cfg?.refReward||"1 bonus stamp");
  const [refFriendReward,setRefFriendReward]=useState(init?.cfg?.refFriendReward||"1 bonus stamp");

  const save = () => {
    if (!name || name.trim().length === 0) { alert("Program name is required"); return; }
    let cfg = {};
    if (type==="stamps") { 
      if (!rw || rw.trim().length === 0) { alert("Reward description is required"); return; }
      cfg = { stampsRequired:sr, reward:rw, winbackDays:wbd, winbackOffer:wbo }; 
    }
    else if (type==="tiers") { 
      if (!t1reward || !t2reward || !t3reward) { alert("All tier rewards are required"); return; }
      cfg = { tiers:[{ level:"Bronze",stamps:t1stamps,reward:t1reward,color:C.am },{ level:"Silver",stamps:t2stamps,reward:t2reward,color:C.t3 },{ level:"Gold",stamps:t3stamps,reward:t3reward,color:C.vi }], winbackDays:wbd, winbackOffer:wbo }; 
    }
    else if (type==="referral") { 
      if (!refReward || !refFriendReward) { alert("Referral rewards are required"); return; }
      cfg = { refReward, refFriendReward, winbackDays:wbd, winbackOffer:wbo }; 
    }
    const prog = { id:init?.id||Math.random().toString(36).slice(2,9), name:name.trim(), type, active:true, members:init?.members||0, redemptions:init?.redemptions||0, scans:init?.scans||0, cfg, col:RPAL[RWD.findIndex(x=>x.id===type)%3]||C.vi };
    onSave(prog);
  };

  return (
    <div style={{ position:"fixed",inset:0,zIndex:500,background:"rgba(0,0,0,.85)",backdropFilter:"blur(8px)",display:"flex",alignItems:mob?"flex-end":"center",justifyContent:"center",padding:mob?0:20 }}>
      <div style={{ background:C.bg2,border:`1px solid ${C.b2}`,borderRadius:mob?"20px 20px 0 0":18,width:"100%",maxWidth:mob?undefined:540,maxHeight:mob?"92vh":"90vh",overflow:"hidden",display:"flex",flexDirection:"column",boxShadow:"0 32px 80px rgba(0,0,0,.8)",animation:mob?"sheetUp .3s ease":"fadeUp .2s ease" }}>
        <div style={{ padding:"16px 18px",background:C.bg3,borderBottom:`1px solid ${C.b1}`,display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0 }}>
          <span style={{ color:C.t1,fontWeight:700,fontSize:15 }}>{init?"Edit Program":"New Rewards Program"}</span>
          <button onClick={onClose} style={{ background:C.bg4,border:`1px solid ${C.b3}`,color:C.t4,width:36,height:36,borderRadius:"50%",fontSize:18,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center" }}>×</button>
        </div>
        <div style={{ flex:1,overflowY:"auto",padding:mob?16:20,display:"flex",flexDirection:"column",gap:16,WebkitOverflowScrolling:"touch" }}>
          <div><label style={lbl}>Program name</label><input value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Coffee Loyalty Club" style={si} onFocus={e=>e.target.style.borderColor=C.vi} onBlur={e=>e.target.style.borderColor=C.b2}/></div>
          <div>
            <label style={lbl}>Program type</label>
            <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:8 }}>
              {RWD.map(rt=>(<button key={rt.id} onClick={()=>setType(rt.id)} style={{ padding:"12px 8px",borderRadius:10,cursor:"pointer",border:`2px solid ${type===rt.id?C.vi:C.b2}`,background:type===rt.id?C.viDim:C.bg3,textAlign:"center",transition:"all .12s" }}><div style={{ fontSize:22,marginBottom:4 }}>{rt.icon}</div><div style={{ fontSize:12,fontWeight:700,color:type===rt.id?C.vi:C.t1 }}>{rt.lb}</div></button>))}
            </div>
          </div>
          {type==="stamps" && (
            <div style={{ background:C.bg3,borderRadius:10,padding:14,display:"flex",flexDirection:"column",gap:12 }}>
              <div style={{ fontSize:12,fontWeight:700,color:C.vi,marginBottom:4 }}>STAMP CARD SETTINGS</div>
              <div><label style={lbl}>Stamps required for reward</label><input type="number" value={sr} onChange={e=>setSr(+e.target.value)} min={1} max={50} style={si}/></div>
              <div><label style={lbl}>Reward earned</label><input value={rw} onChange={e=>setRw(e.target.value)} placeholder="Free coffee" style={si} onFocus={e=>e.target.style.borderColor=C.vi} onBlur={e=>e.target.style.borderColor=C.b2}/></div>
            </div>
          )}
          {type==="tiers" && (
            <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
              <div style={{ fontSize:12,fontWeight:700,color:C.vi,marginBottom:4 }}>TIER MILESTONES</div>
              {[{ lb:"🥉 Bronze",stamps:t1stamps,setStamps:setT1stamps,reward:t1reward,setReward:setT1reward,color:C.am },{ lb:"🥈 Silver",stamps:t2stamps,setStamps:setT2stamps,reward:t2reward,setReward:setT2reward,color:C.t3 },{ lb:"🥇 Gold",stamps:t3stamps,setStamps:setT3stamps,reward:t3reward,setReward:setT3reward,color:C.vi }].map(t=>(
                <div key={t.lb} style={{ background:C.bg3,borderRadius:10,padding:12,borderLeft:`3px solid ${t.color}` }}>
                  <div style={{ fontSize:13,fontWeight:700,color:C.t1,marginBottom:10 }}>{t.lb}</div>
                  <div style={{ display:"grid",gridTemplateColumns:"80px 1fr",gap:8 }}>
                    <div><label style={lbl}>Stamps</label><input type="number" value={t.stamps} onChange={e=>t.setStamps(+e.target.value)} min={1} style={si}/></div>
                    <div><label style={lbl}>Reward</label><input value={t.reward} onChange={e=>t.setReward(e.target.value)} placeholder="Reward at this tier" style={si} onFocus={e=>e.target.style.borderColor=t.color} onBlur={e=>e.target.style.borderColor=C.b2}/></div>
                  </div>
                </div>
              ))}
            </div>
          )}
          {type==="referral" && (
            <div style={{ background:C.bg3,borderRadius:10,padding:14,display:"flex",flexDirection:"column",gap:12 }}>
              <div style={{ fontSize:12,fontWeight:700,color:C.vi,marginBottom:4 }}>REFERRAL SETTINGS</div>
              <div><label style={lbl}>Reward for the person who refers</label><input value={refReward} onChange={e=>setRefReward(e.target.value)} placeholder="1 bonus stamp" style={si} onFocus={e=>e.target.style.borderColor=C.vi} onBlur={e=>e.target.style.borderColor=C.b2}/></div>
              <div><label style={lbl}>Reward for the new friend who joins</label><input value={refFriendReward} onChange={e=>setRefFriendReward(e.target.value)} placeholder="1 bonus stamp" style={si} onFocus={e=>e.target.style.borderColor=C.vi} onBlur={e=>e.target.style.borderColor=C.b2}/></div>
            </div>
          )}
          <div style={{ background:C.am+"0c",border:`1px solid ${C.am}22`,borderRadius:10,padding:14 }}>
            <label style={{ ...lbl,color:C.am }}>⚡ Win-back rule</label>
            <div style={{ display:"flex",gap:10,marginBottom:10,alignItems:"center",flexWrap:"wrap" }}>
              <span style={{ fontSize:13,color:C.t4 }}>If inactive for</span>
              <input type="number" value={wbd} onChange={e=>setWbd(+e.target.value)} min={7} style={{...si,width:70}}/>
              <span style={{ fontSize:13,color:C.t4 }}>days, send offer:</span>
            </div>
            <input value={wbo} onChange={e=>setWbo(e.target.value)} placeholder="We miss you — 20% off your next visit" style={si} onFocus={e=>e.target.style.borderColor=C.am} onBlur={e=>e.target.style.borderColor=C.b2}/>
          </div>
        </div>
        <div style={{ padding:"14px 18px",borderTop:`1px solid ${C.b1}`,display:"flex",gap:10,background:C.bg3,flexShrink:0 }}>
          <button onClick={onClose} style={{ ...btnG(mob),flex:mob?1:0,fontSize:14,padding:"10px 18px" }}>Cancel</button>
          <button onClick={save} style={{ ...btnP(C.vi,mob),flex:mob?1:0,fontSize:14,padding:"10px 18px" }}>{init?"Save changes":"Create program"}</button>
        </div>
      </div>
    </div>
  );
}

function RewardsPage({ programs, setPrograms }) {
  const { user } = useAuth();
  const { nav } = useNav();
  const w=useW(); const mob=w<640;
  const progs = programs || [];
  const [loading,setLoading] = useState(true);
  const [modal,setModal] = useState(false);
  const [ed,setEd] = useState(null);

  useEffect(()=>{
    if (!user?.email) return;
    fetch("/.netlify/functions/program-data", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ action:"load", userEmail:user.email }) })
      .then(r=>r.json()).then(d=>{ if(d.programs) setPrograms(d.programs); }).finally(()=>setLoading(false));
  },[user?.email]);

  const save = async p => {
    const updated = ed ? progs.map(x=>x.id===p.id?p:x) : [...progs,p];
    setPrograms(updated); setModal(false); setEd(null);
    await fetch("/.netlify/functions/program-data", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ action:"save", userEmail:user.email, program:p }) });
  };

  const remove = async id => {
    setPrograms(progs.filter(x=>x.id!==id));
    await fetch("/.netlify/functions/program-data", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ action:"delete", userEmail:user.email, programId:id }) });
  };

  const typeLabel = p => {
    if (p.type==="stamps") return `${p.cfg?.stampsRequired} stamps → ${p.cfg?.reward}`;
    if (p.type==="tiers") return `${p.cfg?.tiers?.length||3} tiers — ${p.cfg?.tiers?.map(t=>t.level).join(", ")}`;
    if (p.type==="referral") return `Referrer gets: ${p.cfg?.refReward}`;
    return "";
  };
  const typeIcon = { stamps:"🎯", tiers:"👑", referral:"🤝" };

  return (
    <DashShell>
      <PgHead title="Rewards" sub="What customers earn, and the codes that start it."
        action={<button onClick={()=>setModal(true)} style={{ ...btnP(),fontSize:13,padding:"10px 18px" }}>+ New Program</button>}/>
      <RewardSegs/>
      <div style={{ display:"flex",flexDirection:"column",gap:12 }}>
        {loading
          ? <div style={{ textAlign:"center",padding:"40px 0",color:C.t4 }}>Loading…</div>
          : progs.length===0
            ? <Empty icon="◆" title="No rewards programs yet" body="Create your first loyalty program." cta={<button onClick={()=>setModal(true)} style={{ ...btnP(),padding:"12px 24px" }}>Create first program</button>}/>
            : progs.map(p=>(
              <div key={p.id} style={{ ...card(),padding:mob?14:18 }}>
                <div style={{ display:"flex",alignItems:"flex-start",gap:12,marginBottom:14 }}>
                  <div style={{ width:44,height:44,borderRadius:10,background:p.col+"14",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,flexShrink:0,border:`1px solid ${p.col}22` }}>{typeIcon[p.type]||"◆"}</div>
                  <div style={{ flex:1,minWidth:0 }}>
                    <div style={{ display:"flex",alignItems:"center",gap:7,marginBottom:4,flexWrap:"wrap" }}>
                      <span style={{ fontWeight:700,fontSize:15,color:C.t1 }}>{p.name}</span>
                      <Tag color={p.active?C.ok:C.t4} dot>{p.active?"Active":"Paused"}</Tag>
                      <Tag color={p.col}>{RWD.find(x=>x.id===p.type)?.lb||p.type}</Tag>
                    </div>
                    <div style={{ fontSize:13,color:C.t4 }}>{typeLabel(p)}</div>
                  </div>
                </div>
                <div style={{ display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10,padding:14,background:C.bg3,borderRadius:10,border:`1px solid ${C.b1}`,marginBottom:12 }}>
                  {[{l:"Members",v:p.members,i:"👥"},{l:"Redemptions",v:p.redemptions,i:"🎁"},{l:"Scans",v:p.scans,i:"◈"}].map(s=>(
                    <div key={s.l} style={{ textAlign:"center" }}>
                      <div style={{ fontSize:16,marginBottom:2 }}>{s.i}</div>
                      <div style={{ fontWeight:800,fontSize:18,color:C.t1,letterSpacing:"-.04em" }}>{s.v.toLocaleString()}</div>
                      <div style={{ fontSize:11,color:C.t4 }}>{s.l}</div>
                    </div>
                  ))}
                </div>
                <div style={{ display:"flex",gap:8 }}>
                  <button onClick={()=>{setEd(p);setModal(true);}} style={{ ...btnG(true),flex:1,fontSize:13,padding:"9px" }}>Edit</button>
                  <button onClick={()=>remove(p.id)} style={{ flex:1,padding:"9px",fontSize:13,background:"none",border:`1px solid ${C.err}28`,color:C.err,borderRadius:10,cursor:"pointer",minHeight:44 }}>Delete</button>
                </div>
              </div>
            ))
        }
      </div>
      {modal && <RwdModal init={ed} onSave={save} onClose={()=>{setModal(false);setEd(null);}}/>}
    </DashShell>
  );
}

const BANDS = [
  { id:"active",  lb:"Active",   note:"Seen in the last 14 days",     col:"#10b981" },
  { id:"cooling", lb:"Cooling",  note:"15–29 days since last visit",  col:"#eab308" },
  { id:"risk",    lb:"At risk",  note:"30–59 days — send the offer",  col:"#f97316" },
  { id:"lapsed",  lb:"Lapsed",   note:"60+ days — likely gone",       col:"#ef4444" },
];
const bandOf = id => BANDS.find(b=>b.id===id) || BANDS[3];
const money = n => "$" + Math.round(n||0).toLocaleString();

function AnalyticsPage() {
  const { user } = useAuth(); const { nav } = useNav();
  const w=useW(); const mob=w<640;
  const [stats,setStats] = useState({ members:0, redemptions:0, scans:0, byCode:[], people:[],
    bands:{active:0,cooling:0,risk:0,lapsed:0}, winback:{sent:0,returned:0,recovered:0}, avgCheck:0 });
  const [loading,setLoading] = useState(true);
  const [copied,setCopied] = useState("");
  const [ac,setAc] = useState("");
  const [acSaving,setAcSaving] = useState(false);
  const [acSaved,setAcSaved] = useState(false);
  const [filter,setFilter] = useState("all");

  const load = () => fetch("/.netlify/functions/analytics-data", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ userEmail:user.email }) })
      .then(r=>r.json()).then(d=>{ if(!d.error){ setStats(d); if(d.avgCheck) setAc(String(d.avgCheck)); } }).finally(()=>setLoading(false));

  useEffect(()=>{ if (user?.email) load(); },[user?.email]);

  const saveAvgCheck = async () => {
    setAcSaving(true); setAcSaved(false);
    try {
      await fetch("/.netlify/functions/analytics-data", { method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({ userEmail:user.email, action:"saveAvgCheck", avgCheck:Number(ac)||0 }) });
      await load();
      setAcSaved(true); setTimeout(()=>setAcSaved(false),2000);
    } catch {}
    setAcSaving(false);
  };

  const people = stats.people || [];
  const bands = stats.bands || {active:0,cooling:0,risk:0,lapsed:0};
  const wb = stats.winback || {sent:0,returned:0,recovered:0};
  const known = people.length;
  const returnRate = wb.sent > 0 ? Math.round((wb.returned/wb.sent)*100) : 0;
  const avg = Number(stats.avgCheck)||0;
  const atRisk = (bands.risk||0) + (bands.lapsed||0);
  const atRiskValue = avg > 0 ? people.filter(p=>p.band==="risk"||p.band==="lapsed").reduce((s,p)=>s+(p.value||0),0) : 0;
  const shown = filter==="all" ? people : people.filter(p=>p.band===filter);
  const recoveries = people.filter(p=>p.returned);

  const exportCsv = () => {
    const rows = [["email","location","band","days_since_visit","visits","stamps","goal","lifetime_value","winback_sent","returned","promo_opt_in","first_seen","last_visit"]];
    for (const p of people) rows.push([p.email,p.location,p.band,p.days==null?"":p.days,p.visits,p.stamps,p.goal,
      p.value==null?"":p.value, p.winbackSent?"yes":"no", p.returned?"yes":"no", p.optIn?"yes":"no",
      p.firstSeen?p.firstSeen.slice(0,10):"", p.lastVisit?p.lastVisit.slice(0,10):""]);
    const csv = rows.map(r=>r.map(c=>{ const s=String(c==null?"":c); return /[",\n]/.test(s)?`"${s.replace(/"/g,'""')}"`:s; }).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv],{type:"text/csv"}));
    a.download = `xhibitur-customers-${new Date().toISOString().slice(0,10)}.csv`;
    a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  };

  const sub = { fontSize:11,color:C.t4,textTransform:"uppercase",letterSpacing:".08em",fontWeight:700 };
  const pill = (col) => ({ display:"inline-block",fontSize:10,fontWeight:800,padding:"3px 8px",borderRadius:20,
    background:col+"1c",color:col,border:`1px solid ${col}38`,textTransform:"uppercase",letterSpacing:".05em",whiteSpace:"nowrap" });
  const ghost = { fontSize:12,fontWeight:700,padding:"8px 14px",background:"transparent",color:C.t2,
    border:`1px solid ${C.b2}`,borderRadius:9,cursor:"pointer" };

  return (
    <DashShell>
      <PgHead title="Customers" sub="Who's coming back, who's slipping away, and what the win-back recovered."/>

      {/* ---- Recovered revenue ---- */}
      <div style={{ ...card(),padding:mob?18:24,marginBottom:14,border:`1px solid ${C.vi}33`,
                    background:`linear-gradient(135deg, ${C.viDim} 0%, ${C.bg2} 70%)` }}>
        <div style={{ ...sub,marginBottom:10 }}>Revenue recovered by win-back</div>
        {avg <= 0 ? (
          <>
            <div style={{ fontSize:mob?30:40,fontWeight:900,color:C.t4,letterSpacing:"-.03em",lineHeight:1 }}>— </div>
            <div style={{ fontSize:13,color:C.t3,marginTop:10,lineHeight:1.6,maxWidth:460 }}>
              Enter your average check below and every returning customer gets a dollar figure. This is the number you show a client at the end of the pilot.
            </div>
          </>
        ) : (
          <>
            <div style={{ fontSize:mob?34:46,fontWeight:900,color:C.vi,letterSpacing:"-.035em",lineHeight:1 }}>{money(wb.recovered)}</div>
            <div style={{ fontSize:13,color:C.t3,marginTop:10 }}>
              {wb.returned} of {wb.sent} customer{wb.sent===1?"":"s"} came back after a win-back email · {returnRate}% return rate
            </div>
          </>
        )}
        <div style={{ display:"flex",gap:mob?16:28,marginTop:18,flexWrap:"wrap" }}>
          {[["Emails sent",wb.sent,C.t1],["Came back",wb.returned,"#10b981"],["Return rate",returnRate+"%",C.cy],
            ["At-risk value",avg>0?money(atRiskValue):"—","#f97316"]].map(([k,v,col])=>(
            <div key={k}>
              <div style={{ ...sub,fontSize:10,marginBottom:3 }}>{k}</div>
              <div style={{ fontSize:19,fontWeight:900,color:col }}>{typeof v==="number"?v.toLocaleString():v}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ---- Average check ---- */}
      <div style={{ ...card(),padding:mob?14:18,marginBottom:14,display:"flex",gap:12,alignItems:"flex-end",flexWrap:"wrap" }}>
        <div style={{ flex:"1 1 180px",minWidth:0 }}>
          <label style={{ ...sub,display:"block",marginBottom:7 }}>Average check per visit</label>
          <div style={{ display:"flex",alignItems:"center",gap:8 }}>
            <span style={{ fontSize:17,fontWeight:800,color:C.t4 }}>$</span>
            <input type="number" min="0" step="0.01" value={ac} onChange={e=>setAc(e.target.value)} placeholder="24.00"
              style={{...inp,width:120,padding:"11px 13px",fontSize:15,fontWeight:700,background:C.bg3,border:`1px solid ${C.b2}`,borderRadius:10}}
              onFocus={e=>e.target.style.borderColor=C.vi} onBlur={e=>e.target.style.borderColor=C.b2}/>
            <button onClick={saveAvgCheck} disabled={acSaving}
              style={{ fontSize:13,fontWeight:800,padding:"11px 18px",background:C.vi,color:"#000",border:"none",borderRadius:10,cursor:"pointer" }}>
              {acSaving?"Saving…":acSaved?"Saved ✓":"Save"}
            </button>
          </div>
        </div>
        <div style={{ flex:"1 1 240px",fontSize:12,color:C.t4,lineHeight:1.6,paddingBottom:4 }}>
          Used to put a dollar value on each customer and on everyone the win-back brought back. Ask the owner for their average ticket — it does not need to be exact.
        </div>
      </div>

      {/* ---- Headline counts ---- */}
      <div style={{ display:"grid",gridTemplateColumns:mob?"1fr 1fr":"1fr 1fr 1fr 1fr",gap:10,marginBottom:16 }}>
        <Stat icon="◈" label="Check-In Visits" value={loading?"–":(stats.scans||0).toLocaleString()} accent={C.vi}/>
        <Stat icon="◆" label="Redeemed" value={loading?"–":(stats.redemptions||0).toLocaleString()} accent={C.fu}/>
        <Stat icon="👥" label="Known Customers" value={loading?"–":known.toLocaleString()} accent={C.cy}/>
        <Stat icon="⚠" label="At Risk" value={loading?"–":atRisk.toLocaleString()} accent="#f97316"/>
      </div>

      {/* ---- Risk ladder ---- */}
      <div style={{ ...card(),padding:mob?14:20,marginBottom:14 }}>
        <div style={{ display:"flex",alignItems:"baseline",justifyContent:"space-between",gap:10,flexWrap:"wrap",marginBottom:16 }}>
          <div style={{ fontWeight:700,fontSize:14,color:C.t2 }}>Recency ladder</div>
          <div style={{ fontSize:11,color:C.t4 }}>{known.toLocaleString()} customer{known===1?"":"s"} with an email</div>
        </div>
        {loading ? <div style={{ textAlign:"center",padding:"24px 0",color:C.t4,fontSize:14 }}>Loading…</div>
        : known === 0 ? (
          <div style={{ textAlign:"center",padding:"24px 0",color:C.t4,fontSize:14,lineHeight:1.6 }}>
            No check-ins with an email yet.<br/>Once customers check in, they'll be sorted here by how long it's been.
          </div>
        ) : (
          <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
            {BANDS.map(b=>{
              const n = bands[b.id]||0;
              const pct = known>0 ? Math.round((n/known)*100) : 0;
              const val = avg>0 ? people.filter(p=>p.band===b.id).reduce((s,p)=>s+(p.value||0),0) : 0;
              return (
                <div key={b.id} onClick={()=>setFilter(filter===b.id?"all":b.id)} style={{ cursor:"pointer" }}>
                  <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",gap:10,marginBottom:6 }}>
                    <div style={{ display:"flex",alignItems:"center",gap:9,minWidth:0 }}>
                      <span style={{ width:8,height:8,borderRadius:8,background:b.col,flexShrink:0 }}/>
                      <span style={{ fontSize:13,fontWeight:700,color:C.t1 }}>{b.lb}</span>
                      {!mob && <span style={{ fontSize:11,color:C.t4,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis" }}>{b.note}</span>}
                    </div>
                    <div style={{ display:"flex",alignItems:"baseline",gap:10,flexShrink:0 }}>
                      {avg>0 && val>0 && <span style={{ fontSize:11,color:C.t4 }}>{money(val)}</span>}
                      <span style={{ fontSize:17,fontWeight:900,color:n===0?C.t4:b.col }}>{n}</span>
                      <span style={{ fontSize:11,color:C.t4,width:34,textAlign:"right" }}>{pct}%</span>
                    </div>
                  </div>
                  <div style={{ height:6,background:C.bg3,borderRadius:6,overflow:"hidden" }}>
                    <div style={{ height:"100%",width:`${pct}%`,background:b.col,borderRadius:6,transition:"width .3s" }}/>
                  </div>
                </div>
              );
            })}
            {atRisk > 0 && (
              <div style={{ marginTop:6,padding:"13px 15px",background:"#f9731610",border:"1px solid #f9731630",borderRadius:11,
                            display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,flexWrap:"wrap" }}>
                <div style={{ fontSize:13,color:C.t2,lineHeight:1.55 }}>
                  <b style={{color:C.t1}}>{atRisk} customer{atRisk===1?"":"s"}</b> haven't been in for 30+ days
                  {avg>0 && <> — about <b style={{color:"#f97316"}}>{money(atRiskValue)}</b> of past spend</>}.
                </div>
                <button onClick={()=>nav("dashboard/rewards")} style={ghost}>Set the win-back offer →</button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ---- Recoveries ---- */}
      {recoveries.length > 0 && (
        <div style={{ ...card(),padding:mob?14:20,marginBottom:14 }}>
          <div style={{ fontWeight:700,fontSize:14,color:C.t2,marginBottom:4 }}>Won back</div>
          <div style={{ fontSize:11,color:C.t4,marginBottom:14 }}>Got a win-back email, then came back in</div>
          <div style={{ display:"flex",flexDirection:"column",gap:7 }}>
            {recoveries.slice(0,12).map(p=>(
              <div key={p.email+p.slug} style={{ display:"flex",alignItems:"center",justifyContent:"space-between",gap:10,
                        background:"#10b9810c",border:"1px solid #10b98128",borderRadius:9,padding:"10px 13px",flexWrap:"wrap" }}>
                <div style={{ minWidth:0 }}>
                  <div style={{ fontSize:13,fontWeight:700,color:C.t1,wordBreak:"break-all" }}>{p.email}</div>
                  <div style={{ fontSize:11,color:C.t4 }}>{p.location} · {p.visits} visit{p.visits===1?"":"s"}</div>
                </div>
                <div style={{ fontSize:13,fontWeight:900,color:"#10b981",flexShrink:0 }}>
                  {p.value!=null ? money(p.value) : "returned"}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ---- Customers ---- */}
      <div style={{ ...card(),padding:mob?14:20,marginBottom:14 }}>
        <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",gap:10,flexWrap:"wrap",marginBottom:14 }}>
          <div>
            <div style={{ fontWeight:700,fontSize:14,color:C.t2 }}>Customers</div>
            <div style={{ fontSize:11,color:C.t4,marginTop:2 }}>
              {avg>0?"Most valuable first":"Most visits first"}
              {stats.unreachable>0 && ` · ${stats.unreachable} opted out of promos`}
            </div>
          </div>
          {known>0 && <button onClick={exportCsv} style={ghost}>Export CSV</button>}
        </div>

        {known>0 && (
          <div style={{ display:"flex",gap:6,marginBottom:14,flexWrap:"wrap" }}>
            {[{id:"all",lb:"All",col:C.vi},...BANDS].map(b=>(
              <button key={b.id} onClick={()=>setFilter(b.id)}
                style={{ fontSize:11,fontWeight:800,padding:"6px 12px",borderRadius:20,cursor:"pointer",
                         background:filter===b.id?b.col+"20":"transparent",
                         color:filter===b.id?b.col:C.t4,
                         border:`1px solid ${filter===b.id?b.col+"55":C.b2}` }}>
                {b.lb}{b.id!=="all" && ` ${bands[b.id]||0}`}
              </button>
            ))}
          </div>
        )}

        {loading ? <div style={{ textAlign:"center",padding:"24px 0",color:C.t4,fontSize:14 }}>Loading…</div>
        : known === 0 ? (
          <div style={{ textAlign:"center",padding:"24px 0",color:C.t4,fontSize:14,lineHeight:1.6 }}>
            Nobody has checked in with an email yet.
          </div>
        ) : shown.length === 0 ? (
          <div style={{ textAlign:"center",padding:"24px 0",color:C.t4,fontSize:14 }}>Nobody in this band.</div>
        ) : (
          <div style={{ display:"flex",flexDirection:"column",gap:7 }}>
            {!mob && (
              <div style={{ display:"grid",gridTemplateColumns:"1fr 84px 62px 72px 76px",gap:10,padding:"0 13px 5px",...sub,fontSize:10 }}>
                <div>Customer</div>
                <div style={{textAlign:"center"}}>Status</div>
                <div style={{textAlign:"right"}}>Visits</div>
                <div style={{textAlign:"right"}}>Stamps</div>
                <div style={{textAlign:"right"}}>{avg>0?"Value":"Last seen"}</div>
              </div>
            )}
            {shown.slice(0,250).map(p=>{
              const b = bandOf(p.band);
              const ago = p.days==null ? "—" : p.days===0 ? "today" : `${p.days}d ago`;
              return (
                <div key={p.email+p.slug} style={{ background:C.bg3,border:`1px solid ${C.b2}`,borderRadius:9,
                              padding:mob?"11px 13px":"10px 13px",borderLeft:`2px solid ${b.col}` }}>
                  {mob ? (
                    <>
                      <div style={{ display:"flex",justifyContent:"space-between",gap:8,marginBottom:6 }}>
                        <div style={{ fontSize:13,fontWeight:700,color:C.t1,wordBreak:"break-all",minWidth:0 }}>{p.email}</div>
                        <span style={pill(b.col)}>{b.lb}</span>
                      </div>
                      <div style={{ fontSize:11,color:C.t4,display:"flex",gap:12,flexWrap:"wrap" }}>
                        <span>{p.visits} visit{p.visits===1?"":"s"}</span>
                        <span>{p.stamps}/{p.goal} stamps</span>
                        <span>{ago}</span>
                        {p.value!=null && <span style={{color:C.vi,fontWeight:800}}>{money(p.value)}</span>}
                        {!p.optIn && <span style={{color:C.t4}}>no promos</span>}
                      </div>
                    </>
                  ) : (
                    <div style={{ display:"grid",gridTemplateColumns:"1fr 84px 62px 72px 76px",gap:10,alignItems:"center" }}>
                      <div style={{ minWidth:0 }}>
                        <div style={{ fontSize:13,fontWeight:700,color:C.t1,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis" }}>
                          {p.email}{!p.optIn && <span style={{color:C.t4,fontWeight:500,fontSize:11}}> · no promos</span>}
                        </div>
                        <div style={{ fontSize:11,color:C.t4,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis" }}>
                          {p.location} · {ago}{p.returned?" · won back":p.winbackSent?" · emailed":""}
                        </div>
                      </div>
                      <div style={{ textAlign:"center" }}><span style={pill(b.col)}>{b.lb}</span></div>
                      <div style={{ textAlign:"right",fontSize:15,fontWeight:900,color:C.t2 }}>{p.visits}</div>
                      <div style={{ textAlign:"right",fontSize:13,fontWeight:700,color:C.t3 }}>{p.stamps}/{p.goal}</div>
                      <div style={{ textAlign:"right",fontSize:13,fontWeight:900,color:p.value!=null?C.vi:C.t4 }}>
                        {p.value!=null ? money(p.value) : ago}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            {shown.length > 250 && (
              <div style={{ fontSize:11,color:C.t4,textAlign:"center",paddingTop:6 }}>
                Showing the top 250 of {shown.length}. Export the CSV for the full list.
              </div>
            )}
          </div>
        )}
      </div>

      {/* ---- By QR code ---- */}
      <div style={{ ...card(),padding:mob?14:20 }}>
        <div style={{ display:"flex",alignItems:"baseline",justifyContent:"space-between",gap:10,flexWrap:"wrap",marginBottom:14 }}>
          <div style={{ fontWeight:700,fontSize:14,color:C.t2 }}>By QR code</div>
          <div style={{ fontSize:11,color:C.t4 }}>Sorted by check-in visits</div>
        </div>

        {loading ? (
          <div style={{ textAlign:"center",padding:"28px 0",color:C.t4,fontSize:14 }}>Loading…</div>
        ) : !stats.byCode || stats.byCode.length===0 ? (
          <div style={{ textAlign:"center",padding:"28px 0",color:C.t4,fontSize:14 }}>
            No QR codes yet. Create one and its scans will show up here.
          </div>
        ) : (
          <div style={{ display:"flex",flexDirection:"column",gap:8 }}>
            {!mob && (
              <div style={{ display:"grid",gridTemplateColumns:"1fr 90px 90px 90px",gap:10,padding:"0 12px 6px",...sub,fontSize:10 }}>
                <div>QR code</div>
                <div style={{textAlign:"right"}}>Visits</div>
                <div style={{textAlign:"right"}}>Members</div>
                <div style={{textAlign:"right"}}>Redeemed</div>
              </div>
            )}

            {stats.byCode.map(c=>(
              <div key={c.slug} style={{ background:C.bg3,border:`1px solid ${C.b2}`,borderRadius:10,padding:mob?"12px 14px":"12px" }}>
                {mob ? (
                  <>
                    <div style={{ fontSize:14,fontWeight:700,color:C.t1,marginBottom:2 }}>{c.name}</div>
                    <div onClick={()=>{navigator.clipboard?.writeText(c.checkinUrl);setCopied(c.slug);setTimeout(()=>setCopied(""),1500);}}
                         style={{ fontSize:11,color:copied===c.slug?C.vi:C.t4,marginBottom:10,cursor:"pointer",wordBreak:"break-all" }}>
                      {copied===c.slug ? "Link copied" : `/checkin/${c.slug}`}
                    </div>
                    <div style={{ display:"flex",gap:18 }}>
                      {[["Visits",c.scans,C.vi],["Members",c.members,C.cy],["Redeemed",c.redemptions,C.fu]].map(([k,v,col])=>(
                        <div key={k}>
                          <div style={{ fontSize:10,color:C.t4,textTransform:"uppercase",letterSpacing:".06em",marginBottom:2 }}>{k}</div>
                          <div style={{ fontSize:17,fontWeight:900,color:v===0?C.t4:col }}>{v.toLocaleString()}</div>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div style={{ display:"grid",gridTemplateColumns:"1fr 90px 90px 90px",gap:10,alignItems:"center" }}>
                    <div style={{ minWidth:0 }}>
                      <div style={{ fontSize:14,fontWeight:700,color:C.t1,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis" }}>{c.name}</div>
                      <div onClick={()=>{navigator.clipboard?.writeText(c.checkinUrl);setCopied(c.slug);setTimeout(()=>setCopied(""),1500);}}
                           style={{ fontSize:11,color:copied===c.slug?C.vi:C.t4,cursor:"pointer",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis" }}>
                        {copied===c.slug ? "Link copied" : `/checkin/${c.slug}`}
                      </div>
                    </div>
                    <div style={{ textAlign:"right",fontSize:17,fontWeight:900,color:c.scans===0?C.t4:C.vi }}>{c.scans.toLocaleString()}</div>
                    <div style={{ textAlign:"right",fontSize:17,fontWeight:900,color:c.members===0?C.t4:C.cy }}>{c.members.toLocaleString()}</div>
                    <div style={{ textAlign:"right",fontSize:17,fontWeight:900,color:c.redemptions===0?C.t4:C.fu }}>{c.redemptions.toLocaleString()}</div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        <div style={{ fontSize:12,color:C.t4,opacity:0.8,marginTop:16,lineHeight:1.55 }}>
          "Check-In Visits" counts every time someone opens a check-in page — usually by scanning that QR code. A code sitting at zero is either not placed yet or not getting seen.
        </div>
      </div>
    </DashShell>
  );
}

function AccountPage() {
  const { user,signOut } = useAuth(); const { nav } = useNav();
  const w=useW(); const mob=w<640;
  const [nm,setNm]=useState(user?.name||""); const [ok,setOk]=useState(false);
  const isTrial = user?.plan==="trial";
  const si={...inp,fontSize:15,padding:"12px 14px",background:C.bg3,border:`1px solid ${C.b2}`};
  return (
    <DashShell>
      <PgHead title="Account Settings" sub="Profile, plan and billing."/>
      <div style={{ display:"grid",gap:14,maxWidth:mob?undefined:640 }}>
        <div style={{ ...card(),padding:mob?16:22 }}>
          <div style={{ fontWeight:700,fontSize:14,color:C.t2,marginBottom:18 }}>Profile</div>
          <div style={{ marginBottom:14 }}><label style={lbl}>Business name</label><input value={nm} onChange={e=>setNm(e.target.value)} style={si} onFocus={e=>e.target.style.borderColor=C.vi} onBlur={e=>e.target.style.borderColor=C.b2}/></div>
          <div style={{ marginBottom:20 }}><label style={lbl}>Email</label><input value={user?.email} disabled style={{...si,background:C.bg4,color:C.t4,cursor:"not-allowed"}}/></div>
          <button onClick={()=>{setOk(true);setTimeout(()=>setOk(false),2000);}} style={{ ...btnP(C.vi,mob),fontSize:15,padding:"12px 22px" }}>{ok?"✓ Saved!":"Save changes"}</button>
        </div>
        <div style={{ ...card(),padding:mob?16:22 }}>
          <div style={{ fontWeight:700,fontSize:14,color:C.t2,marginBottom:14 }}>Plan & billing</div>
          <div style={{ padding:16,background:C.bg3,borderRadius:10,border:`1px solid ${C.b2}`,marginBottom:14 }}>
            <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:8,flexWrap:"wrap",gap:8 }}>
              <div style={{ display:"flex",alignItems:"center",gap:8 }}>
                <span style={{ fontWeight:700,fontSize:15,color:C.t1 }}>Pro Plan</span>
                <Tag color={C.vi}>{isTrial?"Free Trial":"$49.99/mo"}</Tag>
              </div>
              {isTrial && <button onClick={()=>nav("pricing")} style={{ ...btnP(),padding:"8px 16px",fontSize:13 }}>Activate plan — $49.99/mo</button>}
            </div>
            <div style={{ fontSize:12,color:C.t4,lineHeight:1.6 }}>{isTrial?"All features unlocked during your 14-day trial. $49.99/month after — no credit card needed yet.":"All features included. Unlimited QRs, unlimited rewards, unlimited scans."}</div>
          </div>
        </div>
        <div style={{ ...card(),padding:mob?16:22,border:`1px solid ${C.err}1e` }}>
          <div style={{ fontWeight:700,fontSize:14,color:C.err,marginBottom:10 }}>Danger zone</div>
          <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:10 }}>
            <div><div style={{ fontWeight:500,fontSize:14,color:C.t2,marginBottom:2 }}>Sign out everywhere</div><div style={{ fontSize:13,color:C.t4 }}>You'll need to log in again on all devices.</div></div>
            <button onClick={()=>{signOut();nav("home");}} style={{ padding:"10px 18px",fontSize:14,background:"none",border:`1px solid ${C.err}30`,color:C.err,borderRadius:10,cursor:"pointer",minHeight:44,width:mob?"100%":undefined }}>Sign out</button>
          </div>
        </div>
      </div>
    </DashShell>
  );
}

// Outreach preview. /#/demo/<slug> renders a working loyalty page with the
// business's own name, taken straight from the slug - no record needed, so a
// link can be sent to any business before they have an account.
// Views are logged as business_slug "demo:<slug>" with reward "__scan__", which
// keeps them out of every client's analytics while still showing who looked.
// The same five rules the homepage demonstrates, so a prospect who scanned
// a card and then visits the site sees one consistent product.
const DEMO_RULES = [
  { trigger:"It's 11am \u2013 2pm",      action:"\u2192 Shows the lunch specials menu", biz:"Restaurant",  color:"#06b6d4" },
  { trigger:"It's raining outside",   action:"\u2192 Promotes hot drinks and soups", biz:"Cafe",        color:"#3b82f6" },
  { trigger:"It's Friday night",      action:"\u2192 Shows the weekend event page",  biz:"Bar / Lounge", color:"#8b5cf6" },
  { trigger:"First-time scan ever",   action:"\u2192 Unlocks a welcome discount",    biz:"Boutique",    color:"#10b981" },
  { trigger:"It's 6am \u2013 9am",       action:"\u2192 Shows the morning schedule",    biz:"Gym",         color:"#f59e0b" },
];

function DemoPage() {
  const { nav } = useNav();
  const w=useW(); const mob=w<640;
  const px = mob?16:24;

  const slug = window.location.hash.replace(/^#\/?demo\/?/,"").split("?")[0] || "";
  const bizName = slug
    ? slug.replace(/-/g," ").replace(/\b\w/g,c=>c.toUpperCase())
    : "Your Business";
  const initials = bizName.split(" ").filter(Boolean).map(x=>x[0]).join("").slice(0,2).toUpperCase();

  const GOAL = 10;
  const [stamps,setStamps] = useState(3);
  // Average ticket drives the recovered-revenue figure. $24 is a neutral
  // starting point; the prospect drags it to their own number.
  const [ticket,setTicket] = useState(24);
  const [rule,setRule] = useState(0);
  const [pop,setPop] = useState(-1);
  const done = stamps >= GOAL;

  // Log the view once, so the prospect list shows who opened their page.
  useEffect(()=>{
    if (!slug) return;
    try {
      fetch("/.netlify/functions/record-redemption", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({ slug:"demo:"+slug, reward:"__scan__" })
      }).catch(()=>{});
    } catch {}
    document.title = bizName + " — Xhibitur Rewards";
  },[slug]);

  useEffect(()=>{
    const t = setInterval(()=>setRule(r=>(r+1)%DEMO_RULES.length), 2800);
    return ()=>clearInterval(t);
  },[]);

  const addStamp = () => {
    if (done) return;
    setStamps(s=>{ const n=Math.min(GOAL,s+1); setPop(n-1); setTimeout(()=>setPop(-1),450); return n; });
  };

  return (
    <div style={{ background:`linear-gradient(135deg, ${C.bg} 0%, ${C.bg2} 100%)`, minHeight:"100vh", padding:`${px}px`, paddingBottom:px+40, overflowX:"hidden" }}>
      <div style={{ maxWidth:440, margin:"0 auto" }}>

        {/* Says plainly what this is, so nobody thinks their account is live. */}
        <div style={{ display:"flex",alignItems:"center",gap:9,background:C.viDim,border:`1px solid ${C.vi}44`,
                      borderRadius:11,padding:"11px 13px",marginBottom:24 }}>
          <span style={{ color:C.vi,flexShrink:0,display:"flex" }}><Ico name="gift" size={17}/></span>
          <span style={{ fontSize:12.5,color:C.t2,lineHeight:1.5 }}>
            A preview built for <b style={{color:C.t1}}>{bizName}</b>. Tap through it the way a customer would.
          </span>
        </div>

        <div style={{ textAlign:"center", marginBottom:28 }}>
          <div style={{ width:76,height:76,borderRadius:18,background:C.vi,display:"inline-flex",alignItems:"center",
                        justifyContent:"center",fontSize:30,fontWeight:900,color:"#000",
                        boxShadow:`0 16px 40px ${C.vi}40`,marginBottom:16 }}>{initials}</div>
          <h1 style={{ fontSize:"clamp(22px,5vw,28px)",fontWeight:900,color:C.t1,marginBottom:8,letterSpacing:"-0.02em" }}>
            {done ? "Reward unlocked" : "You're checking in"}
          </h1>
          <div style={{ fontSize:18,fontWeight:800,color:C.vi }}>{bizName}</div>
        </div>

        <div style={{ background:C.bg2,border:`1px solid ${C.b2}`,borderRadius:18,padding:mob?20:24,marginBottom:14 }}>
          <div style={{ display:"flex",alignItems:"baseline",justifyContent:"space-between",marginBottom:16 }}>
            <span style={{ fontSize:12,fontWeight:700,color:C.t4,textTransform:"uppercase",letterSpacing:".08em" }}>Your card</span>
            <span style={{ fontSize:13,fontWeight:800,color:C.vi }}>{stamps} of {GOAL}</span>
          </div>

          <div style={{ display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:10,marginBottom:18 }}>
            {Array.from({length:GOAL}).map((_,i)=>{
              const on = i < stamps;
              return (
                <div key={i} style={{ aspectRatio:"1",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",
                        background:on?C.vi:"transparent", border:on?"none":`2px solid ${C.b3}`,
                        transform:pop===i?"scale(1.18)":"scale(1)", transition:"transform .25s cubic-bezier(.3,1.5,.5,1), background .2s" }}>
                  {on && <span style={{ color:"#000",fontWeight:900,fontSize:13 }}>&#10003;</span>}
                </div>
              );
            })}
          </div>

          {done ? (
            <div style={{ textAlign:"center" }}>
              <div style={{ fontSize:15,fontWeight:800,color:C.t1,marginBottom:4 }}>Free item earned</div>
              <div style={{ fontSize:12.5,color:C.t3,marginBottom:14 }}>Your customer shows this screen at the counter.</div>
              <button onClick={()=>setStamps(3)} style={{ fontSize:13,fontWeight:700,padding:"11px 20px",background:"transparent",
                        color:C.t3,border:`1px solid ${C.b3}`,borderRadius:10,cursor:"pointer" }}>Run it again</button>
            </div>
          ) : (
            <>
              <button onClick={addStamp} style={{ ...btnP(),width:"100%",fontSize:15,fontWeight:700,padding:"15px",
                        boxShadow:`0 8px 24px ${C.vi}30` }}>Check in &amp; earn stamp</button>
              <div style={{ fontSize:11.5,color:C.t4,textAlign:"center",marginTop:11 }}>
                No app. Customers scan the sticker on your counter.
              </div>
            </>
          )}
        </div>

        {/* The part that is actually the product. */}
        <div style={{ background:C.bg2,border:`1px solid ${C.b2}`,borderRadius:18,padding:mob?18:22,marginBottom:14 }}>
          <div style={{ fontSize:12,fontWeight:700,color:C.t4,textTransform:"uppercase",letterSpacing:".08em",marginBottom:12 }}>
            And the part you don't see
          </div>
          <div style={{ fontSize:14.5,color:C.t2,lineHeight:1.65,marginBottom:16 }}>
            When one of your regulars hasn't been in for a month, {bizName} sends them an
            email automatically. You see who's slipping away and how many came back.
          </div>
          <div style={{ background:C.bg3,border:`1px solid ${C.b2}`,borderRadius:12,padding:"14px 15px" }}>
            <div style={{ fontSize:10.5,color:C.t4,textTransform:"uppercase",letterSpacing:".08em",marginBottom:7 }}>From {bizName}</div>
            <div style={{ fontSize:13.5,color:C.t1,fontWeight:700,marginBottom:5 }}>We haven't seen you in a while</div>
            <div style={{ fontSize:12.5,color:C.t3,lineHeight:1.55 }}>
              Here's 15% off your next visit — hope to see you soon.
            </div>
          </div>
        </div>

        {/* What the win-back is worth, in their own numbers. Illustrative:
            12 returns a month is a mid-range figure for a shop this size,
            and the page says so rather than implying it is measured. */}
        <div style={{ background:C.bg2,border:`1px solid ${C.vi}33`,borderRadius:18,padding:mob?18:22,marginBottom:14 }}>
          <div style={{ fontSize:12,fontWeight:700,color:C.t4,textTransform:"uppercase",letterSpacing:".08em",marginBottom:14 }}>
            What that's worth
          </div>

          <div style={{ display:"flex",alignItems:"baseline",gap:8,marginBottom:4 }}>
            <span style={{ fontSize:mob?34:40,fontWeight:900,color:C.vi,letterSpacing:"-.035em",lineHeight:1 }}>
              ${(ticket*12).toLocaleString()}
            </span>
            <span style={{ fontSize:13,color:C.t3,fontWeight:600 }}>back per month</span>
          </div>
          <div style={{ fontSize:12.5,color:C.t4,marginBottom:18 }}>
            if 12 customers return at ${ticket} each
          </div>

          <label htmlFor="demo-ticket" style={{ display:"block",fontSize:12,color:C.t3,marginBottom:9 }}>
            Your average ticket: <b style={{color:C.t1}}>${ticket}</b>
          </label>
          <input
            id="demo-ticket" type="range" min="5" max="150" step="1" value={ticket}
            onChange={e=>setTicket(Number(e.target.value))}
            style={{ width:"100%",accentColor:C.vi,height:28 }}
          />
          <div style={{ display:"flex",justifyContent:"space-between",fontSize:10.5,color:C.t4,marginTop:-2 }}>
            <span>$5</span><span>$150</span>
          </div>
          <div style={{ fontSize:11,color:C.t4,marginTop:12,lineHeight:1.5 }}>
            An estimate, not a promise. Once you're live, this page shows the real
            figure — who came back, and what they spent.
          </div>
        </div>

        {/* One sticker, a different page depending on who scans and when. */}
        <div style={{ background:C.bg2,border:`1px solid ${C.b2}`,borderRadius:18,padding:mob?18:22,marginBottom:14 }}>
          <div style={{ fontSize:12,fontWeight:700,color:C.t4,textTransform:"uppercase",letterSpacing:".08em",marginBottom:7 }}>
            One sticker, many answers
          </div>
          <div style={{ fontSize:14.5,color:C.t2,lineHeight:1.6,marginBottom:16 }}>
            The same QR shows a different page depending on the time, the weather
            or whether it's someone's first visit. You change it without reprinting anything.
          </div>

          <div style={{ background:C.bg3,border:`1px solid ${DEMO_RULES[rule].color}44`,borderRadius:13,
                        padding:"15px 16px",transition:"border-color .4s" }}>
            <div style={{ display:"flex",alignItems:"center",gap:9,marginBottom:9 }}>
              <span style={{ width:7,height:7,borderRadius:7,background:DEMO_RULES[rule].color,flexShrink:0 }}/>
              <span style={{ fontSize:10,fontWeight:800,letterSpacing:".07em",textTransform:"uppercase",
                             color:DEMO_RULES[rule].color }}>{DEMO_RULES[rule].biz}</span>
            </div>
            <div style={{ fontSize:14,fontWeight:700,color:C.t1,marginBottom:5 }}>{DEMO_RULES[rule].trigger}</div>
            <div style={{ fontSize:13.5,color:C.t3 }}>{DEMO_RULES[rule].action}</div>
          </div>

          <div style={{ display:"flex",gap:5,justifyContent:"center",marginTop:13 }}>
            {DEMO_RULES.map((r,i)=>(
              <span key={i} style={{ width:i===rule?16:5,height:5,borderRadius:5,
                        background:i===rule?r.color:C.b3,transition:"all .35s" }}/>
            ))}
          </div>
          <div style={{ fontSize:11,color:C.t4,textAlign:"center",marginTop:11 }}>
            10 rule types. Route by time, weather, location, device or loyalty.
          </div>
        </div>

        <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
          <button onClick={()=>nav("signup")} style={{ ...btnP(),width:"100%",fontSize:15,fontWeight:700,padding:"15px" }}>
            Set this up for {bizName}
          </button>
          <div style={{ fontSize:12,color:C.t4,textAlign:"center",lineHeight:1.6 }}>
            Free for 14 days, then $49.99/month. Takes about five minutes.
          </div>
        </div>

        <div style={{ textAlign:"center",marginTop:30,paddingTop:20,borderTop:`1px solid ${C.b1}` }}>
          <span onClick={()=>nav("home")} style={{ display:"inline-flex",alignItems:"center",gap:7,cursor:"pointer" }}>
            <span style={{ fontSize:11.5,color:C.t4 }}>Preview by</span>
            <XMark size={15}/>
            <span style={{ fontSize:11.5,color:C.t2 }}><span style={{fontWeight:500}}>Xhibitur</span> <span style={{fontWeight:400}}>Rewards</span></span>
          </span>
        </div>

      </div>
    </div>
  );
}

// A reward is burned the moment the customer taps, in front of staff. What
// follows is only a display window: the number ticks, the ring drains, the
// dot pulses. A screenshot does none of that, which is the whole check -
// staff are told "if it isn't moving, it's a screenshot".
function RedeemBlock({ slug, email, reward }) {
  const [claim,setClaim] = useState(null);     // null until the server answers
  const [left,setLeft] = useState(0);
  const [busy,setBusy] = useState(false);
  const [err,setErr] = useState("");

  const call = async (action, allowNew) => {
    const r = await fetch("/.netlify/functions/redeem-reward", {
      method:"POST", headers:{"Content-Type":"application/json"},
      body:JSON.stringify({ slug, email, reward, action, allowNew }),
    });
    if (!r.ok) throw new Error("Could not reach the server");
    return r.json();
  };

  useEffect(()=>{
    let gone = false;
    call("status").then(d=>{ if(!gone){ setClaim(d); if(d.secondsLeft) setLeft(d.secondsLeft); } })
                  .catch(()=>{ if(!gone) setClaim({ state:"ready" }); });
    return ()=>{ gone = true; };
  },[slug,email]);

  // Count down from the server's own expiry, never the phone's clock.
  useEffect(()=>{
    if (!claim || claim.state!=="live") return;
    const end = Date.now() + (claim.secondsLeft||0)*1000;
    const t = setInterval(()=>{
      const rem = Math.max(0, (end-Date.now())/1000);
      setLeft(rem);
      if (rem<=0) { clearInterval(t); setClaim(c=>({ ...c, state:"used" })); }
    }, 100);
    return ()=>clearInterval(t);
  },[claim && claim.state, claim && claim.secondsLeft]);

  const go = async () => {
    setBusy(true); setErr("");
    try {
      const d = await call("redeem", true);
      setClaim(d); setLeft(d.secondsLeft||0);
    } catch (e) { setErr("Couldn't redeem just now. Check your connection and try again."); }
    setBusy(false);
  };

  if (!claim) return (
    <div style={{ padding:"28px 0",textAlign:"center",fontSize:13,color:C.t4 }}>Checking your reward…</div>
  );

  // ── already spent ──
  if (claim.state==="used") return (
    <div style={{ background:C.bg2,border:`1px solid ${C.b2}`,borderRadius:16,padding:"30px 24px",
                  textAlign:"center",marginBottom:24 }}>
      <div style={{ width:60,height:60,borderRadius:"50%",background:C.bg3,border:`1px solid ${C.b3}`,
                    display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 16px" }}>
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke={C.t4} strokeWidth="2"
             strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
      </div>
      <div style={{ fontSize:18,fontWeight:700,color:C.t2,marginBottom:6 }}>Already used</div>
      <div style={{ fontSize:13,color:C.t4,lineHeight:1.6 }}>
        This reward was redeemed.<br/>Start collecting again on your next visit.
      </div>
    </div>
  );

  // ── live window ──
  if (claim.state==="live") {
    const total = claim.windowSeconds || 60;
    const R = 78, CIRC = 2*Math.PI*R;
    const low = left <= 10;
    const col = low ? "#F97316" : C.vi;
    return (
      <div style={{ background:C.bg2,border:`1px solid ${C.b2}`,borderRadius:16,
                    padding:"26px 24px",textAlign:"center",marginBottom:24 }}>
        <div style={{ display:"inline-flex",alignItems:"center",gap:7,background:"rgba(52,211,153,.12)",
                      border:"1px solid rgba(52,211,153,.35)",borderRadius:30,padding:"6px 14px",
                      fontSize:11.5,fontWeight:700,color:"#34D399",marginBottom:18 }}>
          <span style={{ width:7,height:7,borderRadius:7,background:"#34D399",
                         animation:"xbPulse 1s ease-in-out infinite" }}/>
          Verified live
        </div>

        <div style={{ position:"relative",width:176,height:176,margin:"0 auto 18px" }}>
          <svg width="176" height="176" viewBox="0 0 176 176" style={{ transform:"rotate(-90deg)",display:"block" }}>
            <circle cx="88" cy="88" r={R} fill="none" stroke={C.b2} strokeWidth="8"/>
            <circle cx="88" cy="88" r={R} fill="none" stroke={col} strokeWidth="8" strokeLinecap="round"
                    strokeDasharray={CIRC} strokeDashoffset={CIRC*(1-left/total)}/>
          </svg>
          <div style={{ position:"absolute",inset:0,display:"flex",flexDirection:"column",
                        alignItems:"center",justifyContent:"center" }}>
            <div style={{ fontSize:54,fontWeight:900,letterSpacing:"-.04em",lineHeight:1,
                          color:low?"#F97316":C.t1,fontVariantNumeric:"tabular-nums" }}>
              {Math.ceil(left)}
            </div>
            <div style={{ fontSize:10.5,letterSpacing:".14em",textTransform:"uppercase",
                          color:C.t4,marginTop:4 }}>seconds left</div>
          </div>
        </div>

        <div style={{ fontSize:20,fontWeight:800,color:C.t1,marginBottom:4 }}>{reward}</div>
        <div style={{ fontSize:13,color:C.t3,marginBottom:16 }}>Show this screen to staff</div>
        <div style={{ fontFamily:"monospace",fontSize:17,letterSpacing:".12em",color:C.vi,
                      background:C.bg3,border:`1px solid ${C.b2}`,borderRadius:10,padding:"10px 0",fontWeight:600 }}>
          {claim.code}
        </div>
      </div>
    );
  }

  // ── ready to redeem ──
  return (
    <div style={{ marginBottom:24 }}>
      <div style={{ background:C.vi,borderRadius:16,padding:"22px 24px",marginBottom:14,
                    boxShadow:`0 12px 32px ${C.vi}35` }}>
        <div style={{ fontSize:11,color:"#000",opacity:.7,fontWeight:800,textTransform:"uppercase",
                      letterSpacing:".07em",marginBottom:6 }}>Reward earned</div>
        <div style={{ fontSize:24,fontWeight:900,color:"#000",letterSpacing:"-.02em" }}>{reward}</div>
      </div>

      <button onClick={go} disabled={busy}
        style={{ ...btnP(),width:"100%",fontSize:16,fontWeight:800,padding:"17px",
                 boxShadow:`0 10px 28px ${C.vi}30` }}>
        {busy ? "Starting…" : "Redeem now"}
      </button>

      <div style={{ display:"flex",alignItems:"flex-start",gap:9,background:"rgba(249,115,22,.08)",
                    border:"1px solid rgba(249,115,22,.28)",borderRadius:12,padding:"12px 13px",marginTop:12,
                    textAlign:"left" }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F97316" strokeWidth="2"
             strokeLinecap="round" style={{flexShrink:0,marginTop:1}}>
          <path d="M12 8v5M12 16.5v.01"/><circle cx="12" cy="12" r="9"/></svg>
        <div style={{ fontSize:12.5,color:C.t2,lineHeight:1.55 }}>
          <b style={{color:C.t1}}>Tap this in front of staff.</b> It can only be used once.
        </div>
      </div>

      {err && <div style={{ fontSize:12.5,color:C.err,marginTop:10 }}>{err}</div>}
    </div>
  );
}

function CheckInPage() {
  const { nav } = useNav();
  const w=useW(); const mob=w<640; const tab=w<1024;
  const px = mob?16:24;
  const slug = window.location.hash.replace(/^#\/?checkin\/?/,"").split("?")[0] || "";
  
  const [step,setStep]=useState("checkin");
  const [email,setEmail]=useState("");
  const [name,setName]=useState("");
  const [busy,setBusy]=useState(false);
  const [err,setErr]=useState("");
  const [redeemCode,setRedeemCode]=useState("");
  
  const [bizName,setBizName]=useState(slug.replace(/-/g," ").replace(/\b\w/g,c=>c.toUpperCase()));
  const [bizLocation,setBizLocation]=useState("");
  const [bizAddress,setBizAddress]=useState("");
  const [featureImage,setFeatureImage]=useState(null);
  const [programName,setProgramName]=useState("Loyalty Rewards");
  const [goal,setGoal]=useState(10);
  const [reward,setReward]=useState("Free item");
  const [stamps,setStamps]=useState(0);
  const [tiers,setTiers]=useState(null);
  const [unlockedTier,setUnlockedTier]=useState(null);
  const [promoTitle,setPromoTitle]=useState("");
  const [promoDesc,setPromoDesc]=useState("");
  const [promoButtonText,setPromoButtonText]=useState("");
  const [promoButtonLink,setPromoButtonLink]=useState("");
  const [bizLogo,setBizLogo]=useState("");
  const [legal,setLegal]=useState(null);
  const [optIn,setOptIn]=useState(true);
  const [hp,setHp]=useState("");   // honeypot: must stay empty
  
  useEffect(()=>{
    if (!slug) return;
    fetch("/.netlify/functions/record-redemption", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ slug, email:"", reward:"__scan__" }) }).catch(()=>{});
    fetch(`/.netlify/functions/get-qr-rules?slug=${slug}`)
      .then(r=>r.json())
      .then(data=>{
        if (data.name) setBizName(data.name);
        if (data.rewardGoal) setGoal(data.rewardGoal);
        if (data.rewardName) setReward(data.rewardName);
        if (data.programName) setProgramName(data.programName);
        if (data.tiers) setTiers(data.tiers);
        if (data.bizLocation) setBizLocation(data.bizLocation);
        if (data.bizAddress) setBizAddress(data.bizAddress);
        if (data.featureImage) setFeatureImage(data.featureImage);
        if (data.promoTitle) setPromoTitle(data.promoTitle);
        if (data.promoDesc) setPromoDesc(data.promoDesc);
        if (data.promoButtonText) setPromoButtonText(data.promoButtonText);
        if (data.promoButtonLink) setPromoButtonLink(data.promoButtonLink);
        if (data.logoImage) setBizLogo(data.logoImage);
      }).catch(()=>{});
  },[slug]);

  const COOLDOWN_MS = 4*60*60*1000;

  const waitMessage = (ms) => {
    const mins = Math.ceil(ms/60000);
    if (mins < 60) return `Come back in ${mins} minute${mins===1?"":"s"} to earn another stamp`;
    const hrs = Math.ceil(ms/3600000);
    return `Come back in ${hrs} hour${hrs===1?"":"s"} to earn another stamp`;
  };

  // Records the event and lets the server enforce the cooldown.
  // Returns { ok } on success, or { ok:false, cooldown:true, ... } if rejected.
  const postRedemption = async (rewardLabel) => {
    try {
      const r = await fetch("/.netlify/functions/record-redemption", {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          slug,
          email: email.trim().toLowerCase(),
          reward: rewardLabel||"reward",
          // Sent so the server can build this person's member record on the
          // very first check-in, which is what makes them win-back eligible.
          businessName: bizName,
          goal,
          rewardName: reward,
          optIn,
        })
      });
      if (r.status === 429) {
        const d = await r.json().catch(()=>({}));
        return { ok:false, cooldown:true, retryAfterMs: d.retryAfterMs||0, message: d.message };
      }
      return { ok:true };
    } catch {
      // Network failure: don't strand a guest at the counter.
      return { ok:true, offline:true };
    }
  };

  const handleCheckin = async e => {
    e.preventDefault();
    // A filled honeypot means a script, not a guest. Fail silently so the
    // bot sees a normal-looking response and doesn't retune.
    if (hp) { setStep("success"); return; }
    if (!email) { setErr("Email required"); return; }
    setBusy(true); setErr("");

    const key = `stamps_${slug}_${email.trim().toLowerCase()}`;
    const now = Date.now();

    try {
      // Fast path: block the obvious repeat without a round trip.
      const lastTime = localStorage.getItem(`${key}_last`);
      if (lastTime && now - parseInt(lastTime) < COOLDOWN_MS) {
        setErr(waitMessage(COOLDOWN_MS - (now - parseInt(lastTime))));
        setBusy(false);
        return;
      }

      const current = parseInt(localStorage.getItem(key)||"0");
      const newStamps = current + 1;

      // Work out what this check-in earns before committing anything.
      let mode = "stamp", label = "stamp", tierHit = null, isGold = false;
      if (tiers && tiers.length > 0) {
        tierHit = tiers.find(t=>t.stamps===newStamps) || null;
        if (tierHit) {
          mode = "tier";
          label = tierHit.reward;
          isGold = tierHit.stamps === tiers[tiers.length-1].stamps;
        }
      }
      if (!tierHit && newStamps >= goal) { mode = "reward"; label = reward; }

      // The server is the authority. Nothing is written locally until it agrees.
      const res = await postRedemption(label);
      if (!res.ok && res.cooldown) {
        // Re-sync the local clock so the fast path matches the server.
        localStorage.setItem(`${key}_last`, String(now - (COOLDOWN_MS - res.retryAfterMs)));
        setErr(res.message || waitMessage(res.retryAfterMs));
        setBusy(false);
        return;
      }

      const code = `${slug.slice(0,4).toUpperCase()}-${Math.random().toString(36).slice(2,6).toUpperCase()}`;
      localStorage.setItem(`${key}_last`, String(now));
      if (name) localStorage.setItem(`${key}_name`, name);

      if (mode === "tier") {
        localStorage.setItem(key, isGold ? "0" : String(newStamps));
        if (isGold) localStorage.setItem(`${key}_gold`, "true");
        setRedeemCode(code);
        setStamps(isGold ? 0 : newStamps);
        setUnlockedTier({...tierHit, redemptionCode:code, isGold});
        setStep("tier");
      } else if (mode === "reward") {
        localStorage.setItem(key, "0");
        setRedeemCode(code);
        setStamps(0);
        setStep("success");
      } else {
        localStorage.setItem(key, String(newStamps));
        setStamps(newStamps);
        setStep("success");
      }
    } catch (e) {
      setErr("Error: " + e.message);
    }
    setBusy(false);
  };

  const getLogoInitials = () => bizName.split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase();

  return (
    <div style={{ background:`linear-gradient(135deg, ${C.bg} 0%, ${C.bg2} 100%)`, minHeight:"100vh", padding:`${px}px`, paddingBottom:px+32, overflowX:"hidden" }}>
      {/* Header/Hero Section */}
      <div style={{ marginBottom:32, textAlign:"center" }}>
        <div style={{ display:"inline-block", marginBottom:16 }}>
          <div style={{ width:80,height:80,borderRadius:16,background:C.vi,display:"flex",alignItems:"center",justifyContent:"center",fontSize:32,fontWeight:900,color:"#000",boxShadow:`0 16px 40px ${C.vi}40`,overflow:"hidden" }}>
            {bizLogo
              ? <img src={bizLogo} alt={bizName} style={{width:"100%",height:"100%",objectFit:"cover",display:"block"}}/>
              : getLogoInitials()}
          </div>
        </div>
        <h1 style={{ fontSize:`clamp(22px,5vw,28px)`,fontWeight:900,color:C.t1,marginBottom:8,letterSpacing:"-0.02em" }}>You're checking in</h1>
        <div style={{ fontSize:18,fontWeight:800,color:C.vi,marginBottom:4 }}>{bizName}</div>
        {(bizLocation || bizAddress) && (
          <div style={{ fontSize:13,color:C.t4,marginTop:8,display:"flex",alignItems:"center",justifyContent:"center",gap:6,flexWrap:"wrap" }}>
            {bizLocation && <span>📍 {bizLocation}</span>}
            {bizAddress && bizLocation && <span>·</span>}
            {bizAddress && <span>{bizAddress}</span>}
          </div>
        )}
      </div>

      {/* Feature Image */}
      {featureImage && (
        <div style={{ width:"100%",maxWidth:420,margin:"0 auto 28px",borderRadius:16,overflow:"hidden",background:C.bg2,border:`1px solid ${C.b2}`,boxShadow:`0 8px 24px ${C.bg4}` }}>
          <img src={featureImage} alt="" style={{width:"100%",height:140,objectFit:"cover"}}/>
        </div>
      )}

      {/* Main Content */}
      {step==="checkin" && (
        <>
          {/* Program Info Card */}
          <div style={{ background:C.bg2,border:`1px solid ${C.b2}`,borderRadius:16,padding:"20px",marginBottom:24,boxShadow:`0 4px 16px ${C.bg4}` }}>
            <div style={{ fontSize:12,fontWeight:700,color:C.vi,letterSpacing:".08em",marginBottom:8,textTransform:"uppercase" }}>Earn rewards</div>
            <p style={{ fontSize:15,color:C.t3,lineHeight:1.6,marginBottom:0 }}>
              Check in today to earn 1 stamp. Collect <strong style={{color:C.t1}}>{goal}</strong> to unlock <strong style={{color:C.vi}}>{reward}</strong>.
            </p>
          </div>

          {/* Benefits */}
          <div style={{ background:`${C.vi}08`,borderRadius:16,padding:"20px",marginBottom:24,border:`1px solid ${C.vi}22` }}>
            {[
              {icon:"⭐",text:"Earn rewards for every visit"},
              {icon:"🎁",text:"Unlock exclusive member benefits"},
              {icon:"📱",text:"No app download needed"}
            ].map((b,i)=>(
              <div key={i} style={{ display:"flex",gap:14,alignItems:"flex-start",paddingBottom:i<2?14:0,marginBottom:i<2?14:0,borderBottom:i<2?`1px solid ${C.vi}22`:"none" }}>
                <span style={{fontSize:18,flexShrink:0}}>{b.icon}</span>
                <span style={{fontSize:14,color:C.t3,lineHeight:1.5,fontWeight:500}}>{b.text}</span>
              </div>
            ))}
          </div>

          {/* Email Form */}
          <form onSubmit={handleCheckin} style={{ display:"flex",flexDirection:"column",gap:12,marginBottom:20 }}>
            <div>
              <label style={{ fontSize:12,fontWeight:600,color:C.t4,display:"block",marginBottom:8 }}>
                Email address <span style={{color:C.vi}}>*</span>
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={e=>setEmail(e.target.value)}
                placeholder="you@email.com"
                style={{...inp,width:"100%",padding:"13px 16px",fontSize:14,background:C.bg3,border:`1px solid ${C.b2}`,borderRadius:12,fontWeight:500}}
                onFocus={e=>e.target.style.borderColor=C.vi}
                onBlur={e=>e.target.style.borderColor=C.b2}
              />
              <div style={{ fontSize:11,color:C.t4,marginTop:7,lineHeight:1.5 }}>
                Needed to hold your stamps so they're there on your next visit.
              </div>
            </div>
            <div>
              <label style={{ fontSize:12,fontWeight:600,color:C.t4,display:"block",marginBottom:8 }}>Name (optional)</label>
              <input
                type="text"
                value={name}
                onChange={e=>setName(e.target.value)}
                placeholder="First name"
                style={{...inp,width:"100%",padding:"13px 16px",fontSize:14,background:C.bg3,border:`1px solid ${C.b2}`,borderRadius:12,fontWeight:500}}
                onFocus={e=>e.target.style.borderColor=C.vi}
                onBlur={e=>e.target.style.borderColor=C.b2}
              />
            </div>
            <input type="text" name="company" value={hp} onChange={e=>setHp(e.target.value)}
                   tabIndex={-1} autoComplete="off" aria-hidden="true"
                   style={{ position:"absolute",left:"-9999px",width:1,height:1,opacity:0 }}/>
            {/* Promotional consent. Unchecking it still earns the stamp -
                it only stops the offer emails. */}
            <label style={{ display:"flex",alignItems:"flex-start",gap:11,cursor:"pointer",
                            background:C.bg3,border:`1px solid ${optIn?C.vi+"44":C.b2}`,borderRadius:12,
                            padding:"13px 15px",transition:"border-color .15s" }}>
              <input
                type="checkbox"
                checked={optIn}
                onChange={e=>setOptIn(e.target.checked)}
                style={{ width:17,height:17,marginTop:1,accentColor:C.vi,flexShrink:0,cursor:"pointer" }}
              />
              <span style={{ fontSize:12.5,color:C.t3,lineHeight:1.55 }}>
                Email me offers and rewards from {bizName}.
                <span style={{ display:"block",color:C.t4,fontSize:11,marginTop:3 }}>
                  Optional. Uncheck and you'll still earn stamps — you just won't get offers. Unsubscribe any time.
                </span>
              </span>
            </label>
            {err && <div style={{fontSize:13,color:C.err,background:C.err+"0c",border:`1px solid ${C.err}22`,borderRadius:10,padding:"12px",textAlign:"center",fontWeight:500}}>{err}</div>}
            <button type="submit" disabled={busy} style={{...btnP(),fontSize:15,fontWeight:700,padding:"15px",width:"100%",boxShadow:`0 8px 24px ${C.vi}30`,transition:"all .2s"}}>{busy?"Checking in...":"Check in & earn stamp"}</button>
          </form>

          {/* Member Link */}
          <div style={{ textAlign:"center",fontSize:13,color:C.t4 }}>
            Already a member? <span onClick={()=>setStep("member")} style={{color:C.vi,fontWeight:700,cursor:"pointer",textDecoration:"underline"}}>View my rewards</span>
          </div>
        </>
      )}

      {/* Success State */}
      {(step==="success" || step==="tier") && (
        <div style={{ textAlign:"center",maxWidth:400,margin:"0 auto" }}>
          <div style={{ fontSize:64,marginBottom:20,animation:"pulse 1s infinite" }}>🎉</div>
          {step==="tier" && unlockedTier ? (
            <>
              <h2 style={{fontSize:24,fontWeight:900,color:C.t1,marginBottom:12}}>Tier Unlocked!</h2>
              <p style={{fontSize:15,color:C.t3,marginBottom:24}}>{unlockedTier.level}<br/>{unlockedTier.reward}</p>
              {unlockedTier.isGold && (
                <>
                  <div style={{background:C.vi,borderRadius:16,padding:"24px",marginBottom:24,boxShadow:`0 12px 32px ${C.vi}40`}}>
                    <div style={{fontSize:11,color:"#000",marginBottom:10,fontWeight:700,textTransform:"uppercase",letterSpacing:".06em"}}>Your reward code</div>
                    <div style={{fontSize:28,fontWeight:900,color:"#000",fontFamily:"monospace",letterSpacing:".12em",marginBottom:12}}>{redeemCode}</div>
                    <div style={{fontSize:12,color:"#000",opacity:0.8}}>Show at counter to claim</div>
                  </div>
                </>
              )}
            </>
          ) : (
            <>
              <h2 style={{fontSize:24,fontWeight:900,color:C.t1,marginBottom:24}}>Stamp earned!</h2>
              <div style={{marginBottom:24}}>
                <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:10,marginBottom:18,maxWidth:280,margin:"0 auto 18px"}}>
                  {Array.from({length:goal}).map((_,i)=>(
                    <div key={i} style={{aspectRatio:"1",borderRadius:"12px",background:i<stamps?C.vi:C.bg3,border:`2px solid ${i<stamps?C.vi:C.b2}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:15,fontWeight:800,color:i<stamps?"#000":C.t4,boxShadow:i<stamps?`0 6px 16px ${C.vi}30`:"none",transition:"all .3s"}}>{i<stamps?"✓":i+1}</div>
                  ))}
                </div>
                <div style={{fontSize:14,color:C.t3,fontWeight:600}}>{stamps}/{goal} stamps</div>
                <div style={{fontSize:12,color:C.t4,marginTop:6}}>{goal-stamps} more to unlock {reward}</div>
              </div>
              {stamps >= goal && email && (
                <RedeemBlock slug={slug} email={email.trim().toLowerCase()} reward={reward}/>
              )}
            </>
          )}
          <button onClick={()=>{setStep("checkin");setEmail("");setName("");setErr("");}} style={{...btnP(),fontSize:15,fontWeight:700,padding:"13px 32px",boxShadow:`0 8px 24px ${C.vi}30`}}>Check in again</button>
        </div>
      )}

      {/* Member View */}
      {step==="member" && (
        <div style={{ maxWidth:400,margin:"0 auto" }}>
          <div style={{textAlign:"center",marginBottom:28}}>
            <div style={{fontSize:48,marginBottom:16}}>⭐</div>
            <h2 style={{fontSize:22,fontWeight:900,color:C.t1,marginBottom:8}}>Your rewards</h2>
            <p style={{fontSize:13,color:C.t4}}>Keep earning stamps toward your next reward</p>
          </div>
          <div style={{background:C.bg2,borderRadius:16,padding:"24px",textAlign:"center",border:`1px solid ${C.b2}`,marginBottom:20,boxShadow:`0 4px 16px ${C.bg4}`}}>
            <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:10,marginBottom:20,maxWidth:280,margin:"0 auto 20px"}}>
              {Array.from({length:goal}).map((_,i)=>(
                <div key={i} style={{aspectRatio:"1",borderRadius:"12px",background:i<stamps?C.vi:C.bg3,border:`2px solid ${i<stamps?C.vi:C.b2}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,fontWeight:800,color:i<stamps?"#000":C.t4,boxShadow:i<stamps?`0 6px 16px ${C.vi}30`:"none"}}>{i<stamps?"✓":i+1}</div>
              ))}
            </div>
            <div style={{fontSize:14,color:C.t3,fontWeight:600}}>{stamps}/{goal} stamps collected</div>
            <div style={{fontSize:12,color:C.t4,marginTop:8}}>Earn {goal-stamps} more for your {reward}</div>
          </div>
          <button onClick={()=>setStep("checkin")} style={{...btnP(),fontSize:15,fontWeight:700,padding:"14px",width:"100%",boxShadow:`0 8px 24px ${C.vi}30`}}>Check in now</button>
        </div>
      )}

      {/* Promo Section */}
      {promoTitle && promoDesc && (
        <div style={{ background:C.bg2,border:`1px solid ${C.b2}`,borderRadius:16,padding:"20px",marginTop:24,marginBottom:20,textAlign:"center",boxShadow:`0 4px 16px ${C.bg4}` }}>
          <div style={{ fontSize:13,fontWeight:700,color:C.vi,letterSpacing:".08em",marginBottom:8,textTransform:"uppercase" }}>{promoTitle}</div>
          <p style={{ fontSize:13,color:C.t3,lineHeight:1.6,marginBottom:16,margin:0 }}>{promoDesc}</p>
          {promoButtonText && promoButtonLink && (
            <a href={promoButtonLink} target="_blank" rel="noopener noreferrer" style={{...btnP(),fontSize:13,fontWeight:700,padding:"11px 22px",display:"inline-block",textDecoration:"none"}}>
              {promoButtonText}
            </a>
          )}
        </div>
      )}

      {/* Footer */}
      <div style={{textAlign:"center",marginTop:32,paddingTop:20,borderTop:`1px solid ${C.b1}`}}>
        <div style={{fontSize:10,color:C.t4,fontWeight:500}}>Powered by Xhibitur Rewards</div>
        <div style={{marginTop:8,display:"flex",gap:14,justifyContent:"center",flexWrap:"wrap"}}>
          <span onClick={()=>setLegal("privacy")} style={{fontSize:10,color:C.t3,cursor:"pointer",textDecoration:"underline"}}>Privacy Policy</span>
          <span onClick={()=>setLegal("terms")} style={{fontSize:10,color:C.t3,cursor:"pointer",textDecoration:"underline"}}>Terms of Use</span>
        </div>
        {legal && <LegalModal type={legal} onClose={()=>setLegal(null)}/>}
      </div>
    </div>
  );
}


function StickerOrderPage() {
  const { user } = useAuth(); const { nav } = useNav();
  const w=useW(); const mob=w<640;
  const [bizName,setBizName]=useState(user?.name||"");
  const [addr1,setAddr1]=useState(""); const [addr2,setAddr2]=useState("");
  const [city,setCity]=useState(""); const [state,setState]=useState(""); const [zip,setZip]=useState("");
  const [err,setErr]=useState(""); const [loading,setLoading]=useState(false);
  const si={...inp,background:C.bg3,border:`1px solid ${C.b2}`};
  const handleOrder = async e => {
    e.preventDefault();
    if (!bizName||!addr1||!city||!state||!zip) { setErr("Please fill in all required fields."); return; }
    if (!user) { nav("signup"); return; }
    setLoading(true); setErr("");
    try {
      const res=await fetch("/.netlify/functions/create-checkout",{ method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({ priceId:"price_1TfQtIId1xxQI6ctWeURjbPJ",email:user.email,mode:"payment",metadata:{type:"sticker_order",bizName,address:`${addr1}${addr2?", "+addr2:""}, ${city}, ${state} ${zip}`} }) });
      const data=await res.json();
      if (data.url){window.location.href=data.url;}else setErr("Something went wrong. Please try again or email info@xhibitur.com");
    }catch(x){setErr("Something went wrong. Please try again or email info@xhibitur.com");}
    setLoading(false);
  };
  return (
    <DashShell>
      <PgHead title="Order Sticker Kit" sub="Co-branded QR stickers delivered to your door."/>
      <div style={{ maxWidth:mob?undefined:600 }}>
        <div style={{ ...card(),padding:mob?16:20,marginBottom:16,border:`1px solid ${C.vi}25`,background:C.viDim }}>
          <div style={{ fontWeight:700,fontSize:14,color:C.t1,marginBottom:8 }}>📦 What you get</div>
          <div style={{ fontSize:13,color:C.t3,lineHeight:1.7 }}>Professional co-branded QR stickers with your business name and the Xhibitur Rewards logo. Weatherproof vinyl — perfect for counters, windows, menus and tables.</div>
        </div>
        <form onSubmit={handleOrder} style={{ display:"flex",flexDirection:"column",gap:16 }}>
          <div style={{ ...card(true),padding:mob?18:22,border:`2px solid ${C.vi}`,background:C.viDim,borderRadius:14 }}>
            <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:10 }}>
              <div><div style={{ fontSize:16,fontWeight:700,color:C.t1,marginBottom:4 }}>🏷 10 Co-Branded QR Stickers</div><div style={{ fontSize:13,color:C.t3,lineHeight:1.6 }}>Weatherproof vinyl · Gold on Black · Your business name + QR code</div></div>
              <div style={{ textAlign:"right",flexShrink:0 }}><div style={{ fontSize:28,fontWeight:900,color:C.vi,letterSpacing:"-.04em" }}>$29.99</div><div style={{ fontSize:11,color:C.t4 }}>one-time · free shipping</div></div>
            </div>
          </div>
          <div><label style={lbl}>Business name (appears on sticker)</label><input value={bizName} onChange={e=>setBizName(e.target.value)} placeholder="Harlem Cafe" style={si} required onFocus={e=>e.target.style.borderColor=C.vi} onBlur={e=>e.target.style.borderColor=C.b2}/></div>
          <div>
            <label style={lbl}>Shipping address</label>
            <div style={{ display:"flex",flexDirection:"column",gap:8 }}>
              <input value={addr1} onChange={e=>setAddr1(e.target.value)} placeholder="Street address" style={si} required onFocus={e=>e.target.style.borderColor=C.vi} onBlur={e=>e.target.style.borderColor=C.b2}/>
              <input value={addr2} onChange={e=>setAddr2(e.target.value)} placeholder="Apt, suite, unit (optional)" style={si} onFocus={e=>e.target.style.borderColor=C.vi} onBlur={e=>e.target.style.borderColor=C.b2}/>
              <div style={{ display:"grid",gridTemplateColumns:"1fr 80px 100px",gap:8 }}>
                <input value={city} onChange={e=>setCity(e.target.value)} placeholder="City" style={si} required onFocus={e=>e.target.style.borderColor=C.vi} onBlur={e=>e.target.style.borderColor=C.b2}/>
                <input value={state} onChange={e=>setState(e.target.value)} placeholder="NY" maxLength={2} style={si} required onFocus={e=>e.target.style.borderColor=C.vi} onBlur={e=>e.target.style.borderColor=C.b2}/>
                <input value={zip} onChange={e=>setZip(e.target.value)} placeholder="10001" maxLength={5} style={si} required onFocus={e=>e.target.style.borderColor=C.vi} onBlur={e=>e.target.style.borderColor=C.b2}/>
              </div>
            </div>
          </div>
          {err && <div style={{ background:C.err+"15",border:`1px solid ${C.err}30`,borderRadius:8,padding:"10px 13px",color:C.err,fontSize:13 }}>{err}</div>}
          <div style={{ ...card(),padding:16,border:`1px solid ${C.b2}` }}>
            <div style={{ display:"flex",justifyContent:"space-between",marginBottom:8 }}><span style={{ fontSize:13,color:C.t4 }}>10 Co-Branded QR Stickers</span><span style={{ fontSize:13,fontWeight:700,color:C.t1 }}>$29.99</span></div>
            <div style={{ display:"flex",justifyContent:"space-between",marginBottom:8 }}><span style={{ fontSize:13,color:C.t4 }}>Shipping</span><span style={{ fontSize:13,color:C.ok,fontWeight:600 }}>Free</span></div>
            <div style={{ borderTop:`1px solid ${C.b2}`,paddingTop:8,display:"flex",justifyContent:"space-between" }}><span style={{ fontSize:14,fontWeight:700,color:C.t1 }}>Total</span><span style={{ fontSize:16,fontWeight:900,color:C.vi }}>$29.99</span></div>
          </div>
          <button type="submit" disabled={loading} style={{ ...btnP(C.vi,true),fontSize:15,padding:"14px",boxShadow:`0 0 30px ${C.viGlo}`,opacity:loading?.7:1 }}>{loading?"Redirecting to checkout…":"Order 10 stickers — $29.99 →"}</button>
          <p style={{ textAlign:"center",fontSize:12,color:C.t4,margin:0 }}>Free shipping · Delivered in 7-10 business days · Weatherproof vinyl</p>
        </form>
      </div>
    </DashShell>
  );
}

function BroadcastPage() {
  const { user } = useAuth();
  const w=useW(); const mob=w<640;
  const [subject,setSubject]=useState("");
  const [message,setMessage]=useState("");
  const [busy,setBusy]=useState(false);
  const [result,setResult]=useState(null);
  const [err,setErr]=useState("");
  const bizSlug=user?.name?.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,50)||"";
  const bizName=user?.name||"Your Business";
  const si={...inp,background:C.bg3,border:`1px solid ${C.b2}`};
  const send=async()=>{
    if(!subject.trim()){setErr("Please enter a subject line.");return;}
    if(!message.trim()){setErr("Please enter a message.");return;}
    if(message.trim().length<20){setErr("Message is too short. Write at least a sentence.");return;}
    setBusy(true);setErr("");setResult(null);
    try{
      const res=await fetch("/.netlify/functions/send-broadcast",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({businessSlug:bizSlug,businessName:bizName,subject:subject.trim(),message:message.trim(),userEmail:user?.email})});
      const data=await res.json();
      if(data.success){setResult(data);setSubject("");setMessage("");}else setErr(data.error||"Something went wrong. Please try again.");
    }catch(e){setErr("Something went wrong. Please try again.");}
    setBusy(false);
  };
  return (
    <DashShell>
      <PgHead title="Campaigns" sub="Reach the customers you already have."/>
      <CampaignSegs/>
      <div style={{ maxWidth:mob?undefined:580 }}>
        <div style={{ ...card(),padding:mob?14:18,marginBottom:16,border:`1px solid ${C.vi}25`,background:C.viDim }}>
          <div style={{ fontWeight:700,fontSize:14,color:C.t1,marginBottom:6 }}>📣 How this works</div>
          <div style={{ fontSize:13,color:C.t3,lineHeight:1.7 }}>Your message goes to every customer who checked in and saved their email at your loyalty page. Each email is personalized with their current stamp count.</div>
        </div>
        {result && (
          <div style={{ ...card(),padding:mob?16:22,marginBottom:16,border:`1px solid ${C.ok}30`,background:C.ok+"08",textAlign:"center" }}>
            <div style={{ fontSize:36,marginBottom:10 }}>✅</div>
            <div style={{ fontSize:17,fontWeight:800,color:C.t1,marginBottom:6 }}>Broadcast sent!</div>
            <div style={{ fontSize:14,color:C.t4,marginBottom:4 }}>Delivered to <strong style={{ color:C.ok }}>{result.sent}</strong> of {result.total} members.</div>
            <button onClick={()=>setResult(null)} style={{ ...btnG(),fontSize:13,padding:"9px 20px",marginTop:16 }}>Send another</button>
          </div>
        )}
        {!result && (
          <div style={{ ...card(true),padding:mob?18:24,border:`1px solid ${C.b2}` }}>
            <div style={{ display:"flex",flexDirection:"column",gap:16 }}>
              <div style={{ background:C.bg4,border:`1px solid ${C.b2}`,borderRadius:8,padding:"10px 14px" }}>
                <div style={{ fontSize:11,fontWeight:700,color:C.t4,textTransform:"uppercase",letterSpacing:".07em",marginBottom:4 }}>From</div>
                <div style={{ fontSize:13,color:C.t3 }}>{bizName} via Xhibitur Rewards &lt;notifications@xhibitur.com&gt;</div>
              </div>
              <div><label style={lbl}>Subject line</label><input value={subject} onChange={e=>setSubject(e.target.value)} placeholder="e.g. Special offer just for our loyal customers 🎉" style={si} onFocus={e=>e.target.style.borderColor=C.vi} onBlur={e=>e.target.style.borderColor=C.b2}/></div>
              <div>
                <label style={lbl}>Message</label>
                <textarea value={message} onChange={e=>setMessage(e.target.value)} placeholder="e.g. Hey! We're running a buy-one-get-one on all lattes this Friday only." rows={5} style={{ ...si,resize:"vertical",minHeight:120,lineHeight:1.6 }} onFocus={e=>e.target.style.borderColor=C.vi} onBlur={e=>e.target.style.borderColor=C.b2}/>
              </div>
              {err && <div style={{ background:C.err+"15",border:`1px solid ${C.err}30`,borderRadius:8,padding:"10px 13px",color:C.err,fontSize:13 }}>{err}</div>}
              <button onClick={send} disabled={busy} style={{ ...btnP(C.vi,true),fontSize:15,padding:"13px",opacity:busy?.7:1 }}>{busy?"Sending...":"Send to all members →"}</button>
              <p style={{ textAlign:"center",fontSize:12,color:C.t4,margin:0 }}>All emails include an unsubscribe link · CAN-SPAM compliant</p>
            </div>
          </div>
        )}
      </div>
    </DashShell>
  );
}

function AdminPage() {
  const { user } = useAuth();
  const [data,setData] = useState({ users:[], members:[], loading:true });
  const [runningWinback,setRunningWinback] = useState(false);
  const [winbackMsg,setWinbackMsg] = useState("");

  useEffect(()=>{
    if (user?.email !== ADMIN_EMAIL) return;
    fetch("/.netlify/functions/admin-data", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ adminEmail: user.email }) })
      .then(r=>r.json()).then(d=>{
        if (!d.error) setData({ users:d.users||[], members:d.members||[], loading:false });
        else setData(d=>({...d,loading:false}));
      }).catch(()=>setData(d=>({...d,loading:false})));
  },[user?.email]);

  if (user?.email !== ADMIN_EMAIL) return null;

  const { users, members, loading } = data;
  const now = Date.now();
  const proUsers = users.filter(u=>u.plan==="pro");
  const trialUsers = users.filter(u=>u.plan==="trial");
  const atRisk = members.filter(m=>{ const d=new Date(m.last_visit||m.created_at); return (now-d.getTime())>(45*864e5); });
  const winbackSent = members.filter(m=>m.winback_sent_at);
  const totalStamps = members.reduce((a,m)=>a+(m.stamps||0),0);
  const avgStamps = members.length ? (totalStamps/members.length).toFixed(1) : "0";

  const runWinback = async () => {
    setRunningWinback(true); setWinbackMsg("");
    try {
      const r = await fetch("https://xhibitur-winback-scheduler.james-berry-2e2.workers.dev/run-winback");
      const t = await r.text();
      setWinbackMsg(r.ok ? "✅ Win-back run complete" : `❌ Error: ${t}`);
    } catch(e) { setWinbackMsg(`❌ ${e.message}`); }
    setRunningWinback(false);
  };

  const card2 = (accent) => ({ ...card(), padding:"16px 20px", borderLeft:`3px solid ${accent||C.vi}` });
  const statCard = (icon,label,value,accent) => (
    <div style={card2(accent)}>
      <div style={{ fontSize:20,marginBottom:4 }}>{icon}</div>
      <div style={{ fontSize:28,fontWeight:800,color:accent||C.vi,lineHeight:1 }}>{loading?"–":value}</div>
      <div style={{ fontSize:12,color:C.t4,marginTop:4 }}>{label}</div>
    </div>
  );

  return (
    <DashShell>
      <PgHead title="🔧 Admin" sub="Xhibitur Rewards — internal dashboard"/>

      {/* Stat cards */}
      <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(160px,1fr))",gap:10,marginBottom:20 }}>
        {statCard("👥","Total Users",users.length,C.vi)}
        {statCard("✅","Pro (Paying)",proUsers.length,"#10b981")}
        {statCard("⏳","On Trial",trialUsers.length,C.am)}
        {statCard("◆","Loyalty Members",members.length,C.cy)}
        {statCard("⚠️","At-Risk (45d+)",atRisk.length,"#ef4444")}
        {statCard("📨","Win-backs Sent",winbackSent.length,C.fu)}
        {statCard("🏷","Avg Stamps",avgStamps,C.vi)}
        {statCard("💰","MRR (est)","$"+(proUsers.length*49.99).toFixed(0),"#10b981")}
      </div>

      {/* Quick links */}
      <div style={{ ...card(),padding:"16px 20px",marginBottom:20 }}>
        <div style={{ fontSize:12,fontWeight:700,color:C.t4,textTransform:"uppercase",letterSpacing:".08em",marginBottom:12 }}>Quick Links</div>
        <div style={{ display:"flex",gap:8,flexWrap:"wrap" }}>
          {[
            { label:"Stripe Dashboard", url:"https://dashboard.stripe.com" },
            { label:"Supabase", url:"https://supabase.com/dashboard" },
            { label:"Netlify", url:"https://app.netlify.com" },
            { label:"Sticker Mule", url:"https://www.stickermule.com" },
            { label:"Cloudflare", url:"https://dash.cloudflare.com" },
          ].map(l=>(
            <a key={l.label} href={l.url} target="_blank" rel="noreferrer" style={{ ...btnP(C.vi,true),fontSize:12,padding:"7px 12px",textDecoration:"none",display:"inline-flex",alignItems:"center" }}>{l.label} ↗</a>
          ))}
          <button onClick={runWinback} disabled={runningWinback} style={{ ...btnP(),fontSize:12,padding:"7px 12px",opacity:runningWinback?.6:1 }}>
            {runningWinback?"Running…":"▶ Run Win-back Now"}
          </button>
        </div>
        {winbackMsg && <div style={{ marginTop:10,fontSize:13,color:C.t2 }}>{winbackMsg}</div>}
      </div>

      {/* Recent signups */}
      <div style={{ ...card(),padding:"16px 20px",marginBottom:20 }}>
        <div style={{ fontSize:12,fontWeight:700,color:C.t4,textTransform:"uppercase",letterSpacing:".08em",marginBottom:12 }}>Recent Signups</div>
        {loading ? <div style={{ color:C.t4,fontSize:13 }}>Loading…</div> : users.length===0 ? <div style={{ color:C.t4,fontSize:13 }}>No users yet</div> : (
          <div style={{ display:"flex",flexDirection:"column",gap:8 }}>
            {users.slice(0,20).map(u=>(
              <div key={u.id} style={{ display:"flex",alignItems:"center",justifyContent:"space-between",padding:"10px 12px",background:C.bg3,borderRadius:8,gap:12,flexWrap:"wrap" }}>
                <div>
                  <div style={{ fontSize:13,fontWeight:600,color:C.t1 }}>{u.name||"—"}</div>
                  <div style={{ fontSize:12,color:C.t4 }}>{u.email}</div>
                </div>
                <div style={{ display:"flex",alignItems:"center",gap:8 }}>
                  <Tag color={u.plan==="pro"?"#10b981":C.am}>{u.plan==="pro"?"Pro":"Trial"}</Tag>
                  <span style={{ fontSize:11,color:C.t4 }}>{u.created_at?new Date(u.created_at).toLocaleDateString():""}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* At-risk members */}
      <div style={{ ...card(),padding:"16px 20px",marginBottom:20,borderLeft:`3px solid #ef4444` }}>
        <div style={{ fontSize:12,fontWeight:700,color:"#ef4444",textTransform:"uppercase",letterSpacing:".08em",marginBottom:12 }}>⚠️ At-Risk Members (45+ days inactive)</div>
        {loading ? <div style={{ color:C.t4,fontSize:13 }}>Loading…</div> : atRisk.length===0 ? <div style={{ color:C.t4,fontSize:13 }}>No at-risk members</div> : (
          <div style={{ display:"flex",flexDirection:"column",gap:8 }}>
            {atRisk.slice(0,30).map(m=>{
              const days = Math.floor((now-new Date(m.last_visit||m.created_at).getTime())/864e5);
              return (
                <div key={m.id} style={{ display:"flex",alignItems:"center",justifyContent:"space-between",padding:"10px 12px",background:C.bg3,borderRadius:8,gap:12,flexWrap:"wrap" }}>
                  <div>
                    <div style={{ fontSize:13,fontWeight:600,color:C.t1 }}>{m.email||"Guest"}</div>
                    <div style={{ fontSize:12,color:C.t4 }}>{m.business_slug}</div>
                  </div>
                  <div style={{ display:"flex",alignItems:"center",gap:8 }}>
                    <Tag color="#ef4444">{days}d ago</Tag>
                    <span style={{ fontSize:11,color:C.t4 }}>{m.stamps||0} stamps</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* All loyalty members */}
      <div style={{ ...card(),padding:"16px 20px",marginBottom:20 }}>
        <div style={{ fontSize:12,fontWeight:700,color:C.t4,textTransform:"uppercase",letterSpacing:".08em",marginBottom:12 }}>All Loyalty Members ({members.length})</div>
        {loading ? <div style={{ color:C.t4,fontSize:13 }}>Loading…</div> : members.length===0 ? <div style={{ color:C.t4,fontSize:13 }}>No members yet</div> : (
          <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
            {members.slice(0,50).map(m=>{
              const days = Math.floor((now-new Date(m.last_visit||m.created_at).getTime())/864e5);
              return (
                <div key={m.id} style={{ display:"flex",alignItems:"center",justifyContent:"space-between",padding:"9px 12px",background:C.bg3,borderRadius:8,gap:12,flexWrap:"wrap" }}>
                  <div>
                    <div style={{ fontSize:13,fontWeight:500,color:C.t1 }}>{m.email||"Guest"}</div>
                    <div style={{ fontSize:11,color:C.t4 }}>{m.business_slug}</div>
                  </div>
                  <div style={{ display:"flex",alignItems:"center",gap:8 }}>
                    <Tag color={C.vi}>{m.stamps||0} stamps</Tag>
                    <span style={{ fontSize:11,color:days>45?"#ef4444":C.t4 }}>{days}d ago</span>
                    {m.winback_sent_at && <Tag color={C.fu}>wb sent</Tag>}
                  </div>
                </div>
              );
            })}
            {members.length>50 && <div style={{ fontSize:12,color:C.t4,textAlign:"center",paddingTop:8 }}>Showing 50 of {members.length} members</div>}
          </div>
        )}
      </div>
    </DashShell>
  );
}


// ── Mystery Box ───────────────────────────────────────────────────────────────
const DEVICE_KEY = "xr_device";
function getDeviceId() {
  try {
    let d = localStorage.getItem(DEVICE_KEY);
    if (!d) { d = "dev_" + Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem(DEVICE_KEY, d); }
    return d;
  } catch { return "dev_anon"; }
}

function MysteryBoxPage() {
  const w=useW(); const mob=w<640; const px = mob?16:24;
  const slug = window.location.hash.replace(/^#\/?play\/?/,"").split("?")[0] || "";

  const [stage,setStage]=useState("pick");     // pick | opening | result | claimed
  const [picked,setPicked]=useState(null);
  const [busy,setBusy]=useState(false);
  const [err,setErr]=useState("");
  const [res,setRes]=useState(null);           // server response for this roll
  const [usedReroll,setUsedReroll]=useState(false);
  const [email,setEmail]=useState("");
  const [consent,setConsent]=useState(false);
  const [prize,setPrize]=useState(null);       // { label, url } after claiming
  const [businessName,setBusinessName]=useState("");
  const [legal,setLegal]=useState(null);
  const [odds,setOdds]=useState(null);

  // Campaign details are needed before the first tap, so the business name can
  // sit under the headline on arrival. This lookup never rolls or records a play.
  useEffect(()=>{
    if (!slug) return;
    let cancelled = false;
    fetch("/.netlify/functions/mystery-play", {
      method:"POST", headers:{"Content-Type":"application/json"},
      body: JSON.stringify({ slug, action:"info" }),
    })
      .then(r=>r.json())
      .then(d=>{
        if (cancelled || !d) return;
        if (d.businessName) setBusinessName(d.businessName);
        setOdds({ winRate:d.winRate, allowReroll:d.allowReroll, rulesUrl:d.termsUrl||"" });
      })
      .catch(()=>{});
    return ()=>{ cancelled = true; };
  },[slug]);

  const roll = async (boxIndex, rerollOf) => {
    setPicked(boxIndex);
    setStage("opening");
    setBusy(true); setErr("");
    const started = Date.now();
    try {
      const r = await fetch("/.netlify/functions/mystery-play", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({ slug, deviceId:getDeviceId(), rerollOf: rerollOf||undefined }),
      });
      const d = await r.json();
      // Let the box animation breathe even if the request was instant.
      const wait = Math.max(0, 900 - (Date.now()-started));
      await new Promise(s=>setTimeout(s,wait));
      if (!r.ok) {
        setErr(d.message || "Something went wrong. Try again in a moment.");
        setStage("pick"); setPicked(null); setBusy(false);
        return;
      }
      if (rerollOf) setUsedReroll(true);
      if (d.businessName) setBusinessName(d.businessName);
      setRes(d);
      setStage("result");
    } catch {
      setErr("Couldn't reach the server. Check your connection.");
      setStage("pick"); setPicked(null);
    }
    setBusy(false);
  };

  const claim = async e => {
    e.preventDefault();
    if (!consent) { setErr("Please accept the terms to claim your prize."); return; }
    setBusy(true); setErr("");
    try {
      const r = await fetch("/.netlify/functions/mystery-claim", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({ playToken: res.playToken, email, consent:true }),
      });
      const d = await r.json();
      if (!r.ok) { setErr(d.message || "Couldn't claim that prize."); setBusy(false); return; }
      setPrize({ label:d.label, url:d.url });
      setStage("claimed");
    } catch { setErr("Couldn't reach the server."); }
    setBusy(false);
  };

  const box = (i) => {
    const isPicked = picked===i;
    const opening = stage==="opening";
    const revealed = stage==="result" || stage==="claimed";
    const isWinner = revealed && isPicked && res?.won;
    return (
      <button key={i} disabled={stage!=="pick"||busy} onClick={()=>roll(i)}
        style={{
          aspectRatio:"1", borderRadius:18, cursor:stage==="pick"?"pointer":"default",
          border:`2px solid ${isWinner?C.vi:(isPicked?C.vi:C.b2)}`,
          background: isPicked ? `linear-gradient(160deg, ${C.vi}22, ${C.bg3})` : C.bg2,
          display:"flex", alignItems:"center", justifyContent:"center",
          fontSize: mob?34:42, transition:"all .25s",
          transform: opening&&isPicked ? "scale(1.06)" : (revealed&&!isPicked ? "scale(.93)" : "scale(1)"),
          opacity: revealed&&!isPicked ? .35 : 1,
          boxShadow: isWinner ? `0 12px 36px ${C.vi}44` : "none",
        }}>
        {revealed && isPicked ? (res?.won ? "🎁" : "🫙") : (opening&&isPicked ? "✨" : "📦")}
      </button>
    );
  };

  return (
    <div style={{ background:`linear-gradient(135deg, ${C.bg} 0%, ${C.bg2} 100%)`, minHeight:"100vh", padding:`${px}px`, paddingBottom:px+32 }}>
      <div style={{ maxWidth:440, margin:"0 auto" }}>

        <div style={{ textAlign:"center", marginBottom:28 }}>
          <div style={{ fontSize:12,fontWeight:700,color:C.vi,letterSpacing:".14em",textTransform:"uppercase",marginBottom:10 }}>Free to play</div>
          <h1 style={{ fontSize:`clamp(24px,6vw,32px)`,fontWeight:900,color:C.t1,letterSpacing:"-0.03em",lineHeight:1.1 }}>Pick a box</h1>
          {businessName && <div style={{ fontSize:15,fontWeight:700,color:C.t2,marginTop:8,letterSpacing:"-0.01em" }}>{businessName}</div>}
          <p style={{ fontSize:14,color:C.t3,marginTop:10,lineHeight:1.55 }}>
            {stage==="pick" && "One free try. No purchase, no app."}
            {stage==="opening" && "Opening…"}
            {stage==="result" && (res?.won ? "You won." : "Not this time.")}
            {stage==="claimed" && "Prize unlocked."}
          </p>
        </div>

        <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12,marginBottom:16 }}>
          {[0,1,2].map(box)}
        </div>

        {/* Odds disclosure, shown before entry (NY GBL 369-ee). */}
        {stage==="pick" && odds && typeof odds.winRate === "number" && (
          <div style={{ textAlign:"center", marginBottom:22 }}>
            <div style={{ fontSize:12, color:C.t3, lineHeight:1.6 }}>
              Odds of winning: <strong style={{color:C.t2,fontWeight:700}}>{Math.round(odds.winRate*100)}%</strong> per try
              {odds.allowReroll && <> · <strong style={{color:C.t2,fontWeight:700}}>{Math.round((1-Math.pow(1-odds.winRate,2))*100)}%</strong> if you use your second try</>}
            </div>
            <div style={{ fontSize:11, color:C.t4, marginTop:6, lineHeight:1.6 }}>
              One entry per person per day · 18+ · No purchase necessary
              {odds.rulesUrl && <> · <a href={odds.rulesUrl} target="_blank" rel="noopener noreferrer" style={{color:C.vi,fontWeight:600,textDecoration:"underline"}}>Official Rules</a></>}
            </div>
          </div>
        )}

        {err && <div style={{fontSize:13,color:C.err,background:C.err+"0c",border:`1px solid ${C.err}22`,borderRadius:10,padding:"12px",textAlign:"center",marginBottom:16}}>{err}</div>}

        {/* ---- Result: won, not yet claimed ---- */}
        {stage==="result" && res?.won && (
          <div>
            <div style={{ background:C.bg2,border:`1px solid ${C.vi}`,borderRadius:16,padding:"20px",textAlign:"center",marginBottom:16 }}>
              <div style={{fontSize:11,fontWeight:700,color:C.vi,letterSpacing:".12em",textTransform:"uppercase",marginBottom:8}}>Your prize</div>
              <div style={{fontSize:20,fontWeight:900,color:C.t1}}>{res.prizeLabel}</div>
              {res.winCopy && <p style={{fontSize:13,color:C.t3,marginTop:10,lineHeight:1.55}}>{res.winCopy}</p>}
            </div>

            <form onSubmit={claim} style={{ display:"flex",flexDirection:"column",gap:12,marginBottom:14 }}>
              <input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@email.com"
                style={{...inp,width:"100%",padding:"13px 16px",fontSize:14,background:C.bg3,border:`1px solid ${C.b2}`,borderRadius:12}}
                onFocus={e=>e.target.style.borderColor=C.vi} onBlur={e=>e.target.style.borderColor=C.b2}/>
              <label style={{ display:"flex",gap:10,alignItems:"flex-start",fontSize:12,color:C.t3,lineHeight:1.5,cursor:"pointer" }}>
                <input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} style={{marginTop:2,flexShrink:0,accentColor:C.vi,width:16,height:16}}/>
                <span>
                  I am 18 or older and accept the{" "}
                  <a href={res.termsUrl||"#"} target="_blank" rel="noopener noreferrer" style={{color:C.vi,fontWeight:600}}>Official Rules</a>
                  {" "}and{" "}
                  <span onClick={e=>{e.preventDefault();e.stopPropagation();setLegal("privacy");}} style={{color:C.vi,fontWeight:600,textDecoration:"underline",cursor:"pointer"}}>Privacy Policy</span>, and agree to receive email about this prize.
                </span>
              </label>
              <button type="submit" disabled={busy||!consent} style={{...btnP(),color:"#000",fontSize:15,fontWeight:700,padding:"14px",width:"100%",opacity:consent?1:.5}}>
                {busy?"Claiming…":"Claim my prize"}
              </button>
            </form>

            {res.canReroll && !usedReroll && (
              <button onClick={()=>{ if(window.confirm("Trying again gives up this prize. You might win nothing. Continue?")) roll(picked, res.playToken); }}
                style={{...btnG(),fontSize:13,padding:"12px",width:"100%"}}>
                Give it up and try again
              </button>
            )}
            <p style={{fontSize:11,color:C.t3,textAlign:"center",marginTop:12,lineHeight:1.5}}>
              {res.canReroll && !usedReroll ? "One second try only. If you try again, this prize is gone for good." : "This was your second try — it's final."}
            </p>
          </div>
        )}

        {/* ---- Result: lost ---- */}
        {stage==="result" && !res?.won && (
          <div style={{ textAlign:"center" }}>
            <div style={{ background:C.bg2,border:`1px solid ${C.b2}`,borderRadius:16,padding:"22px",marginBottom:16 }}>
              <div style={{fontSize:17,fontWeight:800,color:C.t1,marginBottom:8}}>
                {res?.soldOut ? "All prizes claimed" : "No prize this time"}
              </div>
              <p style={{fontSize:13,color:C.t3,lineHeight:1.55,margin:0}}>
                {res?.soldOut
                  ? "Everything's been given away for now. Check back soon."
                  : (res?.loseCopy || "Come back tomorrow for another free try.")}
              </p>
            </div>
            {res?.canReroll && !usedReroll && !res?.soldOut && (
              <button onClick={()=>roll(picked, res.playToken)} style={{...btnP(),color:"#000",fontSize:15,fontWeight:700,padding:"14px",width:"100%"}}>
                Try once more
              </button>
            )}
          </div>
        )}

        {/* ---- Claimed ---- */}
        {stage==="claimed" && prize && (
          <div style={{ textAlign:"center" }}>
            <div style={{ fontSize:52,marginBottom:14 }}>🎉</div>
            <div style={{ background:C.vi,borderRadius:16,padding:"24px",marginBottom:18,boxShadow:`0 12px 32px ${C.vi}40` }}>
              <div style={{fontSize:11,color:"#000",fontWeight:700,letterSpacing:".1em",textTransform:"uppercase",marginBottom:10}}>{prize.label}</div>
              <a href={prize.url} target="_blank" rel="noopener noreferrer"
                style={{ display:"inline-block",background:"#000",color:C.vi,borderRadius:10,padding:"12px 24px",fontSize:14,fontWeight:800,textDecoration:"none" }}>
                Open my prize
              </a>
            </div>
            <p style={{fontSize:12,color:C.t3,lineHeight:1.55}}>
              We've sent a copy to {email}. Save this link — it's yours.
            </p>
          </div>
        )}

        <div style={{textAlign:"center",marginTop:32,paddingTop:18,borderTop:`1px solid ${C.b1}`}}>
          <div style={{fontSize:10,color:C.t4}}>Powered by Xhibitur Rewards</div>
        <div style={{marginTop:8,display:"flex",gap:14,justifyContent:"center",flexWrap:"wrap"}}>
          <span onClick={()=>setLegal("privacy")} style={{fontSize:10,color:C.t3,cursor:"pointer",textDecoration:"underline"}}>Privacy Policy</span>
          <span onClick={()=>setLegal("terms")} style={{fontSize:10,color:C.t3,cursor:"pointer",textDecoration:"underline"}}>Terms of Use</span>
        </div>
        {legal && <LegalModal type={legal} onClose={()=>setLegal(null)}/>}
        </div>
      </div>
    </div>
  );
}

function MysteryPage() {
  const { user } = useAuth();
  const w=useW(); const mob=w<640;
  const [camps,setCamps]=useState([]);
  const [loading,setLoading]=useState(true);
  const [sel,setSel]=useState(null);
  const [msg,setMsg]=useState("");
  const si={...inp,fontSize:14,padding:"11px 13px",background:C.bg3,border:`1px solid ${C.b2}`};

  // form
  const [name,setName]=useState("");
  const [displayName,setDisplayName]=useState("");
  const [slug,setSlug]=useState("");
  const [winRate,setWinRate]=useState(40);
  const [allowReroll,setAllowReroll]=useState(true);
  const [active,setActive]=useState(true);
  const [termsUrl,setTermsUrl]=useState("");
  const [privacyUrl,setPrivacyUrl]=useState("");
  const [winCopy,setWinCopy]=useState("");
  const [loseCopy,setLoseCopy]=useState("");
  const [bulk,setBulk]=useState("");
  const [bulkLabel,setBulkLabel]=useState("");
  const [busy,setBusy]=useState(false);

  const api = (payload) => fetch("/.netlify/functions/mystery-admin", {
    method:"POST", headers:{"Content-Type":"application/json"},
    body: JSON.stringify({ userEmail:user?.email, ...payload }),
  }).then(r=>r.json().then(d=>({ ok:r.ok, d })));

  const load = () => {
    if (!user?.email) return;
    api({ action:"load" }).then(({d})=>{ if(d.campaigns) setCamps(d.campaigns); }).finally(()=>setLoading(false));
  };
  useEffect(load,[user?.email]);

  const edit = c => {
    setSel(c); setMsg("");
    setName(c.name||""); setDisplayName(c.display_name||""); setSlug(c.slug||"");
    setWinRate(Math.round((c.win_rate ?? .4)*100));
    setAllowReroll(c.allow_reroll !== false);
    setActive(c.active !== false);
    setTermsUrl(c.terms_url||""); setPrivacyUrl(c.privacy_url||"");
    setWinCopy(c.win_copy||""); setLoseCopy(c.lose_copy||"");
    setBulk(""); setBulkLabel("");
  };

  const blank = () => {
    setSel({ id:null }); setMsg("");
    setName(""); setDisplayName(""); setSlug(""); setWinRate(40); setAllowReroll(true); setActive(true);
    setTermsUrl(""); setPrivacyUrl(""); setWinCopy(""); setLoseCopy(""); setBulk(""); setBulkLabel("");
  };

  const save = async () => {
    if (!name.trim()) { setMsg("Give the giveaway a name."); return; }
    if (!termsUrl.trim()) { setMsg("An Official Rules URL is required before this giveaway can run."); return; }
    setBusy(true); setMsg("");
    const { ok, d } = await api({ action:"save", campaign:{
      id: sel?.id || undefined, name:name.trim(), displayName:displayName.trim(), slug: slug.trim() || name.trim(),
      winRate: Math.max(0,Math.min(100,Number(winRate)))/100,
      allowReroll, active, termsUrl:termsUrl.trim(), privacyUrl:privacyUrl.trim(),
      winCopy:winCopy.trim(), loseCopy:loseCopy.trim(),
    }});
    setBusy(false);
    if (!ok) { setMsg(d.message || d.error || "Couldn't save."); return; }
    setMsg("Saved.");
    setSel(s=>({ ...(s||{}), id:d.id, slug:d.slug }));
    load();
  };

  const upload = async () => {
    if (!sel?.id) { setMsg("Save the giveaway before adding prizes."); return; }
    if (!bulk.trim()) { setMsg("Paste some URLs first."); return; }
    setBusy(true); setMsg("");
    const { ok, d } = await api({ action:"addPrizes", campaignId:sel.id, raw:bulk, defaultLabel:bulkLabel.trim()||"Prize" });
    setBusy(false);
    if (!ok) { setMsg(d.message || (d.error==="no_valid_urls" ? "No valid URLs found. Each line needs to start with http:// or https://" : "Upload failed.")); return; }
    setMsg(`Added ${d.added} prize${d.added===1?"":"s"}${d.skipped?`, skipped ${d.skipped}`:""}.`);
    setBulk(""); load();
  };

  const del = async c => {
    if (!window.confirm(`Delete "${c.name}" and all its prizes? This can't be undone.`)) return;
    await api({ action:"delete", campaignId:c.id });
    setSel(null); load();
  };

  const publicUrl = sel?.slug ? `https://rewards.xhibitur.com/#/play/${sel.slug}` : "";

  return (
    <DashShell>
      <PgHead title="Campaigns" sub="Reach the customers you already have."
        action={<button onClick={blank} style={{ ...btnP(),fontSize:13,padding:"10px 18px" }}>+ New giveaway</button>}/>
      <CampaignSegs/>

      {loading ? <div style={{ textAlign:"center",padding:"40px 0",color:C.t4 }}>Loading…</div> : (
        <div style={{ display:"flex",flexDirection:"column",gap:16 }}>

          {camps.length===0 && !sel && (
            <Empty icon="🎁" title="No giveaways yet" body="Create one, paste in your prize links, and share the QR."
              cta={<button onClick={blank} style={{ ...btnP(),padding:"12px 24px" }}>Create giveaway</button>}/>
          )}

          {camps.map(c=>(
            <div key={c.id} style={{ background:C.bg2,border:`1px solid ${sel?.id===c.id?C.vi:C.b2}`,borderRadius:14,padding:16 }}>
              <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:12,flexWrap:"wrap" }}>
                <div>
                  <div style={{ fontSize:15,fontWeight:800,color:C.t1,marginBottom:4 }}>{c.name} {!c.active && <span style={{fontSize:11,color:C.t4,fontWeight:600}}>· paused</span>}</div>
                  <div style={{ fontSize:12,color:C.t4 }}>/play/{c.slug} · {Math.round((c.win_rate??.4)*100)}% win rate</div>
                </div>
                <div style={{ display:"flex",gap:8 }}>
                  <button onClick={()=>edit(c)} style={{...btnG(),fontSize:12,padding:"8px 14px"}}>Edit</button>
                  <button onClick={()=>del(c)} style={{...btnG(),fontSize:12,padding:"8px 14px",color:C.err}}>Delete</button>
                </div>
              </div>
              <div style={{ display:"grid",gridTemplateColumns:mob?"1fr 1fr":"repeat(4,1fr)",gap:10,marginTop:14 }}>
                {[["Prizes left",c.available],["Claimed",c.claimed],["Plays",c.totalPlays],["Wins",c.totalWins]].map(([k,v])=>(
                  <div key={k} style={{ background:C.bg3,borderRadius:10,padding:"10px 12px" }}>
                    <div style={{ fontSize:10,color:C.t4,textTransform:"uppercase",letterSpacing:".08em",marginBottom:4 }}>{k}</div>
                    <div style={{ fontSize:18,fontWeight:900,color:v===0&&k==="Prizes left"?C.err:C.t1 }}>{v}</div>
                  </div>
                ))}
              </div>
              {c.available===0 && c.totalPrizes>0 && (
                <div style={{ fontSize:12,color:C.err,marginTop:10 }}>Out of prizes — players will be told everything's claimed until you add more.</div>
              )}
            </div>
          ))}

          {sel && (
            <div style={{ background:C.bg2,border:`1px solid ${C.b2}`,borderRadius:14,padding:18,display:"flex",flexDirection:"column",gap:14 }}>
              <div style={{ fontSize:14,fontWeight:800,color:C.t1 }}>{sel.id?"Edit giveaway":"New giveaway"}</div>

              <div>
                <label style={lbl}>Name</label>
                <input value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Xie Bao Summer Drop" style={si}/>
                <div style={{fontSize:11,color:C.t4,marginTop:6}}>Internal only \u2014 guests never see this.</div>
              </div>

              <div>
                <label style={lbl}>Business name shown to guests (optional)</label>
                <input value={displayName} onChange={e=>setDisplayName(e.target.value)} placeholder="e.g. Xie Bao Crabhouse" style={si}/>
                <div style={{fontSize:11,color:C.t4,marginTop:6}}>Appears under the headline on the play page. Leave blank to show no business name.</div>
              </div>

              <div style={{ display:"grid",gridTemplateColumns:mob?"1fr":"1fr 1fr",gap:12 }}>
                <div>
                  <label style={lbl}>Link name</label>
                  <input value={slug} onChange={e=>setSlug(e.target.value)} placeholder="auto from name" style={si}/>
                </div>
                <div>
                  <label style={lbl}>Win rate: {winRate}%</label>
                  <input type="range" min="0" max="100" value={winRate} onChange={e=>setWinRate(e.target.value)} style={{width:"100%",accentColor:C.vi,marginTop:10}}/>
                </div>
              </div>

              <div style={{ display:"flex",gap:18,flexWrap:"wrap" }}>
                <label style={{ display:"flex",gap:8,alignItems:"center",fontSize:13,color:C.t3,cursor:"pointer" }}>
                  <input type="checkbox" checked={allowReroll} onChange={e=>setAllowReroll(e.target.checked)} style={{accentColor:C.vi,width:16,height:16}}/>
                  Allow one second try
                </label>
                <label style={{ display:"flex",gap:8,alignItems:"center",fontSize:13,color:C.t3,cursor:"pointer" }}>
                  <input type="checkbox" checked={active} onChange={e=>setActive(e.target.checked)} style={{accentColor:C.vi,width:16,height:16}}/>
                  Live
                </label>
              </div>

              <div style={{ background:C.vi+"0c",border:`1px solid ${C.vi}22`,borderRadius:10,padding:14 }}>
                <div style={{ fontSize:12,fontWeight:700,color:C.vi,marginBottom:10 }}>OFFICIAL RULES (REQUIRED)</div>
                <div>
                  <label style={lbl}>Official Rules URL</label>
                  <input value={termsUrl} onChange={e=>setTermsUrl(e.target.value)} placeholder="https://…/giveaway-rules" style={si}/>
                </div>
                <div style={{ fontSize:11,color:C.t4,marginTop:8,lineHeight:1.55 }}>
                  Shown next to the consent checkbox before anyone can claim a prize. It must be a real, reachable page naming the sponsoring business, the entry period, the odds, the prize and its value, and the eligibility limits. The Xhibitur Privacy Policy is linked automatically — you do not need to supply one.
                </div>
              </div>

              <div style={{ display:"grid",gridTemplateColumns:mob?"1fr":"1fr 1fr",gap:12 }}>
                <div>
                  <label style={lbl}>Message when they win</label>
                  <input value={winCopy} onChange={e=>setWinCopy(e.target.value)} placeholder="Show this at the counter." style={si}/>
                </div>
                <div>
                  <label style={lbl}>Message when they don't</label>
                  <input value={loseCopy} onChange={e=>setLoseCopy(e.target.value)} placeholder="Come back tomorrow for another try." style={si}/>
                </div>
              </div>

              <button onClick={save} disabled={busy} style={{...btnP(),fontSize:14,padding:"13px"}}>{busy?"Saving…":"Save giveaway"}</button>

              {sel.id && (
                <>
                  <div style={{ height:1,background:C.b1,margin:"4px 0" }}/>
                  <div>
                    <div style={{ fontSize:13,fontWeight:800,color:C.t1,marginBottom:8 }}>Add prizes</div>
                    <div style={{ fontSize:12,color:C.t4,marginBottom:10,lineHeight:1.55 }}>
                      One link per line. Each is handed to exactly one winner. To name them individually use <code style={{color:C.vi}}>Label | https://…</code>
                    </div>
                    <input value={bulkLabel} onChange={e=>setBulkLabel(e.target.value)} placeholder="Default prize name, e.g. Free bao bun" style={{...si,marginBottom:10}}/>
                    <textarea value={bulk} onChange={e=>setBulk(e.target.value)} rows={6}
                      placeholder={"https://example.com/code/AAA111\nhttps://example.com/code/BBB222\nFree dessert | https://example.com/code/CCC333"}
                      style={{...si,width:"100%",fontFamily:"monospace",fontSize:12,resize:"vertical"}}/>
                    <button onClick={upload} disabled={busy} style={{...btnG(),fontSize:13,padding:"11px 18px",marginTop:10}}>{busy?"Uploading…":"Upload prize links"}</button>
                  </div>

                  {publicUrl && (
                    <div style={{ background:C.bg3,borderRadius:10,padding:14 }}>
                      <div style={{ fontSize:11,color:C.t4,textTransform:"uppercase",letterSpacing:".08em",marginBottom:6 }}>Share this link</div>
                      <div style={{ fontSize:13,color:C.vi,fontWeight:600,wordBreak:"break-all",marginBottom:10 }}>{publicUrl}</div>
                      <button onClick={()=>{navigator.clipboard?.writeText(publicUrl); setMsg("Link copied.");}} style={{...btnG(),fontSize:12,padding:"8px 14px"}}>Copy link</button>
                      <div style={{ fontSize:11,color:C.t4,marginTop:10,lineHeight:1.5 }}>Point a Smart QR code at this URL to put it on a sticker.</div>
                    </div>
                  )}
                </>
              )}

              {msg && <div style={{ fontSize:13,color:msg.startsWith("Saved")||msg.startsWith("Added")||msg.startsWith("Link")?C.vi:C.err,textAlign:"center" }}>{msg}</div>}
              <button onClick={()=>setSel(null)} style={{...btnG(),fontSize:13,padding:"10px"}}>Close</button>
            </div>
          )}
        </div>
      )}
    </DashShell>
  );
}

const PROTECTED=["dashboard","dashboard/qr","dashboard/rewards","dashboard/analytics","dashboard/account","dashboard/stickers","dashboard/broadcast","dashboard/admin"];

function AppCore() {
  const { user,loading } = useAuth(); const { page,nav } = useNav();
  const [programs,setPrograms] = useState([]);

  useEffect(()=>{
    if (!user?.email) return;
    fetch("/.netlify/functions/program-data", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ action:"load", userEmail:user.email }) })
      .then(r=>r.json()).then(d=>{ if(d.programs) setPrograms(d.programs); });
  },[user?.email]);

  useEffect(()=>{
    if (loading) return;
    if (!user && PROTECTED.includes(page)) nav("login");
    if (user && (page==="login"||page==="signup")) nav("dashboard");
  },[user,loading,page]);

  if (loading) return (
    <div style={{ minHeight:"100vh",background:C.bg,display:"flex",alignItems:"center",justifyContent:"center" }}>
      <div style={{ textAlign:"center" }}>
        <div style={{ fontSize:28,color:C.vi,marginBottom:10,display:"inline-block",animation:"spin 1.1s linear infinite" }}>◆</div>
        <div style={{ fontSize:13,color:C.t4 }}>Loading…</div>
      </div>
    </div>
  );

  if (page.startsWith("checkin")) return <CheckInPage/>;
  if (page.toLowerCase().startsWith("demo/")) return <DemoPage/>;
  if (window.location.hash.includes("access_token")&&window.location.hash.includes("type=recovery")) return <ResetPassword/>;

  if (page.toLowerCase().startsWith("play/")) return <MysteryBoxPage/>;

  // Old bookmarks keep working: every pre-redesign route still resolves.
  const views = {
    home:<Landing/>, login:<Login/>, signup:<Signup/>, pricing:<PricingPage/>,
    privacy:<LegalPage type="privacy"/>,
    terms:<LegalPage type="terms"/>,
    "forgot-password":<ForgotPassword/>,
    "reset-password":<ResetPassword/>,
    dashboard:<DashHome/>,
    "dashboard/qr":<QRPage/>,
    "dashboard/rewards":<RewardsPage programs={programs} setPrograms={setPrograms}/>,
    "dashboard/analytics":<AnalyticsPage/>,
    "dashboard/customers":<AnalyticsPage/>,
    "dashboard/account":<AccountPage/>,
    "dashboard/stickers":<StickerOrderPage/>,
    "dashboard/broadcast":<BroadcastPage/>,
    "dashboard/admin": user?.email===ADMIN_EMAIL ? <AdminPage/> : <Landing/>,
  };
  return (
    <ProgramsCtx.Provider value={programs}>
      {views[page] || <NotFound/>}
    </ProgramsCtx.Provider>
  );
}

class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { error:null }; }
  static getDerivedStateFromError(err) { return { error:err }; }
  render() {
    if (this.state.error) return (
      <div style={{ minHeight:"100vh",background:"#000",display:"flex",alignItems:"center",justifyContent:"center",padding:24 }}>
        <div style={{ maxWidth:480,textAlign:"center" }}>
          <div style={{ fontSize:40,marginBottom:16 }}>⚠️</div>
          <div style={{ fontSize:20,fontWeight:700,color:"#fff",marginBottom:12 }}>Something went wrong</div>
          <div style={{ fontSize:13,color:"#666",marginBottom:24,background:"#111",padding:"12px 16px",borderRadius:10,textAlign:"left",fontFamily:"monospace",wordBreak:"break-all" }}>{this.state.error?.message||"Unknown error"}</div>
          <button onClick={()=>{ this.setState({error:null}); window.location.hash="#/dashboard"; }} style={{ background:"#d4a017",color:"#000",border:"none",borderRadius:10,padding:"12px 24px",fontSize:14,fontWeight:700,cursor:"pointer" }}>Go back to dashboard</button>
        </div>
      </div>
    );
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <RouterProvider>
        <AuthProvider>
          <AppCore/>
          <CookieBanner/>
        </AuthProvider>
      </RouterProvider>
    </ErrorBoundary>
  );
}
