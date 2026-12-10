// Counts each r/coffeejp post's comments by time, for docs/research/reddit-reaction.md.
// Run in the browser console on https://old.reddit.com/r/coffeejp/ while signed in.
// It only reads public pages (3 s apart) and keeps no usernames; the poster's name is used
// only to leave out their own replies. When it says DONE, run: copy(JSON.stringify(rows))
(async () => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const get = async (u) => {
    for (let i = 0; i < 4; i++) {
      const r = await fetch(u, { credentials: 'include' });
      if (r.status === 429) { console.log('429, waiting 30 s'); await sleep(30000); continue; }
      if (!r.ok) throw new Error(r.status + ' ' + u);
      return new DOMParser().parseFromString(await r.text(), 'text/html');
    }
    throw new Error('429 x4 ' + u);
  };
  window.rows = (window.rows || []).filter((r) => !r.error);
  const done = new Set(window.rows.map((r) => r.id));
  const list = await get('/r/coffeejp/new/?limit=100');
  const posts = [...list.querySelectorAll('#siteTable > .thing.link')];
  for (const el of posts) {
    if (done.has(el.dataset.fullname)) continue;
    const t0 = Number(el.dataset.timestamp) / 1000;
    const op = el.dataset.author;
    try {
      const doc = await get(el.dataset.permalink + '?limit=500');
      const cs = [...doc.querySelectorAll('.commentarea .thing.comment')]
        .map((c) => {
          const time = c.querySelector(':scope > .entry .tagline time.live-timestamp');
          return [time ? Date.parse(time.getAttribute('datetime')) / 1000 : NaN, c.dataset.author === op];
        })
        .filter(([t]) => !Number.isNaN(t));
      const within = (h) => cs.filter(([t]) => t - t0 <= h * 3600);
      window.rows.push({
        id: el.dataset.fullname,
        title: (el.querySelector('a.title')?.textContent || '').slice(0, 50),
        days: Math.floor((Date.now() / 1000 - t0) / 86400),
        domain: el.dataset.domain || '',
        score: Number(el.dataset.score),
        total: Number(el.dataset.commentsCount),
        seen: cs.length,
        c24: within(24).length,
        c72: within(72).length,
        c72others: within(72).filter(([, isOp]) => !isOp).length,
      });
    } catch (e) {
      window.rows.push({ id: el.dataset.fullname, error: String(e) });
    }
    console.log(window.rows.length, '/', posts.length);
    await sleep(3000);
  }
  console.log('DONE', window.rows.length, 'rows. Now run: copy(JSON.stringify(rows))');
})();
