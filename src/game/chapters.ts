import type { EnemyKind, StoryBeat } from '../core/types';

export interface ChapterSpawnGroup {
  kind: EnemyKind;
  count: number;
  delay: number;
  side: 'east' | 'west' | 'both';
}

export interface ChapterDef {
  index: number; // 1..5
  id: string;
  kanji: string;
  title: string;
  subtitle: string;
  startX: number;
  triggerX: number;
  arenaMinX: number;
  arenaMaxX: number;
  isBoss: boolean;
  storyBeat: StoryBeat;
  groups: ChapterSpawnGroup[];
}

export const STORY_CHAPTERS: ChapterDef[] = [
  {
    index: 1,
    id: 'torii-gate',
    kanji: '壱',
    title: '제1막 · 속삭이는 토리이',
    subtitle: '종이학 선봉대',
    startX: -1.5,
    triggerX: 5.5,
    arenaMinX: 1.5,
    arenaMaxX: 19.6, // Leaves Chasm 1 (20.6..24.4) right ahead after the seal breaks!
    isBoss: false,
    storyBeat: {
      chapterIndex: 1,
      chapterTitle: '제1막 · 속삭이는 토리이',
      kanji: '壱',
      speaker: '백지 서책의 카미',
      speakerRole: '신사의 목소리',
      accent: 'spirit',
      lines: [
        '쿠로오루가 동쪽 신사길을 산산이 갈라 낭떠러지로 만들고, 돌길 위에 대나무 가시 덫을 깔아 두었다.',
        '덫은 [SPACE]로 뛰어넘고, 끊어진 낭떠러지는 붉은 벽화 벽을 따라 벽 질주로 건너라. [Q]로 패링하고 [RMB / E]로 붉은 다각형을 스냅하라.',
      ],
    },
    groups: [
      { kind: 'crane', count: 3, delay: 0.25, side: 'east' },
      { kind: 'crane', count: 2, delay: 2.6, side: 'both' },
    ],
  },
  {
    index: 2,
    id: 'ink-bridge',
    kanji: '弐',
    title: '제2막 · 갈대를 엮은 다리',
    subtitle: '접힌 오니의 건널목',
    startX: 26.2,
    triggerX: 29.5,
    arenaMinX: 26.0,
    arenaMaxX: 45.8, // Leaves Broken Bridge Chasm 2 (46.8..50.8) right after clearing!
    isBoss: false,
    storyBeat: {
      chapterIndex: 2,
      chapterTitle: '제2막 · 갈대를 엮은 다리',
      kanji: '弐',
      speaker: '오리가미 낭인',
      speakerRole: '묶이지 않은 접힘',
      accent: 'ronin',
      lines: [
        '회전하는 먹톱날이 다리 널빤지를 순찰하고, 동쪽 구간은 먹물 강으로 무너져 내렸다.',
        '연속 공격과 [Q] 패링으로 먹의 기운을 모은 뒤 [R] 학의 폭풍이나 [F] 천 겹 섬광을 터뜨려라!',
      ],
    },
    groups: [
      { kind: 'oni', count: 1, delay: 0.3, side: 'east' },
      { kind: 'crane', count: 3, delay: 1.0, side: 'both' },
      { kind: 'crane', count: 2, delay: 4.5, side: 'east' },
    ],
  },
  {
    index: 3,
    id: 'lantern-path',
    kanji: '参',
    title: '제3막 · 부적의 등롱길',
    subtitle: '저주받은 오후다 영혼',
    startX: 52.8,
    triggerX: 57.5,
    arenaMinX: 54.0,
    arenaMaxX: 76.2, // Leaves Lantern Ravine Chasm 3 (77.2..81.0) right after clearing!
    isBoss: false,
    storyBeat: {
      chapterIndex: 3,
      chapterTitle: '제3막 · 부적의 등롱길',
      kanji: '参',
      speaker: '백지 서책의 카미',
      speakerRole: '신사의 목소리',
      accent: 'spirit',
      lines: [
        '저주받은 오후다 영혼들이 대나무 등롱길 너머로 검은 먹구슬을 던진다.',
        '[Q] 먹 패링의 타이밍을 맞춰 구슬을 그대로 되받아치고, 바닥의 칼날은 뛰어넘어라!',
      ],
    },
    groups: [
      { kind: 'talisman', count: 2, delay: 0.3, side: 'east' },
      { kind: 'crane', count: 3, delay: 0.8, side: 'both' },
      { kind: 'oni', count: 1, delay: 4.4, side: 'east' },
      { kind: 'talisman', count: 1, delay: 5.2, side: 'west' },
    ],
  },
  {
    index: 4,
    id: 'crimson-steps',
    kanji: '肆',
    title: '제4막 · 붉은 깃발의 계단',
    subtitle: '쇼군의 근위대',
    startX: 82.6,
    triggerX: 85.2,
    arenaMinX: 82.2,
    arenaMaxX: 100.2,
    isBoss: false,
    storyBeat: {
      chapterIndex: 4,
      chapterTitle: '제4막 · 붉은 깃발의 계단',
      kanji: '肆',
      speaker: '오리가미 낭인',
      speakerRole: '묶이지 않은 접힘',
      accent: 'ronin',
      lines: [
        '부서지는 석판과 바닥 가시, 그리고 쿠로오루의 쌍둥이 오니 수문장이 안쪽 토리이를 지킨다.',
        '충격파 위로 도약하고 [S + LMB]로 내리찍어 탑까지 돌파하라.',
      ],
    },
    groups: [
      { kind: 'oni', count: 2, delay: 0.35, side: 'both' },
      { kind: 'talisman', count: 2, delay: 1.2, side: 'east' },
      { kind: 'crane', count: 3, delay: 4.5, side: 'both' },
    ],
  },
  {
    index: 5,
    id: 'shogun-sanctum',
    kanji: '終',
    title: '종막 · 쿠로오루의 내전',
    subtitle: '탑 아래의 결투',
    startX: 102.5,
    triggerX: 106.5,
    arenaMinX: 102.0,
    arenaMaxX: 123.0,
    isBoss: true,
    storyBeat: {
      chapterIndex: 5,
      chapterTitle: '종막 · 쿠로오루의 내전',
      kanji: '終',
      speaker: '쿠로오루 · 오리가미 쇼군',
      speakerRole: '찢어진 두루마리의 군주',
      accent: 'shogun',
      lines: [
        '내가 부순 다리를 건너고 칼날 덫에서도 살아남았다고? 흰 와시 한 조각치고는 대단하구나.',
        '오라, 낭인! 내 오다치를 쳐낼 수 있거든 천 겹 섬광을 터뜨려 보아라!',
      ],
    },
    groups: [
      { kind: 'shogun', count: 1, delay: 0.3, side: 'east' },
      { kind: 'crane', count: 2, delay: 4.8, side: 'both' },
    ],
  },
];

export interface CarouselSlide {
  image: string;
  chapterTag: string;
  title: string;
  lore: string;
  tip: string;
}

export const LOADER_SLIDES: CarouselSlide[] = [
  {
    image: './art/slide_1.webp',
    chapterTag: '프롤로그 · 찢어진 봉인',
    title: '동쪽 신사길을 걸어라',
    lore: '동틀 무렵, 오리가미 쇼군 쿠로오루가 길을 갈라 낭떠러지로 만들고 사원의 수호자들을 젖은 먹물의 칼날로 접어 버렸다.',
    tip: 'WASD로 이동 · [SPACE] 점프 및 끊어진 길 벽 질주 · [SHIFT] 접기 대시.',
  },
  {
    image: './art/slide_2.webp',
    chapterTag: '기술 I · 벽 질주와 접힌 선',
    title: '끊어진 길을 달리며 접힌 선을 새겨라',
    lore: '돌길 위를 대시해 붉은 접힌 선을 새기고, 길이 무너지면 먹물 강 위 붉게 칠한 신사 벽을 가로로 질주하라.',
    tip: '끊어진 땅 근처에서 붉은 벽화 벽을 향해 [SPACE]를 누르면 가볍게 벽 질주로 건널 수 있다!',
  },
  {
    image: './art/slide_3.webp',
    chapterTag: '기술 II · 패링과 스냅',
    title: '먹구슬을 쳐내고 봉인 다각형을 스냅하라',
    lore: '[Q]로 적의 공격을 패링해 기절시키고 먹 탄환을 되받아친 뒤, [RMB / E]로 빛나는 붉은 다각형을 스냅해 닫아라.',
    tip: '먹의 기운 게이지를 채워 [R] 학의 폭풍(50)과 [F] 천 겹 섬광(100)을 발동하라!',
  },
  {
    image: './art/slide_4.webp',
    chapterTag: '종막 · 탑의 내전',
    title: '오리가미 쇼군 쿠로오루와 맞서라',
    lore: '대나무 가시와 미끄러지는 먹톱날, 무너지는 기와를 지나 빛나는 장지문 처마 아래에서 쿠로오루와 결투하라.',
    tip: '공중으로 뛰어올라 [S + LMB]를 누르면 오리가미 내리찍기가 작렬한다!',
  },
];

export interface CodexEntry {
  id: string;
  kanji: string;
  category: 'HERO' | 'FOE' | 'BOSS' | 'ART';
  name: string;
  subtitle: string;
  image: string;
  lore: string;
  tactics: string;
}

export const CODEX_ENTRIES: CodexEntry[] = [
  {
    id: 'ronin',
    kanji: '浪',
    category: 'HERO',
    name: '오리가미 낭인',
    subtitle: '묶이지 않은 접힘',
    image: './art/slide_1.webp',
    lore: '순백의 와시 종이를 접어 만들고 붉은 리본으로 묶었다. 카타나 연속기, 벽 질주, 먹 패링, 붉은 접힘 봉인의 달인.',
    tactics: '[SPACE]로 덫을 넘고 낭떠러지를 벽 질주로 건너라. [Q]로 구슬을 쳐내고, [SHIFT]로 접힌 선을 그리며, 기운이 차면 [R]/[F]를 써라!',
  },
  {
    id: 'crane',
    kanji: '鶴',
    category: 'FOE',
    name: '종이학 돌격병',
    subtitle: '날쌘 창 척후병',
    image: './art/slide_2.webp',
    lore: '한때 사원 순례자들이 접던 평화의 전령이었으나, 이제는 검은 먹물에 벼려져 동서에서 파고드는 창 전사가 되었다.',
    tactics: '대나무 가시 덫 위로 몰아넣거나, 붉은 창 돌진을 [Q]로 패링해 자세를 무너뜨려라.',
  },
  {
    id: 'oni',
    kanji: '鬼',
    category: 'FOE',
    name: '접힌 오니 괴력꾼',
    subtitle: '뿔 달린 중장 수문장',
    image: './art/slide_3.webp',
    lore: '두꺼운 수묵 먹칠로 보강된 거대한 오리가미 도깨비. 내려찍으면 충격파가 돌과 나무를 뒤흔든다.',
    tactics: '땅 내려찍기 충격파는 [SPACE]로 뛰어넘고, 공중 내리찍기 [S+LMB]로 공격하거나 주위에 붉은 다각형을 스냅하라.',
  },
  {
    id: 'shogun',
    kanji: '将',
    category: 'BOSS',
    name: '쿠로오루 · 오리가미 쇼군',
    subtitle: '찢어진 두루마리의 군주',
    image: './art/slide_4.webp',
    lore: '옻칠한 듯 검은 오리가미 갑옷과 붉은 초승달 투구의 주인. 거대한 오다치를 들고 탑의 내전에서 기다린다.',
    tactics: '다섯 칼날 먹 부채를 [Q]로 패링해 그의 가슴에 되돌려주고, 지진 내려찍기는 뛰어넘은 뒤 [F] 천 겹 섬광을 터뜨려라!',
  },
];
