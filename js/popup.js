/* 홈페이지 첫 화면 알림 팝업 (국문 · 영문)
   - id 를 바꾸면 「오늘 하루 보지 않기」를 누른 방문자에게도 다시 보입니다.
   - until(YYYY-MM-DD)이 지난 항목은 보이지 않습니다. 보일 항목이 없으면 팝업이 뜨지 않습니다.
   - 끄려면 on: false. */
window.MISOLS_POPUP = {
  on: true,
  id: '2026-12-25',
  ko: {
    title: '마이솔스 알림',
    items: [
      { t: '2027년 1월, 본점을 서울 마곡으로 옮깁니다', b: 'SBA 창업성장지원 기업으로 선정되어 서울창업허브 M+(마곡)에 입주합니다. 본점과 인공지능연구소가 옮기고, X선 시험실과 기업부설연구소는 김포에서 계속 운영합니다.', l: 'news.html#post-27', lt: '공지 보기' },
      { t: '국내 특허 13건 출원 · 20건 이상 준비', b: '설립 첫해의 연구개발 성과로 2026년 12월 국내 특허 13건을 출원했습니다.', l: 'technology.html#ip', lt: '연구 성과 보기' },
      { t: '유튜브 채널 @misols', b: '기술 영상과 소식을 유튜브에서도 전합니다.', l: 'https://www.youtube.com/@misols', lt: '채널 보기', ext: 1 }
    ],
    today: '오늘 하루 보지 않기', close: '닫기'
  },
  en: {
    title: 'News from Misols',
    items: [
      { t: 'Moving our head office to Magok, Seoul in January 2027', b: 'Selected for the SBA startup growth program, we are moving into Seoul Startup Hub M+ in Magok. Our head office and AI lab move there; the X-ray test lab and corporate R&D center stay in Gimpo.', l: 'news.html#post-27', lt: 'Read the notice' },
      { t: '13 Korean patent applications, 20+ to come', b: 'Our first year of R&D led to 13 Korean patent applications in December 2026.', l: 'technology.html#ip', lt: 'See research output' },
      { t: 'YouTube channel @misols', b: 'Technology videos and news, now on YouTube.', l: 'https://www.youtube.com/@misols', lt: 'Visit the channel', ext: 1 }
    ],
    today: "Don't show again today", close: 'Close'
  }
};
