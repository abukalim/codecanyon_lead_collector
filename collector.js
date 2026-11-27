(() => {
  if (window.__ccLeadCollector) return;
  window.__ccLeadCollector = true;
  const clientTerms = /customi[sz]|develop|integrat|feature|request|bug|error|fix|issue|support|hire|freelanc|modify|modification|api|payment|install|implement|change|update|plugin|module|need|can you|is it possible|how to|looking for/i;
  const clean = s => (s || '').replace(/\s+/g, ' ').trim();
  const urlBase = u => { try { const v = new URL(u, location.href); v.hash=''; return v.href; } catch {return '';} };
  function parse(doc, pageUrl) {
    const nodes = [...doc.querySelectorAll('.comment, .comment-item, li[data-comment-id], [id^="comment_"], [id^="comment-"]')];
    const results = [];
    for (const el of nodes) {
      // Ignore nested reply blocks when parsing the parent comment.
      if (nodes.some(other => other !== el && other.contains(el))) continue;
      const authorLink = el.querySelector('a[href*="/user/"]');
      if (!authorLink) continue;
      const username = clean(authorLink.textContent).replace(/^@/, '');
      if (!username || !/^[\w-]+$/.test(username)) continue;
      const textEl = el.querySelector('.comment__body, .comment__content, .comment-content, .comment__text, .comment-body, .comment__description, .comment__message, .comment__inner') || el;
      const clone = textEl.cloneNode(true);
      clone.querySelectorAll('.comment, .comment-item, .comment__reply, .comment-replies, .comment__author, .comment__meta, time, script, style').forEach(n => n.remove());
      const comment = clean(clone.textContent).slice(0, 4000);
      const dateEl = el.querySelector('time, [datetime], .comment__date, .comment-date, .comment__time');
      const date = clean(dateEl?.getAttribute('datetime') || dateEl?.getAttribute('title') || dateEl?.textContent || '');
      const badge = clean(el.querySelector('.comment__author-label, .comment__badge, .author-badge, .badge')?.textContent || '');
      const isAuthor = /author|author team|support team/i.test(badge) || /author team|author reply/i.test(clean(el.textContent).slice(0, 180));
      const id = el.getAttribute('data-comment-id') || el.id || '';
      const anchor = el.querySelector('a[href*="#comment"]')?.getAttribute('href');
      results.push({username, emailSuggestion: username + '@gmail.com', emailVerified: false, profileUrl: urlBase(authorLink.getAttribute('href')), comment, date, role: isAuthor ? 'Author' : 'Commenter', productUrl: location.origin + location.pathname.replace(/\/comments.*$/, ''), sourceUrl: urlBase(anchor || (id ? pageUrl.split('#')[0] + '#' + id : pageUrl))});
    }
    return results;
  }
  function nextPage(doc, current) {
    const candidates = [...doc.querySelectorAll('a[rel="next"], .pagination a, .pagination__next, a')];
    for (const a of candidates) {
      const txt = clean(a.textContent);
      const label = clean(a.getAttribute('aria-label'));
      if (a.getAttribute('rel') === 'next' || /^(next|next page|›|»|→)$/i.test(txt) || /next/i.test(label)) {
        try { const next = new URL(a.href, current); if (next.origin === location.origin && next.pathname.includes('/comments') && next.href !== current) return next.href; } catch {}
      }
    }
    return null;
  }
  let stopped = false;
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.type === 'STOP') { stopped = true; sendResponse({ok:true}); return; }
    if (msg.type !== 'COLLECT') return;
    stopped = false;
    (async () => {
      const leads = [], seen = new Set(), visited = new Set();
      let url = location.href, pages = 0, error = '';
      const maxPages = msg.autoScroll === 'no' ? 1 : Math.min(100, Math.max(1, Number(msg.maxPages) || 20));
      const target = Math.min(10000, Math.max(1, Number(msg.target) || 100));
      const from = Math.max(1, Number(msg.from) || 1);
      let matching = 0;
      function ageDays(raw) {
        if (!raw) return null;
        const d = new Date(raw);
        if (!isNaN(d.getTime())) return (Date.now()-d.getTime())/86400000;
        const m=raw.toLowerCase().match(/(\d+)\s*(second|minute|hour|day|week|month|year)s?\s*ago/);
        if (!m) return null;
        return Number(m[1])*({second:1/86400,minute:1/1440,hour:1/24,day:1,week:7,month:30.44,year:365.25}[m[2]]);
      }
      while (url && !visited.has(url) && pages < maxPages && !stopped) {
        visited.add(url);
        let doc;
        try {
          if (pages === 0) doc = document;
          else {
            const response = await fetch(url, {credentials:'same-origin'});
            if (!response.ok) throw new Error('HTTP ' + response.status);
            doc = new DOMParser().parseFromString(await response.text(), 'text/html');
          }
        } catch(e) {error = 'Could not load page ' + (pages+1) + ': ' + e.message; break;}
        const parsed = parse(doc, url);
        for (const lead of parsed) {
          if (msg.mode === 'clients' && !clientTerms.test(lead.comment)) continue;
          if (msg.role === 'authors' && lead.role !== 'Author') continue;
          if (msg.role === 'buyers' && lead.role === 'Author') continue;
          if (Number(msg.age) > 0) {const days=ageDays(lead.date);if(days===null || days<0 || days>Number(msg.age))continue;}
          const key = (lead.sourceUrl.includes('#') ? lead.sourceUrl : lead.username + '|' + lead.comment.slice(0,120)).toLowerCase();
          if (!seen.has(key)) {seen.add(key); matching++; if(matching>=from && leads.length<target)leads.push(lead);}
        }
        pages++;
        if (msg.sort === 'oldest') leads.sort((a,b)=>(new Date(a.date)||0)-(new Date(b.date)||0));
        else leads.sort((a,b)=>(Date.parse(b.date)||0)-(Date.parse(a.date)||0));
        chrome.runtime.sendMessage({type:'PROGRESS', pages, count:leads.length}).catch(()=>{});
        if(leads.length>=target)break;
        url = nextPage(doc, url);
        if (url && !visited.has(url)) await new Promise(r => setTimeout(r, 450));
      }
      return {ok:true, leads, pages, stopped, error, matching};
    })().then(sendResponse).catch(e => sendResponse({ok:false,error:e.message}));
    return true;
  });
})();
