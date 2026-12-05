/**
 * 대한민국 해안 둘레길 데이터 및 목업 기상·물때·갤러리 데이터 모듈
 * file:// 직접 실행 및 http:// 서버 실행 모두에서 동작하도록 window.CoastalData로 제공한다.
 */
(function (global) {
  const FALLBACK_PALETTES = [
  ['#0F2C59', '#0E7490', '#38BDF8'],
  ['#164E63', '#0D9488', '#5EEAD4'],
  ['#1E293B', '#0F4C81', '#F97316'],
  ['#0C4A6E', '#0284C7', '#BAE6FD'],
  ['#1E1B4B', '#0E7490', '#FB923C']
];

/**
 * 이미지 로드 실패 시 사용할 바다 테마 SVG 데이터 URI를 생성한다.
 * @param {string} title - 이미지에 표시할 코스 또는 풍경 이름
 * @param {number} paletteIndex - 팔레트 인덱스
 * @returns {string} SVG data URI
 */
function createCoastalFallbackSvg(title = '대한민국 해안 둘레길', paletteIndex = 0) {
  const [c1, c2, c3] = FALLBACK_PALETTES[paletteIndex % FALLBACK_PALETTES.length];
  const safeTitle = String(title)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 520" width="800" height="520">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="55%" stop-color="${c2}"/>
          <stop offset="100%" stop-color="${c3}"/>
        </linearGradient>
        <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="rgba(255,255,255,0.22)"/>
          <stop offset="100%" stop-color="rgba(15,44,89,0.55)"/>
        </linearGradient>
      </defs>
      <rect width="800" height="520" fill="url(#sky)"/>
      <circle cx="630" cy="125" r="54" fill="rgba(255,255,255,0.2)"/>
      <path d="M0,330 Q180,285 360,330 T800,320 L800,520 L0,520 Z" fill="url(#sea)"/>
      <path d="M0,375 Q210,340 420,380 T800,368 L800,520 L0,520 Z" fill="rgba(255,255,255,0.12)"/>
      <path d="M0,425 Q220,398 460,432 T800,418 L800,520 L0,520 Z" fill="rgba(15,44,89,0.28)"/>
      <text x="48" y="468" fill="#F8FAFC" font-family="Pretendard, sans-serif" font-size="24" font-weight="700" opacity="0.92">${safeTitle}</text>
    </svg>
  `.trim();

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

const HERO_FEATURED = {
  trailId: 'jeongdong-simgok',
  badge: '오늘의 추천 해안길 · 동해안',
  title: '정동심곡 바다부채길',
  region: '강원 강릉시',
  distanceKm: 3.01,
  durationText: '약 1시간 10분',
  tempC: 11,
  windMs: 4.2,
  difficulty: '쉬움·산책',
  heroImage: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1920&q=80'
};

const TRAILS = [
  {
    id: 'olle-7',
    name: '제주 올레 7코스',
    subtitle: '서귀포 올레여행자센터 ~ 월평 아왜낭목',
    region: '제주',
    location: '제주특별자치도 서귀포시',
    coordinates: '33.2394° N, 126.5597° E',
    distanceKm: 17.6,
    durationMin: 330,
    durationText: '5시간 30분',
    difficulty: '보통·트레킹',
    themes: ['기암절벽', '일출/일몰 명소', '해안 데크길'],
    tags: ['외돌개', '돔베낭길', '법환포구', '수봉로'],
    season: '사계절 (봄·가을 최적)',
    tideNote: '해안 절벽 위주 코스이나 법환포구 일대 강풍 시 파도 주의',
    summary: '검은 현무암 해안과 푸른 남해가 어우러진 올레길의 대표 해안 코스. 외돌개와 돔베낭길, 수봉로 절벽길이 이어진다.',
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1000&q=80',
    elevation: {
      minM: 4,
      maxM: 92,
      gainM: 285,
      points: [
        { label: '출발(서귀포)', elev: 18 },
        { label: '외돌개', elev: 42 },
        { label: '돔베낭길', elev: 68 },
        { label: '법환포구', elev: 12 },
        { label: '강정해안', elev: 28 },
        { label: '월평포구', elev: 92 },
        { label: '도착(아왜낭목)', elev: 45 }
      ]
    },
    photoSpots: [
      { name: '외돌개 전망 데크', tip: '오전 역광을 피해 10시 이전이나 일몰 무렵 황금빛 바다를 담아보세요.' },
      { name: '수봉로 해안 벼랑길', tip: '깎아지른 절벽 아래 부서지는 파도와 섶섬을 프레임에 함께 넣기 좋습니다.' },
      { name: '법환포구 방파제', tip: '범섬을 정면으로 바라보며 물비늘이 반짝이는 구도가 인상적입니다.' }
    ],
    checklist: ['방풍 재킷 (해풍 대비)', '트레킹화 또는 접지력 좋은 운동화', '식수 1L 및 행동식', '선글라스·자외선 차단제']
  },
  {
    id: 'jeongdong-simgok',
    name: '강릉 정동심곡 바다부채길',
    subtitle: '심곡항 ~ 정동진 해안단구 탐방로',
    region: '동해안',
    location: '강원특별자치도 강릉시 강동면',
    coordinates: '37.6881° N, 129.0419° E',
    distanceKm: 3.01,
    durationMin: 70,
    durationText: '1시간 10분',
    difficulty: '쉬움·산책',
    themes: ['해안 데크길', '기암절벽', '일출/일몰 명소', '초보자 추천'],
    tags: ['천연기념물 해안단구', '투구바위', '부채바위', '에메랄드 동해'],
    season: '연중 (겨울·봄 일출 명소)',
    tideNote: '기상특보(풍랑·강풍) 발효 시 데크 출입 통제 가능, 방문 전 확인 필수',
    summary: '2,300만 년 지각변동의 흔적을 간직한 해안단구 위를 걷는 해상 데크길. 발아래 에메랄드빛 동해 파도가 밀려든다.',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80',
    elevation: {
      minM: 3,
      maxM: 48,
      gainM: 95,
      points: [
        { label: '심곡항 매표소', elev: 6 },
        { label: '부채바위', elev: 14 },
        { label: '투구바위', elev: 24 },
        { label: '해상 전망대', elev: 19 },
        { label: '정동진 계단', elev: 48 },
        { label: '정동진 해변', elev: 4 }
      ]
    },
    photoSpots: [
      { name: '부채바위 전망대', tip: '데크가 절벽을 감싸 도는 곡선 구도를 광각으로 촬영하면 역동적입니다.' },
      { name: '투구바위 앞 해상 스카이워크', tip: '투명 바닥 아래로 들이치는 하얀 포말을 내려다보는 앵글을 추천합니다.' },
      { name: '정동진 방면 내리막 데크', tip: '동해 수평선과 붉은 일출이 데크 끝으로 이어지는 장면이 백미입니다.' }
    ],
    checklist: ['미끄럼 방지 운동화', '바람막이 외투', '휴대폰 스트랩 (해상 데크 낙하 주의)', '간단한 생수']
  },
  {
    id: 'busan-igidae',
    name: '부산 갈맷길 이기대 해안산책로',
    subtitle: '동생말 ~ 어울마당 ~ 오륙도 스카이워크',
    region: '남해안',
    location: '부산광역시 남구 용호동',
    coordinates: '35.1264° N, 129.1235° E',
    distanceKm: 4.7,
    durationMin: 120,
    durationText: '2시간',
    difficulty: '보통·트레킹',
    themes: ['기암절벽', '해안 데크길', '일출/일몰 명소'],
    tags: ['오륙도', '광안대교 조망', '구름다리', '해안절벽'],
    season: '봄·가을·초겨울',
    tideNote: '해안 바위 구간과 출렁다리 구간이 있어 강풍 시 우회로 이용 권장',
    summary: '해운대 마천루와 광안대교를 마주 보며 기암괴석 해안을 따라 걷는 부산 최고의 도심 해안 트레킹 코스.',
    image: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1000&q=80',
    elevation: {
      minM: 5,
      maxM: 76,
      gainM: 190,
      points: [
        { label: '동생말', elev: 15 },
        { label: '구름다리', elev: 22 },
        { label: '어울마당', elev: 14 },
        { label: '치마바위', elev: 44 },
        { label: '농바위 능선', elev: 76 },
        { label: '오륙도 해맞이공원', elev: 38 }
      ]
    },
    photoSpots: [
      { name: '어울마당 해안 데크', tip: '광안대교와 마린시티 스카이라인이 바다 너머로 한눈에 들어옵니다.' },
      { name: '농바위 전망 포인트', tip: '오륙도와 짙푸른 남해 바다가 겹쳐 보이는 대표 뷰포인트입니다.' },
      { name: '오륙도 스카이워크', tip: '유리 바닥 아래로 35m 절벽과 부딪히는 파도를 함께 담아보세요.' }
    ],
    checklist: ['발목을 지지해 주는 트레킹화', '무릎 보호대 (오르막 계단 대비)', '물 500ml 이상', '모자 및 선크림']
  },
  {
    id: 'taean-baragil',
    name: '태안 해변길 2코스 바라길',
    subtitle: '학암포 ~ 구례포 ~ 먼동해변 ~ 신두리',
    region: '서해안',
    location: '충청남도 태안군 원북면',
    coordinates: '36.8962° N, 126.1973° E',
    distanceKm: 12.0,
    durationMin: 210,
    durationText: '3시간 30분',
    difficulty: '쉬움·산책',
    themes: ['갯벌/노을길', '일출/일몰 명소', '초보자 추천'],
    tags: ['신두리 해안사구', '서해 낙조', '소나무 숲길', '모래해변'],
    season: '가을·봄 (노을 감상 최적)',
    tideNote: '간조 시 단단한 모래갯벌 위를 걷기 좋으며, 만조 전 2시간 이내 해변 우회 필요',
    summary: '해송 숲과 고운 모래해변, 천연기념물 신두리 해안사구를 잇는 서해안 대표 힐링 코스. 붉게 물드는 서해 낙조가 압권이다.',
    image: 'https://images.unsplash.com/photo-1509233725247-49e657c54213?auto=format&fit=crop&w=1000&q=80',
    elevation: {
      minM: 2,
      maxM: 38,
      gainM: 110,
      points: [
        { label: '학암포 해변', elev: 3 },
        { label: '구례포 송림', elev: 19 },
        { label: '먼동 전망대', elev: 38 },
        { label: '두웅습지', elev: 14 },
        { label: '신두리 사구', elev: 18 },
        { label: '도착(신두리)', elev: 6 }
      ]
    },
    photoSpots: [
      { name: '신두리 해안사구 능선', tip: '바람이 만든 모래 물결(연흔)과 서해 수평선을 낮게 잡아 촬영해 보세요.' },
      { name: '구례포 해변 소나무 숲', tip: '오후 늦은 시간 솔숲 사이로 스며드는 사선 빛이 아름답습니다.' },
      { name: '학암포 낙조 포인트', tip: '간조 시간대 젖은 모래사장에 비치는 붉은 노을 반영을 노려보세요.' }
    ],
    checklist: ['모래가 잘 들어가지 않는 등산화/스니커즈', '물때 확인표', '선글라스 & 챙 넓은 모자', '벌레 기피제 (송림 구간)']
  },
  {
    id: 'namhae-daraengi',
    name: '남해 바래길 1코스 다랭이지겟길',
    subtitle: '평산항 ~ 사촌해변 ~ 설흘산 자락 ~ 가천 다랭이마을',
    region: '남해안',
    location: '경상남도 남해군 남면',
    coordinates: '34.7267° N, 127.8926° E',
    distanceKm: 15.0,
    durationMin: 300,
    durationText: '5시간',
    difficulty: '도전·해안능선',
    themes: ['기암절벽', '일출/일몰 명소'],
    tags: ['다랭이논', '남해 바다', '해안 능선', '암수바위'],
    season: '봄(유채꽃)·가을(황금들녘)',
    tideNote: '해안 절벽과 산허리 오르막이 반복되므로 체력 안배와 충분한 식수 필수',
    summary: '바다를 향해 계단처럼 쏟아지는 다랭이논과 쪽빛 남해가 어우러진 비경. 남해 사람들의 삶과 풍경이 겹쳐지는 명품 길.',
    image: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1000&q=80',
    elevation: {
      minM: 5,
      maxM: 164,
      gainM: 420,
      points: [
        { label: '평산항', elev: 5 },
        { label: '유구마을', elev: 52 },
        { label: '사촌해수욕장', elev: 8 },
        { label: '선구몽돌해변', elev: 34 },
        { label: '설흘산 허리길', elev: 164 },
        { label: '가천 다랭이마을', elev: 65 }
      ]
    },
    photoSpots: [
      { name: '다랭이마을 상단 전망대', tip: '층층이 쌓인 다랭이논과 푸른 남해, 남면 해안선이 한 프레임에 담깁니다.' },
      { name: '구름다리(가천 해안)', tip: '바다 위 아찔한 다리 건너편에서 마을 전경을 바라보는 구도가 좋습니다.' },
      { name: '사촌해변 방파제', tip: '아담한 어촌과 맑은 바다가 어우러진 고요한 풍경을 담기 좋습니다.' }
    ],
    checklist: ['등산 스틱 (능선 오르내림)', '발목 보호 트레킹화', '식수 1.5L 및 에너지바', '방풍·투습 재킷']
  },
  {
    id: 'yeosu-bireong',
    name: '여수 금오도 비렁길 1코스',
    subtitle: '함구미 ~ 미역널방 ~ 송광사절터 ~ 두포',
    region: '남해안',
    location: '전라남도 여수시 남면 금오도',
    coordinates: '34.5256° N, 127.7428° E',
    distanceKm: 5.0,
    durationMin: 135,
    durationText: '2시간 15분',
    difficulty: '도전·해안능선',
    themes: ['기암절벽', '일출/일몰 명소'],
    tags: ['해안 벼랑', '다도해', '동백숲', '여객선 트레킹'],
    season: '봄(동백·진달래)·가을',
    tideNote: '여객선 운항 시간표 확인 필수, 해안 절벽 옆 좁은 숲길 추락 주의',
    summary: '벼랑을 뜻하는 여수 사투리 ‘비렁’처럼 해안 절벽을 따라 굽이치는 다도해 최고의 트레킹 코스. 동백숲 사이로 푸른 섬들이 펼쳐진다.',
    image: 'https://images.unsplash.com/photo-1468581264429-2548ef9eb732?auto=format&fit=crop&w=1000&q=80',
    elevation: {
      minM: 6,
      maxM: 142,
      gainM: 310,
      points: [
        { label: '함구미 선착장', elev: 6 },
        { label: '미역널방', elev: 98 },
        { label: '송광사 절터', elev: 142 },
        { label: '신선대', elev: 112 },
        { label: '두포 삼거리', elev: 48 },
        { label: '두포 마을', elev: 12 }
      ]
    },
    photoSpots: [
      { name: '미역널방 전망대', tip: '수직 해안 절벽 아래 에메랄드빛 물결과 낚시배가 어우러진 장관을 찍어보세요.' },
      { name: '신선대 바위 쉼터', tip: '다도해의 크고 작은 섬들이 파노라마로 펼쳐집니다.' },
      { name: '동백나무 터널 구간', tip: '울창한 동백나무 사이로 비치는 바다 빛깔이 매력적입니다.' }
    ],
    checklist: ['등산화 필수 (돌길·뿌리길)', '여객선 승선용 신분증', '충분한 음용수', '바람막이 및 여벌 양말']
  },
  {
    id: 'yeongdeok-blueroad-b',
    name: '영덕 블루로드 B코스',
    subtitle: '해맞이공원 ~ 노물리 ~ 축산항 (푸른대게의길)',
    region: '동해안',
    location: '경상북도 영덕군 영덕읍~축산면',
    coordinates: '36.4472° N, 129.4375° E',
    distanceKm: 15.5,
    durationMin: 290,
    durationText: '4시간 50분',
    difficulty: '보통·트레킹',
    themes: ['해안 데크길', '기암절벽', '일출/일몰 명소'],
    tags: ['창포말등대', '대게원조마을', '죽도산 전망대', '해파랑길'],
    season: '가을·겨울·봄',
    tideNote: '동해안 해풍이 강한 날이 많아 체온 유지와 방풍 대비 필요',
    summary: '영덕 블루로드 중 가장 바다와 맞닿아 걷는 구간. 집게발 모양의 창포말등대부터 아기자기한 어촌 마을과 축산항까지 이어진다.',
    image: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?auto=format&fit=crop&w=1000&q=80',
    elevation: {
      minM: 3,
      maxM: 84,
      gainM: 240,
      points: [
        { label: '해맞이공원', elev: 45 },
        { label: '창포말등대', elev: 52 },
        { label: '오보해변', elev: 5 },
        { label: '노물리 방파제', elev: 8 },
        { label: '경정해변', elev: 6 },
        { label: '죽도산 입구', elev: 84 },
        { label: '축산항', elev: 4 }
      ]
    },
    photoSpots: [
      { name: '창포말등대 데크', tip: '붉은 대게 집게발 조형물과 동해 수평선을 함께 담는 대표 포인트입니다.' },
      { name: '노물리 해안 산책로', tip: '하얀 등대와 맑은 갯바위 바다색이 돋보입니다.' },
      { name: '죽도산 전망대', tip: '축산항 전경과 곡선으로 휘어진 동해 해안선을 한눈에 조망할 수 있습니다.' }
    ],
    checklist: ['방풍 재킷', '선글라스 (해면 난반사 대비)', '편한 트레킹화', '간식 및 보온병']
  },
  {
    id: 'geoje-rainbow',
    name: '거제 무지개빛 해안도로 & 바람의 언덕길',
    subtitle: '도장포 ~ 바람의 언덕 ~ 신선대 ~ 해금강 초입',
    region: '남해안',
    location: '경상남도 거제시 남부면',
    coordinates: '34.7448° N, 128.6624° E',
    distanceKm: 4.2,
    durationMin: 95,
    durationText: '1시간 35분',
    difficulty: '쉬움·산책',
    themes: ['일출/일몰 명소', '초보자 추천', '해안 데크길'],
    tags: ['풍차', '해금강 조망', '신선대', '포토스팟'],
    season: '사계절',
    tideNote: '바람의 언덕 정상부는 상시 해풍이 강하므로 모자·삼각대 고정 주의',
    summary: '푸른 바다를 배경으로 우뚝 선 풍차와 너른 초원, 다채로운 해안 데크가 이어지는 거제의 대표 감성 산책 코스.',
    image: 'https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=1000&q=80',
    elevation: {
      minM: 4,
      maxM: 64,
      gainM: 135,
      points: [
        { label: '도장포 유람선선착장', elev: 5 },
        { label: '바람의 언덕 풍차', elev: 54 },
        { label: '남부 해안 데크', elev: 28 },
        { label: '신선대 바위', elev: 64 },
        { label: '무지개 해안도로', elev: 14 }
      ]
    },
    photoSpots: [
      { name: '바람의 언덕 나무 데크', tip: '풍차와 도장포 포구를 대각선 구도로 담으면 동화 같은 풍경이 완성됩니다.' },
      { name: '신선대 전망대', tip: '오색 바위 지층과 다도해 섬들이 겹쳐 보이는 황홀한 일출 명소입니다.' },
      { name: '도장포 무지개 방호벽', tip: '파스텔톤 방호벽과 푸른 바다의 대비를 살린 스냅 사진이 잘 나옵니다.' }
    ],
    checklist: ['바람막이 외투', '끈 있는 모자', '가벼운 운동화', '카메라·보조배터리']
  },
  {
    id: 'goseong-hwajinpo',
    name: '고성 해파랑길 49코스 화진포 해안길',
    subtitle: '거진항 ~ 화진포 해수욕장 ~ 김일성 별장(화진포의 성)',
    region: '동해안',
    location: '강원특별자치도 고성군 거진읍~현내면',
    coordinates: '38.4728° N, 128.4368° E',
    distanceKm: 11.4,
    durationMin: 205,
    durationText: '3시간 25분',
    difficulty: '쉬움·산책',
    themes: ['해안 데크길', '일출/일몰 명소', '초보자 추천'],
    tags: ['화진포 석호', '금빛 모래해변', '소나무숲', '동해 최북단'],
    season: '봄·가을·초여름',
    tideNote: '호수와 바다가 만나는 석호 지형으로 평탄하며 초보자도 무리 없이 완주 가능',
    summary: '바다와 호수(화진포 석호)를 동시에 끼고 걷는 평화로운 동해 북단 길. 고운 백사장과 울창한 소나무 숲이 이어진다.',
    image: 'https://images.unsplash.com/photo-1473116763249-2faaef81ccda?auto=format&fit=crop&w=1000&q=80',
    elevation: {
      minM: 2,
      maxM: 42,
      gainM: 105,
      points: [
        { label: '거진항 등대', elev: 28 },
        { label: '화진포 호수 둘레길', elev: 6 },
        { label: '화진포 해변', elev: 3 },
        { label: '화진포의 성', elev: 42 },
        { label: '초도항', elev: 5 }
      ]
    },
    photoSpots: [
      { name: '화진포의 성 테라스', tip: '송림 너머로 화진포 해변과 바다가 한눈에 내려다보이는 최고의 쉼터입니다.' },
      { name: '화진포 호수 수변 데크', tip: '잔잔한 호수에 비친 하늘과 갈대밭의 반영을 담아보세요.' },
      { name: '거진항 등대공원', tip: '붉은 등대와 동해 어선들이 어우러진 정감 있는 풍경을 볼 수 있습니다.' }
    ],
    checklist: ['편한 워킹화', '가벼운 겉옷', '물 500ml', '자외선 차단제']
  },
  {
    id: 'ganghwa-nadeulgil-8',
    name: '강화 나들길 8코스 철새보러가는길',
    subtitle: '초지진 ~ 황산도 ~ 동검도 ~ 분오리돈대',
    region: '서해안',
    location: '인천광역시 강화군 길상면~화도면',
    coordinates: '37.6011° N, 126.4892° E',
    distanceKm: 17.4,
    durationMin: 270,
    durationText: '4시간 30분',
    difficulty: '보통·트레킹',
    themes: ['갯벌/노을길', '일출/일몰 명소'],
    tags: ['강화 갯벌', '황산도 데크', '돈대 역사길', '철새 도래지'],
    season: '가을·겨울 (철새 관찰·낙조)',
    tideNote: '조차(간조/만조 차이)가 매우 큰 서해 갯벌 구간으로 갯벌 진입 금지 및 제방길 이용',
    summary: '세계 5대 갯벌 중 하나인 강화 남단 갯벌과 역사적인 돈대, 황산도 해안 데크를 잇는 생태 트레킹 코스.',
    image: 'https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=1000&q=80',
    elevation: {
      minM: 2,
      maxM: 46,
      gainM: 145,
      points: [
        { label: '초지진', elev: 12 },
        { label: '황산도 어판장', elev: 5 },
        { label: '황산도 해안데크', elev: 18 },
        { label: '선두리 갯벌둑길', elev: 4 },
        { label: '동검도 입구', elev: 24 },
        { label: '분오리돈대', elev: 46 }
      ]
    },
    photoSpots: [
      { name: '분오리돈대 성곽', tip: '동막해변과 끝없이 펼쳐진 강화 갯벌의 황금빛 노을을 담기 최고입니다.' },
      { name: '황산도 해안 데크', tip: '만조 시간에는 바다 위를 걷는 듯한 수변 데크 사진이 연출됩니다.' },
      { name: '선두리 갯벌 제방길', tip: '갯벌 위를 날아오르는 철새 떼와 어선의 실루엣을 포착해 보세요.' }
    ],
    checklist: ['방풍 모자·목토시 (가을·겨울 갯벌 바람 대비)', '쌍안경 (철새 관찰 시)', '편한 트레킹화', '보온 식수']
  }
];

const TIDE_REGIONS = [
  {
    id: 'west',
    region: '서해안 (태안·강화)',
    station: '안흥·강화 외포 기준',
    tideRange: '조차 6.4m (대조기 주의)',
    lowTide: '06:42 · 19:08',
    highTide: '12:55 · 01:18',
    status: '해변 모래길 적기: 05:30 ~ 09:30',
    statusLevel: 'caution',
    advice: '간조 전후 2시간은 단단한 갯벌 모래길이 열리지만, 밀물 속도가 빠르므로 만조 2시간 전 반드시 제방·육상 데크로 이동하세요.'
  },
  {
    id: 'south',
    region: '남해안 (부산·남해·여수)',
    station: '여수·부산항 기준',
    tideRange: '조차 2.6m (보통)',
    lowTide: '04:15 · 16:38',
    highTide: '10:26 · 22:49',
    status: '전 구간 데크 통행 양호',
    statusLevel: 'good',
    advice: '해안 절벽과 데크 위주의 코스가 많아 물때 제약은 적으나, 남풍이 8m/s 이상 불면 너울성 파도가 방파제를 넘을 수 있습니다.'
  },
  {
    id: 'east',
    region: '동해안 (강릉·고성·영덕)',
    station: '묵호·포항 기준',
    tideRange: '조차 0.3m (미약)',
    lowTide: '08:10 · 20:24',
    highTide: '14:18 · 02:32',
    status: '해상 데크 파고 1.0m 이하 양호',
    statusLevel: 'good',
    advice: '조수 간만의 차가 작아 종일 걷기 좋으나, 동해 특유의 너울성 파도와 북동풍 강풍 시 바다부채길 등 해상 데크가 통제될 수 있습니다.'
  },
  {
    id: 'jeju',
    region: '제주 (서귀포 올레 7코스)',
    station: '서귀포항 기준',
    tideRange: '조차 2.2m (보통)',
    lowTide: '04:50 · 17:12',
    highTide: '11:05 · 23:20',
    status: '올레 해안길 통행 쾌적',
    statusLevel: 'good',
    advice: '현무암 갯바위 구간은 만조·파고 상승 시 매우 미끄럽습니다. 비 온 직후에는 검은 화산석 지대의 이끼에 주의하세요.'
  }
];

const SAFETY_ACCORDION = [
  {
    id: 'tide-rule',
    title: '갯벌·해안 데크 물때 안전 수칙',
    badge: '필수 확인',
    content: [
      '서해안 갯벌·해변 코스는 밀물이 시속 4~5km 속도로 빠르게 차오르므로, 출발 전 반드시 국립해양조사원 기준 간조·만조 시각을 확인하세요.',
      '갯벌 안쪽으로 지나치게 깊숙이 들어가지 말고, 물이 차기 시작하면 즉시 해안 제방이나 공식 탐방로로 복귀해야 합니다.',
      '해상 데크길(정동심곡 바다부채길, 이기대 구름다리 등)은 풍랑주의보·강풍특보 시 안전을 위해 출입이 통제됩니다.'
    ]
  },
  {
    id: 'wind-chill',
    title: '해풍 및 계절별 체온 유지 전략',
    badge: '기상 대응',
    content: [
      '해안가는 도심보다 평균 풍속이 2~4m/s 빠르고 체감온도가 3~6°C 낮게 느껴집니다. 얇은 옷을 여러 겹 겹쳐 입는 레이어링이 가장 효과적입니다.',
      '바닷바람은 습기를 머금고 있어 면 소재 내의는 땀이 식을 때 급격히 체온을 뺏습니다. 속건성 기능성 이너와 방풍 재킷을 조합하세요.',
      '여름철 해안 트레킹은 수면 반사 자외선이 강하므로 챙 넓은 모자, 자외선 차단제, 선글라스와 1시간당 300ml 이상의 수분 보충이 필수입니다.'
    ]
  },
  {
    id: 'gear-checklist',
    title: '해안 트레킹 계절별 필수 준비물',
    badge: '장비 가이드',
    content: [
      '공통 필수품: 접지력이 우수한 트레킹화(젖은 현무암·해안 목재 데크 미끄럼 방지), 식수 1L, 보조배터리, 간단한 구급약(밴드·소독티슈).',
      '봄·가을: 경량 윈드브레이커, 넥게이터, 무릎 보호대(계단·능선 구간).',
      '겨울: 방풍·보온 다운 재킷, 방한 장갑, 귀마개 또는 비니, 보온병(따뜻한 차).',
      '여름: 통풍 모자, 쿨토시, 전해질 보충제, 벌레 기피제(해송 숲길 구간).'
    ]
  }
];

const GALLERY_ITEMS = [
  {
    id: 'gal-1',
    title: '정동심곡 바다부채길 새벽 파도',
    region: '동해안 · 강릉',
    caption: '해안단구 절벽 아래로 부서지는 동해의 맑은 에메랄드빛 파도와 해상 데크.',
    size: 'tall',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 'gal-2',
    title: '제주 올레 7코스 수봉로 벼랑길',
    region: '제주 · 서귀포',
    caption: '검은 현무암 해안과 남해의 깊은 코발트 블루가 만나는 서귀포 해안 절경.',
    size: 'wide',
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 'gal-3',
    title: '태안 바라길 황금빛 서해 낙조',
    region: '서해안 · 태안',
    caption: '간조 시간대 젖은 모래사장 위로 붉게 번지는 서해안의 고요한 일몰.',
    size: 'normal',
    image: 'https://images.unsplash.com/photo-1509233725247-49e657c54213?auto=format&fit=crop&w=1000&q=80'
  },
  {
    id: 'gal-4',
    title: '부산 이기대 해안산책로 전경',
    region: '남해안 · 부산',
    caption: '기암절벽 데크 너머로 보이는 광안대교와 오륙도 해역의 시원한 조망.',
    size: 'normal',
    image: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1000&q=80'
  },
  {
    id: 'gal-5',
    title: '여수 금오도 비렁길 다도해',
    region: '남해안 · 여수',
    caption: '벼랑 끝 동백숲 사이로 점점이 떠 있는 다도해의 섬들과 은빛 물결.',
    size: 'wide',
    image: 'https://images.unsplash.com/photo-1468581264429-2548ef9eb732?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 'gal-6',
    title: '영덕 블루로드 푸른 동해 수평선',
    region: '동해안 · 영덕',
    caption: '끝없이 이어지는 동해 수평선을 따라 걷는 상쾌한 해풍 트레킹.',
    size: 'normal',
    image: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?auto=format&fit=crop&w=1000&q=80'
  }
];

  const MARINE_TICKER_ITEMS = [
    { region: '동해안 · 강릉 정동진', temp: '11°C', wind: '북동 4.2 m/s', wave: '파고 0.7m', status: '양호', level: 'good' },
    { region: '동해안 · 영덕 축산항', temp: '12°C', wind: '동 5.1 m/s', wave: '파고 0.9m', status: '양호', level: 'good' },
    { region: '남해안 · 부산 오륙도', temp: '15°C', wind: '남동 4.6 m/s', wave: '파고 0.8m', status: '양호', level: 'good' },
    { region: '남해안 · 여수 금오도', temp: '14°C', wind: '남 5.8 m/s', wave: '파고 1.1m', status: '양호', level: 'good' },
    { region: '서해안 · 태안 신두리', temp: '10°C', wind: '북서 6.9 m/s', wave: '파고 1.2m', status: '간조 주의', level: 'caution' },
    { region: '서해안 · 강화 황산도', temp: '9°C', wind: '서 6.2 m/s', wave: '파고 1.0m', status: '물때 확인', level: 'caution' },
    { region: '제주 · 서귀포 법환', temp: '16°C', wind: '남서 5.4 m/s', wave: '파고 1.1m', status: '양호', level: 'good' }
  ];

  global.CoastalData = {
    FALLBACK_PALETTES,
    HERO_FEATURED,
    TRAILS,
    TIDE_REGIONS,
    SAFETY_ACCORDION,
    GALLERY_ITEMS,
    MARINE_TICKER_ITEMS,
    createCoastalFallbackSvg
  };
})(window);
