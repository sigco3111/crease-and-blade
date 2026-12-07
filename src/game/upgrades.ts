import type { PlayerStats, UpgradeDef } from '../core/types';

export function createBaseStats(): PlayerStats {
  return {
    maxHp: 100,
    hp: 100,
    spirit: 45, // Start with enough spirit to feel close to Crane Storm right away!
    maxSpirit: 100,
    spiritGainMul: 1.0,
    // Grounded, deliberate, crisp samurai stride (never zips off screen!)
    moveSpeed: 6.1,
    attackDamage: 24,
    attackSpeedMul: 1.0,
    slashRangeMul: 1.0,
    dashCharges: 3,
    maxDashCharges: 3,
    dashCooldown: 1.15,
    dashDistance: 4.4,
    dashDamage: 0,
    maxCreases: 3,
    snapBaseDamage: 50,
    snapPolygonMul: 2.35,
    snapLineWidth: 1.55,
    snapHealOnMulti: 0,
    crimsonCranesPerHit: 0,
    razorCrossingDamage: 0,
    comboFinisherCrease: false,
    echoFoldRatio: 0,
    bleedDps: 0,
    paperGuardPerWave: 0,
    paperGuardActive: false,
    maxAirJumps: 1, // Double-jump origami air-flip by default!
  };
}

export const UPGRADE_POOL: UpgradeDef[] = [
  {
    id: 'fourth-fold',
    name: '네 번째 접힘',
    kanji: '四折',
    tag: 'CREASE',
    description: '바닥 접힌 선 최대 +1, 스냅 다각형 피해 +35%. 거대한 사각형을 그려 적 무리를 통째로 가둬라.',
    maxStacks: 2,
    apply: (s) => {
      s.maxCreases += 1;
      s.snapPolygonMul += 0.35;
    },
  },
  {
    id: 'crimson-cranes',
    name: '붉은 학',
    kanji: '紅鶴',
    tag: 'CREASE',
    description: '스냅에 베인 적마다 유도 종이학 2마리가 날아올라 주변 적에게 급강하한다.',
    maxStacks: 2,
    apply: (s) => {
      s.crimsonCranesPerHit += 2;
    },
  },
  {
    id: 'razor-crossing',
    name: '칼날 교차',
    kanji: '刃交',
    tag: 'CREASE',
    description: '자신의 접힌 선을 대시로 가로지르거나 밟으면 선을 따라 충격파 베기가 터진다.',
    maxStacks: 2,
    apply: (s) => {
      s.razorCrossingDamage += 28;
    },
  },
  {
    id: 'echo-fold',
    name: '메아리 접힘',
    kanji: '残折',
    tag: 'CREASE',
    description: '스냅한 접힌 선이 0.45초 뒤 한 번 더 울려, 피해 55%의 환영 베기를 입힌다.',
    maxStacks: 2,
    apply: (s) => {
      s.echoFoldRatio += 0.55;
    },
  },
  {
    id: 'blood-seal',
    name: '피의 인장',
    kanji: '血印',
    tag: 'WARD',
    description: '봉인 다각형 스냅으로 적 2명 이상을 가두면 HP +14 회복, 최대 HP +20.',
    maxStacks: 2,
    apply: (s) => {
      s.snapHealOnMulti += 14;
      s.maxHp += 20;
      s.hp = Math.min(s.maxHp, s.hp + 20);
    },
  },
  {
    id: 'gale-step',
    name: '질풍 발걸음',
    kanji: '疾風',
    tag: 'DASH',
    description: '접기 대시 충전 +1, 대시 재충전 25% 단축, 공중 오리가미 회전 +1회.',
    maxStacks: 2,
    apply: (s) => {
      s.maxDashCharges += 1;
      s.dashCharges = s.maxDashCharges;
      s.dashCooldown *= 0.75;
      s.maxAirJumps += 1;
    },
  },
  {
    id: 'tempest-lunge',
    name: '폭풍 돌진',
    kanji: '閃衝',
    tag: 'DASH',
    description: '접기 대시로 적을 통과하며 32 피해를 입히고 먹의 기운 +8을 얻는다.',
    maxStacks: 2,
    apply: (s) => {
      s.dashDamage += 32;
      s.spiritGainMul += 0.2;
    },
  },
  {
    id: 'ink-rend',
    name: '먹 가르기',
    kanji: '墨裂',
    tag: 'BLADE',
    description: '3타 마무리가 휘두른 방향으로 바닥 접힌 선을 공짜로 새기고 피해가 25% 증가한다.',
    maxStacks: 1,
    apply: (s) => {
      s.comboFinisherCrease = true;
      s.attackDamage = Math.round(s.attackDamage * 1.25);
    },
  },
  {
    id: 'thousand-cuts',
    name: '천 번 베기',
    kanji: '千斬',
    tag: 'BLADE',
    description: '공격 속도 +24%, 카타나 베기 범위 +20%로 쉼 없이 연속 공격.',
    maxStacks: 3,
    apply: (s) => {
      s.attackSpeedMul *= 1.24;
      s.slashRangeMul *= 1.20;
    },
  },
  {
    id: 'spirit-well',
    name: '영혼의 먹통',
    kanji: '霊墨',
    tag: 'WARD',
    description: '[R] 학의 폭풍과 [F] 천 겹 섬광용 먹의 기운 충전 +45% 빨라지고, 즉시 기운 +50.',
    maxStacks: 2,
    apply: (s) => {
      s.spiritGainMul += 0.45;
      s.spirit = Math.min(s.maxSpirit, s.spirit + 50);
    },
  },
  {
    id: 'torn-edge',
    name: '찢어진 모서리',
    kanji: '裂縁',
    tag: 'CREASE',
    description: '스냅에 맞은 적이 3초간 초당 16 피해의 붉은 먹물을 흘린다. 스냅 폭 +30%.',
    maxStacks: 2,
    apply: (s) => {
      s.bleedDps += 16;
      s.snapLineWidth *= 1.3;
    },
  },
  {
    id: 'paper-guard',
    name: '종이 수호',
    kanji: '紙護',
    tag: 'WARD',
    description: '매 막이 시작될 때 빛나는 수호막을 접어 한 번의 공격을 완전히 막고, 지금 HP 25를 회복한다.',
    maxStacks: 1,
    apply: (s) => {
      s.paperGuardPerWave = 1;
      s.paperGuardActive = true;
      s.hp = Math.min(s.maxHp, s.hp + 25);
    },
  },
  {
    id: 'grand-origami',
    name: '대인장',
    kanji: '大折',
    tag: 'CREASE',
    description: '기본 스냅 피해 +35%, 카타나 피해 +20%. 목판화의 정수가 담긴 치명적 경지.',
    maxStacks: 3,
    apply: (s) => {
      s.snapBaseDamage = Math.round(s.snapBaseDamage * 1.35);
      s.attackDamage = Math.round(s.attackDamage * 1.2);
    },
  },
];

export function rollUpgrades(
  takenCounts: Map<string, number>,
  count = 3
): UpgradeDef[] {
  const eligible = UPGRADE_POOL.filter(
    (u) => (takenCounts.get(u.id) ?? 0) < u.maxStacks
  );
  const copy = [...eligible];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}
