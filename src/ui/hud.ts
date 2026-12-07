import type { GameSettings, HudSnapshot, UpgradeDef } from '../core/types';
import { CODEX_ENTRIES, LOADER_SLIDES, STORY_CHAPTERS } from '../game/chapters';

export interface HudCallbacks {
  onEnterTitle: () => void;
  onStartChapter: (chapterNum: number) => void;
  onDismissStory: () => void;
  onChooseUpgrade: (id: string) => void;
  onResume: () => void;
  onReturnTitle: () => void;
  onUpdateSettings: (patch: Partial<GameSettings>) => void;
  onRequestLandscape?: () => void;
  onTouchMove: (x: number, z: number) => void;
  onTouchSlash: () => void;
  onTouchSlashHold: (held: boolean) => void;
  onTouchJump: () => void;
  onTouchSlide: () => void;
  onTouchKick: () => void;
  onTouchDash: () => void;
  onTouchParry: () => void;
  onTouchSnap: () => void;
  onTouchCrane: () => void;
  onTouchUltimate: () => void;
}

type TitleSubView = 'main' | 'chapters' | 'codex' | 'settings';

const TAG_KO: Record<string, string> = { CREASE: '접힘', BLADE: '검', DASH: '대시', WARD: '수호' };
const CAT_KO: Record<string, string> = { HERO: '주인공', FOE: '적', BOSS: '보스', ART: '기술' };

const SLASH_SVG = `<svg viewBox="0 0 40 40" fill="none"><path d="M8 31C14 21 22 14 33 8C27 19 20 27 11 33L8 31Z" fill="#d92b24" stroke="#1b1512" stroke-width="2.2" stroke-linejoin="round"/><path d="M13 28L29 12" stroke="#fff6ea" stroke-width="2" stroke-linecap="round"/></svg>`;
const JUMP_SVG = `<svg viewBox="0 0 40 40" fill="none"><path d="M20 8L30 20H24V31H16V20H10L20 8Z" fill="#fff5eb" stroke="#1b1512" stroke-width="2.3" stroke-linejoin="round"/><path d="M11 29C15 26 25 26 29 29" stroke="#d92b24" stroke-width="2.2" stroke-linecap="round"/></svg>`;
const DASH_SVG = `<svg viewBox="0 0 40 40" fill="none"><path d="M6 15H17M4 21H15M8 27H18" stroke="#1b1512" stroke-width="2.4" stroke-linecap="round"/><path d="M22 10L34 20L22 30L25 20L22 10Z" fill="#1b1512" stroke="#d92b24" stroke-width="2" stroke-linejoin="round"/></svg>`;
const PARRY_SVG = `<svg viewBox="0 0 40 40" fill="none"><path d="M11 29L29 11" stroke="#1b1512" stroke-width="3.2" stroke-linecap="round"/><path d="M11 11L29 29" stroke="#d92b24" stroke-width="2.8" stroke-linecap="round"/><circle cx="20" cy="20" r="5" fill="#fff5eb" stroke="#d99b38" stroke-width="2.2"/><path d="M20 6V10M20 30V34M6 20H10M30 20H34" stroke="#d99b38" stroke-width="2" stroke-linecap="round"/></svg>`;
const SNAP_SVG = `<svg viewBox="0 0 40 40" fill="none"><polygon points="20,7 33,28 7,28" fill="#fff5eb" stroke="#1b1512" stroke-width="2.5" stroke-linejoin="round"/><path d="M20 7L20 28M12 18L28 18" stroke="#d92b24" stroke-width="2.2" stroke-linecap="round"/><path d="M14 5L17 9M26 5L23 9" stroke="#d92b24" stroke-width="2.2" stroke-linecap="round"/></svg>`;
const CRANE_SVG = `<svg viewBox="0 0 40 40" fill="none"><polygon points="6,19 20,14 34,11 25,22 31,29 18,24 11,30 14,21" fill="#fff5eb" stroke="#1b1512" stroke-width="2.2" stroke-linejoin="round"/><path d="M14 21L26 16" stroke="#d92b24" stroke-width="2" stroke-linecap="round"/></svg>`;
const SLIDE_SVG = `<svg viewBox="0 0 40 40" fill="none"><path d="M6 27H24L33 21" stroke="#d92b24" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 21H21L28 16" stroke="#1b1512" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 31H34" stroke="#1b1512" stroke-width="2.2" stroke-linecap="round"/><circle cx="29" cy="13" r="3" fill="#fff5eb" stroke="#1b1512" stroke-width="2"/></svg>`;
const KICK_SVG = `<svg viewBox="0 0 40 40" fill="none"><path d="M9 29L22 18L33 13" stroke="#1b1512" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 11C24 10 31 15 33 23" stroke="#d92b24" stroke-width="2.8" stroke-linecap="round"/><path d="M26 9L34 12L30 19" stroke="#d99b38" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const FLASH_SVG = `<svg viewBox="0 0 40 40" fill="none"><path d="M20 5L23 16L35 13L25 21L34 29L22 25L20 35L17 25L6 29L15 21L5 13L17 16L20 5Z" fill="#d92b24" stroke="#1b1512" stroke-width="2" stroke-linejoin="round"/><circle cx="20" cy="20" r="4" fill="#fff6d4"/></svg>`;

export class HudController {
  private root: HTMLElement;
  public readonly floatLayer: HTMLDivElement;
  private cb: HudCallbacks;

  private hudLayer: HTMLDivElement;
  private topRightLayer: HTMLDivElement;
  private muteBtn: HTMLButtonElement | null = null;
  private overlayLayer: HTMLDivElement;
  private touchLayer: HTMLDivElement;

  private lastSnap: HudSnapshot | null = null;
  private lastPhase = '';
  private lastOfferKey = '';
  private lastStoryKey = '';

  // Carousel loader state
  private slideIdx = 0;
  private slideTimer: number | null = null;

  // Entry menu subview, pause accessibility tab & codex selection state
  private titleSubView: TitleSubView = 'main';
  private pauseTab: 'menu' | 'a11y' = 'menu';
  private codexIdx = 0;

  // Cached touch button elements (updated in place so active multi-touch captures never break!)
  private touchButtons = new Map<string, HTMLButtonElement>();
  private touchDashBadge: HTMLSpanElement | null = null;
  private touchJumpBadge: HTMLSpanElement | null = null;
  private touchSnapBadge: HTMLSpanElement | null = null;

  constructor(root: HTMLElement, cb: HudCallbacks) {
    this.root = root;
    this.cb = cb;

    const vignette = document.createElement('div');
    vignette.className = 'vignette';
    this.root.appendChild(vignette);

    this.floatLayer = document.createElement('div');
    this.floatLayer.className = 'float-layer';
    this.root.appendChild(this.floatLayer);

    this.hudLayer = document.createElement('div');
    this.root.appendChild(this.hudLayer);

    // Persistent top-right utility buttons (never recreated on HUD ticks so clicks/taps never drop!)
    this.topRightLayer = document.createElement('div');
    this.topRightLayer.className = 'hud-top-right';
    this.topRightLayer.style.display = 'none';
    this.topRightLayer.innerHTML = `
      <button class="icon-btn" id="btn-a11y" title="조작 및 접근성" aria-label="조작 및 접근성 설정">調</button>
      <button class="icon-btn" id="btn-mute" title="음소거 / 해제 (M)" aria-label="소리 끄기">♪</button>
      <button class="icon-btn" id="btn-pause" title="일시정지 (Esc)" aria-label="게임 일시정지">❚❚</button>
    `;
    this.muteBtn = this.topRightLayer.querySelector<HTMLButtonElement>('#btn-mute');
    this.topRightLayer.querySelector('#btn-a11y')?.addEventListener('click', () => {
      const s = this.lastSnap;
      if (!s) return;
      this.pauseTab = 'a11y';
      if (s.phase === 'playing') this.cb.onResume();
      else this.renderOverlay(s);
    });
    this.muteBtn?.addEventListener('click', () => {
      const s = this.lastSnap;
      if (s) this.cb.onUpdateSettings({ muted: !s.muted });
    });
    this.topRightLayer.querySelector('#btn-pause')?.addEventListener('click', () => {
      this.pauseTab = 'menu';
      this.cb.onResume();
    });
    this.root.appendChild(this.topRightLayer);

    this.touchLayer = document.createElement('div');
    this.touchLayer.className = 'touch-controls';
    this.buildTouchControls();
    this.root.appendChild(this.touchLayer);

    this.overlayLayer = document.createElement('div');
    this.root.appendChild(this.overlayLayer);

    // Persistent mobile portrait rotate-to-landscape guard (auto-shown via CSS media query)
    const rotateOverlay = document.createElement('div');
    rotateOverlay.className = 'rotate-overlay';
    rotateOverlay.id = 'rotate-overlay';
    rotateOverlay.setAttribute('role', 'dialog');
    rotateOverlay.setAttribute('aria-modal', 'true');
    rotateOverlay.setAttribute('aria-label', '기기를 가로로 돌려 주세요');
    rotateOverlay.innerHTML = `
      <div class="rotate-card">
        <div class="hanko-stamp small">横</div>
        <div class="rotate-phone-anim" aria-hidden="true">
          <svg viewBox="0 0 88 88" fill="none">
            <rect class="rot-phone-body" x="26" y="14" width="36" height="60" rx="7" fill="#f7eedc" stroke="#1b1512" stroke-width="3.5"/>
            <rect class="rot-phone-body" x="31" y="21" width="26" height="44" rx="2" fill="#231b17"/>
            <circle class="rot-phone-body" cx="44" cy="69" r="2.2" fill="#d92b24"/>
            <path d="M68 38C72 46 70 57 62 64" stroke="#d92b24" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M60 58L61 66L69 64" stroke="#d92b24" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <h2 class="rotate-title">가로 화면으로 돌려 주세요</h2>
        <p class="rotate-desc">휴대폰을 가로로 돌리면 와이드 화면에서 양손 엄지로 편하게 전투할 수 있어요.</p>
        <button class="wood-btn compact-btn" id="btn-lock-landscape">가로 전체화면으로 전환</button>
      </div>
    `;
    rotateOverlay.querySelector('#btn-lock-landscape')?.addEventListener('click', () => {
      this.cb.onRequestLandscape?.();
    });
    this.root.appendChild(rotateOverlay);

    // Keyboard shortcuts for carousel navigation & upgrade selection
    window.addEventListener('keydown', (e) => {
      if (this.lastPhase === 'loading') {
        if (e.code === 'ArrowRight') this.stepSlide(1);
        else if (e.code === 'ArrowLeft') this.stepSlide(-1);
        else if ((e.code === 'Enter' || e.code === 'Space') && this.lastSnap?.assetsReady) {
          e.preventDefault();
          this.stopCarouselAutoplay();
          this.cb.onEnterTitle();
        }
        return;
      }
      if (this.lastPhase === 'upgrading') {
        const idx = e.code === 'Digit1' ? 0 : e.code === 'Digit2' ? 1 : e.code === 'Digit3' ? 2 : -1;
        if (idx >= 0) {
          const cards = this.overlayLayer.querySelectorAll<HTMLButtonElement>('.upgrade-card');
          cards[idx]?.click();
        }
      }
    });
  }

  private startCarouselAutoplay(): void {
    this.stopCarouselAutoplay();
    this.slideTimer = window.setInterval(() => {
      if (this.lastPhase === 'loading') {
        this.stepSlide(1);
      } else {
        this.stopCarouselAutoplay();
      }
    }, 5200);
  }

  private stopCarouselAutoplay(): void {
    if (this.slideTimer !== null) {
      clearInterval(this.slideTimer);
      this.slideTimer = null;
    }
  }

  private stepSlide(delta: number): void {
    this.slideIdx = (this.slideIdx + delta + LOADER_SLIDES.length) % LOADER_SLIDES.length;
    this.updateLoaderSlideDom();
  }

  private setSlide(idx: number): void {
    this.slideIdx = idx;
    this.updateLoaderSlideDom();
    this.startCarouselAutoplay();
  }

  private syncAccessibilityClasses(st: GameSettings): void {
    this.root.classList.toggle('hc-mode', st.highContrast);
    this.root.classList.toggle('reduced-motion', st.reducedMotion);
    this.root.classList.toggle('left-handed', st.leftHanded);
    this.root.classList.toggle('touch-force', st.alwaysShowTouch);
    this.root.dataset.touchScale = st.touchScale;
    this.touchLayer.classList.toggle('left-handed', st.leftHanded);
  }

  private syncTouchControlStates(s: HudSnapshot): void {
    const dashBtn = this.touchButtons.get('dash');
    if (dashBtn) dashBtn.classList.toggle('dimmed', s.dashCharges === 0);
    if (this.touchDashBadge) {
      this.touchDashBadge.textContent = `${s.dashCharges}`;
    }

    const slideBtn = this.touchButtons.get('slide');
    if (slideBtn) {
      slideBtn.classList.toggle('active-glow', s.isSliding);
      slideBtn.classList.toggle('dimmed', !s.isSliding && s.slideCooldownFrac < 0.99);
    }

    const kickBtn = this.touchButtons.get('kick');
    if (kickBtn) {
      kickBtn.classList.toggle('ready-gold', s.enemyVaultReady || s.isDiveKicking);
      kickBtn.classList.toggle('dimmed', !s.isDiveKicking && s.kickCooldownFrac < 0.99);
    }

    const jumpBtn = this.touchButtons.get('jump');
    if (jumpBtn) {
      const specialJump = s.isWallRunning || s.wallKickReady || s.enemyVaultReady;
      jumpBtn.classList.toggle('ready-gold', specialJump);
      if (this.touchJumpBadge) {
        this.touchJumpBadge.textContent = s.isWallRunning
          ? '도약'
          : s.enemyVaultReady
            ? '도약'
            : s.wallKickReady
              ? '벽'
              : '';
        this.touchJumpBadge.classList.toggle('show', specialJump);
      }
    }

    const parryBtn = this.touchButtons.get('parry');
    if (parryBtn) {
      parryBtn.classList.toggle('ready-gold', s.isParrying);
      parryBtn.classList.toggle('dimmed', !s.isParrying && s.parryCooldownFrac < 0.99);
    }

    const snapBtn = this.touchButtons.get('snap');
    if (snapBtn) {
      snapBtn.classList.toggle('ready-seal', s.polygonSealed);
      snapBtn.classList.toggle('dimmed', !s.polygonSealed && s.activeCreases === 0);
      if (this.touchSnapBadge) {
        this.touchSnapBadge.textContent = s.polygonSealed
          ? 'SEAL!'
          : s.activeCreases > 0
            ? `${s.activeCreases}`
            : '';
        this.touchSnapBadge.classList.toggle('show', s.polygonSealed || s.activeCreases > 0);
      }
    }

    const craneBtn = this.touchButtons.get('crane');
    if (craneBtn) {
      craneBtn.classList.toggle('ready-spirit', s.craneStormReady);
      craneBtn.classList.toggle('dimmed', !s.craneStormReady);
    }

    const ultBtn = this.touchButtons.get('ult');
    if (ultBtn) {
      ultBtn.classList.toggle('ready-ult', s.ultimateReady);
      ultBtn.classList.toggle('dimmed', !s.ultimateReady);
    }
  }

  public render(snap: HudSnapshot): void {
    this.lastSnap = snap;
    this.syncAccessibilityClasses(snap.settings);
    const inRun =
      snap.phase === 'playing' ||
      snap.phase === 'story' ||
      snap.phase === 'paused' ||
      snap.phase === 'upgrading';
    this.touchLayer.classList.toggle('active', snap.phase === 'playing');
    if (snap.phase === 'playing') {
      this.syncTouchControlStates(snap);
    }

    this.topRightLayer.style.display = inRun ? 'flex' : 'none';
    if (this.muteBtn) {
      this.muteBtn.textContent = snap.muted ? '✕' : '♪';
      this.muteBtn.setAttribute('aria-label', snap.muted ? '소리 켜기' : '소리 끄기');
    }

    if (inRun) {
      this.renderActiveHud(snap);
    } else {
      this.hudLayer.innerHTML = '';
    }

    // Live-update loader progress bar without resetting carousel images/animations!
    if (snap.phase === 'loading' && this.lastPhase === 'loading') {
      this.updateLoaderProgressDom(snap);
      return;
    }

    const offerKey = snap.offeredUpgrades.map((u) => u.id).join(',');
    const storyKey = snap.activeStory
      ? `${snap.activeStory.chapterIndex}:${snap.activeStory.speaker}`
      : '';

    if (
      snap.phase !== this.lastPhase ||
      offerKey !== this.lastOfferKey ||
      storyKey !== this.lastStoryKey
    ) {
      const prevPhase = this.lastPhase;
      this.lastPhase = snap.phase;
      this.lastOfferKey = offerKey;
      this.lastStoryKey = storyKey;
      if (snap.phase === 'title' && prevPhase !== 'title') {
        this.titleSubView = 'main';
      }
      if (snap.phase !== 'loading') {
        this.stopCarouselAutoplay();
      }
      this.renderOverlay(snap);
    }
  }

  private renderActiveHud(s: HudSnapshot): void {
    const hpPct = Math.max(0, Math.min(100, (s.hp / Math.max(1, s.maxHp)) * 100));
    const spiritPct = Math.max(0, Math.min(100, (s.spirit / Math.max(1, s.maxSpirit)) * 100));
    const dashPips = Array.from({ length: s.maxDashCharges })
      .map((_, i) => `<span class="pip${i < s.dashCharges ? ' filled' : ''}"></span>`)
      .join('');
    const creasePips = Array.from({ length: s.maxCreases })
      .map((_, i) => `<span class="pip${i < s.activeCreases ? ' filled' : ''}"></span>`)
      .join('');

    const actNodes = STORY_CHAPTERS.map((ch) => {
      const done = ch.index < s.chapterIndex;
      const cur = ch.index === s.chapterIndex;
      return `<div class="act-node${done ? ' done' : ''}${cur ? ' active' : ''}" title="${ch.title}">${ch.kanji}</div>`;
    }).join('<div class="act-link"></div>');

    this.hudLayer.innerHTML = `
      <div class="hud-top-left">
        <div class="hp-row">
          <div class="enso-emblem${s.shieldActive ? ' ward-on' : ''}${s.isParrying ? ' parry-on' : ''}" title="${s.shieldActive ? '종이 수호 발동 중' : '오리가미 낭인'}">${s.isParrying ? '弾' : s.shieldActive ? '護' : '刃'}</div>
          <div class="bars-stack">
            <div class="hp-shell">
              <div class="hp-fill" style="width:${hpPct.toFixed(1)}%"></div>
              <div class="hp-text">${s.hp} / ${s.maxHp}</div>
            </div>
            <div class="spirit-shell${s.ultimateReady ? ' full-spirit' : s.craneStormReady ? ' mid-spirit' : ''}">
              <div class="spirit-fill" style="width:${spiritPct.toFixed(1)}%"></div>
              <span class="spirit-notch" title="기운 50 · 학의 폭풍"></span>
              <div class="spirit-text">기운 ${Math.floor(s.spirit)} / ${s.maxSpirit}</div>
            </div>
          </div>
        </div>
        <div class="meta-strip">
          <span class="ink-pill">${s.chapterTitle}</span>
          ${s.lockedInArena ? `<span class="ink-pill crimson">적 ${s.enemiesRemaining}</span>` : `<span class="ink-pill">길 열림</span>`}
          ${s.isWallRunning ? `<span class="ink-pill gold">벽 질주</span>` : s.parkourBadge ? `<span class="ink-pill gold">${s.parkourBadge}</span>` : ''}
          <span class="ink-pill">점수 ${s.score.toLocaleString()}</span>
        </div>
        ${s.combo >= 2 ? `<div class="combo-badge">×${s.combo} 콤보</div>` : ''}
      </div>

      <div class="hud-top-center">
        <div class="journey-strip">
          ${actNodes}
        </div>
        ${
          s.bossName
            ? `<div class="boss-bar-wrap">
                 <div class="boss-name">${s.bossName}</div>
                 <div class="boss-track"><div class="boss-fill" style="width:${(s.bossHpFrac * 100).toFixed(1)}%"></div></div>
               </div>`
            : ''
        }
        ${s.waveBanner ? `<div class="wave-banner">${s.waveBanner}</div>` : ''}
      </div>



      ${
        s.advanceEastPrompt
          ? `<div class="advance-east-badge">
               <span class="east-kanji">東へ</span>
               <span class="east-text">동쪽으로 전진</span>
               <span class="east-arrow">→</span>
             </div>`
          : ''
      }

      ${
        s.phase === 'playing' && s.hazardHint
          ? `<div class="hazard-hint-banner${s.isWallRunning ? ' wall-active' : ''}">
               <span class="hazard-kanji">${s.isWallRunning ? '壁走' : '警戒'}</span>
               <span>${s.hazardHint}</span>
             </div>`
          : ''
      }

      ${
        s.phase === 'playing'
          ? `<div class="skill-bar">
              <div class="skill-slot">
                <div class="skill-circle">${SLASH_SVG}</div>
                <span class="skill-key">LMB · 베기</span>
              </div>
              <div class="skill-slot">
                ${s.enemyVaultReady ? `<div class="seal-callout gold">도약!</div>` : s.wallKickReady ? `<div class="seal-callout gold">벽 차기</div>` : ''}
                <div class="skill-circle${s.isWallRunning || s.wallKickReady || s.enemyVaultReady ? ' ready-gold' : ''}">${JUMP_SVG}</div>
                <span class="skill-key">SPACE · 점프</span>
              </div>
              <div class="skill-slot">
                <div class="skill-circle${s.isSliding ? ' ready-seal' : s.slideCooldownFrac < 0.99 ? ' dimmed' : ''}">${SLIDE_SVG}</div>
                <span class="skill-key">C · 슬라이드</span>
              </div>
              <div class="skill-slot">
                <div class="skill-circle${s.isDiveKicking || s.enemyVaultReady ? ' ready-gold' : s.kickCooldownFrac < 0.99 ? ' dimmed' : ''}">${KICK_SVG}</div>
                <span class="skill-key">V · 발차기</span>
              </div>
              <div class="skill-slot">
                <div class="skill-circle${s.dashCharges === 0 ? ' dimmed' : ''}">
                  <div class="skill-pips">${dashPips}</div>
                  ${DASH_SVG}
                </div>
                <span class="skill-key">SHIFT · 대시</span>
              </div>
              <div class="skill-slot">
                ${s.isParrying ? `<div class="seal-callout gold">패링!</div>` : ''}
                <div class="skill-circle${s.isParrying ? ' ready-gold' : s.parryCooldownFrac < 0.99 ? ' dimmed' : ''}">${PARRY_SVG}</div>
                <span class="skill-key">Q · 패링</span>
              </div>
              <span class="skill-dot"></span>
              <div class="skill-slot">
                ${s.polygonSealed ? `<div class="seal-callout">봉인 준비!</div>` : ''}
                <div class="skill-circle${s.polygonSealed ? ' ready-seal' : s.activeCreases === 0 ? ' dimmed' : ''}">
                  <div class="skill-pips">${creasePips}</div>
                  ${SNAP_SVG}
                </div>
                <span class="skill-key">RMB/E · 스냅</span>
              </div>
              <div class="skill-slot">
                <div class="skill-circle${s.craneStormReady ? ' ready-spirit' : ' dimmed'}">
                  <span class="spirit-cost-tag">50</span>
                  ${CRANE_SVG}
                </div>
                <span class="skill-key">R · 학의 폭풍</span>
              </div>
              <div class="skill-slot">
                ${s.ultimateReady ? `<div class="seal-callout gold">섬광 준비!</div>` : ''}
                <div class="skill-circle${s.ultimateReady ? ' ready-ult' : ' dimmed'}">
                  <span class="spirit-cost-tag">100</span>
                  ${FLASH_SVG}
                </div>
                <span class="skill-key">F · 섬광</span>
              </div>
            </div>`
          : ''
      }
    `;


  }

  private renderOverlay(s: HudSnapshot): void {
    if (s.phase === 'playing') {
      this.overlayLayer.innerHTML = '';
      return;
    }

    if (s.phase === 'loading') {
      this.renderCarouselLoader(s);
      return;
    }

    if (s.phase === 'title') {
      this.renderEntryMenu(s);
      return;
    }

    if (s.phase === 'story' && s.activeStory) {
      const b = s.activeStory;
      this.overlayLayer.innerHTML = `
        <div class="story-overlay" id="story-backdrop">
          <div class="story-scroll-box accent-${b.accent ?? 'spirit'}">
            <div class="story-stamp">${b.kanji}</div>
            <div class="story-body">
              <div class="story-header">
                <span class="story-speaker">${b.speaker}</span>
                <span class="story-role">${b.speakerRole}</span>
                <span class="story-act-tag">${b.chapterTitle}</span>
              </div>
              <div class="story-lines">
                ${b.lines.map((line) => `<p>${line}</p>`).join('')}
              </div>
              <div class="story-footer">
                <span class="story-hint">SPACE / ENTER 또는 클릭하여 계속</span>
                <button class="wood-btn compact-btn" id="btn-story-next">칼을 뽑다 →</button>
              </div>
            </div>
          </div>
        </div>
      `;
      this.overlayLayer
        .querySelector('#btn-story-next')
        ?.addEventListener('click', () => this.cb.onDismissStory());
      this.overlayLayer.querySelector('#story-backdrop')?.addEventListener('click', (e) => {
        if (e.target === e.currentTarget) this.cb.onDismissStory();
      });
      return;
    }

    if (s.phase === 'upgrading') {
      const cards = s.offeredUpgrades
        .map(
          (u: UpgradeDef, idx: number) => `
          <button class="upgrade-card" data-id="${u.id}">
            <div class="upgrade-head">
              <div class="upgrade-kanji">${u.kanji}</div>
              <span class="upgrade-tag">${TAG_KO[u.tag] ?? u.tag}</span>
            </div>
            <div class="upgrade-name">${u.name}</div>
            <div class="upgrade-desc">${u.description}</div>
            <div class="upgrade-hotkey">[${idx + 1}] 키 또는 클릭</div>
          </button>`
        )
        .join('');

      this.overlayLayer.innerHTML = `
        <div class="overlay">
          <div class="scroll-panel">
            <div class="hanko-stamp">秘伝</div>
            <h2 class="game-title" style="font-size:30px">봉인 파괴 · 제${s.chapterIndex}막</h2>
            <p class="subtitle">동쪽으로 나아가기 전에 오리가미 두루마리 기술 하나를 새기세요</p>
            <div class="upgrade-grid">${cards}</div>
          </div>
        </div>
      `;

      this.overlayLayer.querySelectorAll<HTMLButtonElement>('.upgrade-card').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.id;
          if (id) this.cb.onChooseUpgrade(id);
        });
      });
      return;
    }

    if (s.phase === 'paused') {
      const showA11y = this.pauseTab === 'a11y';
      this.overlayLayer.innerHTML = `
        <div class="overlay">
          <div class="scroll-panel ${showA11y ? 'a11y-panel' : 'compact'}">
            <div class="hanko-stamp">${showA11y ? '調' : '休'}</div>
            <h2 class="game-title" style="font-size:28px">${showA11y ? '조작 및 접근성' : '일시정지'}</h2>
            <p class="subtitle">${s.chapterTitle} · 점수 ${s.score.toLocaleString()}</p>
            <div class="pause-tabs">
              <button class="pause-tab-btn${!showA11y ? ' active' : ''}" id="ptab-menu">여정</button>
              <button class="pause-tab-btn${showA11y ? ' active' : ''}" id="ptab-a11y">터치 및 접근성</button>
            </div>
            ${
              showA11y
                ? `<div class="settings-list pause-settings-scroll">${this.renderSettingsRowsHtml(s.settings)}</div>`
                : ''
            }
            <div class="btn-row" style="margin-top:20px">
              <button class="wood-btn" id="btn-resume">계속하기</button>
              <button class="wood-btn secondary" id="btn-restart">이 막 다시 시작</button>
              <button class="wood-btn secondary" id="btn-menu">타이틀 메뉴</button>
            </div>
          </div>
        </div>
      `;
      this.overlayLayer.querySelector('#ptab-menu')?.addEventListener('click', () => {
        this.pauseTab = 'menu';
        if (this.lastSnap) this.renderOverlay(this.lastSnap);
      });
      this.overlayLayer.querySelector('#ptab-a11y')?.addEventListener('click', () => {
        this.pauseTab = 'a11y';
        if (this.lastSnap) this.renderOverlay(this.lastSnap);
      });
      if (showA11y) {
        this.bindSettingsControls(this.overlayLayer, s, () => {
          if (this.lastSnap) this.renderOverlay(this.lastSnap);
        });
      }
      this.overlayLayer.querySelector('#btn-resume')?.addEventListener('click', () => {
        this.pauseTab = 'menu';
        this.cb.onResume();
      });
      this.overlayLayer
        .querySelector('#btn-restart')
        ?.addEventListener('click', () => {
          this.pauseTab = 'menu';
          this.cb.onStartChapter(s.chapterIndex);
        });
      this.overlayLayer
        .querySelector('#btn-menu')
        ?.addEventListener('click', () => {
          this.pauseTab = 'menu';
          this.cb.onReturnTitle();
        });
      return;
    }

    if (s.phase === 'victory' || s.phase === 'gameover') {
      const won = s.phase === 'victory';
      const mins = Math.floor(s.elapsedSec / 60);
      const secs = Math.floor(s.elapsedSec % 60);
      const timeStr = `${mins}:${secs.toString().padStart(2, '0')}`;

      this.overlayLayer.innerHTML = `
        <div class="overlay">
          <div class="scroll-panel compact">
            <div class="hanko-stamp">${won ? '勝' : '破'}</div>
            <h2 class="game-title" style="font-size:34px">${won ? '대서책 복원' : '종이가 찢어졌다'}</h2>
            <p class="subtitle">${
              won
                ? '쿠로오루가 탑 처마 아래에서 쓰러졌다. 동쪽 신사길이 다시 숨을 쉰다.'
                : `${s.chapterTitle}에서 쓰러졌다. 다시 접고 더 날카롭게 베어라.`
            }</p>
            <div class="stats-grid">
              <div class="stat-cell"><div class="stat-val">${s.score.toLocaleString()}</div><div class="stat-lbl">점수</div></div>
              <div class="stat-cell"><div class="stat-val">${s.kills}</div><div class="stat-lbl">벤 적</div></div>
              <div class="stat-cell"><div class="stat-val">${s.snapsLanded}</div><div class="stat-lbl">스냅</div></div>
              <div class="stat-cell"><div class="stat-val">${s.maxPolygonKills}</div><div class="stat-lbl">최고 접힘 처치</div></div>
              <div class="stat-cell"><div class="stat-val">제${s.chapterIndex}막</div><div class="stat-lbl">챕터</div></div>
              <div class="stat-cell"><div class="stat-val">${timeStr}</div><div class="stat-lbl">시간</div></div>
            </div>
            <div class="btn-row">
              <button class="wood-btn" id="btn-retry">${won ? '여정 다시 하기' : `제${s.chapterIndex}막 재도전`}</button>
              <button class="wood-btn secondary" id="btn-title">입구 메뉴</button>
            </div>
          </div>
        </div>
      `;
      this.overlayLayer
        .querySelector('#btn-retry')
        ?.addEventListener('click', () => this.cb.onStartChapter(won ? 1 : s.chapterIndex));
      this.overlayLayer
        .querySelector('#btn-title')
        ?.addEventListener('click', () => this.cb.onReturnTitle());
    }
  }

  /** Pre-Game Illustrated Woodblock Story Carousel Loader */
  private renderCarouselLoader(s: HudSnapshot): void {
    const slide = LOADER_SLIDES[this.slideIdx];
    const dots = LOADER_SLIDES.map(
      (_, i) =>
        `<button class="carousel-dot${i === this.slideIdx ? ' active' : ''}" data-slide="${i}" aria-label="슬라이드 ${i + 1}"></button>`
    ).join('');

    this.overlayLayer.innerHTML = `
      <div class="loader-screen">
        <div class="loader-shell">
          <div class="loader-topbar">
            <div class="loader-brand">
              <span class="mini-hanko">折刃</span>
              <span class="loader-brand-name">CREASE <span>&amp;</span> BLADE</span>
              <span class="loader-edition">2.5D 목판화 어드벤처</span>
            </div>
            <div class="loader-counter" id="loader-counter">0${this.slideIdx + 1} / 0${LOADER_SLIDES.length}</div>
          </div>

          <div class="carousel-stage">
            <img class="carousel-img" id="carousel-img" src="${slide.image}" alt="${slide.title}" />
            <div class="carousel-shade"></div>
            <button class="carousel-nav prev" id="c-prev" aria-label="이전 슬라이드">‹</button>
            <button class="carousel-nav next" id="c-next" aria-label="다음 슬라이드">›</button>
            <div class="carousel-caption">
              <div class="carousel-tag" id="c-tag">${slide.chapterTag}</div>
              <h2 class="carousel-title" id="c-title">${slide.title}</h2>
              <p class="carousel-lore" id="c-lore">${slide.lore}</p>
            </div>
          </div>

          <div class="loader-footer">
            <div class="loader-tip-block">
              <span class="tip-badge">두루마리 팁</span>
              <span class="tip-text" id="c-tip">${slide.tip}</span>
              <div class="carousel-dots" id="c-dots">${dots}</div>
            </div>

            <div class="loader-action-block" id="loader-action-block">
              ${this.buildLoaderProgressHtml(s)}
            </div>
          </div>
        </div>
      </div>
    `;

    this.overlayLayer.querySelector('#c-prev')?.addEventListener('click', () => {
      this.stepSlide(-1);
      this.startCarouselAutoplay();
    });
    this.overlayLayer.querySelector('#c-next')?.addEventListener('click', () => {
      this.stepSlide(1);
      this.startCarouselAutoplay();
    });
    this.overlayLayer.querySelectorAll<HTMLButtonElement>('.carousel-dot').forEach((d) => {
      d.addEventListener('click', () => {
        const idx = Number(d.dataset.slide ?? 0);
        this.setSlide(idx);
      });
    });
    this.bindEnterShrineBtn();
    this.startCarouselAutoplay();
  }

  private buildLoaderProgressHtml(s: HudSnapshot): string {
    const pct = Math.round((s.loadLoaded / Math.max(1, s.loadTotal)) * 100);
    if (s.assetsReady) {
      return `
        <div class="ready-status">3D 오리가미 전사 로딩 완료</div>
        <button class="wood-btn pulse-enter" id="btn-enter-shrine">신사로 입장 →</button>
      `;
    }
    return `
      <div class="loader-progress-head">
        <span>${s.loadLabel}</span>
        <span>${pct}%</span>
      </div>
      <div class="loader-progress-track"><div class="loader-progress-fill" style="width:${pct}%"></div></div>
    `;
  }

  private updateLoaderProgressDom(s: HudSnapshot): void {
    const box = this.overlayLayer.querySelector('#loader-action-block');
    if (!box) return;
    box.innerHTML = this.buildLoaderProgressHtml(s);
    this.bindEnterShrineBtn();
  }

  private bindEnterShrineBtn(): void {
    this.overlayLayer.querySelector('#btn-enter-shrine')?.addEventListener('click', () => {
      this.stopCarouselAutoplay();
      this.cb.onEnterTitle();
    });
  }

  private updateLoaderSlideDom(): void {
    const slide = LOADER_SLIDES[this.slideIdx];
    const img = this.overlayLayer.querySelector<HTMLImageElement>('#carousel-img');
    const tag = this.overlayLayer.querySelector('#c-tag');
    const title = this.overlayLayer.querySelector('#c-title');
    const lore = this.overlayLayer.querySelector('#c-lore');
    const tip = this.overlayLayer.querySelector('#c-tip');
    const counter = this.overlayLayer.querySelector('#loader-counter');

    if (img) {
      img.classList.add('fading');
      window.setTimeout(() => {
        img.src = slide.image;
        img.alt = slide.title;
        img.classList.remove('fading');
      }, 110);
    }
    if (tag) tag.textContent = slide.chapterTag;
    if (title) title.textContent = slide.title;
    if (lore) lore.textContent = slide.lore;
    if (tip) tip.textContent = slide.tip;
    if (counter) counter.textContent = `0${this.slideIdx + 1} / 0${LOADER_SLIDES.length}`;

    this.overlayLayer.querySelectorAll<HTMLButtonElement>('.carousel-dot').forEach((d, i) => {
      d.classList.toggle('active', i === this.slideIdx);
    });
  }

  /** Live-Diorama Entry Menu (Left Woodblock Scroll + Right Live 3D Torii Vista!) */
  private renderEntryMenu(s: HudSnapshot): void {
    let subModal = '';

    if (this.titleSubView === 'chapters') {
      const rows = STORY_CHAPTERS.map(
        (ch) => `
          <button class="chapter-row" data-chap="${ch.index}">
            <div class="chapter-kanji">${ch.kanji}</div>
            <div class="chapter-info">
              <div class="chapter-row-title">${ch.title}</div>
              <div class="chapter-row-sub">${ch.subtitle}</div>
            </div>
            <span class="chapter-go">플레이 →</span>
          </button>`
      ).join('');

      subModal = `
        <div class="menu-subpanel">
          <div class="subpanel-head">
            <h3>챕터 선택</h3>
            <button class="close-sub" id="btn-close-sub">✕</button>
          </div>
          <p class="subpanel-note">동쪽 신사길의 원하는 막으로 바로 이동하세요.</p>
          <div class="chapter-list">${rows}</div>
        </div>
      `;
    } else if (this.titleSubView === 'codex') {
      const entry = CODEX_ENTRIES[this.codexIdx];
      const tabs = CODEX_ENTRIES.map(
        (c, idx) =>
          `<button class="codex-tab${idx === this.codexIdx ? ' active' : ''}" data-cidx="${idx}">
             <span>${c.kanji}</span> ${c.name.split(' ')[0]}
           </button>`
      ).join('');

      subModal = `
        <div class="menu-subpanel codex-panel">
          <div class="subpanel-head">
            <h3>오리가미 도감</h3>
            <button class="close-sub" id="btn-close-sub">✕</button>
          </div>
          <div class="codex-tabs">${tabs}</div>
          <div class="codex-card">
            <img class="codex-art" src="${entry.image}" alt="${entry.name}" />
            <div class="codex-meta">
              <span class="codex-badge">${CAT_KO[entry.category] ?? entry.category}</span>
              <h4>${entry.name}</h4>
              <div class="codex-sub">${entry.subtitle}</div>
              <p class="codex-lore">${entry.lore}</p>
              <div class="codex-tactic"><strong>공략:</strong> ${entry.tactics}</div>
            </div>
          </div>
        </div>
      `;
    } else if (this.titleSubView === 'settings') {
      subModal = `
        <div class="menu-subpanel settings-subpanel">
          <div class="subpanel-head">
            <h3>신사 및 접근성 설정</h3>
            <button class="close-sub" id="btn-close-sub" aria-label="설정 닫기">✕</button>
          </div>
          <div class="settings-list settings-scroll">
            ${this.renderSettingsRowsHtml(s.settings)}
          </div>
        </div>
      `;
    }

    this.overlayLayer.innerHTML = `
      <div class="entry-layout">
        <aside class="entry-sidebar">
          <div class="entry-crest">
            <div class="hanko-stamp small">折刃</div>
            <div>
              <div class="entry-kicker">2.5D 목판화 액션 어드벤처</div>
              <h1 class="entry-title">CREASE <span>&amp;</span> BLADE</h1>
            </div>
          </div>

          <p class="entry-tagline">
            끊어진 낭떠러지와 가시 덫을 지나 쿠로오루의 탑까지 동쪽 신사길을 걸어가세요.
            벽 질주로 낭떠러지를 건너고, 먹구슬을 패링하고, 붉은 접힌 선을 새기고, 영혼의 기술을 해방하세요.
          </p>

          <nav class="entry-nav">
            <button class="menu-item primary" id="m-begin">
              <span class="menu-kanji">始</span>
              <span>여정 시작</span>
              <span class="menu-arrow">→</span>
            </button>
            <button class="menu-item${this.titleSubView === 'chapters' ? ' active' : ''}" id="m-chapters">
              <span class="menu-kanji">章</span>
              <span>챕터 선택</span>
              <span class="menu-meta">5개 막</span>
            </button>
            <button class="menu-item${this.titleSubView === 'codex' ? ' active' : ''}" id="m-codex">
              <span class="menu-kanji">録</span>
              <span>오리가미 도감</span>
              <span class="menu-meta">세계관 · 적</span>
            </button>
            <button class="menu-item${this.titleSubView === 'settings' ? ' active' : ''}" id="m-settings">
              <span class="menu-kanji">調</span>
              <span>설정</span>
              <span class="menu-meta">${s.muted ? '음소거' : '소리 켜짐'}</span>
            </button>
          </nav>

          <div class="entry-controls-mini">
            <div><strong>WASD / Arrows</strong> 이동 (2.5D)</div>
            <div><strong>SPACE</strong> 점프 · 벽 차기 · 도약</div>
            <div><strong>C / CTRL</strong> 슬라이드 · 도약</div>
            <div><strong>V / X</strong> 발차기 · 적 도약 · 급강하</div>
            <div><strong>LMB / J</strong> 베기 · S+LMB 내리찍기</div>
            <div><strong>SHIFT / K</strong> 접기 대시</div>
            <div><strong>Q</strong> 먹 패링 · 쳐내기</div>
            <div><strong>RMB / E</strong> 다각형 봉인 스냅</div>
            <div><strong>R / F</strong> 학의 폭풍 · 섬광</div>
          </div>
        </aside>

        <div class="entry-stage-area">
          ${subModal}
          <div class="diorama-plaque">
            <span class="diorama-dot"></span>
            실시간 신사 디오라마 · 제1막 — 속삭이는 토리이
          </div>
        </div>
      </div>
    `;

    this.overlayLayer
      .querySelector('#m-begin')
      ?.addEventListener('click', () => this.cb.onStartChapter(1));
    this.overlayLayer.querySelector('#m-chapters')?.addEventListener('click', () => {
      this.titleSubView = this.titleSubView === 'chapters' ? 'main' : 'chapters';
      this.renderEntryMenu(s);
    });
    this.overlayLayer.querySelector('#m-codex')?.addEventListener('click', () => {
      this.titleSubView = this.titleSubView === 'codex' ? 'main' : 'codex';
      this.renderEntryMenu(s);
    });
    this.overlayLayer.querySelector('#m-settings')?.addEventListener('click', () => {
      this.titleSubView = this.titleSubView === 'settings' ? 'main' : 'settings';
      this.renderEntryMenu(s);
    });
    this.overlayLayer.querySelector('#btn-close-sub')?.addEventListener('click', () => {
      this.titleSubView = 'main';
      this.renderEntryMenu(s);
    });

    this.overlayLayer.querySelectorAll<HTMLButtonElement>('.chapter-row').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chap = Number(btn.dataset.chap ?? 1);
        this.cb.onStartChapter(chap);
      });
    });

    this.overlayLayer.querySelectorAll<HTMLButtonElement>('.codex-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        this.codexIdx = Number(tab.dataset.cidx ?? 0);
        this.renderEntryMenu(s);
      });
    });

    this.bindSettingsControls(this.overlayLayer, s, () => {
      if (this.lastSnap) this.renderEntryMenu(this.lastSnap);
    });
  }

  private renderSettingsRowsHtml(st: GameSettings): string {
    return `
      <div class="settings-group-label">접근성 및 휴대폰 조작</div>
      <div class="setting-row">
        <div>
          <div class="setting-name">움직임 줄이기</div>
          <div class="setting-desc">모션 블러, 카메라 줌 연출, 화면 흔들림을 끕니다</div>
        </div>
        <button class="toggle-pill${st.reducedMotion ? ' on' : ''}" id="set-reduced" aria-pressed="${st.reducedMotion}">${st.reducedMotion ? '켜짐' : '꺼짐'}</button>
      </div>
      <div class="setting-row">
        <div>
          <div class="setting-name">고대비 HUD</div>
          <div class="setting-desc">가독성 높은 테두리와 진한 배지, 밝은 터치 윤곽선</div>
        </div>
        <button class="toggle-pill${st.highContrast ? ' on' : ''}" id="set-contrast" aria-pressed="${st.highContrast}">${st.highContrast ? '켜짐' : '꺼짐'}</button>
      </div>
      <div class="setting-row">
        <div>
          <div class="setting-name">패링 · 파쿠르 보조</div>
          <div class="setting-desc">패링 판정 시간 확대(0.68초), 벽 차기·적 도약 범위 확대, 터치 자동 조준</div>
        </div>
        <button class="toggle-pill${st.assistParry ? ' on' : ''}" id="set-assist" aria-pressed="${st.assistParry}">${st.assistParry ? '켜짐' : '꺼짐'}</button>
      </div>
      <div class="setting-row">
        <div>
          <div class="setting-name">터치 배치 손</div>
          <div class="setting-desc">왼손잡이용으로 조이스틱과 액션 버튼 배치를 좌우 반전합니다</div>
        </div>
        <button class="toggle-pill${st.leftHanded ? ' on' : ''}" id="set-handed">${st.leftHanded ? '왼손' : '오른손'}</button>
      </div>
      <div class="setting-row">
        <div>
          <div class="setting-name">터치 버튼 크기</div>
          <div class="setting-desc">모바일 터치 버튼을 키워 더 편하고 정확하게 누릅니다</div>
        </div>
        <button class="toggle-pill${st.touchScale !== 'normal' ? ' on' : ''}" id="set-tscale">${({ normal: '보통', large: '크게', xl: '매우 크게' } as Record<string, string>)[st.touchScale] ?? st.touchScale}</button>
      </div>
      <div class="setting-row">
        <div>
          <div class="setting-name">화면 터치 패드</div>
          <div class="setting-desc">터치 화면을 자동 감지하거나 가상 컨트롤을 항상 표시합니다</div>
        </div>
        <button class="toggle-pill${st.alwaysShowTouch ? ' on' : ''}" id="set-showtouch" aria-pressed="${st.alwaysShowTouch}">${st.alwaysShowTouch ? '항상 켜짐' : '자동'}</button>
      </div>
      <div class="setting-row">
        <div>
          <div class="setting-name">햅틱 진동</div>
          <div class="setting-desc">휴대폰에서 패링, 발차기, 슬라이드, 타격 시 가벼운 진동을 줍니다</div>
        </div>
        <button class="toggle-pill${st.haptics ? ' on' : ''}" id="set-haptics" aria-pressed="${st.haptics}">${st.haptics ? '켜짐' : '꺼짐'}</button>
      </div>

      <div class="settings-group-label">소리 및 화면</div>
      <div class="setting-row">
        <div>
          <div class="setting-name">효과음 및 거문고 소리</div>
          <div class="setting-desc">목판 베기, 슬라이드, 발차기, 북 타격음을 실시간 합성합니다</div>
        </div>
        <button class="toggle-pill${!st.muted ? ' on' : ''}" id="set-audio" aria-pressed="${!st.muted}">${!st.muted ? '켜짐' : '음소거'}</button>
      </div>
      <div class="setting-row">
        <div>
          <div class="setting-name">화면 흔들림</div>
          <div class="setting-desc">강한 카타나 마무리와 봉인 스냅에 반동 연출을 줍니다</div>
        </div>
        <button class="toggle-pill${st.screenShake ? ' on' : ''}" id="set-shake" aria-pressed="${st.screenShake}">${st.screenShake ? '켜짐' : '꺼짐'}</button>
      </div>
      <div class="setting-row">
        <div>
          <div class="setting-name">타격 정지 연출</div>
          <div class="setting-desc">결정적인 칼날·급강하 발차기 타격 순간에 짧은 정지 프레임을 넣습니다</div>
        </div>
        <button class="toggle-pill${st.hitStop ? ' on' : ''}" id="set-hitstop" aria-pressed="${st.hitStop}">${st.hitStop ? '켜짐' : '꺼짐'}</button>
      </div>
      <div class="setting-row">
        <div>
          <div class="setting-name">렌더링 품질</div>
          <div class="setting-desc">HDR 조명 셰이더, 모션 블러, 블룸, 그림자 해상도</div>
        </div>
        <button class="toggle-pill${st.quality === 'high' ? ' on' : ''}" id="set-quality">${st.quality === 'high' ? '높음' : '보통'}</button>
      </div>
    `;
  }

  private bindSettingsControls(
    container: HTMLElement,
    s: HudSnapshot,
    rerender: () => void
  ): void {
    const scaleCycle: Array<'normal' | 'large' | 'xl'> = ['normal', 'large', 'xl'];

    container.querySelector('#set-reduced')?.addEventListener('click', () => {
      this.cb.onUpdateSettings({ reducedMotion: !s.settings.reducedMotion });
      rerender();
    });
    container.querySelector('#set-contrast')?.addEventListener('click', () => {
      this.cb.onUpdateSettings({ highContrast: !s.settings.highContrast });
      rerender();
    });
    container.querySelector('#set-assist')?.addEventListener('click', () => {
      this.cb.onUpdateSettings({ assistParry: !s.settings.assistParry });
      rerender();
    });
    container.querySelector('#set-handed')?.addEventListener('click', () => {
      this.cb.onUpdateSettings({ leftHanded: !s.settings.leftHanded });
      rerender();
    });
    container.querySelector('#set-tscale')?.addEventListener('click', () => {
      const idx = scaleCycle.indexOf(s.settings.touchScale);
      const next = scaleCycle[(idx + 1) % scaleCycle.length];
      this.cb.onUpdateSettings({ touchScale: next });
      rerender();
    });
    container.querySelector('#set-showtouch')?.addEventListener('click', () => {
      this.cb.onUpdateSettings({ alwaysShowTouch: !s.settings.alwaysShowTouch });
      rerender();
    });
    container.querySelector('#set-haptics')?.addEventListener('click', () => {
      this.cb.onUpdateSettings({ haptics: !s.settings.haptics });
      rerender();
    });
    container.querySelector('#set-audio')?.addEventListener('click', () => {
      this.cb.onUpdateSettings({ muted: !s.settings.muted });
      rerender();
    });
    container.querySelector('#set-shake')?.addEventListener('click', () => {
      this.cb.onUpdateSettings({ screenShake: !s.settings.screenShake });
      rerender();
    });
    container.querySelector('#set-hitstop')?.addEventListener('click', () => {
      this.cb.onUpdateSettings({ hitStop: !s.settings.hitStop });
      rerender();
    });
    container.querySelector('#set-quality')?.addEventListener('click', () => {
      this.cb.onUpdateSettings({ quality: s.settings.quality === 'high' ? 'medium' : 'high' });
      rerender();
    });
  }

  private buildTouchControls(): void {
    this.touchLayer.innerHTML = `
      <div class="touch-move-zone" id="touch-zone" role="region" aria-label="이동 조이스틱">
        <div class="touch-stick" id="touch-stick">
          <div class="touch-stick-cross"></div>
          <div class="touch-knob" id="touch-knob"></div>
        </div>
      </div>

      <div class="touch-cluster" id="touch-cluster" role="group" aria-label="전투 및 파쿠르 동작">
        <button class="touch-action primary slot-slash" id="t-slash" aria-label="베기 공격, 길게 눌러 연속기">
          <span class="ta-icon">${SLASH_SVG}</span>
          <span class="ta-lbl">베기</span>
        </button>

        <button class="touch-action slot-jump" id="t-jump" aria-label="점프, 벽 차기, 적 도약">
          <span class="ta-badge" id="tb-jump"></span>
          <span class="ta-icon">${JUMP_SVG}</span>
          <span class="ta-lbl">점프</span>
        </button>

        <button class="touch-action slot-kick" id="t-kick" aria-label="닌자 발차기, 적 도약, 공중 급강하 발차기">
          <span class="ta-icon">${KICK_SVG}</span>
          <span class="ta-lbl">발차기</span>
        </button>

        <button class="touch-action slot-slide" id="t-slide" aria-label="슬라이드">
          <span class="ta-icon">${SLIDE_SVG}</span>
          <span class="ta-lbl">슬라이드</span>
        </button>

        <button class="touch-action slot-dash" id="t-dash" aria-label="접기 대시">
          <span class="ta-badge show" id="tb-dash">2</span>
          <span class="ta-icon">${DASH_SVG}</span>
          <span class="ta-lbl">대시</span>
        </button>

        <button class="touch-action util slot-parry" id="t-parry" aria-label="먹 패링 및 쳐내기">
          <span class="ta-icon">${PARRY_SVG}</span>
          <span class="ta-lbl">패링</span>
        </button>

        <button class="touch-action util slot-snap" id="t-snap" aria-label="붉은 접힌 선 봉인 스냅">
          <span class="ta-badge" id="tb-snap"></span>
          <span class="ta-icon">${SNAP_SVG}</span>
          <span class="ta-lbl">스냅</span>
        </button>

        <button class="touch-action mini slot-crane" id="t-crane" aria-label="학의 폭풍 영혼 기술">
          <span class="ta-icon">${CRANE_SVG}</span>
          <span class="ta-lbl">학</span>
        </button>

        <button class="touch-action mini slot-ult" id="t-ult" aria-label="천 겹 섬광 궁극기">
          <span class="ta-icon">${FLASH_SVG}</span>
          <span class="ta-lbl">섬광</span>
        </button>
      </div>
    `;

    // Cache action button references for flicker-free state updates
    const keys = ['slash', 'jump', 'kick', 'slide', 'dash', 'parry', 'snap', 'crane', 'ult'];
    this.touchButtons.clear();
    for (const k of keys) {
      const el = this.touchLayer.querySelector<HTMLButtonElement>(`#t-${k}`);
      if (el) this.touchButtons.set(k, el);
    }
    this.touchDashBadge = this.touchLayer.querySelector<HTMLSpanElement>('#tb-dash');
    this.touchJumpBadge = this.touchLayer.querySelector<HTMLSpanElement>('#tb-jump');
    this.touchSnapBadge = this.touchLayer.querySelector<HTMLSpanElement>('#tb-snap');

    // Floating, re-centering dynamic analog thumbstick
    const zone = this.touchLayer.querySelector<HTMLDivElement>('#touch-zone')!;
    const stick = this.touchLayer.querySelector<HTMLDivElement>('#touch-stick')!;
    const knob = this.touchLayer.querySelector<HTMLDivElement>('#touch-knob')!;
    let activeId: number | null = null;
    let originX = 0;
    let originY = 0;

    const updateStick = (clientX: number, clientY: number) => {
      const stickRect = stick.getBoundingClientRect();
      const maxR = Math.max(36, stickRect.width * 0.40);
      const dx = clientX - originX;
      const dy = clientY - originY;
      const len = Math.hypot(dx, dy);
      const clamped = Math.min(maxR, len);
      const nx = len > 0.01 ? dx / len : 0;
      const ny = len > 0.01 ? dy / len : 0;
      const normMag = clamped / maxR;
      // Smooth deadzone curve for accurate fine positioning + full sprint on rim
      const curved = normMag < 0.10 ? 0 : (normMag - 0.10) / 0.90;
      knob.style.transform = `translate(${(nx * clamped).toFixed(1)}px, ${(ny * clamped).toFixed(1)}px)`;
      this.cb.onTouchMove(nx * curved, ny * curved);
    };

    zone.addEventListener('pointerdown', (e) => {
      if (activeId !== null) return;
      e.preventDefault();
      activeId = e.pointerId;
      try {
        zone.setPointerCapture(e.pointerId);
      } catch {
        // Ignore synthetic/non-active pointer ids
      }

      // Snap floating thumbstick center smoothly under the user's thumb!
      const zr = zone.getBoundingClientRect();
      const half = stick.offsetWidth * 0.5;
      const localX = Math.max(half + 6, Math.min(zr.width - half - 6, e.clientX - zr.left));
      const localY = Math.max(half + 6, Math.min(zr.height - half - 6, e.clientY - zr.top));
      stick.style.left = `${localX - half}px`;
      stick.style.top = `${localY - half}px`;
      stick.style.bottom = 'auto';
      stick.style.right = 'auto';
      stick.classList.add('engaged');
      originX = zr.left + localX;
      originY = zr.top + localY;
      updateStick(e.clientX, e.clientY);
    });

    zone.addEventListener('pointermove', (e) => {
      if (e.pointerId === activeId) {
        e.preventDefault();
        updateStick(e.clientX, e.clientY);
      }
    });

    const endStick = (e: PointerEvent) => {
      if (e.pointerId === activeId) {
        activeId = null;
        stick.classList.remove('engaged');
        stick.style.left = '';
        stick.style.top = '';
        stick.style.bottom = '';
        stick.style.right = '';
        knob.style.transform = 'translate(0, 0)';
        this.cb.onTouchMove(0, 0);
      }
    };
    zone.addEventListener('pointerup', endStick);
    zone.addEventListener('pointercancel', endStick);

    // Helper for crisp press state + hold support
    const bindTap = (id: string, onDown: () => void, onUp?: () => void) => {
      const btn = this.touchLayer.querySelector<HTMLButtonElement>(id);
      if (!btn) return;
      let pid: number | null = null;
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        pid = e.pointerId;
        try {
          btn.setPointerCapture(e.pointerId);
        } catch {
          // Ignore if synthetic pointer
        }
        btn.classList.add('pressed');
        onDown();
      });
      const release = (e: PointerEvent) => {
        if (pid === null || e.pointerId === pid) {
          pid = null;
          btn.classList.remove('pressed');
          onUp?.();
        }
      };
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointercancel', release);
    };

    bindTap(
      '#t-slash',
      () => this.cb.onTouchSlashHold(true),
      () => this.cb.onTouchSlashHold(false)
    );
    bindTap('#t-jump', () => this.cb.onTouchJump());
    bindTap('#t-kick', () => this.cb.onTouchKick());
    bindTap('#t-slide', () => this.cb.onTouchSlide());
    bindTap('#t-dash', () => this.cb.onTouchDash());
    bindTap('#t-parry', () => this.cb.onTouchParry());
    bindTap('#t-snap', () => this.cb.onTouchSnap());
    bindTap('#t-crane', () => this.cb.onTouchCrane());
    bindTap('#t-ult', () => this.cb.onTouchUltimate());
  }
}
