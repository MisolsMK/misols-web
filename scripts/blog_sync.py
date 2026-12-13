#!/usr/bin/env python3
"""마이솔스 블로그 3곳의 글 목록을 읽어 js/feed.js 를 다시 만든다.

GitHub Actions(.github/workflows/blog-sync.yml)가 하루 한 번 돌린다.
- 게시판(js/posts.js)에 이미 옮긴 글은 사이트가 같은 원문 주소로 걸러 낸다.
- 싣지 않을 글은 scripts/feed_exclude.txt 에 원문 주소를 한 줄씩 적는다.
표준 라이브러리만 쓴다.
"""
import json, re, html, zlib, sys, pathlib, urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
BLOGS = [  # (블로그 주소, 게시판 분류)
    ('https://misolstech.blogspot.com', 'column'),
    ('https://misolsnotice.blogspot.com', 'notice'),
    ('https://misols.blogspot.com', 'news'),
]

def fetch(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'misols-web-blog-sync'})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode('utf-8'))

def plain(s, n=220):
    s = re.sub(r'<(script|style)[^>]*>.*?</\1>', ' ', s or '', flags=re.S | re.I)
    s = html.unescape(re.sub(r'<[^>]+>', ' ', s))
    s = re.sub(r'\s+', ' ', s).strip()
    return s if len(s) <= n else s[:n].rsplit(' ', 1)[0] + '…'

def main():
    ex_file = ROOT / 'scripts' / 'feed_exclude.txt'
    exclude = {l.strip() for l in ex_file.read_text(encoding='utf-8').splitlines()
               if l.strip() and not l.startswith('#')} if ex_file.exists() else set()
    items, ok = [], 0
    for base, cat in BLOGS:
        try:
            data = fetch(f'{base}/feeds/posts/default?alt=json&max-results=150')
            ok += 1
        except Exception as e:  # 한 블로그가 안 열려도 나머지는 진행
            print('skip', base, e, file=sys.stderr)
            continue
        for e in data.get('feed', {}).get('entry', []):
            url = next((l['href'] for l in e.get('link', []) if l.get('rel') == 'alternate'), '')
            if not url or url in exclude:
                continue
            body = (e.get('summary') or e.get('content') or {}).get('$t', '')
            items.append({
                'id': 100000 + zlib.crc32(url.encode()) % 900000,  # 원문 주소로 정해지는 고정 번호
                'c': cat,
                'd': e.get('published', {}).get('$t', '')[:10],
                't': html.unescape(e.get('title', {}).get('$t', '')).strip(),
                's': plain(body),
                'u': url,
            })
    if ok == 0:
        sys.exit('no blog reachable; keeping the old feed')
    items.sort(key=lambda x: (x['d'], x['id']), reverse=True)
    out = ('/* 블로그 새 글 목록 — GitHub Actions(scripts/blog_sync.py)가 하루 한 번 자동으로 다시 만든다. 손으로 고치지 않는다. */\n'
           'window.MISOLS_FEED = ' + json.dumps(items, ensure_ascii=False, indent=1) + ';\n')
    (ROOT / 'js' / 'feed.js').write_text(out, encoding='utf-8')
    print(len(items), 'posts')

if __name__ == '__main__':
    main()
