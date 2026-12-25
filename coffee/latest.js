(() => {
  'use strict';
  const base = 'https://sukromie-ranna-kava.github.io/';
  const lang = document.documentElement.lang;
  const sk = lang === 'sk';
  const paper = document.querySelector('.paper');
  const valid = s => typeof s === 'string' && s.trim() && s.length <= 24000;

  function display(data) {
    if (data?.version !== 1 || !/^\d{4}-\d{2}-\d{2}$/.test(data.date) ||
        !Number.isSafeInteger(data.story) || data.story < 1 ||
        !Array.isArray(data.sources) || !data.sources.length || data.sources.length > 30) return;
    const date = new Date(data.date + 'T00:00:00Z');
    if (date.toISOString().slice(0,10) !== data.date) return;
    const story = data[lang];
    if (!story || ![story.title,story.body].every(valid)) return;
    // Keep the entire static example intact unless the complete replacement is ready.
    const next = paper.cloneNode(true);
    const set = (selector, value) => {next.querySelector(selector).textContent = value;};
    const day = date.toLocaleDateString(sk ? 'sk-SK' : 'en-GB',
      {timeZone:'UTC',day:'numeric',month:'long',year:'numeric'});
    set('small', (sk ? 'Hlavná správa · ' : 'Lead story · ') + day);
    set('h3', story.title);
    set('.short p', valid(story.summary) ? story.summary : story.body.split(/(?<=[.!?])\s+/u)[0]);
    set('.full p',story.body);
    next.querySelector('.full').replaceChildren(next.querySelector('.full p'));
    const deep = next.querySelector('.deep');
    deep.replaceChildren();
    for (const [i,src] of data.sources.entries()) {
      if (!valid(src)) return;
      const url = new URL(src);
      if (url.protocol !== 'https:' || url.username || url.password) return;
      const a = document.createElement('a');
      a.rel='noreferrer noopener';
      a.href=url.href;
      a.textContent=(i+1)+' · '+url.hostname.replace(/^www\./,'')+' ↗';
      deep.append(a);
    }
    const link = next.querySelector(':scope > a');
    link.href=base+(sk ? 'vydania/' : 'en/issues/')+data.date+'/#story-'+data.story;
    link.textContent=sk ? 'Prečítať v Rannej káve ↗' : 'Read in Morning Privacy ↗';
    paper.replaceWith(next);
  }

  async function load() {
    const controller = new AbortController();
    const timeout = setTimeout(()=>controller.abort(),8000);
    try {
      const response=await fetch(base+'latest.json',{
        credentials:'omit', referrerPolicy:'no-referrer', mode:'cors',
        cache:'no-cache', redirect:'error', signal:controller.signal
      });
      if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) return;
      const text=await response.text();
      if (text.length<=100000) display(JSON.parse(text));
    } catch { /* Offline, timeout or malformed feed: the dated archive remains usable. */ }
    finally { clearTimeout(timeout); }
  }
  load();
})();
