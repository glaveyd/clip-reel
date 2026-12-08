// Clip Reel ratings sync: one ratings.json on the "data" branch of glaveyd/clip-reel.
// Shared by the phone app and the Chrome extension. Newest change per item wins.
(function (root) {
  const REPO = "glaveyd/clip-reel", BRANCH = "data", FILE = "ratings.json";
  const API = "https://api.github.com/repos/" + REPO + "/contents/" + FILE;
  const empty = () => ({ clips: {}, videos: {} });
  const enc = s => btoa(unescape(encodeURIComponent(s)));
  const dec = s => decodeURIComponent(escape(atob(s.replace(/\n/g, ""))));

  function merge(a, b) {            // newest "at" wins, per entry
    const out = empty();
    for (const sec of ["clips", "videos"]) {
      const keys = new Set([...Object.keys(a[sec] || {}), ...Object.keys(b[sec] || {})]);
      for (const k of keys) {
        const x = (a[sec] || {})[k], y = (b[sec] || {})[k];
        out[sec][k] = !x ? y : !y ? x : ((y.at || 0) > (x.at || 0) ? y : x);
      }
    }
    return out;
  }
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  async function get(token) {
    const r = await fetch(API + "?ref=" + BRANCH + "&t=" + Date.now(), {
      cache: "no-store", headers: { Authorization: "Bearer " + token, Accept: "application/vnd.github+json" } });
    if (r.status === 404) return { data: empty(), sha: null };
    if (r.status === 401 || r.status === 403) throw new Error("key");
    if (!r.ok) throw new Error("http " + r.status);
    const j = await r.json();
    return { data: JSON.parse(dec(j.content) || "{}"), sha: j.sha };
  }
  async function put(token, data, sha) {
    const r = await fetch(API, { method: "PUT", headers: { Authorization: "Bearer " + token, Accept: "application/vnd.github+json" },
      body: JSON.stringify({ message: "Update ratings", content: enc(JSON.stringify(data, null, 1)), branch: BRANCH, sha: sha || undefined }) });
    if (r.status === 409 || r.status === 422) return "conflict";
    if (r.status === 401 || r.status === 403) throw new Error("key");
    if (!r.ok) throw new Error("http " + r.status);
    return "ok";
  }

  // Pull remote, merge with local, push if local had anything newer. Returns the merged state.
  async function sync(token, local) {
    for (let tries = 0; tries < 3; tries++) {
      const { data: remote, sha } = await get(token);
      const merged = merge(remote, local);
      if (same(merged, merge(remote, empty()))) return merged;      // nothing new to send
      const res = await put(token, merged, sha);
      if (res === "ok") return merged;
    }
    throw new Error("busy");
  }

  root.ReelSync = { sync, merge, empty };
})(typeof window !== "undefined" ? window : self);
