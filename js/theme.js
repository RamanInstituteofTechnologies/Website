/* ============================================================
   THEME ENGINE — Raman Institute of Technologies
   Lets the whole site's color scheme be switched at runtime by
   setting CSS custom properties on :root, persisted in
   localStorage so every page stays in sync.
   ============================================================ */
(function(){

  // ---------- color helpers ----------
  function hexToRgb(hex){
    hex = hex.replace('#','');
    if(hex.length===3) hex = hex.split('').map(c=>c+c).join('');
    const num = parseInt(hex,16);
    return {r:(num>>16)&255, g:(num>>8)&255, b:num&255};
  }
  function rgbToHex(r,g,b){
    return '#'+[r,g,b].map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
  }
  function rgbStr(hex){ const {r,g,b}=hexToRgb(hex); return r+','+g+','+b; }
  function luminance(hex){
    const {r,g,b} = hexToRgb(hex);
    return (0.299*r + 0.587*g + 0.114*b)/255;
  }
  function mix(hexA, hexB, weight){ // weight = 0..1, amount of hexB
    const a = hexToRgb(hexA), b = hexToRgb(hexB);
    return rgbToHex(
      a.r + (b.r-a.r)*weight,
      a.g + (b.g-a.g)*weight,
      a.b + (b.b-a.b)*weight
    );
  }
  // HSL-based lightness adjustment — keeps hue & saturation intact (no gray/black wash-out)
  function hexToHsl(hex){
    let {r,g,b} = hexToRgb(hex); r/=255; g/=255; b/=255;
    const max=Math.max(r,g,b), min=Math.min(r,g,b);
    let h,s,l=(max+min)/2;
    if(max===min){ h=s=0; }
    else{
      const d=max-min;
      s = l>0.5 ? d/(2-max-min) : d/(max+min);
      switch(max){
        case r: h=(g-b)/d+(g<b?6:0); break;
        case g: h=(b-r)/d+2; break;
        default: h=(r-g)/d+4;
      }
      h/=6;
    }
    return {h,s,l};
  }
  function hslToHex(h,s,l){
    let r,g,b;
    if(s===0){ r=g=b=l; }
    else{
      const hue2rgb=(p,q,t)=>{
        if(t<0)t+=1; if(t>1)t-=1;
        if(t<1/6) return p+(q-p)*6*t;
        if(t<1/2) return q;
        if(t<2/3) return p+(q-p)*(2/3-t)*6;
        return p;
      };
      const q = l<0.5 ? l*(1+s) : l+s-l*s;
      const p = 2*l-q;
      r=hue2rgb(p,q,h+1/3); g=hue2rgb(p,q,h); b=hue2rgb(p,q,h-1/3);
    }
    return rgbToHex(r*255,g*255,b*255);
  }
  function setLightness(hex, targetL){
    const {h,s} = hexToHsl(hex);
    // keep some saturation floor so very desaturated inputs still read as a color, not flat gray
    const sAdj = Math.max(s, 0.18);
    return hslToHex(h, sAdj, targetL);
  }
  function darkenToward(hex, targetLum){
    // targetLum is approximate perceptual target; map to an HSL lightness that is a bit lower
    const {l} = hexToHsl(hex);
    const targetL = Math.min(l, targetLum + 0.06);
    return setLightness(hex, Math.max(0.14, targetL));
  }
  function lightenToward(hex, targetLum){
    const {l} = hexToHsl(hex);
    const targetL = Math.max(l, targetLum);
    return setLightness(hex, Math.min(0.97, targetL));
  }

  // Given 2 (or 3) brand colors, derive the full site palette.
  function deriveTheme(colors){
    const sorted = colors.slice().sort((a,b)=>luminance(a)-luminance(b));
    let dark = sorted[0];
    let light = sorted[sorted.length-1];
    let accent = sorted.length >= 3 ? sorted[1] : sorted[0];

    // Ensure the "ink" color is dark enough to read as body/heading text & button bg
    let ink = luminance(dark) > 0.42 ? darkenToward(dark, 0.30) : dark;
    // Ensure background is light enough
    let bg = luminance(light) < 0.85 ? lightenToward(light, 0.94) : light;
    // Accent (gold-equivalent): legible on light bg, not too pale
    let acc = luminance(accent) > 0.62 ? darkenToward(accent, 0.5) : accent;
    if (mix(acc,acc,0) === ink) acc = mix(accent, '#000000', 0.2);

    const darker   = darkenToward(ink, 0.16);
    const muted    = mix(ink, bg, 0.55);
    const border   = mix(acc, bg, 0.55);
    const tint1    = mix(bg, light, 0.5);
    const tint2    = mix(bg, accent, 0.12);

    return {
      navy: ink, purple: ink, pink: darker, 'gray-700': darker,
      teal: muted, 'gray-500': muted,
      'purple-light': acc, orange: acc, gold: acc,
      'gray-200': border,
      cream: tint2, 'gray-50': tint2,
      white: bg, 'gray-100': tint1,
      'navy-rgb': rgbStr(ink), 'gold-rgb': rgbStr(acc),
      'gray700-rgb': rgbStr(darker), 'white-rgb': rgbStr(bg)
    };
  }

  // ---------- preset palettes ----------
  // Site is locked to DUSK (powder blue / lavender / peach). Set FORCE_THEME to null to bring back the admin theme picker.
  const FORCE_THEME = 'dusk';
  const PRESETS = [
    { id:'dusk', name:'Powder Blue, Lavender & Peach', colors:['#2B2A66','#8DB9F0','#F5B69E','#E9E8F8'],
      vars:{"navy": "#2B2A66", "purple": "#3B3A8E", "pink": "#2B2A66", "teal": "#6A68A0", "orange": "#F5B69E", "gold": "#E58A62", "purple-light": "#8DB9F0", "cream": "#E9E8F8", "white": "#F6F5FD", "gray-50": "#E9E8F8", "gray-100": "#DCDAF3", "gray-200": "#BDB9E6", "gray-500": "#6A68A0", "gray-700": "#2B2A66", "navy-rgb": "43,42,102", "gold-rgb": "229,138,98", "gray700-rgb": "43,42,102", "white-rgb": "246,245,253"},
      note:'Powder blue, soft lavender white and warm sunset peach. (site default)' },
    { id:'blue', name:'Royal Blue', colors:['#1B3A8C','#295DD4','#F5F6FD'],
      note:'Royal blue with soft lavender-pink gradient. (site default)' },
    { id:'green', name:'Green', colors:['#0B5D3B','#16A34A','#F1FAF4'],
      note:'Fresh green — growth, learning, trust. (site default)' },
    { id:'default',  name:'Beige & Dark Grey', colors:['#DDD0C8','#323232'],
      note:'Sophisticated beige & dark grey — upscale, editorial. (default)' },
    { id:'pastel-purple', name:'Pastel Purple & Steel Blue', colors:['#C5ADC5','#B2B5E0'],
      note:'Gentle pastel purple with light steel blue — serene & inviting.' },
    { id:'sky-blue', name:'Light Blue & Bright Blue', colors:['#E9F1FA','#00ABE4','#FFFFFF'],
      note:'Blue & white — reliable, cutting-edge tech feel.' },
    { id:'blue-mint', name:'Blue & Mint', colors:['#106EBE','#0FFCBE'],
      note:'Fresh, modern, vibrant blue and mint.' },
    { id:'pink-white', name:'Dark Pink & White', colors:['#970747','#FFFFFF'],
      note:'Warm, open — good for a caring/therapeutic tone.' },
    { id:'mono', name:'Black & White', colors:['#000000','#FFFFFF'],
      note:'Classic sleek minimalist monochrome.' },
    { id:'pink-teal-cream', name:'Pink, Teal & Cream', colors:['#FF78AC','#A8D5E3','#F2F0EA'],
      note:'Vibrant, balances warmth and professionalism.' },
    { id:'lilac-navy', name:'White Lilac & Dark Blue', colors:['#F8F8F9','#111439'],
      note:'Dynamic yet professional — gradient friendly.' },
    { id:'bluegrey', name:'Blue-Grey & White', colors:['#96C2DB','#E5EDF1','#FFFFFF'],
      note:'Soothing tranquil blue-grey and white.' },
    { id:'smoke-red', name:'White Smoke & Bright Red', colors:['#F0F0F0','#E7473C'],
      note:'Bold, striking, high-impact red & white.' },
  ];

  const STORAGE_KEY = 'rit_site_theme_v1'; // legacy key, used only for one-time migration
  const DB_KEY = 'theme';
  const CSS_VARS = ['navy','purple','pink','teal','orange','gold','purple-light','cream','white',
    'gray-50','gray-100','gray-200','gray-500','gray-700','navy-rgb','gold-rgb','gray700-rgb','white-rgb'];

  function applyVars(vars){
    const root = document.documentElement.style;
    CSS_VARS.forEach(k=>{ if(vars[k]) root.setProperty('--'+k, vars[k]); });
  }

  function applyThemeColors(colors){
    applyVars(deriveTheme(colors));
  }

  function applyPreset(id){
    const preset = PRESETS.find(p=>p.id===id);
    if(!preset) return;
    if(preset.vars){ applyVars(preset.vars); return; }
    applyThemeColors(preset.colors);
  }

  // Reads/writes go through window.DB when it's available (js/db.js loads
  // before this file on every page) so the theme participates in the same
  // optional Supabase cloud sync as everything else — meaning once cloud
  // sync is configured (see js/cloud-config.js), an admin's theme choice
  // is pushed to the cloud and broadcast to every visitor's browser, not
  // just saved locally on the admin's own device.
  function saveTheme(themeObj){
    if (window.DB && typeof window.DB.set === 'function') {
      window.DB.set(DB_KEY, themeObj);
    } else {
      try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(themeObj)); }catch(e){}
    }
  }

  function loadSavedTheme(){
    if (window.DB && typeof window.DB.get === 'function') {
      const fromDb = window.DB.get(DB_KEY);
      if (fromDb) return fromDb;
      // one-time migration: carry over a theme saved before cloud sync existed
      try{
        const legacy = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
        if (legacy) { window.DB.set(DB_KEY, legacy); return legacy; }
      }catch(e){}
      return null;
    }
    try{
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    }catch(e){ return null; }
  }

  function applySavedOrDefault(saved){
    if (FORCE_THEME) { applyPreset(FORCE_THEME); return; }
    if(!saved){ applyPreset('dusk'); return; }
    if(saved.type==='preset'){ applyPreset(saved.id); }
    else if(saved.type==='custom' && Array.isArray(saved.colors)){ applyThemeColors(saved.colors); }
    else { applyPreset('default'); }
  }

  function selectPreset(id){
    applyPreset(id);
    saveTheme({type:'preset', id});
  }

  function selectCustom(colors){
    applyThemeColors(colors);
    saveTheme({type:'custom', colors});
  }

  function resetToDefault(){
    selectPreset('default');
  }

  function initOnLoad(){
    applySavedOrDefault(loadSavedTheme());
  }

  // Pulls the latest theme from the cloud (if configured) and re-applies it
  // if it changed — this is what makes an admin's theme change show up for
  // someone who already has the site open, without them refreshing.
  let _lastAppliedRaw = null;
  async function refreshFromCloud(){
    if (!(window.DB && window.DB.cloud && window.DB.cloud.isOn())) return;
    try{
      const value = await window.DB.cloud.pull(DB_KEY);
      if (!value) return;
      const raw = JSON.stringify(value);
      if (raw === _lastAppliedRaw) return; // no change
      _lastAppliedRaw = raw;
      applySavedOrDefault(value);
    }catch(e){ /* silent — theme just stays as-is */ }
  }

  function startLiveSync(intervalMs){
    if (!(window.DB && window.DB.cloud && window.DB.cloud.isOn())) return;
    _lastAppliedRaw = JSON.stringify(loadSavedTheme());
    setInterval(refreshFromCloud, intervalMs || 20000);
    document.addEventListener('visibilitychange', () => { if(!document.hidden) refreshFromCloud(); });
  }

  // apply immediately (before paint, since this script is loaded at top of <head>)
  initOnLoad();
  // if cloud sync is configured, keep this page's theme in step with whatever
  // the admin last set, even if this tab has been open since before the change
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => startLiveSync());
  } else {
    startLiveSync();
  }

  window.RITTheme = {
    PRESETS, deriveTheme, applyThemeColors, selectPreset, selectCustom,
    resetToDefault, loadSavedTheme, hexToRgb, luminance, refreshFromCloud
  };
})();
