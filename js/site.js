{
  const $ = s => document.querySelector(s);
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* 모바일 메뉴 */
  const burger = $('#burger'), menu = $('#menu');
  if (burger && menu) {
    burger.addEventListener('click', () => { const o = menu.classList.toggle('open'); burger.setAttribute('aria-expanded', o); });
  }

  /* 게시판 공통 */
  const EN = document.documentElement.lang === 'en';
  /* 블로그 자동 갱신 글(js/feed.js)을 합친다. 게시판에 이미 옮긴 글(같은 원문 주소)은 빼고 넣는다. */
  const RAW = window.MISOLS_POSTS || [];
  const HAVE = new Set(RAW.filter(p => p.l).map(p => p.l[1]));
  const FEED = (window.MISOLS_FEED || []).filter(f => f && f.u && !HAVE.has(f.u))
    .map(f => ({ id: f.id, c: f.c, d: f.d, t: f.t, b: [f.s || ''], l: [EN ? 'Read the original post' : '원문 보기', f.u], ext: 1 }));
  const POSTS = RAW.concat(FEED);
  const T = EN ? { notice: 'Notice', news: 'News', talk: 'Talk', column: 'Column', count: n => `${n} post${n === 1 ? '' : 's'}`, pin: 'Pinned', none: 'No posts match.', newer: 'Newer', older: 'Older', back: 'Back to list', by: 'Misols', prev: 'Previous page', next: 'Next page', ex: 'example' }
                 : { notice: '공지사항', news: '뉴스', talk: '발표·논문', column: '기술 칼럼', count: n => `글 ${n}건`, pin: '고정', none: '맞는 글이 없습니다.', newer: '다음 글', older: '이전 글', back: '목록으로', by: '마이솔스', prev: '이전 쪽', next: '다음 쪽', ex: '예시' };
  const CAT = { notice: T.notice, news: T.news, talk: T.talk, column: T.column };
  const CLS = { notice: 'tag on', news: 'tag', talk: 'tag red', column: 'tag col' };
  const dot = d => d.replaceAll('-', '.');
  const sorted = () => [...POSTS].sort((a, b) => (b.pin || 0) - (a.pin || 0) || b.d.localeCompare(a.d) || b.id - a.id);
  const byDate = () => [...POSTS].sort((a, b) => b.d.localeCompare(a.d) || b.id - a.id);
  const exTag = p => p.ex ? ` <small class="mute">(${T.ex})</small>` : '';

  /* 홈: 최근 소식 3건 */
  const latest = $('#latest');
  if (latest) {
    latest.innerHTML = byDate().slice(0, 3).map(p => `<a class="nl" href="news.html#post-${p.id}"><span class="${CLS[p.c]}">${CAT[p.c]}</span><b>${esc(p.t)}${exTag(p)}</b><span class="mute small">${esc(p.b[0]).slice(0, 90)}…</span><time class="mute small" datetime="${p.d}">${dot(p.d)}</time></a>`).join('');
  }

  /* 소식 페이지 게시판 */
  const board = $('#board');
  if (board) {
    let PER = 10;
    const perEl = $('#per');
    try { const sv = localStorage.getItem('misols-per'); if (sv !== null && perEl.querySelector(`option[value="${sv}"]`)) PER = +sv; } catch (e) {}
    perEl.value = String(PER);
    let cat = 'all', page = 1, q = '';
    const listEl = $('#boardList'), postEl = $('#post');
    const filtered = () => sorted().filter(p => (cat === 'all' || p.c === cat) && (!q || (p.t + ' ' + p.b.join(' ')).toLowerCase().includes(q)));
    const list = () => {
      const rows = filtered(), per = PER || rows.length || 1, pages = Math.max(1, Math.ceil(rows.length / per));
      if (page > pages) page = pages;
      const v = rows.slice((page - 1) * per, page * per);
      $('#cnt').textContent = T.count(rows.length);
      $('#bl').innerHTML = v.length ? v.map(p => `<li class="${p.pin ? 'pin' : ''}"><a href="#post-${p.id}"><span class="no">${p.pin ? T.pin : (p.ext ? '↗' : p.id)}</span><span class="${CLS[p.c]}">${CAT[p.c]}</span><span class="t">${esc(p.t)}${exTag(p)}</span><time datetime="${p.d}">${dot(p.d)}</time></a></li>`).join('') : `<li class="empty">${T.none}</li>`;
      $('#pager').hidden = pages === 1;
      $('#pager').innerHTML = `<button data-p="${page - 1}" ${page === 1 ? 'disabled' : ''} aria-label="${T.prev}">‹</button>` + Array.from({ length: pages }, (_, i) => `<button data-p="${i + 1}" ${i + 1 === page ? 'aria-current="page"' : ''}>${i + 1}</button>`).join('') + `<button data-p="${page + 1}" ${page === pages ? 'disabled' : ''} aria-label="${T.next}">›</button>`;
    };
    const showList = () => { postEl.hidden = true; listEl.hidden = false; list(); };
    const showPost = id => {
      const p = POSTS.find(x => x.id === id); if (!p) { showList(); return; }
      const all = byDate(), i = all.indexOf(p);
      const nb = (x, l) => x ? `<a href="#post-${x.id}"><span>${l}</span><span>${esc(x.t)}</span></a>` : '';
      postEl.innerHTML = `<header><span class="${CLS[p.c]}">${CAT[p.c]}</span><h2>${esc(p.t)}${exTag(p)}</h2><div class="mute small">${dot(p.d)} · ${T.by}</div></header><div class="body">${p.b.map(t => `<p>${esc(t)}</p>`).join('')}${p.l ? `<p class="src"><a href="${esc(p.l[1])}" target="_blank" rel="noopener">${esc(p.l[0])} ↗</a></p>` : ''}</div><nav aria-label="글 이동">${nb(all[i - 1], T.newer)}${nb(all[i + 1], T.older)}</nav><button class="btn" id="back" type="button">${T.back}</button>`;
      listEl.hidden = true; postEl.hidden = false;
      $('#back').addEventListener('click', () => { history.replaceState(null, '', '#board'); showList(); board.scrollIntoView(); });
    };
    const route = () => { const m = location.hash.match(/^#post-(\d+)$/); if (m) { showPost(+m[1]); board.scrollIntoView(); } else showList(); };
    $('#tabs').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      cat = b.dataset.c; page = 1;
      for (const t of document.querySelectorAll('#tabs button')) t.setAttribute('aria-selected', t === b);
      if (location.hash.startsWith('#post-')) history.replaceState(null, '', '#board');
      showList();
    });
    $('#q').addEventListener('input', e => { q = e.target.value.trim().toLowerCase(); page = 1; list(); });
    $('#find').addEventListener('submit', e => e.preventDefault());
    perEl.addEventListener('change', () => { PER = +perEl.value; page = 1; try { localStorage.setItem('misols-per', perEl.value); } catch (e) {} list(); });
    $('#pager').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; page = +b.dataset.p; list(); });
    window.addEventListener('hashchange', route);
    route();
  }

  /* 문의 양식: 보낼 메일을 만들어 메일 앱으로 넘긴다 */
  const form = $('#ask');
  if (form) {
    const TO = 'ceo@misols.com';
    const build = () => {
      const f = Object.fromEntries(new FormData(form));
      const subject = (EN ? '[Website inquiry] ' : '[홈페이지 문의] ') + `${f.kind} — ${f.org || f.name}`;
      const body = EN ? `Topic: ${f.kind}\nName: ${f.name}\nOrganization: ${f.org}\nContact: ${f.mail} ${f.tel}\n\n${f.msg}` : `문의 분야: ${f.kind}\n이름: ${f.name}\n소속: ${f.org}\n연락처: ${f.mail} ${f.tel}\n\n${f.msg}`;
      return { subject, body };
    };
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const { subject, body } = build();
      const href = `mailto:${TO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      const out = $('#askOut');
      out.hidden = false;
      out.querySelector('a').href = href;
      out.querySelector('pre').textContent = (EN ? `To: ${TO}\nSubject: ${subject}` : `받는 사람: ${TO}\n제목: ${subject}`) + `\n\n${body}`;
      location.href = href;
    });
    $('#askCopy').addEventListener('click', async e => {
      const b = e.currentTarget, was = b.textContent;
      try { await navigator.clipboard.writeText($('#askOut pre').textContent); b.textContent = EN ? 'Copied' : '복사했습니다'; } catch (_) { b.textContent = EN ? 'Copy blocked' : '복사가 막혀 있습니다'; }
      setTimeout(() => { b.textContent = was; }, 1800);
    });
  }
}

/* 실제 화면 크게 보기 — 그림을 누르면 화면 가득 띄우고, 다시 누르거나 Esc 로 닫는다 */
{
  const zs = document.querySelectorAll('[data-zoom]');
  if (zs.length) {
    const ov = document.createElement('div');
    ov.className = 'zoom'; ov.hidden = true; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    const x = document.createElement('button'); x.type = 'button'; x.textContent = '×';
    x.setAttribute('aria-label', document.documentElement.lang === 'en' ? 'Close' : '닫기');
    const big = document.createElement('img'); big.alt = '';
    ov.append(x, big); document.body.append(ov);
    let from = null;
    const close = () => { if (ov.hidden) return; ov.hidden = true; document.documentElement.style.overflow = ''; if (from) from.focus(); };
    ov.addEventListener('click', close);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    zs.forEach(b => b.addEventListener('click', () => {
      const im = b.querySelector('img'); from = b;
      big.src = im.currentSrc || im.src; big.alt = im.alt;
      ov.hidden = false; document.documentElement.style.overflow = 'hidden'; x.focus();
    }));
  }

  /* 첫 화면 알림 팝업 (js/popup.js) */
  (() => {
    const P = window.MISOLS_POPUP;
    const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    if (!P || !P.on || !/\/(index\.html)?$/.test(location.pathname)) return;
    const C = P[document.documentElement.lang === 'en' ? 'en' : 'ko'] || {};
    const now = new Date().toISOString().slice(0, 10);
    const items = (C.items || []).filter(i => !i.until || i.until >= now);
    if (!items.length) return;
    const KEY = 'misols-popup-' + P.id;
    try { if (localStorage.getItem(KEY) === now) return; } catch (e) {}
    const ov = document.createElement('div');
    ov.className = 'pop';
    ov.innerHTML = `<div class="pop-box" role="dialog" aria-modal="true" aria-labelledby="pop-t">
      <div class="pop-hd"><h2 id="pop-t">${esc(C.title || '')}</h2><button type="button" class="pop-x" aria-label="${esc(C.close)}">×</button></div>
      <ul class="pop-list">${items.map(i => `<li><b>${esc(i.t)}</b><p>${esc(i.b || '')}</p>${i.l ? `<a href="${esc(i.l)}"${i.ext ? ' target="_blank" rel="noopener"' : ''}>${esc(i.lt || '')} →</a>` : ''}</li>`).join('')}</ul>
      <div class="pop-ft"><button type="button" class="pop-today">${esc(C.today)}</button><button type="button" class="pop-close">${esc(C.close)}</button></div>
    </div>`;
    const prev = document.activeElement;
    const close = () => { ov.remove(); document.documentElement.classList.remove('pop-open'); document.removeEventListener('keydown', onKey); if (prev && prev.focus) prev.focus(); };
    const onKey = e => {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') { const f = [...ov.querySelectorAll('a,button')]; const i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
    };
    ov.addEventListener('click', e => { if (e.target === ov) close(); });
    ov.querySelector('.pop-x').onclick = close;
    ov.querySelector('.pop-close').onclick = close;
    ov.querySelector('.pop-today').onclick = () => { try { localStorage.setItem(KEY, now); } catch (e) {} close(); };
    ov.querySelectorAll('.pop-list a').forEach(a => a.addEventListener('click', () => { if (!a.target) close(); }));
    document.body.append(ov); document.documentElement.classList.add('pop-open');
    document.addEventListener('keydown', onKey);
    ov.querySelector('.pop-close').focus();
  })();
}
