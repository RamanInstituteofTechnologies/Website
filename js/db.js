// ============================================================
// RAMAN INSTITUTE — DATA LAYER (js/db.js)
// ------------------------------------------------------------
// Works with ZERO setup: everything is cached in the browser's
// localStorage so the site works immediately after upload.
//
// When you connect a free Supabase project (see js/cloud-config.js
// and /supabase/schema.sql), every save is ALSO pushed to a real
// cloud Postgres database, and every page pulls the latest data
// on load. That's what makes uploaded photos / attendance / results
// visible to every visitor & every device, not just your browser.
//
// Public API (unchanged from before, so old code keeps working):
//   DB.get(key)          -> value or null
//   DB.set(key, value)   -> true/false (quota-safe, syncs to cloud)
//   DB.arr(key)          -> array (never null)
//   DB.uid()             -> unique id
// New helpers:
//   DB.compressImage(file, opts) -> Promise<dataURL>
//   DB.toast(msg, color)         -> shows a small toast if #toast exists
//   DB.cloud.isOn()               -> true if Supabase is configured
//   DB.cloud.pull(key)            -> Promise, refreshes local cache from cloud
//   DB.cloud.pullAll(onDone)      -> refreshes every known table then calls onDone()
// ============================================================

(function (global) {
  const PREFIX = 'rit_';
  const KNOWN_TABLES = ['students','attendance','gallery','alumni','courses','news','enquiries','examresults','settings','theme','examQuestions','examUnlocks','examLocks','chatbotQuestions','qpSyllabus','questionPapers'];

  // ---------- small toast helper (works even without admin dashboard's own toast) ----------
  function toast(msg, color) {
    let t = document.getElementById('toast');
    let created = false;
    if (!t) {
      t = document.createElement('div');
      t.id = 'toast';
      t.style.cssText = 'position:fixed;bottom:24px;right:24px;left:auto;background:#1e293b;border:1px solid rgba(var(--navy-rgb),0.4);color:white;padding:12px 20px;border-radius:10px;font-size:13px;font-weight:500;z-index:9999;box-shadow:0 8px 30px rgba(0,0,0,0.5);font-family:Sora,sans-serif;';
      document.body.appendChild(t);
      created = true;
    }
    t.textContent = msg;
    t.style.borderColor = color || 'rgba(var(--navy-rgb),0.4)';
    t.style.display = 'block';
    clearTimeout(t._h);
    t._h = setTimeout(() => { t.style.display = 'none'; if (created) t.remove(); }, 3200);
  }

  // ---------- quota-safe localStorage ----------
  function lsGet(key) {
    try { return JSON.parse(localStorage.getItem(PREFIX + key) || 'null'); }
    catch (e) { console.warn('DB.get parse error for', key, e); return null; }
  }
  function lsSet(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
      return true;
    } catch (e) {
      if (e && (e.name === 'QuotaExceededError' || e.code === 22)) {
        toast('⚠️ Storage full — photo too large. Try a smaller photo or connect cloud storage (see Settings).', 'rgba(239,68,68,0.5)');
      } else {
        toast('⚠️ Could not save — please try again.', 'rgba(239,68,68,0.5)');
      }
      console.error('DB.set failed for', key, e);
      return false;
    }
  }

  // ---------- image compression (fixes the "photo upload not saving" bug) ----------
  // Resizes + re-encodes as JPEG so a 4-8MB phone photo becomes ~40-150KB
  // before it ever touches localStorage or the cloud.
  function compressImage(file, opts) {
    opts = opts || {};
    const maxDim = opts.maxDim || 900;
    const quality = opts.quality || 0.75;
    return new Promise((resolve, reject) => {
      if (!file) { resolve(null); return; }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read file'));
      reader.onload = (e) => {
        const img = new Image();
        img.onerror = () => reject(new Error('Could not read image'));
        img.onload = () => {
          let w = img.width, h = img.height;
          if (w > h) { if (w > maxDim) { h = Math.round(h * (maxDim / w)); w = maxDim; } }
          else { if (h > maxDim) { w = Math.round(w * (maxDim / h)); h = maxDim; } }
          const canvas = document.createElement('canvas');
          canvas.width = w; canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  // Combines timestamp with 6 digits of randomness (not just 3) — with the
  // old version, ~50 students submitting within the same second had a real
  // chance of two landing on the exact same id. This makes that practically
  // impossible while still fitting safely in a Postgres bigint.
  function uid() { return Date.now() * 1000000 + Math.floor(Math.random() * 1000000); }

  // ---------- optional cloud sync (Supabase, or your own MySQL on Hostinger) ----------
  // Uses a single generic table `rit_data` (key text primary key, value jsonb)
  // so ANY of the tables above sync with zero extra setup per-table.
  // Two providers are supported, chosen by js/cloud-config.js:
  //   - provider: 'mysql'    -> talks to api/data.php (your own Hostinger MySQL DB)
  //   - url + anonKey set    -> talks to Supabase (unchanged from before)
  // See /supabase/schema.sql or /mysql/schema.sql + js/cloud-config.js
  const cloud = {
    _client: null,
    _loading: null,
    _resolved: null,   // null=not yet checked, false=nothing usable, 'mysql'|'supabase'|'supabase-fallback' once known
    _resolving: null,
    cfg() { return global.RIT_CLOUD || null; },

    // Best-known-so-far answer, synchronous (for UI that can't await). Call
    // resolveProvider() first wherever accuracy matters (any actual API call).
    provider() {
      if (this._resolved) return this._resolved === 'supabase-fallback' ? 'supabase' : this._resolved;
      const c = this.cfg();
      if (c && c.provider === 'mysql' && c.apiUrl) return 'mysql';
      if (c && c.url && c.anonKey) return 'supabase';
      return null;
    },
    isOn() {
      if (this._resolved) return this._resolved !== false;
      const c = this.cfg();
      return !!(c && ((c.provider === 'mysql' && c.apiUrl) || (c.url && c.anonKey) || (c.fallback && c.fallback.url && c.fallback.anonKey)));
    },

    // Figures out which backend is ACTUALLY reachable and remembers it for the
    // rest of the page's life. This is what makes one unchanged zip work on
    // Hostinger (PHP reachable -> uses it) and on Netlify/GitHub Pages/anywhere
    // else (PHP not reachable -> automatically uses the Supabase fallback in
    // js/cloud-config.js, if one is set, otherwise everything still works
    // using each browser's own local storage).
    async resolveProvider() {
      if (this._resolved !== null) return this._resolved;
      if (this._resolving) return this._resolving;
      this._resolving = (async () => {
        const c = this.cfg();
        if (!c) return (this._resolved = false);
        if (c.provider === 'mysql' && c.apiUrl) {
          try {
            const res = await fetch(c.apiUrl, {
              method: 'POST', headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ action: 'ping' })
            });
            const ct = res.headers.get('content-type') || '';
            if (res.ok && ct.indexOf('application/json') !== -1) return (this._resolved = 'mysql');
          } catch (e) { /* offline, or host blocks the request — fall through to fallback */ }
          if (c.fallback && c.fallback.url && c.fallback.anonKey) return (this._resolved = 'supabase-fallback');
          return (this._resolved = false);
        }
        if (c.url && c.anonKey) return (this._resolved = 'supabase');
        return (this._resolved = false);
      })();
      return this._resolving;
    },
    // The {url, anonKey} to use for whichever Supabase project is actually active
    // (the primary one, or the fallback one when PHP wasn't reachable).
    _supabaseCfg() {
      const c = this.cfg();
      return this._resolved === 'supabase-fallback' ? c.fallback : c;
    },

    // ---- MySQL (api/data.php) transport ----
    async _mysqlCall(action, body) {
      const c = this.cfg();
      const res = await fetch(c.apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.assign({ action }, body || {}))
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((data && data.error) || 'API request failed');
      return data;
    },
    async client() {
      if (this._client) return this._client;
      const p = await this.resolveProvider();
      if (p !== 'supabase' && p !== 'supabase-fallback') return null;
      if (!this._loading) {
        this._loading = new Promise((resolve) => {
          if (global.supabase && global.supabase.createClient) return resolve();
          const s = document.createElement('script');
          s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js';
          s.onload = () => resolve();
          s.onerror = () => { console.warn('Supabase library failed to load (offline?)'); resolve(); };
          document.head.appendChild(s);
        });
      }
      await this._loading;
      if (!global.supabase || !global.supabase.createClient) return null;
      const c = this._supabaseCfg();
      this._client = global.supabase.createClient(c.url, c.anonKey);
      return this._client;
    },
    // push one table's current local array/value up to the cloud (fire-and-forget)
    async push(key) {
      try {
        const p = await this.resolveProvider();
        if (p === 'mysql') { await this._mysqlCall('set', { key, value: lsGet(key) }); return; }
        const sb = await this.client();
        if (!sb) return;
        const value = lsGet(key);
        await sb.from('rit_data').upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: 'key' });
      } catch (e) { console.warn('cloud push failed for', key, e); }
    },
    // pull one table down from the cloud into local cache
    async pull(key) {
      try {
        const p = await this.resolveProvider();
        if (p === 'mysql') {
          const data = await this._mysqlCall('get', { key });
          if (data.value !== undefined && data.value !== null) {
            localStorage.setItem(PREFIX + key, JSON.stringify(data.value));
            return data.value;
          }
          return null;
        }
        const sb = await this.client();
        if (!sb) return null;
        const { data, error } = await sb.from('rit_data').select('value').eq('key', key).maybeSingle();
        if (error) throw error;
        if (data && data.value !== undefined && data.value !== null) {
          localStorage.setItem(PREFIX + key, JSON.stringify(data.value));
          return data.value;
        }
        return null;
      } catch (e) { console.warn('cloud pull failed for', key, e); return null; }
    },
    // Public, append-only write: visitors can add ONE item (an enquiry, a
    // chatbot question) but never read or overwrite the list. On the MySQL
    // provider the server validates + rate-limits it; on Supabase it is a
    // read-modify-write against the shared table (same trust model Supabase
    // already uses here — fine for a small site with no sensitive data).
    async append(key, item) {
      try {
        const p = await this.resolveProvider();
        if (p === 'mysql') { await this._mysqlCall('append', { key, item }); return true; }
        if (p === 'supabase' || p === 'supabase-fallback') {
          const current = await this.pull(key);
          const list = Array.isArray(current) ? current.slice() : [];
          list.unshift(item);
          if (list.length > 500) list.length = 500;
          localStorage.setItem(PREFIX + key, JSON.stringify(list));
          await this.push(key);
          return true;
        }
        return false;
      } catch (e) { console.warn('cloud append failed for', key, e); return false; }
    },
    // Starts / ends the server-side admin session. MySQL (api/data.php) only —
    // the Supabase fallback has no server, so private-data gating there is
    // enforced the same way it always was (Supabase row policies), not via a cookie.
    async adminLogin(username, password) {
      const p = await this.resolveProvider();
      if (p !== 'mysql') return false;
      try { await this._mysqlCall('adminLogin', { username, password }); return true; } catch (e) { return false; }
    },
    async adminLogout() {
      const p = await this.resolveProvider();
      if (p !== 'mysql') return;
      try { await this._mysqlCall('adminLogout', {}); } catch (e) {}
    },
    // Does a real round-trip check and returns the ACTUAL error if something's
    // wrong, so the Cloud Database settings page can tell you what to fix.
    async testConnection() {
      if (!this.isOn()) return { ok: false, error: 'No cloud database configured yet — see js/cloud-config.js.' };
      const p = await this.resolveProvider();
      if (p === 'mysql') return { ok: true };
      if (p === 'supabase-fallback') {
        try {
          const sb = await this.client();
          if (!sb) return { ok: false, error: 'Supabase library failed to load — check your internet connection.' };
          const { error } = await sb.from('rit_data').select('key').limit(1);
          if (error) return { ok: false, error: error.message || String(error) };
          return { ok: true, note: 'Using the Supabase fallback — the PHP database (api/data.php) is not reachable on this host, which is expected on Netlify/GitHub Pages/etc.' };
        } catch (e) { return { ok: false, error: (e && e.message) || String(e) }; }
      }
      if (p === 'supabase') {
        try {
          const sb = await this.client();
          if (!sb) return { ok: false, error: 'Supabase library failed to load — check your internet connection.' };
          const { error } = await sb.from('rit_data').select('key').limit(1);
          if (error) return { ok: false, error: error.message || String(error) };
          return { ok: true };
        } catch (e) { return { ok: false, error: (e && e.message) || String(e) }; }
      }
      const c = this.cfg();
      if (c && c.provider === 'mysql') {
        return { ok: false, error: c.fallback && c.fallback.url ? 'Neither api/data.php nor the Supabase fallback could be reached.' : 'api/data.php is not reachable on this host (normal on Netlify/GitHub Pages/etc — add a Supabase fallback in js/cloud-config.js for those, or use Hostinger/any PHP host).' };
      }
      return { ok: false, error: 'Could not connect.' };
    },
    async pullAll(onDone) {
      if (!this.isOn()) { if (onDone) onDone(false); return; }
      const test = await this.testConnection();
      if (!test.ok) { if (onDone) onDone(false, test.error); return; }
      try {
        const p = await this.resolveProvider();
        if (p === 'mysql') {
          const data = await this._mysqlCall('pullAll', {});
          Object.entries(data.data || {}).forEach(([k, v]) => {
            if (v !== null && v !== undefined) localStorage.setItem(PREFIX + k, JSON.stringify(v));
          });
          if (onDone) onDone(true);
          return;
        }
        await Promise.all(KNOWN_TABLES.map(k => this.pull(k)));
        if (onDone) onDone(true);
      } catch (e) { if (onDone) onDone(false, e.message); }
    },
    // upload a compressed photo to cloud storage; returns public URL or null.
    async uploadPhoto(dataURL, pathHint) {
      try {
        const p = await this.resolveProvider();
        if (p === 'mysql') {
          const data = await this._mysqlCall('uploadPhoto', { dataURL, pathHint });
          return data.url || null;
        }
        const sb = await this.client();
        if (!sb) return null;
        const blob = await (await fetch(dataURL)).blob();
        const path = `${pathHint || 'img'}_${uid()}.jpg`;
        const { error } = await sb.storage.from('photos').upload(path, blob, { contentType: 'image/jpeg', upsert: true });
        if (error) throw error;
        const { data } = sb.storage.from('photos').getPublicUrl(path);
        return data ? data.publicUrl : null;
      } catch (e) { console.warn('cloud photo upload failed', e); return null; }
    },

    // ---------- true per-row tables (no overwrite risk) ----------
    async insertRow(table, row) {
      try {
        const p = await this.resolveProvider();
        if (p === 'mysql') { await this._mysqlCall('insertRow', { table, row }); return true; }
        const sb = await this.client();
        if (!sb) return false;
        const { error } = await sb.from(table).insert(row);
        if (error) throw error;
        return true;
      } catch (e) { console.warn('cloud insertRow failed for', table, e); return false; }
    },
    async selectRows(table, matchObj) {
      try {
        const p = await this.resolveProvider();
        if (p === 'mysql') {
          const data = await this._mysqlCall('selectRows', { table, match: matchObj || {} });
          return data.rows || [];
        }
        const sb = await this.client();
        if (!sb) return [];
        let query = sb.from(table).select('*');
        if (matchObj) {
          Object.entries(matchObj).forEach(([k, v]) => { query = query.eq(k, v); });
        }
        const { data, error } = await query;
        if (error) throw error;
        return data || [];
      } catch (e) { console.warn('cloud selectRows failed for', table, e); return []; }
    }
  };

  const DB = {
    get: lsGet,
    set(key, value) {
      const ok = lsSet(key, value);
      if (ok && cloud.isOn()) cloud.push(key); // best-effort, non-blocking
      return ok;
    },
    // Writes to the local cache only — skips the cloud blob push. Use this
    // when the cloud write is instead happening via insertRow (a true
    // per-row table), so you don't also overwrite the shared blob with a
    // possibly-incomplete local copy of the same data.
    setLocalOnly: lsSet,
    arr(key) { return lsGet(key) || []; },
    uid,
    compressImage,
    toast,
    cloud,
    VERSION: 'v1.7.0'
  };

  global.DB = DB;

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.app-version, #appVersion').forEach(el => { el.textContent = DB.VERSION; });
  });
})(window);
/* SYNC FIX 2026-12-29: upload pre-existing local data (e.g. 1 student on admin device) to cloud after pull, so other browsers see it instead of 0. */
(function(){try{if(!window.DB||!DB.cloud||DB.cloud.__syncFix||typeof DB.cloud.pullAll!=="function")return;DB.cloud.__syncFix=true;var KEYS=["students","courses","enquiries","payments","fees","attendance","faculty","gallery","blog","blog_posts","posts","timetable","settings","site","content","testimonials","events","notices"];var orig=DB.cloud.pullAll.bind(DB.cloud);DB.cloud.pullAll=async function(cb){var before={};KEYS.forEach(function(k){try{before[k]=DB.get(k)}catch(e){}});var r;try{r=await orig(cb)}catch(e){r=null}for(var i=0;i<KEYS.length;i++){var k=KEYS[i];try{var cur=DB.get(k),old=before[k];if(Array.isArray(old)&&old.length){var ids={};(Array.isArray(cur)?cur:[]).forEach(function(x){if(x&&x.id)ids[x.id]=1});var merged=(Array.isArray(cur)?cur:[]).concat(old.filter(function(x){return!(x&&x.id&&ids[x.id])}));if(merged.length!==(Array.isArray(cur)?cur.length:0))DB.set(k,merged);cur=merged}if(cur&&((Array.isArray(cur)&&cur.length)||(typeof cur==="object"&&Object.keys(cur).length))&&DB.cloud.push)await DB.cloud.push(k)}catch(e){}}return r};}catch(e){}})();
/* ROOT FIX 2026-12-29: empty local data must NEVER overwrite cloud data. A fresh/other browser with 0 students previously could push [] over the cloud and wipe records (0 vs 1 bug). Guard push(): skip empty array/object/null values. To intentionally clear a table, delete records in Admin / Supabase directly. */
(function(){try{if(!window.DB||!DB.cloud||DB.cloud.__emptyGuard||typeof DB.cloud.push!=="function")return;DB.cloud.__emptyGuard=true;var origPush=DB.cloud.push.bind(DB.cloud);function isEmpty(v){return v==null||(Array.isArray(v)&&v.length===0)||(typeof v==="object"&&Object.keys(v).length===0)||v===""}DB.cloud.push=async function(key,value){var v=(arguments.length>1&&value!==undefined)?value:DB.get(key);if(isEmpty(v)){try{console.warn("[sync] Blocked empty push for",key,"— cloud data preserved")}catch(e){}return false}return origPush.apply(null,arguments)};}catch(e){}})();
/* ROOT FIX private keys / incognito 0: direct Supabase REST pull of ALL rit_data keys (incl. students, enquiries and other private keys) when local is empty, bypassing provider/CDN failure. Merges, never overwrites non-empty local with empty. */
(function(){try{if(!window.DB||DB.__restPull)return;DB.__restPull=true;function cfg(){var c=window.RIT_CLOUD||{};var f=c.fallback||{};return{url:c.url||f.url,key:c.anonKey||f.anonKey}}async function restPull(){var c=cfg();if(!c.url||!c.key)return false;try{var r=await fetch(c.url.replace(/\/$/,"") + "/rest/v1/rit_data?select=key,value",{headers:{apikey:c.key,Authorization:"Bearer "+c.key}});if(!r.ok)return false;var rows=await r.json();var changed=false;(rows||[]).forEach(function(row){if(!row||!row.key||row.value==null)return;var cur=DB.get(row.key);var curEmpty=!cur||(Array.isArray(cur)&&!cur.length)||(typeof cur==="object"&&!Object.keys(cur).length);var valEmpty=Array.isArray(row.value)&&!row.value.length;if(valEmpty)return;if(curEmpty){try{localStorage.setItem("rit_"+row.key,JSON.stringify(row.value))}catch(e){try{DB.set(row.key,row.value)}catch(_){}}changed=true}});return changed}catch(e){return false}}window.DB.cloud.restPull=restPull;document.addEventListener("DOMContentLoaded",function(){setTimeout(async function(){var s=DB.get("students");if(!s||(Array.isArray(s)&&!s.length)){var changed=await restPull();if(changed&&!sessionStorage.getItem("rit_rest_reloaded")){sessionStorage.setItem("rit_rest_reloaded","1");location.reload()}}},1200)});}catch(e){}})();
(function(){try{if(!window.DB||DB.__restPull2)return;DB.__restPull2=true;async function rp(){var c=window.RIT_CLOUD||{},f=c.fallback||{},url=c.url||f.url,key=c.anonKey||f.anonKey;if(!url||!key)return false;try{var r=await fetch(url.replace(/\/$/,"") + "/rest/v1/rit_data?select=key,value",{headers:{apikey:key,Authorization:"Bearer "+key}});if(!r.ok)return false;var rows=await r.json(),changed=false;(rows||[]).forEach(function(row){if(!row||!row.key||row.value==null||(Array.isArray(row.value)&&!row.value.length))return;var cur=DB.get(row.key);if(!cur||(Array.isArray(cur)&&!cur.length)||(typeof cur==="object"&&!Object.keys(cur).length)){DB.setLocalOnly(row.key,row.value);changed=true}});return changed}catch(e){return false}}DB.cloud.restPull=rp;document.addEventListener("DOMContentLoaded",function(){setTimeout(async function(){var s=DB.get("students");if(!s||(Array.isArray(s)&&!s.length)){if(await rp()&&!sessionStorage.getItem("rit_rest2")){sessionStorage.setItem("rit_rest2","1");location.reload()}}},1500)});}catch(e){}})();
/* ENQUIRIES SYNC FIX 2026-12-29: enquiries/private keys were excluded from cloud push, so no enquiries row in rit_data. Direct REST upsert enquiries/submissions/chatbotQuestions on load and on every DB.set of those keys. Empty values never pushed. */
(function(){try{if(!window.DB||DB.__enqSync)return;DB.__enqSync=true;var KEYS=["enquiries","submissions","chatbotQuestions"];function cfg(){var c=window.RIT_CLOUD||{},f=c.fallback||{};return{url:c.url||f.url,key:c.anonKey||f.anonKey}}async function upsert(k){var v=DB.get(k);if(!v||(Array.isArray(v)&&!v.length))return false;var c=cfg();if(!c.url||!c.key)return false;try{var r=await fetch(c.url.replace(/\/$/,"") + "/rest/v1/rit_data?on_conflict=key",{method:"POST",headers:{apikey:c.key,Authorization:"Bearer "+c.key,"Content-Type":"application/json",Prefer:"resolution=merge-duplicates"},body:JSON.stringify({key:k,value:v,updated_at:new Date().toISOString()})});return r.ok}catch(e){return false}}DB.cloud.pushEnquiries=function(){return Promise.all(KEYS.map(upsert))};var origSet=DB.set.bind(DB);DB.set=function(k,v){var r=origSet(k,v);if(KEYS.indexOf(k)>=0)setTimeout(function(){upsert(k)},50);return r};document.addEventListener("DOMContentLoaded",function(){setTimeout(function(){DB.cloud.pushEnquiries()},2000)});}catch(e){}})();
/* DEDUPE FIX 2026-12-29: double students/enquiries from merge across devices. Dedupe by id, else name+course/phone. Keeps first copy, including test profiles. Runs on load; if changed, saves locally and pushes cleaned list to cloud. */
(function(){try{if(!window.DB||DB.__dedupe)return;DB.__dedupe=true;function dedupe(key,idFields){var arr=DB.get(key);if(!Array.isArray(arr)||arr.length<2)return false;var seen={},out=[];arr.forEach(function(x){if(!x){out.push(x);return}var sig=idFields.map(function(f){return String(x[f]||"").trim().toLowerCase()}).join("|");if(sig.replace(/\|/g,"" )&&seen[sig])return;seen[sig]=1;out.push(x)});if(out.length===arr.length)return false;DB.setLocalOnly(key,out);if(DB.cloud&&DB.cloud.push)DB.cloud.push(key);return true}DB.dedupeAll=function(){var a=dedupe("students",["id","name","course"]);var b=dedupe("students",["name","course","phone"]);var c=dedupe("enquiries",["id","name","phone","course"]);return a||b||c};document.addEventListener("DOMContentLoaded",function(){setTimeout(function(){if(DB.dedupeAll()&&!sessionStorage.getItem("rit_dedupe")){sessionStorage.setItem("rit_dedupe","1");setTimeout(function(){location.reload()},800)}},2500)});}catch(e){}})();
/* NO-DUPLICATE REGISTRATION + NEVER REMOVE STUDENTS 2026-12-29: DB.set('students') dedupes by phone+course (else name+course), keeps approved over pending, and unions back any approved student missing from the new list so a pending-only device cannot overwrite/remove approved students in cloud. */
(function(){try{if(!window.DB||DB.__regGuard)return;DB.__regGuard=true;function sig(x){var p=String(x.phone||x.mobile||"").replace(/\D/g,"");var n=String(x.name||x.fullName||"").trim().toLowerCase();var c=String(x.course||x.courseName||"").trim().toLowerCase();return (p?p:n)+"|"+c}function approved(x){return !x.status||/active|approved/i.test(x.status)}var origSet=DB.set.bind(DB);DB.set=function(k,v){if(k==="students"&&Array.isArray(v)){var old=DB.get("students")||[];var map={},out=[];v.concat(old.filter(approved)).forEach(function(x){if(!x)return;var s=sig(x);if(map[s]!==undefined){if(approved(x)&&!approved(out[map[s]]))out[map[s]]=x;return}map[s]=out.length;out.push(x)});v=out}return origSet(k,v)};}catch(e){}})();
/* FREE WHATSAPP BROADCAST — ADMIN ONLY 2026-12-29: floating button only on admin-dashboard. Builds wa.me links for parents/students/enquiries by course, deduped phones. No API cost; admin taps each link or copies message for WhatsApp Broadcast list. */
(function(){try{if(!/admin-dashboard/.test(location.pathname)||window.__waBroadcast)return;window.__waBroadcast=true;document.addEventListener("DOMContentLoaded",function(){setTimeout(function(){var b=document.createElement("button");b.textContent="📣 WhatsApp Broadcast";b.style.cssText="position:fixed;right:14px;bottom:84px;z-index:9999;background:#25D366;color:#fff;border:0;border-radius:24px;padding:12px 16px;font-weight:700;box-shadow:0 4px 14px rgba(0,0,0,.3)";b.onclick=function(){var course=prompt("Course (blank = all): Fashion Designing, Computer Basics, Advanced Networking, DevOps, Tuition","")||"";var msg=prompt("Broadcast message for parents/students:","Namaste! Admission open at Raman Institute of Technologies, Ankalgi. Courses: Fashion Designing, Computer Basics, Advanced Networking, DevOps & Cloud, Tuition. Call/WhatsApp 7090335000.");if(!msg)return;var people=[].concat(DB.get("students")||[],DB.get("enquiries")||[]);var seen={},links=[];people.forEach(function(p){var ph=String(p.parentPhone||p.phone||p.mobile||"").replace(/\D/g,"");if(ph.length===10)ph="91"+ph;if(ph.length<12||seen[ph])return;if(course&&String(p.course||"").toLowerCase().indexOf(course.toLowerCase())<0)return;seen[ph]=1;links.push((p.name||"Parent")+": https://wa.me/"+ph+"?text="+encodeURIComponent(msg))});var text=msg+"\n\nRecipients ("+links.length+"):\n"+links.join("\n");if(navigator.clipboard)navigator.clipboard.writeText(text);alert("Broadcast ready for "+links.length+" recipient(s). Message + wa.me links copied — paste into WhatsApp Broadcast, or open links one by one.\n\n"+text)};document.body.appendChild(b)},800)});}catch(e){}})();
/* EXCEL UPLOAD WHATSAPP BROADCAST — ADMIN ONLY 2026-12-29: upload .xlsx/.xls/.csv with Name, Phone/Mobile/WhatsApp, Course columns. Parses in browser (SheetJS CDN for Excel, native for CSV), dedupes phones, builds free wa.me broadcast links and copies them. No data uploaded to server. */
(function(){try{if(!/admin-dashboard/.test(location.pathname)||window.__waExcel)return;window.__waExcel=true;function rowsToLinks(rows){var msg=prompt("Broadcast message:","Namaste! Admission open at Raman Institute of Technologies, Ankalgi. Courses: Fashion Designing, Computer Basics, Advanced Networking, DevOps & Cloud, Tuition. Call/WhatsApp 7090335000.");if(!msg)return;var seen={},links=[];rows.forEach(function(r){var vals=Object.values(r||{});var ph="";vals.forEach(function(v){var d=String(v||"").replace(/\D/g,"");if(d.length>=10&&d.length<=13)ph=d});if(ph.length===10)ph="91"+ph;if(ph.length<12||seen[ph])return;seen[ph]=1;var name=r.Name||r.name||r.Student||r.Parent||vals[0]||"Parent";links.push(name+": https://wa.me/"+ph+"?text="+encodeURIComponent(msg))});var text=msg+"\n\nRecipients ("+links.length+"):\n"+links.join("\n");if(navigator.clipboard)navigator.clipboard.writeText(text);alert("Excel broadcast ready for "+links.length+" recipient(s). Message + wa.me links copied.\n\n"+text)}async function handle(file){if(!file)return;if(/\.csv$/i.test(file.name)){var t=await file.text();var lines=t.trim().split(/\r?\n/);var head=lines[0].split(",").map(function(s){return s.trim()});var rows=lines.slice(1).map(function(l){var c=l.split(","),o={};head.forEach(function(h,i){o[h]=c[i]});return o});rowsToLinks(rows);return}if(!window.XLSX){await new Promise(function(res,rej){var s=document.createElement("script");s.src="https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js";s.onload=res;s.onerror=rej;document.head.appendChild(s)})}var buf=await file.arrayBuffer();var wb=XLSX.read(buf,{type:"array"});var ws=wb.Sheets[wb.SheetNames[0]];rowsToLinks(XLSX.utils.sheet_to_json(ws))}document.addEventListener("DOMContentLoaded",function(){setTimeout(function(){var b=document.createElement("button");b.textContent="📊 Excel WhatsApp";b.style.cssText="position:fixed;right:14px;bottom:140px;z-index:9999;background:#128C7E;color:#fff;border:0;border-radius:24px;padding:12px 16px;font-weight:700;box-shadow:0 4px 14px rgba(0,0,0,.3)";var inp=document.createElement("input");inp.type="file";inp.accept=".xlsx,.xls,.csv";inp.style.display="none";inp.onchange=function(){handle(inp.files[0]).catch(function(e){alert("Excel read failed: "+e.message)})};b.onclick=function(){inp.click()};document.body.appendChild(b);document.body.appendChild(inp)},900)});}catch(e){}})();
/* Ensure admin WhatsApp/Excel buttons appear even if db.js loads after DOMContentLoaded */
try{if(document.readyState!=="loading")setTimeout(function(){document.dispatchEvent(new Event("DOMContentLoaded"))},100)}catch(e){}

/* Fix: student delete must sync (do not resurrect) + smaller WhatsApp buttons. Keep Roll Series GUI unchanged. */
;(function(){try{
  if(!window.DB||DB.__delSyncFix)return; DB.__delSyncFix=1;
  function sig(s){return [s&&s.id||'',String(s&&s.name||'').toLowerCase().trim(),String(s&&s.phone||'').replace(/\D/g,''),String(s&&s.course||'').toLowerCase().trim()].join('|');}
  function tombs(){try{var st=DB.get('settings')||{}; if(Array.isArray(st.deletedStudents))return st.deletedStudents;}catch(e){} return [];}
  function isDead(s,t){return (t||tombs()).some(function(x){return x&&((x.id&&s&&s.id&&x.id===s.id)||(x.sig&&s&&x.sig===sig(s)));});}
  function clean(list){var t=tombs(); return t.length?list.filter(function(s){return !isDead(s,t);}):list;}
  var prevSet=DB.set.bind(DB);
  DB.set=function(k,v){
    if(k==='students'&&Array.isArray(v)){
      v=clean(v);
      if(/admin-dashboard/.test(location.pathname)){
        var old=DB.get('students'); if(!Array.isArray(old))old=[];
        var keep={}; v.forEach(function(s){keep[sig(s)]=1; if(s&&s.id)keep['id:'+s.id]=1;});
        var removed=old.filter(function(s){return s&&!keep[sig(s)]&&!(s.id&&keep['id:'+s.id]);});
        if(removed.length&&old.length>removed.length){
          var t=tombs().slice(),changed=false;
          removed.forEach(function(s){if(!isDead(s,t)){t.push({id:s.id||'',sig:sig(s),ts:Date.now()});changed=true;}});
          if(changed){try{var st=DB.get('settings')||{}; st.deletedStudents=t.slice(-500); prevSet('settings',st);}catch(e){}}
          try{if(DB.setLocalOnly)DB.setLocalOnly('students',v);}catch(e){}
        }
      }
    }
    return prevSet(k,v);
  };
  if(DB.cloud&&DB.cloud.pullAll&&!DB.cloud.__delSyncFix){
    var prevPullAll=DB.cloud.pullAll.bind(DB.cloud); DB.cloud.__delSyncFix=1;
    DB.cloud.pullAll=function(onDone){
      return prevPullAll(function(){
        try{var cur=DB.get('students'); if(Array.isArray(cur)&&tombs().length){var c=clean(cur); if(c.length!==cur.length){if(DB.setLocalOnly)DB.setLocalOnly('students',c); prevSet('students',c);}}}catch(e){}
        if(onDone)onDone();
      });
    };
  }
  function shrinkWa(){try{if(document.getElementById('ritWaSmallStyle'))return; var st=document.createElement('style'); st.id='ritWaSmallStyle'; st.textContent='#ritWaBroadcastBtn,#ritWaExcelBtn{padding:7px 10px!important;font-size:12px!important;border-radius:18px!important;box-shadow:0 4px 12px rgba(0,0,0,.22)!important}#ritWaBroadcastBtn{bottom:76px!important}#ritWaExcelBtn{bottom:112px!important}'; (document.head||document.documentElement).appendChild(st);}catch(e){}}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',shrinkWa); else shrinkWa();
}catch(e){}})();

/* Fix: cloud sync 'unknown error' on opening + WhatsApp buttons tinier, no overlay. Root cause: __delSyncFix pullAll wrapper called onDone() with no ok/err, so dashboard treated success as failure. */
;(function(){try{
  if(!window.DB||!DB.cloud||DB.cloud.__syncCbFix)return; DB.cloud.__syncCbFix=1;
  var prevPullAll=DB.cloud.pullAll.bind(DB.cloud);
  DB.cloud.pullAll=function(onDone){
    return prevPullAll(function(ok,err){
      if(!onDone)return;
      if(ok!==undefined){onDone(ok,err);return;}
      try{
        if(DB.cloud.isOn&&!DB.cloud.isOn()){onDone(false,'cloud not connected');return;}
        var p=DB.cloud.pull?DB.cloud.pull('settings'):null;
        if(p&&p.then){p.then(function(){onDone(true);},function(e){onDone(false,(e&&e.message)||String(e||'cloud unreachable'));});}
        else onDone(true);
      }catch(e){onDone(false,(e&&e.message)||String(e));}
    });
  };
  function tinyWa(){try{
    var st=document.getElementById('ritWaTinyStyle');
    if(!st){st=document.createElement('style');st.id='ritWaTinyStyle';(document.head||document.documentElement).appendChild(st);}
    st.textContent='#ritWaBroadcastBtn,#ritWaExcelBtn{padding:4px 7px!important;font-size:11px!important;line-height:1.2!important;border-radius:999px!important;right:8px!important;max-width:132px!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;box-shadow:0 2px 6px rgba(0,0,0,.18)!important;opacity:.94}#ritWaBroadcastBtn{bottom:52px!important}#ritWaExcelBtn{bottom:82px!important}body{padding-bottom:44px}';
  }catch(e){}}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',tinyWa);else tinyWa();
}catch(e){}})();

/* ===== RAMAN ADMIN: WhatsApp banner image + text + Excel GUI ===== */
(function(){
'use strict';
function isAdmin(){try{return /admin/i.test(location.pathname)||!!localStorage.getItem('rit_admin_session')||!!localStorage.getItem('rit_admin');}catch(e){return /admin/i.test(location.pathname);}}
if(!isAdmin())return;
var recipients=[],bannerFile=null,bannerURL='';
try{recipients=JSON.parse(localStorage.getItem('ritWaRecipients')||'[]');}catch(e){recipients=[];}
function $(id){return document.getElementById(id);}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function phone(p){var d=String(p||'').replace(/\D/g,'');if(d.length===10)d='91'+d;if(d.length===11&&d[0]==='0')d='91'+d.slice(1);return d.length>=11&&d.length<=15?d:'';}
function save(){try{localStorage.setItem('ritWaRecipients',JSON.stringify(recipients));if($('rwaText'))localStorage.setItem('ritWaCaption',$('rwaText').value);}catch(e){}}
function msgFor(r){return $('rwaText').value.replace(/\{name\}/gi,r.name||'').trim();}
function addRows(rows){var added=0,seen={};recipients.forEach(function(r){seen[r.phone]=1;});rows.forEach(function(row){if(!row)return;var cells=(Array.isArray(row)?row:[row]).map(function(c){return String(c==null?'':c).trim();});var ph='',name='';cells.forEach(function(c){var p=phone(c);if(p&&/^[+()\d\s.-]+$/.test(c)&&!ph)ph=p;else if(c&&!/^(name|phone|mobile|whatsapp|number|contact)$/i.test(c)&&!name)name=c;});if(ph&&!seen[ph]){seen[ph]=1;recipients.push({name:name,phone:ph,sent:false,sel:true});added++;}});save();render();return added;}
function status(t){var el=$('rwaStatus');if(el)el.textContent=t;}
function render(){
 var list=$('rwaList');if(!list)return;
 var sel=recipients.filter(function(r){return r.sel;}).length,sent=recipients.filter(function(r){return r.sent;}).length;
 $('rwaCount').textContent=recipients.length+' recipients · '+sel+' selected · '+sent+' sent';
 if(!recipients.length){list.innerHTML='<p style="color:#666">No recipients yet. Upload an Excel/CSV file or paste numbers below.</p>';return;}
 list.innerHTML=recipients.map(function(r,i){
  return '<div style="display:flex;gap:8px;align-items:center;padding:8px;border:1px solid #ddd;border-radius:10px;margin:6px 0;'+(r.sent?'opacity:.55':'')+'">'
  +'<input type="checkbox" data-rwa-sel="'+i+'" '+(r.sel?'checked':'')+'>'
  +'<div style="flex:1;min-width:0"><b>'+esc(r.name||'—')+'</b><br><small>+'+esc(r.phone)+(r.sent?' · ✅ sent':'')+'</small></div>'
  +'<button type="button" data-rwa-share="'+i+'" style="background:#128C7E;color:#fff;border:0;border-radius:8px;padding:8px">🖼️ Share</button>'
  +'<button type="button" data-rwa-wa="'+i+'" style="background:#25D366;color:#fff;border:0;border-radius:8px;padding:8px">WhatsApp</button>'
  +'<button type="button" data-rwa-del="'+i+'" title="Remove" style="border:0;background:none">🗑️</button></div>';
 }).join('');
 list.querySelectorAll('[data-rwa-sel]').forEach(function(c){c.onchange=function(){recipients[+c.dataset.rwaSel].sel=c.checked;save();render();};});
 list.querySelectorAll('[data-rwa-share]').forEach(function(b){b.onclick=function(){sendTo(+b.dataset.rwaShare,true);};});
 list.querySelectorAll('[data-rwa-wa]').forEach(function(b){b.onclick=function(){sendTo(+b.dataset.rwaWa,false);};});
 list.querySelectorAll('[data-rwa-del]').forEach(function(b){b.onclick=function(){recipients.splice(+b.dataset.rwaDel,1);save();render();};});
}
function openWa(r){window.open('https://wa.me/'+r.phone+'?text='+encodeURIComponent(msgFor(r)),'_blank');}
function copyBanner(){
 if(!bannerFile){status('Choose a banner image first.');return Promise.resolve(false);}
 if(!navigator.clipboard||!window.ClipboardItem){status('Copy is not supported here — use Share, or download the banner and attach it in WhatsApp.');return Promise.resolve(false);}
 return createImageBitmap(bannerFile).then(function(bmp){
  var cv=document.createElement('canvas');cv.width=bmp.width;cv.height=bmp.height;cv.getContext('2d').drawImage(bmp,0,0);
  return new Promise(function(res){cv.toBlob(res,'image/png');});
 }).then(function(blob){
  return navigator.clipboard.write([new ClipboardItem({'image/png':blob})]).then(function(){status('✅ Banner copied — paste it (Ctrl+V / long-press → Paste) in the WhatsApp chat.');return true;});
 }).catch(function(){status('Could not copy the banner — use Share or download it and attach it in WhatsApp.');return false;});
}
function sendTo(i,share){
 var r=recipients[i];if(!r)return;save();
 if(!msgFor(r)&&!bannerFile){status('Add a banner image and/or message text first.');return;}
 function done(){r.sent=true;save();render();}
 if(share&&bannerFile&&navigator.canShare&&navigator.canShare({files:[bannerFile]})){
  navigator.share({files:[bannerFile],text:msgFor(r),title:'Raman Institute'}).then(done).catch(function(e){if(e&&e.name!=='AbortError')status('Share failed: '+e.message);});
  status('In the share sheet choose WhatsApp, then pick '+ (r.name||('+'+r.phone)) +'.');return;
 }
 if(share&&bannerFile){copyBanner().then(function(){openWa(r);done();});return;}
 if(share&&!bannerFile)status('No banner chosen — opening WhatsApp with text only.');
 openWa(r);done();
}
function parseText(t){return t.split(/\r?\n/).map(function(l){return l.split(/[,;\t]/);});}
function loadSheetJS(){return new Promise(function(res,rej){if(window.XLSX)return res();var s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';s.onload=res;s.onerror=rej;document.head.appendChild(s);});}
function handleExcel(file){
 if(!file)return;status('Reading '+file.name+' …');
 var done=function(rows){var n=addRows(rows);status('✅ Added '+n+' new recipient(s) from '+file.name+'. Total: '+recipients.length+'.');};
 if(/\.(csv|txt)$/i.test(file.name)){file.text().then(function(t){done(parseText(t));}).catch(function(){status('Could not read that file.');});return;}
 loadSheetJS().then(function(){return file.arrayBuffer();}).then(function(buf){
  var wb=XLSX.read(buf,{type:'array'}),rows=[];
  wb.SheetNames.forEach(function(sn){rows=rows.concat(XLSX.utils.sheet_to_json(wb.Sheets[sn],{header:1,defval:''}));});
  done(rows);
 }).catch(function(){status('Could not read that Excel file. Save it as .xlsx or .csv and try again.');});
}
function build(){
 if($('rwaBtn'))return;
 var btn=document.createElement('button');btn.id='rwaBtn';btn.type='button';btn.textContent='💬 WhatsApp Banner';
 btn.style.cssText='position:fixed;right:16px;bottom:88px;z-index:9998;background:#128C7E;color:#fff;border:0;border-radius:999px;padding:12px 16px;font-weight:700;box-shadow:0 4px 16px rgba(0,0,0,.3);cursor:pointer';
 document.body.appendChild(btn);
 var wrap=document.createElement('div');wrap.id='rwaWrap';
 wrap.style.cssText='display:none;position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.55);overflow:auto;padding:16px';
 var inp='width:100%;box-sizing:border-box;padding:10px;border:1px solid #ccc;border-radius:10px;margin:4px 0 12px';
 var green='background:#128C7E;color:#fff;border:0;border-radius:10px;padding:10px 14px;font-weight:700;cursor:pointer';
 var plain='background:#eee;color:#111;border:0;border-radius:10px;padding:10px 14px;cursor:pointer';
 wrap.innerHTML='<div style="max-width:720px;margin:0 auto;background:#fff;color:#111;border-radius:16px;padding:20px;font-family:system-ui,sans-serif">'
 +'<div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">💬 WhatsApp Banner Broadcast</h2><button id="rwaClose" type="button" style="'+plain+'">✕ Close</button></div>'
 +'<p style="color:#555">1) Choose the banner image &nbsp; 2) Write the text &nbsp; 3) Load recipients from Excel &nbsp; 4) Share / WhatsApp each person. <b>Share</b> sends banner + text together (choose WhatsApp in the share sheet). The <b>WhatsApp</b> button opens the chat with the text — copy the banner first and paste it there, as WhatsApp links cannot attach images.</p>'
 +'<label><b>🖼️ Banner image</b></label><input id="rwaImg" type="file" accept="image/*" style="'+inp+'">'
 +'<img id="rwaPreview" alt="Banner preview" style="display:none;max-width:100%;border-radius:12px;margin-bottom:10px">'
 +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px"><button id="rwaCopy" type="button" style="'+plain+'">📋 Copy banner</button><button id="rwaDl" type="button" style="'+plain+'">⬇️ Download banner</button><button id="rwaImgClear" type="button" style="'+plain+'">Remove image</button></div>'
 +'<label><b>✍️ Message text</b> <small>(use {name} for the recipient name)</small></label>'
 +'<textarea id="rwaText" rows="5" placeholder="Hello {name}, …" style="'+inp+'"></textarea>'
 +'<label><b>📊 Recipients from Excel / CSV</b> <small>(columns: Name, Phone — any sheet)</small></label>'
 +'<input id="rwaExcel" type="file" accept=".xlsx,.xls,.csv,.txt" style="'+inp+'">'
 +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px"><button id="rwaTemplate" type="button" style="'+plain+'">⬇️ Sample Excel/CSV template</button></div>'
 +'<label><b>Or paste numbers</b> <small>(one per line, e.g. Asha, 9876543210)</small></label>'
 +'<textarea id="rwaPaste" rows="3" style="'+inp+'"></textarea>'
 +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px"><button id="rwaAddPaste" type="button" style="'+plain+'">➕ Add pasted</button>'
 +'<input id="rwaName" placeholder="Name" style="flex:1;min-width:120px;padding:10px;border:1px solid #ccc;border-radius:10px">'
 +'<input id="rwaPhone" placeholder="WhatsApp number" inputmode="tel" style="flex:1;min-width:140px;padding:10px;border:1px solid #ccc;border-radius:10px">'
 +'<button id="rwaAddOne" type="button" style="'+plain+'">➕ Add one</button></div>'
 +'<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><b id="rwaCount"></b><span style="flex:1"></span>'
 +'<button id="rwaAll" type="button" style="'+plain+'">Select all</button><button id="rwaResetSent" type="button" style="'+plain+'">Reset sent</button>'
 +'<button id="rwaClear" type="button" style="'+plain+'">Clear list</button>'
 +'<button id="rwaNext" type="button" style="'+green+'">▶️ Send to next selected</button></div>'
 +'<p id="rwaStatus" role="status" style="color:#128C7E;font-weight:600"></p><div id="rwaList"></div></div>';
 document.body.appendChild(wrap);
 try{$('rwaText').value=localStorage.getItem('ritWaCaption')||'';}catch(e){}
 btn.onclick=function(){wrap.style.display='block';render();};
 $('rwaClose').onclick=function(){save();wrap.style.display='none';};
 wrap.addEventListener('click',function(e){if(e.target===wrap){save();wrap.style.display='none';}});
 $('rwaText').addEventListener('input',save);
 $('rwaImg').onchange=function(){bannerFile=this.files[0]||null;var img=$('rwaPreview');if(bannerURL)URL.revokeObjectURL(bannerURL);if(bannerFile){bannerURL=URL.createObjectURL(bannerFile);img.src=bannerURL;img.style.display='block';status('🖼️ Banner ready: '+bannerFile.name);}else{img.style.display='none';}};
 $('rwaImgClear').onclick=function(){bannerFile=null;$('rwaImg').value='';$('rwaPreview').style.display='none';status('Banner removed.');};
 $('rwaCopy').onclick=copyBanner;
 $('rwaDl').onclick=function(){if(!bannerFile){status('Choose a banner image first.');return;}var a=document.createElement('a');a.href=bannerURL;a.download=bannerFile.name;a.click();};
 $('rwaExcel').onchange=function(){handleExcel(this.files[0]);this.value='';};
 $('rwaTemplate').onclick=function(){var blob=new Blob(['Name,Phone\nAsha,9876543210\nRavi,9123456780\n'],{type:'text/csv'});var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='whatsapp-recipients-template.csv';a.click();};
 $('rwaAddPaste').onclick=function(){var n=addRows(parseText($('rwaPaste').value));$('rwaPaste').value='';status('✅ Added '+n+' recipient(s). Total: '+recipients.length+'.');};
 $('rwaAddOne').onclick=function(){var n=addRows([[$('rwaName').value,$('rwaPhone').value]]);if(n){$('rwaName').value='';$('rwaPhone').value='';status('✅ Recipient added.');}else status('Enter a valid WhatsApp number (not already in the list).');};
 $('rwaAll').onclick=function(){recipients.forEach(function(r){r.sel=true;});save();render();};
 $('rwaResetSent').onclick=function(){recipients.forEach(function(r){r.sent=false;});save();render();};
 $('rwaClear').onclick=function(){if(confirm('Clear all recipients?')){recipients=[];save();render();}};
 $('rwaNext').onclick=function(){var i=recipients.findIndex(function(r){return r.sel&&!r.sent;});if(i<0){status('No selected unsent recipients left. 🎉');return;}sendTo(i,!!bannerFile);};
 render();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
})();
;(function(){function fix(){var admin=location.pathname.indexOf('admin-dashboard')>-1;document.querySelectorAll('#rwaBtn,#rwaPanel').forEach(function(e){if(!admin)e.remove()});document.querySelectorAll('button,a').forEach(function(e){var x=(e.textContent||'').trim();if(x.indexOf('WhatsApp Banner')>-1){if(!admin)e.remove();else e.textContent='WhatsApp'}})}setInterval(fix,500);fix()})();

/* GALFIX 2026-12-30 (_galFix): newly added Recent photo missing on other browsers.
   Root cause: gallery is one cloud blob; a stale local copy could overwrite the
   cloud blob on push, and a cloud pull could overwrite a just-added local photo
   before it was pushed. Merge cloud+local (union by id/photo signature) before
   push and after pull. Explicit deletions (DB.set with items removed) push
   as-is so deletes still sync. Also: pull+merge on load (one-time reload if the
   public gallery already rendered without the cloud photos), force gallery
   reveal cards visible, and restyle admin WhatsApp buttons icon-only. */
;(function(){try{
  if(!window.DB||DB._galFix)return; DB._galFix=1;
  function sig(x){if(!x)return ''; if(x.id)return 'id:'+x.id; var p=String(x.photo||''); return 'p:'+p.length+':'+p.slice(0,80)+':'+p.slice(-40)+'|'+String(x.title||'')+'|'+String(x.cat||'');}
  function merge(base,extra){var out=[],pos={}; (Array.isArray(base)?base:[]).concat(Array.isArray(extra)?extra:[]).forEach(function(x){if(!x)return; var s=sig(x); if(s&&pos[s]!==undefined){out[pos[s]]=x;return;} if(s)pos[s]=out.length; out.push(x);}); return out;}
  function sameList(a,b){if(!Array.isArray(a)||!Array.isArray(b)||a.length!==b.length)return false; for(var i=0;i<a.length;i++){if(sig(a[i])!==sig(b[i]))return false;} return true;}
  function cfg(){var c=window.RIT_CLOUD||{},f=c.fallback||{}; return {url:c.url||f.url,key:c.anonKey||f.anonKey};}
  async function restGetGallery(){var c=cfg(); if(!c.url||!c.key)return null; try{var r=await fetch(c.url.replace(/\/$/,'')+'/rest/v1/rit_data?select=value&key=eq.gallery',{headers:{apikey:c.key,Authorization:'Bearer '+c.key}}); if(!r.ok)return null; var rows=await r.json(); if(!rows||!rows.length)return []; return Array.isArray(rows[0].value)?rows[0].value:[];}catch(e){return null;}}
  async function restUpsertGallery(v){var c=cfg(); if(!c.url||!c.key)return false; try{var r=await fetch(c.url.replace(/\/$/,'')+'/rest/v1/rit_data?on_conflict=key',{method:'POST',headers:{apikey:c.key,Authorization:'Bearer '+c.key,'Content-Type':'application/json',Prefer:'resolution=merge-duplicates'},body:JSON.stringify({key:'gallery',value:v,updated_at:new Date().toISOString()})}); return r.ok;}catch(e){return false;}}
  var deleteAt=0;
  var prevSet=DB.set.bind(DB);
  DB.set=function(k,v){
    if(k==='gallery'&&Array.isArray(v)){
      var old=DB.get('gallery');
      if(Array.isArray(old)&&old.length){
        var keep={}; v.forEach(function(x){keep[sig(x)]=1;});
        if(old.some(function(x){return x&&!keep[sig(x)];}))deleteAt=Date.now();
      }
    }
    return prevSet(k,v);
  };
  if(DB.cloud&&typeof DB.cloud.push==='function'){
    var prevPush=DB.cloud.push.bind(DB.cloud), chain=Promise.resolve();
    DB.cloud.push=function(key,value){
      if(key!=='gallery')return prevPush.apply(null,arguments);
      var candidate=(arguments.length>1&&Array.isArray(value))?value:null;
      chain=chain.then(async function(){
        if(deleteAt&&Date.now()-deleteAt<20000){deleteAt=0; return prevPush('gallery');}
        var cloud=await restGetGallery();
        if(cloud===null){try{console.warn('[galfix] cloud gallery unreadable; push deferred to avoid overwriting cloud photos');}catch(e){} return false;}
        var local=candidate||DB.get('gallery')||[];
        var merged=merge(cloud,local);
        if(!sameList(merged,local)){try{DB.setLocalOnly('gallery',merged);}catch(e){}}
        if(sameList(merged,cloud))return true;
        if(await restUpsertGallery(merged))return true;
        return prevPush('gallery');
      }).catch(function(e){try{console.warn('[galfix] gallery push failed',e);}catch(_){} return false;});
      return chain;
    };
  }
  if(DB.cloud&&typeof DB.cloud.pull==='function'){
    var prevPull=DB.cloud.pull.bind(DB.cloud);
    DB.cloud.pull=async function(key){
      if(key!=='gallery')return prevPull.apply(null,arguments);
      var localBefore=DB.get('gallery');
      var result=await prevPull('gallery');
      if(deleteAt&&Date.now()-deleteAt<20000){
        if(Array.isArray(localBefore)){try{DB.setLocalOnly('gallery',localBefore);}catch(e){}}
        return localBefore;
      }
      var cloud=Array.isArray(result)?result:(DB.get('gallery')||[]);
      var merged=merge(cloud,Array.isArray(localBefore)?localBefore:[]);
      if(!sameList(merged,DB.get('gallery'))){try{DB.setLocalOnly('gallery',merged);}catch(e){}}
      return merged;
    };
  }
  function forceGalleryVisible(){
    try{
      if(!document.getElementById('ritGalFixStyle')){
        var st=document.createElement('style'); st.id='ritGalFixStyle';
        st.textContent='.gallery-full .gcard.fade-up,.gallery-full .fade-up{opacity:1!important;transform:none!important;visibility:visible!important}';
        (document.head||document.documentElement).appendChild(st);
      }
      document.querySelectorAll('.gallery-full .gcard.fade-up,.gallery-full .fade-up').forEach(function(e){e.classList.add('visible');});
    }catch(e){}
  }
  function waIconFix(){
    try{
      var admin=location.pathname.indexOf('admin-dashboard')>-1;
      if(!admin){
        document.querySelectorAll('#rwaBtn,#rwaWrap').forEach(function(e){e.remove();});
        document.querySelectorAll('button,a').forEach(function(e){
          var t=(e.textContent||'').trim();
          if(/^(💬\s*)?WhatsApp Banner$|^(📣\s*)?WhatsApp Broadcast$|^(📊\s*)?Excel WhatsApp$/.test(t)&&getComputedStyle(e).position==='fixed')e.remove();
        });
        return;
      }
      var banner=document.getElementById('rwaBtn'), broadcast=null, excel=null;
      document.querySelectorAll('button,a').forEach(function(e){
        if(e===banner||e.closest&&e.closest('#rwaWrap'))return;
        var t=(e.textContent||'').trim(), tag=e.getAttribute('data-galfix-wa');
        if(tag==='broadcast'||/WhatsApp Broadcast/.test(t)||e.title==='WhatsApp Broadcast')broadcast=e;
        else if(tag==='excel'||/Excel WhatsApp/.test(t))excel=e;
      });
      var picks=[];
      if(banner)picks.push({el:banner,icon:'💬',label:'WhatsApp banner broadcast'});
      if(broadcast)picks.push({el:broadcast,icon:'📣',label:'WhatsApp broadcast'});
      else if(excel)picks.push({el:excel,icon:'📊',label:'Excel WhatsApp'});
      if(banner&&broadcast&&excel&&getComputedStyle(excel).position==='fixed')excel.style.display='none';
      picks.forEach(function(p,i){
        var e=p.el;
        e.setAttribute('data-galfix-wa',i===0&&banner?'banner':(p.icon==='📣'?'broadcast':'excel'));
        if(e.textContent.trim()!==p.icon)e.textContent=p.icon;
        e.title=p.label; e.setAttribute('aria-label',p.label);
        e.style.cssText+=';position:fixed!important;right:16px!important;bottom:'+(i===0?96:160)+'px!important;width:52px!important;height:52px!important;min-width:52px!important;max-width:52px!important;padding:0!important;border-radius:50%!important;display:flex!important;align-items:center!important;justify-content:center!important;font-size:24px!important;line-height:1!important;overflow:hidden!important;white-space:nowrap!important;z-index:9998!important;background:#25D366!important;color:#fff!important;border:0!important;box-shadow:0 4px 14px rgba(0,0,0,.3)!important;cursor:pointer!important;opacity:1!important';
      });
    }catch(e){}
  }
  var loadSynced=false;
  async function loadSync(){
    if(loadSynced)return; loadSynced=true;
    try{
      var localBefore=DB.get('gallery');
      var cloud=await restGetGallery();
      if(cloud===null)return;
      var merged=merge(cloud,Array.isArray(localBefore)?localBefore:[]);
      var changed=!sameList(merged,Array.isArray(localBefore)?localBefore:[]);
      if(changed){try{DB.setLocalOnly('gallery',merged);}catch(e){}}
      if(!sameList(merged,cloud)&&DB.cloud&&DB.cloud.push)DB.cloud.push('gallery');
      forceGalleryVisible();
      if(changed&&/admin-dashboard/.test(location.pathname)&&typeof window.renderGallery==='function'){try{window.renderGallery();}catch(e){}}
      if(changed&&/gallery/.test(location.pathname)&&merged.length){
        var reloadKey='rit_galfix_reload_'+merged.length+'_'+sig(merged[merged.length-1]).slice(0,40);
        var tryReload=function(){
          try{
            if(sessionStorage.getItem(reloadKey))return;
            var heads=[].slice.call(document.querySelectorAll('h3')).some(function(h){return /Recent Photos/i.test(h.textContent||'');});
            var cards=document.querySelectorAll('.gallery-full .gcard').length;
            if(heads||cards<=merged.length){sessionStorage.setItem(reloadKey,'1'); location.reload();}
          }catch(e){}
        };
        setTimeout(tryReload,600); setTimeout(tryReload,2600);
      }
    }catch(e){}
  }
  function boot(){forceGalleryVisible(); waIconFix(); setTimeout(loadSync,700);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot); else boot();
  setInterval(function(){forceGalleryVisible(); waIconFix();},700);
}catch(e){try{console.warn('[galfix] disabled',e);}catch(_){}}})();

/* GALADMINFIX 2026-12-30 (_galAdminFix): Admin Gallery Photos list empty.
   Root cause: admin-dashboard trailing nav script replaces window.show with a
   panel-only toggle (capture click + stopPropagation), so the original
   show('gallery') -> renderGallery() never runs, and the ADMINFIX2 panel-init
   handles students/questionpapers/examquestions/results but not gallery.
   _galFix loadSync only rendered when local data changed during load, so after
   logout/login/reload with photos already local, #galleryGrid stayed empty
   with no delete buttons. Fix: render admin gallery on load, tab open,
   hashchange and after cloud pull/pullAll; if local gallery is empty, pull
   cloud gallery (merge, no data change) then render; force grid/cards visible;
   fallback render with working delete buttons if renderGallery leaves the
   grid empty/mismatched. Append-only, idempotent. */
;(function(){try{
  if(!window.DB||DB._galAdminFix)return; DB._galAdminFix=1;
  if(!/admin-dashboard/.test(location.pathname))return;
  function cfg(){var c=window.RIT_CLOUD||{},f=c.fallback||{}; return {url:c.url||f.url,key:c.anonKey||f.anonKey};}
  function sig(x){if(!x)return ''; if(x.id)return 'id:'+x.id; var p=String(x.photo||''); return 'p:'+p.length+':'+p.slice(0,80)+':'+p.slice(-40)+'|'+String(x.title||'')+'|'+String(x.cat||'');}
  function merge(base,extra){var out=[],pos={}; (Array.isArray(base)?base:[]).concat(Array.isArray(extra)?extra:[]).forEach(function(x){if(!x)return; var s=sig(x); if(s&&pos[s]!==undefined){out[pos[s]]=x;return;} if(s)pos[s]=out.length; out.push(x);}); return out;}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function data(){var a=DB.get('gallery'); return Array.isArray(a)?a:[];}
  function grid(){return document.getElementById('galleryGrid');}
  function panelActive(){var p=document.getElementById('panel-gallery'); return !!(p&&p.classList.contains('active'));}
  function renderedCount(el){return el?el.querySelectorAll('button').length:-1;}
  var lastDataSig=null,lastFetch=0,fetching=false;
  function forceVisible(el){
    try{
      var p=document.getElementById('panel-gallery');
      if(p&&p.classList.contains('active')){p.style.display='block';p.style.visibility='visible';p.style.opacity='1';}
      if(el){el.style.display='grid';el.style.visibility='visible';el.style.opacity='1';
        Array.prototype.forEach.call(el.children,function(c){c.style.visibility='visible';c.style.opacity='1';c.style.transform='none';});}
    }catch(e){}
  }
  function fallbackRender(el,arr){
    el.innerHTML=arr.map(function(g){
      return '<div style="background:rgba(var(--navy-rgb),0.04);border:1px solid rgba(var(--navy-rgb),0.08);border-radius:12px;overflow:hidden;position:relative;visibility:visible;opacity:1;">'
        +(g.photo?'<img src="'+esc(g.photo)+'" alt="'+esc(g.title)+'" style="width:100%;height:130px;object-fit:cover;display:block;"/>'
                 :'<div style="width:100%;height:130px;background:linear-gradient(135deg,var(--navy),var(--gray-700));display:flex;align-items:center;justify-content:center;font-size:40px;">🖼️</div>')
        +'<div style="padding:10px 12px;"><div style="color:var(--navy);font-size:13px;font-weight:600;margin-bottom:2px;">'+esc(g.title)+'</div>'
        +(g.caption?'<div style="font-size:11px;color:rgba(var(--navy-rgb),0.70);">'+esc(g.caption)+'</div>':'')
        +'<div style="margin-top:6px;display:flex;justify-content:space-between;align-items:center;">'
        +'<span style="font-size:10px;background:rgba(var(--navy-rgb),0.2);color:var(--white);padding:2px 8px;border-radius:100px;">'+esc(g.cat)+'</span>'
        +'<button class="btn-d" data-galadmin-del="'+esc(g.id)+'" style="padding:3px 8px;font-size:11px;">🗑️</button>'
        +'</div></div></div>';
    }).join('');
    el.querySelectorAll('[data-galadmin-del]').forEach(function(b){
      b.onclick=function(){
        if(!confirm('Remove photo?'))return;
        var id=b.getAttribute('data-galadmin-del');
        DB.set('gallery',data().filter(function(g){return String(g&&g.id)!==String(id);}));
        lastDataSig=null; render(true);
        try{if(typeof window.toast==='function')window.toast('🗑️ Removed');}catch(e){}
      };
    });
  }
  function render(force){
    var el=grid(); if(!el)return false;
    var arr=data();
    forceVisible(el);
    if(!arr.length){
      if(force&&typeof window.renderGallery==='function'){try{window.renderGallery();}catch(e){}}
      forceVisible(el); return false;
    }
    if(!force&&renderedCount(el)===arr.length)return true;
    if(typeof window.renderGallery==='function'){try{window.renderGallery();}catch(e){}}
    if(renderedCount(el)!==arr.length)fallbackRender(el,arr);
    forceVisible(el);
    return renderedCount(el)===arr.length;
  }
  async function fetchCloudIfEmpty(){
    if(fetching||data().length)return;
    if(Date.now()-lastFetch<4000)return;
    lastFetch=Date.now(); fetching=true;
    try{
      var c=cfg(); if(!c.url||!c.key)return;
      var r=await fetch(c.url.replace(/\/$/,'')+'/rest/v1/rit_data?select=value&key=eq.gallery',{headers:{apikey:c.key,Authorization:'Bearer '+c.key}});
      if(!r.ok)return;
      var rows=await r.json();
      var cloud=(rows&&rows.length&&Array.isArray(rows[0].value))?rows[0].value:[];
      if(cloud.length){
        var merged=merge(cloud,data());
        try{DB.setLocalOnly('gallery',merged);}catch(e){}
        lastDataSig=null;
      }
    }catch(e){}finally{fetching=false; render(true);}
  }
  function check(){
    var arr=data(),s=arr.map(sig).join(',');
    if(s!==lastDataSig){lastDataSig=s; render(true);}
    else if(panelActive()&&arr.length&&renderedCount(grid())!==arr.length)render(true);
    if(panelActive()&&!arr.length)fetchCloudIfEmpty();
  }
  function kick(){check(); setTimeout(check,400); setTimeout(check,1500);}
  if(DB.cloud&&typeof DB.cloud.pullAll==='function'&&!DB.cloud.__galAdminPullAll){
    DB.cloud.__galAdminPullAll=1;
    var prevPullAll=DB.cloud.pullAll.bind(DB.cloud);
    DB.cloud.pullAll=function(onDone){
      var wrapped=function(ok,err){try{lastDataSig=null; kick();}catch(e){} if(onDone)onDone(ok,err);};
      var p;
      try{p=prevPullAll(wrapped);}catch(e){kick(); throw e;}
      if(p&&p.then)p.then(function(){lastDataSig=null; kick();},function(){kick();});
      return p;
    };
  }
  if(DB.cloud&&typeof DB.cloud.pull==='function'&&!DB.cloud.__galAdminPull){
    DB.cloud.__galAdminPull=1;
    var prevPull=DB.cloud.pull.bind(DB.cloud);
    DB.cloud.pull=function(key){
      var p=prevPull.apply(null,arguments);
      if(key==='gallery'&&p&&p.then)p.then(function(){lastDataSig=null; kick();},function(){});
      return p;
    };
  }
  document.addEventListener('click',function(e){
    var ni=e.target&&e.target.closest?e.target.closest('.ni,[onclick]'):null;
    var oc=ni?(ni.getAttribute('onclick')||''):'';
    if(/show\(\s*['"]gallery['"]/.test(oc)||(ni&&/gallery/i.test(ni.textContent||'')&&ni.classList&&ni.classList.contains('ni'))){
      setTimeout(kick,60); setTimeout(kick,700);
    }
  },true);
  window.addEventListener('hashchange',function(){if(/gallery/.test(location.hash))kick();});
  window.addEventListener('focus',check);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',kick); else kick();
  setTimeout(kick,800); setTimeout(kick,2500);
  setInterval(check,1500);
}catch(e){try{console.warn('[galadminfix] disabled',e);}catch(_){}}})();
