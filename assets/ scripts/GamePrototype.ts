import { _decorator, Component, Node, Graphics, Color, Label, LabelOutline, Button, UIOpacity, UITransform, Widget, Vec3, EventTouch, Sprite, SpriteFrame, ImageAsset, Texture2D, Tween, tween, Layers, sys, view } from 'cc';
const { ccclass, property } = _decorator;

type WeaponType = 'shotgun' | 'blade';
type SkillType = 'shotgunBlast' | 'arrowRain' | 'iceRing' | 'kingHorn' | 'firewave' | 'inferno';
type SoldierType = 'infantry' | 'archer' | 'spearman' | 'heavy' | 'healer' | 'knight';
type SkillSlot = 0 | 1;
type PermanentUpgrade = 'health' | 'attack' | 'weapon' | 'skill';
type ButtonState = 'normal' | 'available' | 'selected' | 'disabled';
type AttackAnimStyle =
    | 'none'
    | 'punch'
    | 'blade'
    | 'shotgun'
    | 'bladeWave'
    | 'infantrySlash'
    | 'spearThrust'
    | 'heavySmash'
    | 'knightCharge'
    | 'bowShot'
    | 'healerCast'
    | 'enemySlash'
    | 'bossSmash';

interface WalkAnimProfile {
    leanAngle: number;
}

interface UnitAnimState {
    attackTimer: number;
    attackDuration: number;
    attackStyle: AttackAnimStyle;
    attackDir: number;
    hitTimer: number;
    hitDuration: number;
    hitDir: number;
    hitCooldown: number;
    poseLockTimer: number;
    flashNode: Node | null;
    walkProfile: WalkAnimProfile;
    isMoving: boolean;
    moveDir: number;
    moveSpeedFactor: number;
    walkBlend: number;
    dustTimer: number;
    dustOffsetY: number;
}

interface FootDustParticle {
    node: Node;
    age: number;
    lifetime: number;
    velocityX: number;
    velocityY: number;
    startOpacity: number;
}

interface UIButtonHandle {
    node: Node;
    button: Button;
    bodyLayer: Node;
    highlightLayer: Node;
    width: number;
    height: number;
    accentColor?: Color;
    state?: ButtonState;
}

const THEME = {
    PANEL_BG: new Color(26, 22, 20, 236),         // #1A1614
    DOCK_BG: new Color(26, 22, 20, 228),          // #1A1614
    CARD_BG: new Color(38, 32, 29, 240),          // #26201D
    CARD_READY_BG: new Color(47, 39, 34, 244),
    CARD_SELECTED_BG: new Color(55, 44, 34, 246),
    BORDER_GOLD: new Color(200, 157, 84, 255),    // #C89D54
    HIGHLIGHT_GOLD: new Color(245, 208, 118, 255),// #F5D076
    INNER_HIGHLIGHT: new Color(245, 208, 118, 115),
    DROP_SHADOW: new Color(8, 5, 4, 150),
    TEXT_WARM_WHITE: new Color(247, 239, 226, 255), // #F7EFE2
    TEXT_WARM_GRAY: new Color(184, 172, 160, 255),  // #B8ACA0
    OUTLINE_DARK: new Color(18, 13, 10, 255),       // #120D0A
    ALLY_GREEN: new Color(56, 161, 105, 255),       // #38A169
    ENEMY_RED: new Color(197, 48, 48, 255),         // #C53030
    SILVER_BLUE: new Color(99, 179, 237, 255),      // #63B3ED
    GOLD_AMBER: new Color(236, 201, 75, 255),       // #ECC94B
    DISABLED_GRAY: new Color(119, 119, 119, 255),   // #777777
    HP_BUFFER: new Color(245, 218, 150, 235),
};

interface EnemyData {
    x: number;
    hp: number;
    maxHp: number;
    bufferHp: number;
    speed: number;
    reward: number;
    goldReward: number;
    gateDamage: number;
    attackDamage: number;
    hitStopTimer: number;
    heroKnockbackCooldown: number;
    elite: boolean;
    boss: boolean;
    slowTimer: number;
    burnTimer: number;
    burnTick: number;
    attackCd: number;
    node: Node;
    body: Node;
    bar: Node;
    anim: UnitAnimState;
}

interface SoldierData {
    type: SoldierType;
    x: number;
    yOffset: number;
    hp: number;
    maxHp: number;
    bufferHp: number;
    attackCd: number;
    node: Node;
    body: Node;
    bar: Node;
    anim: UnitAnimState;
}

interface ProjectileData {
    x: number;
    y: number;
    vx: number;
    vy: number;
    damage: number;
    armorPierce: boolean;
    burn: number;
    heroKnockback: number;
    node: Node;
}

interface SilverDropData {
    x: number;
    age: number;
    phase: number;
    amount: number;
    currency: 'silver' | 'gold';
    node: Node;
}

interface SaveData {
    gold: number;
    maxCompletedStage: number;
    selectedStage: number;
    highestEndlessWave: number;
    bladeUnlocked: boolean;
    equippedWeapon: WeaponType;
    healthLevel: number;
    attackLevel: number;
    weaponLevel: number;
    skillPowerLevel: number;
    skillLoadout: [SkillType | null, SkillType | null];
}

interface HeroData {
    x: number;
    targetX: number;
    hp: number;
    maxHp: number;
    bufferHp: number;
    level: number;
    attackCd: number;
    hurtCd: number;
    reviveTimer: number;
    combo: number;
    facingRight: boolean;
    node: Node;
    body: Node;
    hpBar: Node;
    tag: Label;
    anim: UnitAnimState;
}

/** 零外部依赖的 WebAudio 复古合成音效管理器 */
class RetroSound {
    private ctx: AudioContext | null = null;

    public unlock() {
        try {
            const AudioCtx = (globalThis as any).AudioContext || (globalThis as any).webkitAudioContext;
            if (!AudioCtx) return;
            if (!this.ctx) {
                this.ctx = new AudioCtx();
            }
            if (this.ctx && this.ctx.state === 'suspended') {
                this.ctx.resume().catch(() => {});
            }
        } catch {
            // 音频环境不可用时安全忽略
        }
    }

    private getRunningCtx(): AudioContext | null {
        try {
            if (!this.ctx || this.ctx.state !== 'running') return null;
            return this.ctx;
        } catch {
            return null;
        }
    }

    private playTone(
        startFreq: number,
        endFreq: number,
        duration: number,
        type: OscillatorType,
        volume: number,
        delay = 0
    ) {
        const ctx = this.getRunningCtx();
        if (!ctx) return;
        try {
            const now = ctx.currentTime + delay;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(Math.max(20, startFreq), now);
            osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
            gain.gain.setValueAtTime(volume, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + duration);
        } catch {
            // 安全跳过
        }
    }

    private playNoise(duration: number, filterFreq: number, volume: number, delay = 0) {
        const ctx = this.getRunningCtx();
        if (!ctx) return;
        try {
            const now = ctx.currentTime + delay;
            const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
            const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < sampleCount; i++) {
                data[i] = Math.random() * 2 - 1;
            }
            const src = ctx.createBufferSource();
            src.buffer = buffer;

            const filter = ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(filterFreq, now);

            const gain = ctx.createGain();
            gain.gain.setValueAtTime(volume, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

            src.connect(filter);
            filter.connect(gain);
            gain.connect(ctx.destination);
            src.start(now);
            src.stop(now + duration);
        } catch {
            // 安全跳过
        }
    }

    public playBuild() {
        this.playTone(330, 440, 0.07, 'square', 0.08, 0);
        this.playTone(494, 587, 0.09, 'triangle', 0.1, 0.06);
    }

    public playUpgrade() {
        this.playTone(440, 440, 0.06, 'triangle', 0.09, 0);
        this.playTone(554, 554, 0.06, 'triangle', 0.09, 0.055);
        this.playTone(659, 880, 0.11, 'triangle', 0.11, 0.11);
    }

    public playArrowHit() {
        this.playTone(760, 260, 0.055, 'triangle', 0.065);
    }

    public playIceHit() {
        this.playTone(1046, 1318, 0.07, 'sine', 0.07, 0);
        this.playTone(1568, 1175, 0.08, 'sine', 0.05, 0.04);
    }

    public playCatapultSplash() {
        this.playNoise(0.16, 650, 0.14);
        this.playTone(150, 52, 0.16, 'sawtooth', 0.1);
    }

    public playMeteor() {
        this.playNoise(0.55, 480, 0.22);
        this.playTone(190, 36, 0.55, 'sawtooth', 0.16);
    }

    public playWallHit() {
        this.playTone(125, 45, 0.14, 'triangle', 0.14);
    }

    public playHeroVolley() {
        this.playTone(620, 880, 0.05, 'triangle', 0.075, 0);
        this.playTone(740, 1046, 0.05, 'triangle', 0.075, 0.045);
        this.playTone(880, 1244, 0.07, 'triangle', 0.085, 0.09);
    }

    public playVictory() {
        this.playTone(523, 523, 0.11, 'triangle', 0.11, 0);
        this.playTone(659, 659, 0.11, 'triangle', 0.11, 0.11);
        this.playTone(784, 784, 0.11, 'triangle', 0.11, 0.22);
        this.playTone(1046, 1046, 0.28, 'triangle', 0.13, 0.34);
    }

    public playGameOver() {
        this.playTone(392, 370, 0.14, 'square', 0.1, 0);
        this.playTone(349, 330, 0.14, 'square', 0.1, 0.14);
        this.playTone(311, 294, 0.14, 'square', 0.1, 0.28);
        this.playTone(261, 196, 0.3, 'square', 0.12, 0.42);
    }
}

@ccclass('GamePrototype')
export class GamePrototype extends Component {
    @property({ type: SpriteFrame, tooltip: '背景图 (720x1280)，留空回退 Graphics 绘制' })
    public bgSprite: SpriteFrame | null = null;

    @property({ type: SpriteFrame, tooltip: '圣盔谷城门图，留空回退 Graphics 绘制' })
    public wallSprite: SpriteFrame | null = null;

    @property({ type: SpriteFrame, tooltip: '弓箭兵图标' })
    public archerSprite: SpriteFrame | null = null;

    @property({ type: SpriteFrame, tooltip: '治疗术师图标' })
    public iceSprite: SpriteFrame | null = null;

    @property({ type: SpriteFrame, tooltip: '重甲兵/骑士图标' })
    public catapultSprite: SpriteFrame | null = null;

    @property({ type: SpriteFrame, tooltip: '普通敌人图标' })
    public orcSprite: SpriteFrame | null = null;

    @property({ type: SpriteFrame, tooltip: '精英敌人图标' })
    public trollSprite: SpriteFrame | null = null;

    @property({ type: SpriteFrame, tooltip: '英雄初始形态贴图 (hero.png)' })
    public heroSprite: SpriteFrame | null = null;

    @property({ type: SpriteFrame, tooltip: '英雄烈焰大刀形态贴图 (hero_flame_sword.png)' })
    public heroFlameSwordSprite: SpriteFrame | null = null;

    @property({ type: SpriteFrame, tooltip: '步兵贴图 (infantry.png)' })
    public infantrySprite: SpriteFrame | null = null;

    @property({ type: SpriteFrame, tooltip: '长枪兵贴图 (pikeman.png)' })
    public pikemanSprite: SpriteFrame | null = null;

    @property({ type: SpriteFrame, tooltip: '重甲兵贴图 (heavy_infantry.png)' })
    public heavyInfantrySprite: SpriteFrame | null = null;

    @property({ type: SpriteFrame, tooltip: '治疗术师贴图 (healing_mage.png)' })
    public healingMageSprite: SpriteFrame | null = null;

    @property({ type: SpriteFrame, tooltip: '圆桌骑士贴图 (round_table_knight.png)' })
    public roundTableKnightSprite: SpriteFrame | null = null;

    @property({ type: SpriteFrame, tooltip: '散弹轰击技能图标 (skill_shotgun_blast.png)' })
    public skillShotgunBlastSprite: SpriteFrame | null = null;

    @property({ type: SpriteFrame, tooltip: '精准箭雨技能图标 (skill_arrow_rain.png)' })
    public skillArrowRainSprite: SpriteFrame | null = null;

    @property({ type: SpriteFrame, tooltip: '震荡冰环技能图标 (skill_ice_ring.png)' })
    public skillIceRingSprite: SpriteFrame | null = null;

    @property({ type: SpriteFrame, tooltip: '王者号角技能图标 (skill_king_horn.png)' })
    public skillKingHornSprite: SpriteFrame | null = null;

    @property({ type: SpriteFrame, tooltip: '烈焰斩空波技能图标 (skill_firewave.png)' })
    public skillFirewaveSprite: SpriteFrame | null = null;

    @property({ type: SpriteFrame, tooltip: '业火焚城技能图标 (skill_inferno.png)' })
    public skillInfernoSprite: SpriteFrame | null = null;

    private readonly LANE_Y = 92;
    private readonly GATE_X = -310;
    private readonly EARLY_STAGE_SILVER_BONUS = 2;
    private readonly EARLY_STAGE_ELITE_SILVER_BONUS = 3;
    private readonly HERO_PUNCH_KNOCKBACK = 10;
    private readonly HERO_BLADE_KNOCKBACK = 14;
    private readonly SHOTGUN_CLOSE_KNOCKBACK = 8;
    private readonly SHOTGUN_MID_KNOCKBACK = 5;
    private readonly SHOTGUN_FAR_KNOCKBACK = 3;
    private readonly HERO_HIT_STOP_DURATION = 0.055;
    private readonly HERO_KNOCKBACK_COOLDOWN = 0.10;
    private readonly HERO_MIN_X = -250;
    private readonly HERO_MAX_X = 290;
    private readonly HERO_UPGRADE_COSTS = [30, 55, 85, 120];
    private readonly SAVE_KEY = 'helms-deep-progression-v1';
    private readonly STAGE_NAMES = [
        '西谷哨塔', '圣盔谷外墙', '深谷巡逻', '号角堡前哨', '圣盔谷攻城',
        '溪谷伏击', '古道关隘', '长枪阵地', '石桥争夺', '圣盔谷决战',
        '东墙烽火', '王庭回廊', '灰烬坡地', '断矛山口', '黑门突围',
        '暮色荒原', '遗忘营地', '白石峡谷', '王者大道', '深渊军团',
        '北境边墙', '骑士之誓', '烈焰前线', '最后守望', '炎魔攻城',
        '破晓高地', '王者归来', '暗影之门', '圣盔谷终局', '中土决战'
    ];
    private readonly SOLDIER_UNLOCK_STAGE: Record<SoldierType, number> = {
        infantry: 1, archer: 4, spearman: 8, heavy: 12, healer: 17, knight: 22
    };
    private readonly SKILL_UNLOCK_STAGE: Partial<Record<SkillType, number>> = {
        shotgunBlast: 1, arrowRain: 4, iceRing: 12, kingHorn: 22
    };
    private readonly SKILL_NAMES: Record<SkillType, string> = {
        shotgunBlast: '散弹轰击',
        arrowRain: '精准箭雨',
        iceRing: '震荡冰环',
        kingHorn: '王者号角',
        firewave: '烈焰斩空波',
        inferno: '业火焚城'
    };
    private readonly SKILL_COOLDOWNS: Record<SkillType, number> = {
        shotgunBlast: 8,
        arrowRain: 11,
        iceRing: 13,
        kingHorn: 16,
        firewave: 10,
        inferno: 15
    };
    private readonly SOLDIER_CONFIG: Record<SoldierType, {
        name: string;
        cost: number;
        hp: number;
        damage: number;
        range: number;
        speed: number;
        cooldown: number;
        color: Color;
        unlockStage: number;
    }> = {
        infantry: { name: '步兵', cost: 10, hp: 100, damage: 18, range: 48, speed: 46, cooldown: 0.72, color: new Color(76, 152, 108), unlockStage: 1 },
        archer: { name: '弓箭兵', cost: 10, hp: 68, damage: 20, range: 235, speed: 22, cooldown: 1.05, color: new Color(208, 173, 98), unlockStage: 4 },
        spearman: { name: '长枪兵', cost: 15, hp: 132, damage: 32, range: 82, speed: 34, cooldown: 0.92, color: new Color(96, 158, 198), unlockStage: 8 },
        heavy: { name: '重甲兵', cost: 20, hp: 285, damage: 38, range: 62, speed: 20, cooldown: 1.1, color: new Color(148, 154, 166), unlockStage: 12 },
        healer: { name: '治疗术师', cost: 40, hp: 92, damage: 0, range: 190, speed: 0, cooldown: 1.65, color: new Color(92, 186, 148), unlockStage: 17 },
        knight: { name: '圆桌骑士', cost: 50, hp: 390, damage: 66, range: 72, speed: 43, cooldown: 1.05, color: new Color(224, 178, 86), unlockStage: 22 }
    };

    private readonly UNIT_DISPLAY_SCALES: Record<'hero' | 'heroBlade' | SoldierType, number> = {
        hero: 1.04,
        heroBlade: 1.08,
        infantry: 1.00,
        archer: 1.00,
        spearman: 1.08,
        heavy: 1.12,
        healer: 1.10,
        knight: 1.16
    };
    private readonly WALK_PROFILES: Record<'hero' | SoldierType | 'orc' | 'troll' | 'boss', WalkAnimProfile> = {
        hero:     { leanAngle: 3.5 },
        infantry: { leanAngle: 3.2 },
        archer:   { leanAngle: 2.8 },
        spearman: { leanAngle: 3.3 },
        heavy:    { leanAngle: 2.5 },
        healer:   { leanAngle: 2.2 },
        knight:   { leanAngle: 3.7 },
        orc:      { leanAngle: 3.4 },
        troll:    { leanAngle: 3.0 },
        boss:     { leanAngle: 2.5 }
    };
    private readonly FOOT_DUST_INTERVAL = 0.24;
    private readonly MAX_FOOT_DUST_PARTICLES = 24;
    private readonly CHROMA_KEY_SEED_GREEN = 245;
    private readonly CHROMA_KEY_SEED_MAX_RED = 40;
    private readonly CHROMA_KEY_SEED_MAX_BLUE = 50;
    private readonly CHROMA_KEY_SEED_MIN_DOMINANCE = 190;
    private readonly CHROMA_KEY_START_GREEN = 75;
    private readonly CHROMA_KEY_START_DOMINANCE = 45;
    private readonly CHROMA_KEY_MAX_RED = 90;
    private readonly CHROMA_KEY_MAX_BLUE = 100;
    private readonly CHROMA_SPILL_REDUCTION = 0.72;

    private save: SaveData = {
        gold: 0,
        maxCompletedStage: 0,
        selectedStage: 1,
        highestEndlessWave: 0,
        bladeUnlocked: false,
        equippedWeapon: 'shotgun',
        healthLevel: 0,
        attackLevel: 0,
        weaponLevel: 0,
        skillPowerLevel: 0,
        skillLoadout: ['shotgunBlast', null]
    };
    private silver = 15;
    private gateHp = 100;
    private gateBufferHp = 100;
    private readonly gateMaxHp = 100;
    private isGameOver = false;
    private wave = 0;
    private waveTimer = 2;
    private spawnTimer = 0;
    private waveRemaining = 0;
    private waveSpawnTotal = 0;
    private waveActive = false;
    private bossWave = false;
    private endlessMode = false;
    private currentStage = 1;
    private weapon: WeaponType = 'shotgun';
    private heroCombatStance: 'melee' | 'ranged' = 'ranged';
    private skillLoadout: [SkillType | null, SkillType | null] = ['shotgunBlast', null];
    private skillCooldowns: Record<SkillType, number> = {
        shotgunBlast: 0, arrowRain: 0, iceRing: 0, kingHorn: 0, firewave: 0, inferno: 0
    };
    private hornTimer = 0;
    private uiTimer = 0;
    private gameRoot: Node | null = null;
    private modalNode: Node | null = null;
    private modalOpen = false;
    private activeSkillSlot: SkillSlot = 0;
    private world!: Node;
    private hero!: HeroData;
    private enemies: EnemyData[] = [];
    private soldiers: SoldierData[] = [];
    private projectiles: ProjectileData[] = [];
    private silverDrops: SilverDropData[] = [];
    private pendingFlyingCurrencies: { currency: 'silver' | 'gold'; amount: number; node: Node }[] = [];
    private infoLabel!: Label;
    private silverValueLabel!: Label;
    private goldValueLabel!: Label;
    private gateHpLabel: Label | null = null;
    private silverSlotNode: Node | null = null;
    private goldSlotNode: Node | null = null;
    private silverIconNode: Node | null = null;
    private goldIconNode: Node | null = null;
    private topHudLayoutNode: Node | null = null;
    private bottomDockLayoutNode: Node | null = null;
    private footDustParticles: FootDustParticle[] = [];
    private readonly unitFrameCache = new Map<SpriteFrame, SpriteFrame>();
    private silverTargetPos = new Vec3(-26, 510, 0);
    private goldTargetPos = new Vec3(180, 510, 0);
    private progressBar!: Node;
    private alertLabel!: Label;
    private gateBar!: Node;
    private upgradeLabel!: Label;
    private upgradeButton: UIButtonHandle | null = null;
    private weaponLabel!: Label;
    private weaponButton: UIButtonHandle | null = null;
    private skillLabels: Label[] = [];
    private skillButtons: UIButtonHandle[] = [];
    private skillCooldownBars: Node[] = [];
    private skillIconNodes: Node[] = [];
    private resultNode!: Node;
    private resultTitle!: Label;
    private resultDetail!: Label;
    private resultNextButton!: Node;
    private resultNextBtnHandle: UIButtonHandle | null = null;
    private resultNextLabel!: Label;
    private soldierButtonLabels: Partial<Record<SoldierType, Label>> = {};
    private soldierCostLabels: Partial<Record<SoldierType, Label>> = {};
    private soldierButtons: Partial<Record<SoldierType, UIButtonHandle>> = {};
    private campGoldLabel: Label | null = null;
    private campWeaponLabel: Label | null = null;
    private campWeaponIconNode: Node | null = null;
    private campBladeButton: UIButtonHandle | null = null;
    private campSlotLabels: Label[] = [];
    private campSlotButtons: UIButtonHandle[] = [];
    private campSlotIconNodes: Node[] = [];
    private campUpgradeLabels: Partial<Record<PermanentUpgrade, Label>> = {};
    private campUpgradeButtons: Partial<Record<PermanentUpgrade, UIButtonHandle>> = {};
    private campSkillLabels: Partial<Record<SkillType, Label>> = {};
    private campSkillButtons: Partial<Record<SkillType, UIButtonHandle>> = {};
    private campSkillIconNodes: Partial<Record<SkillType, Node>> = {};
    private weaponIconNode: Node | null = null;
    private labelBaseColors = new WeakMap<Label, Color>();
    private shakeTimer = 0;
    private stagePage = 0;
    private sound = new RetroSound();

    onLoad() {
        try {
            this.loadPersistentSave();
            this.currentStage = this.save.selectedStage;
            this.weapon = this.save.equippedWeapon;
            this.skillLoadout = [this.save.skillLoadout[0], this.save.skillLoadout[1]];
            this.setLayerRecursively(this.node);
            view.on('canvas-resize', this.applyViewportFit, this);
        } catch (e) {
            console.error(e);
        }
    }

    onDestroy() {
        view.off('canvas-resize', this.applyViewportFit, this);
        for (const [source, processed] of this.unitFrameCache) {
            if (source === processed) continue;
            const texture = processed.texture;
            const image = texture instanceof Texture2D ? texture.image : null;
            processed.destroy();
            if (texture instanceof Texture2D) texture.destroy();
            image?.destroy();
        }
        this.unitFrameCache.clear();
    }

    private applyViewportFit() {
        if (!this.gameRoot?.isValid) return;
        try {
            const vis = view.getVisibleSize();
            let scale = 1;
            if (vis && vis.width > 0 && vis.height > 0) {
                scale = Math.min(1, vis.width / 720, vis.height / 1280);
                this.gameRoot.setScale(scale, scale, 1);
            }
            const topWidget = this.topHudLayoutNode?.getComponent(Widget);
            if (topWidget) {
                topWidget.top = 95 / scale;
                topWidget.updateAlignment();
            }
            const bottomWidget = this.bottomDockLayoutNode?.getComponent(Widget);
            if (bottomWidget) {
                bottomWidget.bottom = 35 / scale;
                bottomWidget.updateAlignment();
            }
            this.updateHudCurrencyTargets();
        } catch {
            // 非浏览器视口环境安全忽略
        }
    }

    private updateHudCurrencyTargets() {
        if (this.silverSlotNode && this.silverIconNode) {
            const layout = this.silverSlotNode.parent;
            this.silverTargetPos = new Vec3(
                this.silverSlotNode.position.x + this.silverIconNode.position.x,
                (layout?.position.y ?? 0) + this.silverSlotNode.position.y + this.silverIconNode.position.y,
                0
            );
        }
        if (this.goldSlotNode && this.goldIconNode) {
            const layout = this.goldSlotNode.parent;
            this.goldTargetPos = new Vec3(
                this.goldSlotNode.position.x + this.goldIconNode.position.x,
                (layout?.position.y ?? 0) + this.goldSlotNode.position.y + this.goldIconNode.position.y,
                0
            );
        }
    }

    private loadPersistentSave() {
        try {
            const raw = sys.localStorage.getItem(this.SAVE_KEY);
            if (!raw) return;
            const parsed = JSON.parse(raw) as Partial<SaveData>;
            this.save.gold = this.nonNegativeInteger(parsed.gold, 0);
            this.save.maxCompletedStage = Math.min(30, this.nonNegativeInteger(parsed.maxCompletedStage, 0));
            this.save.selectedStage = Math.max(1, Math.min(30, this.nonNegativeInteger(parsed.selectedStage, 1)));
            this.save.highestEndlessWave = this.nonNegativeInteger(parsed.highestEndlessWave, 0);
            this.save.bladeUnlocked = parsed.bladeUnlocked === true;
            this.save.equippedWeapon = parsed.equippedWeapon === 'blade' && this.save.bladeUnlocked ? 'blade' : 'shotgun';
            this.save.healthLevel = Math.min(10, this.nonNegativeInteger(parsed.healthLevel, 0));
            this.save.attackLevel = Math.min(10, this.nonNegativeInteger(parsed.attackLevel, 0));
            this.save.weaponLevel = Math.min(10, this.nonNegativeInteger(parsed.weaponLevel, 0));
            this.save.skillPowerLevel = Math.min(10, this.nonNegativeInteger(parsed.skillPowerLevel, 0));
            const slots = Array.isArray(parsed.skillLoadout) ? parsed.skillLoadout : [];
            const firstSkill = slots[0];
            const secondSkill = slots[1];
            this.save.skillLoadout = [
                this.isSkillType(firstSkill) && this.isSkillUnlocked(firstSkill) ? firstSkill : 'shotgunBlast',
                this.isSkillType(secondSkill) && this.isSkillUnlocked(secondSkill) && secondSkill !== firstSkill ? secondSkill : null
            ];
        } catch (e) {
            console.error('读取营地存档失败，使用默认存档。', e);
        }
    }

    private savePersistentData() {
        try {
            sys.localStorage.setItem(this.SAVE_KEY, JSON.stringify(this.save));
        } catch (e) {
            console.error('保存营地进度失败。', e);
        }
    }

    private nonNegativeInteger(value: unknown, fallback: number): number {
        if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
        return Math.max(0, Math.floor(value));
    }

    private isSkillType(value: unknown): value is SkillType {
        return value === 'shotgunBlast' || value === 'arrowRain' || value === 'iceRing' ||
            value === 'kingHorn' || value === 'firewave' || value === 'inferno';
    }

    private isSkillUnlocked(skill: SkillType): boolean {
        if (skill === 'shotgunBlast') return true;
        if (skill === 'arrowRain') return this.save.maxCompletedStage >= 4;
        if (skill === 'iceRing') return this.save.maxCompletedStage >= 12;
        if (skill === 'kingHorn') return this.save.maxCompletedStage >= 22;
        return this.save.bladeUnlocked;
    }

    private isSoldierUnlocked(type: SoldierType): boolean {
        return this.save.maxCompletedStage >= this.SOLDIER_UNLOCK_STAGE[type];
    }

    start() {
        try {
            this.initGame();
        } catch (e) {
            console.error(e);
        }
    }

    private initGame() {
        this.unscheduleAllCallbacks();
        if (this.gameRoot?.isValid) {
            Tween.stopAllByTarget(this.gameRoot);
            this.gameRoot.destroy();
        }

        this.silver = 15;
        this.gateHp = this.gateMaxHp;
        this.gateBufferHp = this.gateMaxHp;
        this.isGameOver = false;
        this.wave = 0;
        this.waveTimer = 1.8;
        this.spawnTimer = 0;
        this.waveRemaining = 0;
        this.waveSpawnTotal = 0;
        this.waveActive = false;
        this.bossWave = false;
        this.modalOpen = false;
        this.modalNode = null;
        this.activeSkillSlot = 0;
        this.weapon = this.save.equippedWeapon === 'blade' && this.save.bladeUnlocked ? 'blade' : 'shotgun';
        this.heroCombatStance = 'ranged';
        this.skillLoadout = [this.save.skillLoadout[0], this.save.skillLoadout[1]];
        this.skillCooldowns = { shotgunBlast: 0, arrowRain: 0, iceRing: 0, kingHorn: 0, firewave: 0, inferno: 0 };
        this.hornTimer = 0;
        this.uiTimer = 0;
        this.shakeTimer = 0;
        this.enemies = [];
        this.soldiers = [];
        this.projectiles = [];
        this.silverDrops = [];
        this.pendingFlyingCurrencies = [];
        this.footDustParticles = [];
        this.soldierButtonLabels = {};
        this.soldierCostLabels = {};
        this.soldierButtons = {};
        this.upgradeButton = null;
        this.weaponButton = null;
        this.skillButtons = [];
        this.skillCooldownBars = [];
        this.resultNextBtnHandle = null;
        this.campGoldLabel = null;
        this.campWeaponLabel = null;
        this.campWeaponIconNode = null;
        this.campBladeButton = null;
        this.campSlotLabels = [];
        this.campSlotButtons = [];
        this.campSlotIconNodes = [];
        this.campUpgradeLabels = {};
        this.campUpgradeButtons = {};
        this.campSkillLabels = {};
        this.campSkillButtons = {};
        this.campSkillIconNodes = {};
        this.weaponIconNode = null;
        this.skillIconNodes = [];
        this.topHudLayoutNode = null;
        this.bottomDockLayoutNode = null;
        this.gateHpLabel = null;
        this.silverSlotNode = null;
        this.goldSlotNode = null;
        this.silverIconNode = null;
        this.goldIconNode = null;

        const gameRoot = new Node('GameRoot');
        this.gameRoot = gameRoot;
        gameRoot.addComponent(UITransform).setContentSize(720, 1280);
        this.node.addChild(gameRoot);
        this.applyViewportFit();
        this.setLayerRecursively(this.node);

        this.world = this.createNode(gameRoot, 'BattleWorld');
        this.world.addComponent(UITransform).setContentSize(720, 1280);
        this.drawBattlefield();
        this.createHero();
        this.createTouchLayer();
        this.createUI();
        this.applyViewportFit();
        this.setLayerRecursively(this.node);
        this.refreshUI();
    }

    private drawBattlefield() {
        const background = this.createNode(this.world, 'Background');
        const bgGraphics = background.addComponent(Graphics);
        bgGraphics.fillColor = new Color(18, 22, 24);
        bgGraphics.rect(-360, -640, 720, 1280);
        bgGraphics.fill();
        bgGraphics.fillColor = new Color(28, 36, 36);
        bgGraphics.circle(-225, 345, 220);
        bgGraphics.fill();
        bgGraphics.fillColor = new Color(33, 41, 39);
        bgGraphics.circle(180, 365, 275);
        bgGraphics.fill();
        bgGraphics.fillColor = new Color(14, 11, 10, 165);
        bgGraphics.rect(-360, 540, 720, 100);
        bgGraphics.fill();

        if (this.bgSprite) {
            const imageNode = this.createNode(this.world, 'BackgroundImage');
            imageNode.addComponent(UITransform).setContentSize(720, 1280);
            const sprite = imageNode.addComponent(Sprite);
            sprite.sizeMode = Sprite.SizeMode.CUSTOM;
            sprite.spriteFrame = this.bgSprite;
            imageNode.setSiblingIndex(0);
        }

        const grass = this.createNode(this.world, 'GrassAndRoad');
        const g = grass.addComponent(Graphics);
        g.fillColor = new Color(40, 62, 42);
        g.rect(-360, -75, 720, 345);
        g.fill();
        g.fillColor = new Color(62, 82, 50);
        g.rect(-360, -75, 720, 15);
        g.rect(-360, 255, 720, 15);
        g.fill();
        g.fillColor = new Color(76, 63, 49);
        g.rect(-360, -35, 720, 260);
        g.fill();
        g.fillColor = new Color(102, 84, 62);
        g.rect(-360, -28, 720, 7);
        g.rect(-360, 218, 720, 7);
        g.fill();
        g.fillColor = new Color(122, 101, 74, 140);
        for (let x = -270; x <= 300; x += 95) {
            g.ellipse(x, 15 + (x % 3) * 7, 24, 5);
            g.fill();
            g.ellipse(x + 36, 144 - (x % 2) * 10, 15, 4);
            g.fill();
        }
        g.fillColor = new Color(34, 54, 36);
        for (let x = -345; x <= 345; x += 42) {
            g.moveTo(x, 260);
            g.lineTo(x + 8, 278);
            g.lineTo(x + 17, 260);
            g.fill();
            g.moveTo(x + 15, -80);
            g.lineTo(x + 23, -98);
            g.lineTo(x + 31, -80);
            g.fill();
        }

        const gate = this.createNode(this.world, 'HelmsDeepGate', this.GATE_X, 95);
        if (this.wallSprite) {
            gate.addComponent(UITransform).setContentSize(100, 400);
            const sprite = gate.addComponent(Sprite);
            sprite.sizeMode = Sprite.SizeMode.CUSTOM;
            if (this.wallSprite.borderTop || this.wallSprite.borderBottom || this.wallSprite.borderLeft || this.wallSprite.borderRight) {
                sprite.type = Sprite.Type.SLICED;
            }
            sprite.spriteFrame = this.wallSprite;
        } else {
            this.drawGateFallback(gate);
        }
    }

    private drawGateFallback(gate: Node) {
        const g = gate.addComponent(Graphics);
        g.fillColor = new Color(73, 72, 69);
        g.rect(-48, -215, 96, 430);
        g.fill();
        g.fillColor = new Color(103, 100, 91);
        g.rect(-42, -205, 84, 405);
        g.fill();
        g.fillColor = new Color(40, 43, 43);
        g.rect(-23, -205, 46, 155);
        g.fill();
        g.fillColor = new Color(157, 125, 77);
        g.rect(-26, -53, 52, 8);
        g.fill();
        g.strokeColor = new Color(193, 169, 116);
        g.lineWidth = 3;
        g.rect(-48, -215, 96, 430);
        g.stroke();
        for (let y = -180; y <= 180; y += 42) {
            g.strokeColor = new Color(145, 137, 120);
            g.lineWidth = 1.5;
            g.moveTo(-42, y);
            g.lineTo(42, y);
            g.stroke();
        }
        for (let x = -28; x <= 28; x += 28) {
            g.fillColor = new Color(182, 146, 88);
            g.rect(x - 3, -48, 6, 150);
            g.fill();
        }
    }

    private createHero() {
        const node = this.createNode(this.world, 'Hero', this.HERO_MIN_X, this.LANE_Y);
        const body = this.createNode(node, 'HeroBody');
        this.createNode(body, 'HeroAura').addComponent(Graphics);
        const spriteNode = this.createNode(body, 'HeroSprite', 0, -24);
        const spriteTrans = spriteNode.addComponent(UITransform);
        spriteTrans.setContentSize(76, 76);
        spriteTrans.setAnchorPoint(0.5, 0);
        const sprite = spriteNode.addComponent(Sprite);
        sprite.sizeMode = Sprite.SizeMode.CUSTOM;
        this.createNode(body, 'HeroVector').addComponent(Graphics);
        const baseHp = 180 + this.save.healthLevel * 22;
        this.hero = {
            x: this.HERO_MIN_X,
            targetX: this.HERO_MIN_X,
            hp: baseHp,
            maxHp: baseHp,
            bufferHp: baseHp,
            level: 1,
            attackCd: 0.2,
            hurtCd: 0,
            reviveTimer: 0,
            combo: -1,
            facingRight: true,
            node,
            body,
            hpBar: this.createNode(node, 'HeroHpBar', 0, 58),
            tag: this.createLabel(node, '英雄 Lv.1', 0, -43, 15, THEME.HIGHLIGHT_GOLD),
            anim: this.createUnitAnim(body, 24, this.WALK_PROFILES.hero, -24)
        };
        this.drawHero();
    }

    private getHeroFrame(): SpriteFrame | null {
        if (this.weapon === 'blade') return this.heroFlameSwordSprite || this.heroSprite;
        return this.heroSprite;
    }

    private isCanvasImageSource(
        source: ImageAsset['data']
    ): source is HTMLCanvasElement | HTMLImageElement | ImageBitmap {
        if (!source) return false;
        if (typeof HTMLCanvasElement !== 'undefined' && source instanceof HTMLCanvasElement) return true;
        if (typeof HTMLImageElement !== 'undefined' && source instanceof HTMLImageElement) return true;
        return typeof ImageBitmap !== 'undefined' && source instanceof ImageBitmap;
    }

    private getCleanUnitFrame(frame: SpriteFrame): SpriteFrame {
        const cached = this.unitFrameCache.get(frame);
        if (cached) return cached;

        const texture = frame.texture;
        if (!(texture instanceof Texture2D) || typeof document === 'undefined') return frame;
        const image = texture.image;
        const source = image?.data;
        if (!image || image.isCompressed || !this.isCanvasImageSource(source)) return frame;

        const { width, height } = image;
        const rect = frame.rect;
        if (
            width <= 0 ||
            height <= 0 ||
            Math.abs(rect.x) > 0.5 ||
            Math.abs(rect.y) > 0.5 ||
            Math.abs(rect.width - width) > 0.5 ||
            Math.abs(rect.height - height) > 0.5
        ) return frame;

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext('2d');
        if (!context) return frame;
        context.drawImage(source, 0, 0, width, height);
        const imageData = context.getImageData(0, 0, width, height);
        const pixels = imageData.data;
        const pixelCount = width * height;
        let hasScreenSeed = false;
        for (let pixel = 0; pixel < pixelCount; pixel++) {
            const i = pixel * 4;
            const red = pixels[i];
            const green = pixels[i + 1];
            const blue = pixels[i + 2];
            if (
                pixels[i + 3] > 0 &&
                green >= this.CHROMA_KEY_SEED_GREEN &&
                red <= this.CHROMA_KEY_SEED_MAX_RED &&
                blue <= this.CHROMA_KEY_SEED_MAX_BLUE &&
                green - Math.max(red, blue) >= this.CHROMA_KEY_SEED_MIN_DOMINANCE
            ) {
                hasScreenSeed = true;
                break;
            }
        }
        if (!hasScreenSeed) {
            this.unitFrameCache.set(frame, frame);
            return frame;
        }

        const isKeyCandidate = (pixel: number) => {
            const i = pixel * 4;
            const red = pixels[i];
            const green = pixels[i + 1];
            const blue = pixels[i + 2];
            return pixels[i + 3] > 0 &&
                green >= this.CHROMA_KEY_START_GREEN &&
                red <= this.CHROMA_KEY_MAX_RED &&
                blue <= this.CHROMA_KEY_MAX_BLUE &&
                green - Math.max(red, blue) >= this.CHROMA_KEY_START_DOMINANCE;
        };
        const keyMask = new Uint8Array(pixelCount);
        const queue = new Int32Array(pixelCount);
        let queueEnd = 0;
        const enqueue = (pixel: number) => {
            if (keyMask[pixel] || !isKeyCandidate(pixel)) return;
            keyMask[pixel] = 1;
            queue[queueEnd++] = pixel;
        };

        for (let x = 0; x < width; x++) {
            enqueue(x);
            enqueue((height - 1) * width + x);
        }
        for (let y = 0; y < height; y++) {
            enqueue(y * width);
            enqueue(y * width + width - 1);
        }
        for (let queueIndex = 0; queueIndex < queueEnd; queueIndex++) {
            const pixel = queue[queueIndex];
            const x = pixel % width;
            const y = Math.floor(pixel / width);
            if (x > 0) enqueue(pixel - 1);
            if (x + 1 < width) enqueue(pixel + 1);
            if (y > 0) enqueue(pixel - width);
            if (y + 1 < height) enqueue(pixel + width);
        }
        if (queueEnd === 0) {
            this.unitFrameCache.set(frame, frame);
            return frame;
        }

        let changed = false;
        for (let queueIndex = 0; queueIndex < queueEnd; queueIndex++) {
            const pixel = queue[queueIndex];
            const i = pixel * 4;
            const red = pixels[i];
            const green = pixels[i + 1];
            const blue = pixels[i + 2];
            const baseGreen = Math.max(red, blue);
            const screenCoverage = Math.min(1, (green - baseGreen) / Math.max(1, 255 - baseGreen));
            const keyStrength = Math.max(0, Math.min(1, (screenCoverage - 0.08) / 0.82));
            pixels[i + 1] = Math.max(
                baseGreen,
                Math.round(green - (green - baseGreen) * this.CHROMA_SPILL_REDUCTION)
            );
            pixels[i + 3] = Math.round(pixels[i + 3] * (1 - keyStrength));
            if (pixels[i + 3] === 0) {
                pixels[i] = 0;
                pixels[i + 1] = 0;
                pixels[i + 2] = 0;
            }
            changed = true;
        }

        for (let pixel = 0; pixel < pixelCount; pixel++) {
            if (keyMask[pixel]) continue;
            const x = pixel % width;
            const y = Math.floor(pixel / width);
            const touchesKey = (x > 0 && keyMask[pixel - 1]) ||
                (x + 1 < width && keyMask[pixel + 1]) ||
                (y > 0 && keyMask[pixel - width]) ||
                (y + 1 < height && keyMask[pixel + width]);
            if (!touchesKey) continue;

            const i = pixel * 4;
            if (pixels[i + 3] === 0) continue;
            const baseGreen = Math.max(pixels[i], pixels[i + 2]);
            if (pixels[i + 1] - baseGreen < this.CHROMA_KEY_START_DOMINANCE) continue;
            pixels[i + 1] = Math.round(
                pixels[i + 1] - (pixels[i + 1] - baseGreen) * this.CHROMA_SPILL_REDUCTION
            );
            changed = true;
        }

        if (!changed) return frame;
        context.putImageData(imageData, 0, 0);
        const cleanFrame = SpriteFrame.createWithImage(canvas);
        this.unitFrameCache.set(frame, cleanFrame);
        return cleanFrame;
    }

    private drawHero() {
        const auraNode = this.hero.body.getChildByName('HeroAura');
        const auraG = auraNode?.getComponent(Graphics);
        if (auraG) {
            auraG.clear();
            auraG.strokeColor = new Color(255, 217, 103, this.hero.reviveTimer > 0 ? 75 : 200);
            auraG.lineWidth = 3;
            auraG.circle(0, -9, 25);
            auraG.stroke();
        }

        const spriteNode = this.hero.body.getChildByName('HeroSprite');
        const vectorNode = this.hero.body.getChildByName('HeroVector');
        const frame = this.getHeroFrame();
        if (frame && spriteNode) {
            spriteNode.active = true;
            const sprite = spriteNode.getComponent(Sprite)!;
            sprite.spriteFrame = this.getCleanUnitFrame(frame);
            const displayScale = this.UNIT_DISPLAY_SCALES[this.weapon === 'blade' ? 'heroBlade' : 'hero'];
            spriteNode.setScale(displayScale, displayScale, 1);
            sprite.color = new Color(255, 255, 255, this.hero.reviveTimer > 0 ? 110 : 255);
            if (vectorNode) vectorNode.active = false;
        } else {
            if (spriteNode) spriteNode.active = false;
            if (vectorNode) {
                vectorNode.active = true;
                const displayScale = this.UNIT_DISPLAY_SCALES[this.weapon === 'blade' ? 'heroBlade' : 'hero'];
                vectorNode.setScale(displayScale, displayScale, 1);
                const g = vectorNode.getComponent(Graphics)!;
                g.clear();
                g.fillColor = new Color(51, 148, 79, this.hero.reviveTimer > 0 ? 110 : 255);
                g.circle(0, 0, 17);
                g.fill();
                g.fillColor = new Color(236, 196, 151, this.hero.reviveTimer > 0 ? 110 : 255);
                g.circle(2, 17, 9);
                g.fill();
                g.fillColor = new Color(36, 89, 54, this.hero.reviveTimer > 0 ? 110 : 255);
                g.circle(1, 21, 9);
                g.fill();
                g.strokeColor = this.weapon === 'blade' ? new Color(255, 147, 54) : new Color(232, 198, 129);
                g.lineWidth = this.weapon === 'blade' ? 5 : 3;
                if (this.weapon === 'blade') {
                    g.moveTo(12, 0);
                    g.lineTo(28, 23);
                } else {
                    g.arc(16, 1, 12, -1.05, 1.05, false);
                }
                g.stroke();
            }
        }
        this.drawHeroHp();
    }

    private drawHeroHp() {
        this.drawBufferedBar(
            this.hero.hpBar,
            66,
            9,
            this.hero.hp,
            this.hero.bufferHp,
            this.hero.maxHp,
            this.hero.hp / Math.max(1, this.hero.maxHp) > 0.35 ? THEME.ALLY_GREEN : THEME.ENEMY_RED,
            THEME.HIGHLIGHT_GOLD
        );
        this.hero.tag.string = this.hero.reviveTimer > 0
            ? `倒地复活 ${Math.ceil(this.hero.reviveTimer)}s`
            : `英雄 Lv.${this.hero.level}`;
    }

    private createTouchLayer() {
        const touch = this.createNode(this.world, 'BattlefieldTouch');
        touch.addComponent(UITransform).setContentSize(720, 1280);
        touch.on(Node.EventType.TOUCH_END, (event: EventTouch) => this.onBattlefieldTouch(event));
    }

    private drawCurrencyGlyph(parent: Node, x: number, y: number, currency: 'silver' | 'gold', scale = 1) {
        const node = this.createNode(parent, currency === 'silver' ? 'SilverGlyph' : 'GoldGlyph', x, y);
        node.setScale(scale, scale, 1);
        const g = node.addComponent(Graphics);
        if (currency === 'silver') {
            g.fillColor = new Color(99, 179, 237, 50);
            g.circle(0, 0, 12);
            g.fill();
            this.fillIconPolygon(g, THEME.SILVER_BLUE, [[-8, -2], [-4, 6], [4, 6], [8, -2], [5, -7], [-5, -7]]);
            this.strokeIconPath(g, new Color(220, 245, 255), 1.4, [[-8, -2], [-4, 6], [4, 6], [8, -2], [5, -7], [-5, -7], [-8, -2]]);
        } else {
            g.fillColor = new Color(236, 201, 75, 50);
            g.circle(0, 0, 12);
            g.fill();
            g.fillColor = THEME.GOLD_AMBER;
            g.circle(0, 0, 8);
            g.fill();
            g.strokeColor = THEME.HIGHLIGHT_GOLD;
            g.lineWidth = 1.6;
            g.circle(0, 0, 8);
            g.stroke();
        }
        return node;
    }

    private createUI() {
        const topHudLayout = this.createNode(this.gameRoot!, 'TopHudLayout');
        topHudLayout.addComponent(UITransform).setContentSize(720, 280);
        const topWidget = topHudLayout.addComponent(Widget);
        topWidget.isAlignTop = true;
        topWidget.top = 95;
        topWidget.isAlignHorizontalCenter = true;
        topWidget.horizontalCenter = 0;
        this.topHudLayoutNode = topHudLayout;

        const gateHudPanel = this.createPanel(topHudLayout, 'GateHudPanel', -206, 105, 274, 58, false, false);
        const gateNameLabel = this.createLabel(gateHudPanel, '圣盔谷城门', -56, 11, 15, THEME.HIGHLIGHT_GOLD);
        const gateNameTf = gateNameLabel.node.getComponent(UITransform)!;
        gateNameTf.setContentSize(136, 40);
        gateNameTf.setAnchorPoint(0.5, 0.5);
        gateNameLabel.verticalAlign = Label.VerticalAlign.CENTER;
        gateNameLabel.enableWrapText = false;

        this.gateHpLabel = this.createLabel(gateHudPanel, `${this.gateHp}/${this.gateMaxHp}`, 76, 11, 15, THEME.TEXT_WARM_WHITE);
        const gateHpTf = this.gateHpLabel.node.getComponent(UITransform)!;
        gateHpTf.setContentSize(104, 40);
        gateHpTf.setAnchorPoint(0.5, 0.5);
        this.gateHpLabel.verticalAlign = Label.VerticalAlign.CENTER;
        this.gateHpLabel.enableWrapText = false;

        this.gateBar = this.createNode(gateHudPanel, 'GateHealthBar', 0, -14);
        this.gateBar.addComponent(UITransform).setContentSize(244, 12);
        this.gateBar.addComponent(Graphics);

        const silverSlot = this.createPanel(topHudLayout, 'SilverSlotPanel', 40, 105, 194, 58, false, false);
        this.silverSlotNode = silverSlot;
        this.silverIconNode = this.drawCurrencyGlyph(silverSlot, -66, 0, 'silver', 1.0);
        this.silverValueLabel = this.createLabel(silverSlot, `银锭: ${this.silver}`, 18, 0, 16, THEME.SILVER_BLUE);
        const silverTf = this.silverValueLabel.node.getComponent(UITransform)!;
        silverTf.setContentSize(136, 36);
        silverTf.setAnchorPoint(0.5, 0.5);
        this.silverValueLabel.verticalAlign = Label.VerticalAlign.CENTER;
        this.silverValueLabel.enableWrapText = false;

        const goldSlot = this.createPanel(topHudLayout, 'GoldSlotPanel', 246, 105, 194, 58, false, false);
        this.goldSlotNode = goldSlot;
        this.goldIconNode = this.drawCurrencyGlyph(goldSlot, -66, 0, 'gold', 1.0);
        this.goldValueLabel = this.createLabel(goldSlot, `金币: ${this.save.gold}`, 18, 0, 16, THEME.GOLD_AMBER);
        const goldTf = this.goldValueLabel.node.getComponent(UITransform)!;
        goldTf.setContentSize(136, 36);
        goldTf.setAnchorPoint(0.5, 0.5);
        this.goldValueLabel.verticalAlign = Label.VerticalAlign.CENTER;
        this.goldValueLabel.enableWrapText = false;

        const topPanel = this.createPanel(topHudLayout, 'TopHudPanel', -147, 35, 392, 62, true, false);
        this.infoLabel = this.createLabel(topPanel, '', 0, 12, 15, THEME.TEXT_WARM_WHITE);
        const infoTf = this.infoLabel.node.getComponent(UITransform)!;
        infoTf.setContentSize(368, 40);
        infoTf.setAnchorPoint(0.5, 0.5);
        this.infoLabel.enableWrapText = false;

        this.progressBar = this.createNode(topPanel, 'StageProgress', 0, -15);
        this.progressBar.addComponent(UITransform).setContentSize(356, 12);

        const campBtn = this.createStyledButton(topHudLayout, 'CampButton', 105, 35, 84, 62, () => this.openCamp());
        this.createLabel(campBtn.node, '营地\n军械', 0, 0, 15, THEME.TEXT_WARM_WHITE);

        const stageBtn = this.createStyledButton(topHudLayout, 'StageSelectButton', 203, 35, 84, 62, () => this.openStageSelect());
        this.createLabel(stageBtn.node, '选关\n极限', 0, 0, 15, THEME.TEXT_WARM_WHITE);

        const pauseBtn = this.createStyledButton(topHudLayout, 'PauseButton', 301, 35, 84, 62, () => this.openPauseModal());
        const pauseIcon = this.createNode(pauseBtn.node, 'PauseGlyph', 0, 10);
        const pg = pauseIcon.addComponent(Graphics);
        pg.fillColor = THEME.HIGHLIGHT_GOLD;
        pg.roundRect(-7, -7, 4, 14, 2);
        pg.roundRect(3, -7, 4, 14, 2);
        pg.fill();
        this.createLabel(pauseBtn.node, '暂停', 0, -14, 14, THEME.TEXT_WARM_WHITE);

        this.alertLabel = this.createLabel(topHudLayout, '', 0, -27, 22, THEME.HIGHLIGHT_GOLD);
        this.alertLabel.node.getComponent(UITransform)!.setContentSize(640, 40);

        const bottomDockLayout = this.createNode(this.gameRoot!, 'BottomDockLayout');
        bottomDockLayout.addComponent(UITransform).setContentSize(720, 440);
        const bottomWidget = bottomDockLayout.addComponent(Widget);
        bottomWidget.isAlignBottom = true;
        bottomWidget.bottom = 35;
        bottomWidget.isAlignHorizontalCenter = true;
        bottomWidget.horizontalCenter = 0;
        this.bottomDockLayoutNode = bottomDockLayout;

        this.createPanel(bottomDockLayout, 'BottomDockPanel', 0, -25, 692, 352, true, false);
        this.upgradeButton = this.createStyledButton(
            bottomDockLayout,
            'UpgradeButton',
            -171,
            108,
            326,
            70,
            () => this.upgradeHero(),
            THEME.ALLY_GREEN
        );
        this.upgradeLabel = this.createLabel(this.upgradeButton.node, '', 0, 0, 16, THEME.TEXT_WARM_WHITE);

        const weaponPanel = this.createPanel(bottomDockLayout, 'WeaponStatusPanel', 171, 108, 326, 70, false, false);
        this.weaponButton = null;
        this.weaponIconNode = this.createNode(weaponPanel, 'WeaponStateIcon', -122, 0);
        this.drawWeaponStateIcon(this.weaponIconNode, this.weapon);
        this.weaponLabel = this.createLabel(weaponPanel, '', 22, 0, 15, THEME.TEXT_WARM_WHITE);

        this.skillLabels = [];
        this.skillIconNodes = [];
        this.skillButtons = [];
        this.skillCooldownBars = [];
        for (let slot = 0; slot < 2; slot++) {
            const x = slot === 0 ? -171 : 171;
            const btn = this.createStyledButton(
                bottomDockLayout,
                `SkillButton${slot + 1}`,
                x,
                28,
                326,
                70,
                () => this.castSkill(this.skillLoadout[slot]),
                THEME.SILVER_BLUE
            );
            this.skillButtons.push(btn);
            const icon = this.createNode(btn.node, `SkillSlotIcon${slot + 1}`, -122, 0);
            this.skillIconNodes.push(icon);
            this.skillLabels.push(this.createLabel(btn.node, '', 22, 7, 15, THEME.TEXT_WARM_WHITE));
            const cdBar = this.createNode(btn.node, `SkillCdBar${slot + 1}`, 22, -18);
            cdBar.addComponent(UITransform).setContentSize(190, 8);
            this.skillCooldownBars.push(cdBar);
        }

        this.createSummonButtons(bottomDockLayout);
        this.createLabel(bottomDockLayout, '点击战场任意位置前进或后撤 · 击杀拾取银锭', 0, 173, 14, THEME.TEXT_WARM_GRAY);

        this.resultNode = this.createPanel(this.gameRoot!, 'ResultPanel', 0, 10, 656, 380, true, true);
        this.resultTitle = this.createLabel(this.resultNode, '', 0, 122, 34, THEME.HIGHLIGHT_GOLD);
        this.resultDetail = this.createLabel(this.resultNode, '', 0, 34, 20, THEME.TEXT_WARM_WHITE);
        const replay = this.createStyledButton(this.resultNode, 'ReplayButton', -204, -110, 186, 84, () => this.safeInitGame(), THEME.ALLY_GREEN);
        this.createLabel(replay.node, '重试本关', 0, 0, 18, THEME.TEXT_WARM_WHITE);
        const resultCamp = this.createStyledButton(this.resultNode, 'ResultCampButton', 0, -110, 186, 84, () => this.openCamp(), THEME.BORDER_GOLD);
        this.createLabel(resultCamp.node, '营地 / 武器库', 0, 0, 17, THEME.TEXT_WARM_WHITE);
        this.resultNextBtnHandle = this.createStyledButton(this.resultNode, 'ResultNextButton', 204, -110, 186, 84, () => {
            if (this.endlessMode) this.startEndless();
            else if (this.currentStage >= 30 && this.save.maxCompletedStage >= 30) this.startEndless();
            else this.startCampaign(this.currentStage + 1);
        }, THEME.SILVER_BLUE);
        this.resultNextButton = this.resultNextBtnHandle.node;
        this.resultNextLabel = this.createLabel(this.resultNextButton, '下一关', 0, 0, 18, THEME.TEXT_WARM_WHITE);
        this.resultNode.active = false;
    }

    private safeInitGame() {
        try {
            this.initGame();
        } catch (e) {
            console.error(e);
        }
    }

    private openPauseModal() {
        if (!this.gameRoot || !this.gameRoot.isValid || this.isGameOver) return;
        this.closeModal();
        this.modalOpen = true;
        const overlay = this.createNode(this.gameRoot, 'PauseModalOverlay');
        overlay.addComponent(UITransform).setContentSize(720, 1280);
        const shade = overlay.addComponent(Graphics);
        shade.fillColor = new Color(8, 6, 5, 225);
        shade.rect(-360, -640, 720, 1280);
        shade.fill();
        this.modalNode = overlay;

        const panel = this.createPanel(overlay, 'PausePanel', 0, 0, 560, 480, true, true);
        this.createLabel(panel, '战局暂停', 0, 175, 30, THEME.HIGHLIGHT_GOLD);
        const closeBtn = this.createStyledButton(panel, 'PauseClose', 224, 175, 84, 84, () => this.closeModal(), THEME.ENEMY_RED);
        this.createLabel(closeBtn.node, '关闭', 0, 0, 16, THEME.TEXT_WARM_WHITE);

        const resumeBtn = this.createStyledButton(panel, 'PauseResume', 0, 72, 340, 84, () => this.closeModal(), THEME.ALLY_GREEN);
        this.createLabel(resumeBtn.node, '继续战斗', 0, 0, 20, THEME.TEXT_WARM_WHITE);

        const restartBtn = this.createStyledButton(panel, 'PauseRestart', 0, -28, 340, 84, () => this.safeInitGame(), THEME.GOLD_AMBER);
        this.createLabel(restartBtn.node, '重新开始本关', 0, 0, 19, THEME.TEXT_WARM_WHITE);

        const campBtn = this.createStyledButton(panel, 'PauseCamp', 0, -128, 340, 84, () => this.openCamp(), THEME.BORDER_GOLD);
        this.createLabel(campBtn.node, '营地 / 武器库', 0, 0, 19, THEME.TEXT_WARM_WHITE);
        this.setLayerRecursively(overlay);
    }

    private openCamp() {
        if (!this.gameRoot || !this.gameRoot.isValid) return;
        this.closeModal();
        this.modalOpen = true;
        const overlay = this.createNode(this.gameRoot, 'CampModalOverlay');
        overlay.addComponent(UITransform).setContentSize(720, 1280);
        const shade = overlay.addComponent(Graphics);
        shade.fillColor = new Color(8, 6, 5, 225);
        shade.rect(-360, -640, 720, 1280);
        shade.fill();
        this.modalNode = overlay;

        // 安全区 y: -558 ~ +510，避让顶部 95px 胶囊区与底部 35px 手势区
        const panel = this.createPanel(overlay, 'CampPanel', 0, -24, 684, 1068, true, true);
        this.createLabel(panel, '营地 / 武器库', 0, 480, 30, THEME.HIGHLIGHT_GOLD);
        const close = this.createStyledButton(panel, 'CampClose', 280, 480, 84, 84, () => this.closeModal(), THEME.ENEMY_RED);
        this.createLabel(close.node, '关闭', 0, 0, 16, THEME.TEXT_WARM_WHITE);
        this.campGoldLabel = this.createLabel(panel, '', 0, 424, 20, THEME.GOLD_AMBER);

        this.campBladeButton = this.createStyledButton(panel, 'BladePurchaseButton', 0, 362, 640, 84, () => this.purchaseOrEquipBlade(), THEME.GOLD_AMBER);
        this.campWeaponIconNode = this.createNode(this.campBladeButton.node, 'CampWeaponIcon', -276, 0);
        this.drawWeaponStateIcon(this.campWeaponIconNode, this.save.bladeUnlocked ? this.weapon : 'blade');
        this.campWeaponLabel = this.createLabel(this.campBladeButton.node, '', 22, 0, 17, THEME.TEXT_WARM_WHITE);

        this.createLabel(panel, '永久养成（跨关卡保存）', 0, 298, 18, THEME.HIGHLIGHT_GOLD);
        this.campUpgradeLabels = {};
        this.campUpgradeButtons = {};
        const upgrades: { type: PermanentUpgrade; x: number; y: number; title: string }[] = [
            { type: 'health', x: -164, y: 232, title: '英雄基础生命' },
            { type: 'attack', x: 164, y: 232, title: '英雄基础攻击' },
            { type: 'weapon', x: -164, y: 134, title: '当前武器等级' },
            { type: 'skill', x: 164, y: 134, title: '技能威力' }
        ];
        for (const upgrade of upgrades) {
            const btn = this.createStyledButton(panel, `Permanent_${upgrade.type}`, upgrade.x, upgrade.y, 312, 84, () => this.buyPermanentUpgrade(upgrade.type), THEME.ALLY_GREEN);
            const label = this.createLabel(btn.node, '', 0, 0, 16, THEME.TEXT_WARM_WHITE);
            this.campUpgradeLabels[upgrade.type] = label;
            this.campUpgradeButtons[upgrade.type] = btn;
        }

        this.createLabel(panel, '技能装配：先选槽位，再点已解锁技能', 0, 68, 17, THEME.HIGHLIGHT_GOLD);
        this.campSlotLabels = [];
        this.campSlotButtons = [];
        this.campSlotIconNodes = [];
        for (let slot = 0; slot < 2; slot++) {
            const btn = this.createStyledButton(panel, `EquipSlot${slot + 1}`, slot === 0 ? -164 : 164, 4, 312, 84, () => {
                this.activeSkillSlot = slot as SkillSlot;
                this.refreshCampUI();
            }, THEME.SILVER_BLUE);
            this.campSlotButtons.push(btn);
            const icon = this.createNode(btn.node, `EquippedSkillIcon${slot + 1}`, -118, 0);
            this.campSlotIconNodes.push(icon);
            this.campSlotLabels.push(this.createLabel(btn.node, '', 24, 0, 15, THEME.TEXT_WARM_WHITE));
        }

        this.campSkillLabels = {};
        this.campSkillButtons = {};
        this.campSkillIconNodes = {};
        const skillTypes: SkillType[] = ['shotgunBlast', 'arrowRain', 'iceRing', 'kingHorn', 'firewave', 'inferno'];
        skillTypes.forEach((skill, index) => {
            const x = index % 2 === 0 ? -164 : 164;
            const y = -96 - Math.floor(index / 2) * 98;
            const btn = this.createStyledButton(panel, `SkillChoice_${skill}`, x, y, 312, 84, () => this.equipSkill(skill), THEME.SILVER_BLUE);
            const icon = this.createNode(btn.node, `CampSkillIcon_${skill}`, -118, 0);
            this.campSkillIconNodes[skill] = icon;
            this.campSkillLabels[skill] = this.createLabel(btn.node, '', 24, 0, 14, THEME.TEXT_WARM_WHITE);
            this.campSkillButtons[skill] = btn;
        });

        const test = this.createStyledButton(panel, 'TestUnlockButton', 164, -424, 312, 84, () => this.unlockTestContent(), THEME.GOLD_AMBER);
        this.createLabel(test.node, '测试 +2000 金币 / 全解锁', 0, 0, 16, THEME.TEXT_WARM_WHITE);
        this.createLabel(panel, '提示：金币、解锁、装备与\n升级会写入本机存档', -164, -424, 14, THEME.TEXT_WARM_GRAY);
        this.setLayerRecursively(overlay);
        this.refreshCampUI();
    }

    private refreshCampUI() {
        if (!this.modalNode || !this.modalNode.isValid) return;
        if (this.campGoldLabel) this.campGoldLabel.string = `局外金币：${this.save.gold}`;
        if (this.campWeaponLabel) {
            this.campWeaponLabel.string = this.save.bladeUnlocked
                ? (this.save.equippedWeapon === 'blade' ? '已解锁 · 装备中：烈焰大刀（点击切换）' : '已解锁 · 当前散弹枪（点击装备大刀）')
                : '购买烈焰大刀　500 金币（解锁专属技能）';
        }
        if (this.campBladeButton) {
            const bladeState: ButtonState = this.save.bladeUnlocked
                ? (this.save.equippedWeapon === 'blade' ? 'selected' : 'normal')
                : (this.save.gold >= 500 ? 'available' : 'disabled');
            this.setButtonState(this.campBladeButton, bladeState);
        }
        if (this.campWeaponIconNode) {
            this.drawWeaponStateIcon(this.campWeaponIconNode, this.save.bladeUnlocked ? this.weapon : 'blade');
        }
        const upgradeTitles: Record<PermanentUpgrade, string> = {
            health: `基础生命 Lv.${this.save.healthLevel}`,
            attack: `基础攻击 Lv.${this.save.attackLevel}`,
            weapon: `武器等级 Lv.${this.save.weaponLevel}`,
            skill: `技能威力 Lv.${this.save.skillPowerLevel}`
        };
        for (const type of ['health', 'attack', 'weapon', 'skill'] as PermanentUpgrade[]) {
            const label = this.campUpgradeLabels[type];
            const btn = this.campUpgradeButtons[type];
            if (!label) continue;
            const level = this.getUpgradeLevel(type);
            const max = this.getUpgradeMaxLevel(type);
            const cost = this.getUpgradeCost(type);
            label.string = level >= max
                ? `${upgradeTitles[type]}\n已满级`
                : `${upgradeTitles[type]}\n升级 ${cost} 金`;
            if (btn) {
                this.setButtonState(btn, level >= max ? 'selected' : (this.save.gold >= cost ? 'available' : 'disabled'));
            }
        }
        for (let slot = 0; slot < 2; slot++) {
            const equipped = this.save.skillLoadout[slot];
            const name = equipped ? this.SKILL_NAMES[equipped] : '空槽';
            const prefix = this.activeSkillSlot === slot ? '▶ ' : '';
            if (this.campSlotLabels[slot]) this.campSlotLabels[slot].string = `${prefix}槽位 ${slot + 1}\n${name}`;
            if (this.campSlotButtons[slot]) {
                this.setButtonState(this.campSlotButtons[slot], this.activeSkillSlot === slot ? 'selected' : 'normal');
            }
            const iconNode = this.campSlotIconNodes[slot];
            if (iconNode) {
                if (equipped) this.drawSkillIcon(iconNode, equipped, 36);
                else this.drawEmptySkillIcon(iconNode, 36);
            }
        }
        for (const skill of Object.keys(this.campSkillLabels) as SkillType[]) {
            const label = this.campSkillLabels[skill];
            const btn = this.campSkillButtons[skill];
            if (!label) continue;
            const iconNode = this.campSkillIconNodes[skill];
            if (iconNode) this.drawSkillIcon(iconNode, skill, 36);
            const unlocked = this.isSkillUnlocked(skill);
            const equippedHere = this.save.skillLoadout[0] === skill || this.save.skillLoadout[1] === skill;
            if (unlocked) {
                label.string = `${this.SKILL_NAMES[skill]}\n冷却 ${this.SKILL_COOLDOWNS[skill]}s`;
            } else {
                label.string = `${this.SKILL_NAMES[skill]}\n${this.skillUnlockDescription(skill)}`;
            }
            if (btn) {
                this.setButtonState(btn, !unlocked ? 'disabled' : (equippedHere ? 'selected' : 'normal'));
            }
        }
    }

    private purchaseOrEquipBlade() {
        if (!this.save.bladeUnlocked) {
            if (this.save.gold < 500) {
                this.showMessage('需要 500 局外金币购买烈焰大刀', new Color(255, 139, 91));
                return;
            }
            this.save.gold -= 500;
            this.save.bladeUnlocked = true;
            this.save.equippedWeapon = 'blade';
        } else {
            this.save.equippedWeapon = this.save.equippedWeapon === 'blade' ? 'shotgun' : 'blade';
        }
        this.weapon = this.save.equippedWeapon;
        this.drawHero();
        this.savePersistentData();
        this.refreshCampUI();
        this.refreshUI();
    }

    private getUpgradeLevel(type: PermanentUpgrade): number {
        if (type === 'health') return this.save.healthLevel;
        if (type === 'attack') return this.save.attackLevel;
        if (type === 'weapon') return this.save.weaponLevel;
        return this.save.skillPowerLevel;
    }

    private getUpgradeMaxLevel(type: PermanentUpgrade): number {
        return type === 'weapon' ? 10 : 10;
    }

    private getUpgradeCost(type: PermanentUpgrade): number {
        const bases: Record<PermanentUpgrade, number> = { health: 100, attack: 130, weapon: 160, skill: 145 };
        return bases[type] + this.getUpgradeLevel(type) * bases[type];
    }

    private buyPermanentUpgrade(type: PermanentUpgrade) {
        const level = this.getUpgradeLevel(type);
        if (level >= this.getUpgradeMaxLevel(type)) return;
        const cost = this.getUpgradeCost(type);
        if (this.save.gold < cost) {
            this.showMessage(`金币不足：需要 ${cost}`, new Color(255, 139, 91));
            return;
        }
        this.save.gold -= cost;
        if (type === 'health') this.save.healthLevel++;
        else if (type === 'attack') this.save.attackLevel++;
        else if (type === 'weapon') this.save.weaponLevel++;
        else this.save.skillPowerLevel++;
        this.savePersistentData();
        if (type === 'health') {
            const oldMax = this.hero.maxHp;
            this.hero.maxHp += 22;
            this.hero.hp += this.hero.maxHp - oldMax;
            this.drawHeroHp();
        }
        this.refreshCampUI();
        this.refreshUI();
    }

    private equipSkill(skill: SkillType) {
        if (!this.isSkillUnlocked(skill)) {
            this.showMessage(this.skillUnlockDescription(skill), new Color(255, 139, 91));
            return;
        }
        const otherSlot = this.activeSkillSlot === 0 ? 1 : 0;
        if (this.save.skillLoadout[otherSlot] === skill) {
            this.showMessage('两个技能槽不能重复装配', new Color(255, 139, 91));
            return;
        }
        this.save.skillLoadout[this.activeSkillSlot] = skill;
        this.skillLoadout = [this.save.skillLoadout[0], this.save.skillLoadout[1]];
        this.savePersistentData();
        this.refreshCampUI();
        this.refreshUI();
    }

    private skillUnlockDescription(skill: SkillType): string {
        if (skill === 'firewave' || skill === 'inferno') return '购买烈焰大刀解锁';
        const required = this.SKILL_UNLOCK_STAGE[skill] || 1;
        return `通关第 ${required} 关解锁`;
    }

    private unlockTestContent() {
        this.save.gold += 2000;
        this.save.maxCompletedStage = 30;
        this.save.selectedStage = 30;
        this.save.bladeUnlocked = true;
        this.save.skillLoadout = ['shotgunBlast', 'arrowRain'];
        this.skillLoadout = [this.save.skillLoadout[0], this.save.skillLoadout[1]];
        this.savePersistentData();
        this.refreshCampUI();
        this.refreshUI();
        this.showMessage('测试内容已解锁：30 关、全部兵种/技能、极限模式', new Color(255, 220, 100));
    }

    private openStageSelect() {
        if (!this.gameRoot || !this.gameRoot.isValid) return;
        this.closeModal();
        this.modalOpen = true;
        const overlay = this.createNode(this.gameRoot, 'StageSelectOverlay');
        overlay.addComponent(UITransform).setContentSize(720, 1280);
        const shade = overlay.addComponent(Graphics);
        shade.fillColor = new Color(8, 6, 5, 225);
        shade.rect(-360, -640, 720, 1280);
        shade.fill();
        this.modalNode = overlay;

        const panel = this.createPanel(overlay, 'StageSelectPanel', 0, -24, 684, 1020, true, true);
        const title = this.createLabel(panel, '', 0, 434, 28, THEME.HIGHLIGHT_GOLD);
        const close = this.createStyledButton(panel, 'StageSelectClose', 280, 434, 84, 84, () => this.closeModal(), THEME.ENEMY_RED);
        this.createLabel(close.node, '关闭', 0, 0, 16, THEME.TEXT_WARM_WHITE);

        for (let index = 0; index < 10; index++) {
            const stage = this.stagePage * 10 + index + 1;
            const column = index % 2;
            const row = Math.floor(index / 2);
            const x = column === 0 ? -164 : 164;
            const y = 330 - row * 98;
            const unlocked = stage <= Math.min(30, this.save.maxCompletedStage + 1);
            const isCurrent = stage === this.currentStage && !this.endlessMode;
            const btn = this.createStyledButton(
                panel,
                `Stage_${stage}`,
                x,
                y,
                312,
                84,
                () => {
                    if (!unlocked) return;
                    this.startCampaign(stage);
                },
                THEME.ALLY_GREEN
            );
            const name = this.createLabel(btn.node, '', 0, 0, 15, THEME.TEXT_WARM_WHITE);
            name.string = unlocked
                ? `${stage}. ${this.STAGE_NAMES[stage - 1]}`
                : `锁定 ${stage}. ${this.STAGE_NAMES[stage - 1]}\n通关第 ${stage - 1} 关解锁`;
            this.setButtonState(btn, !unlocked ? 'disabled' : (isCurrent ? 'selected' : 'normal'));
        }

        const previous = this.createStyledButton(panel, 'PreviousPage', -200, -170, 150, 84, () => {
            this.stagePage = Math.max(0, this.stagePage - 1);
            this.openStageSelect();
        }, THEME.SILVER_BLUE);
        this.createLabel(previous.node, '上一页', 0, 0, 16, THEME.TEXT_WARM_WHITE);
        this.setButtonState(previous, this.stagePage > 0 ? 'normal' : 'disabled');

        const pageLabel = this.createLabel(panel, '', 0, -170, 16, THEME.TEXT_WARM_WHITE);
        const next = this.createStyledButton(panel, 'NextPage', 200, -170, 150, 84, () => {
            this.stagePage = Math.min(2, this.stagePage + 1);
            this.openStageSelect();
        }, THEME.SILVER_BLUE);
        this.createLabel(next.node, '下一页', 0, 0, 16, THEME.TEXT_WARM_WHITE);
        this.setButtonState(next, this.stagePage < 2 ? 'normal' : 'disabled');

        const endlessUnlocked = this.save.maxCompletedStage >= 30;
        const endless = this.createStyledButton(panel, 'EndlessEntry', 0, -278, 420, 84, () => this.startEndless(), THEME.GOLD_AMBER);
        this.createLabel(
            endless.node,
            endlessUnlocked ? `进入极限模式 · 最高 ${this.save.highestEndlessWave} 波` : '通关第 30 关解锁极限模式',
            0,
            0,
            18,
            THEME.TEXT_WARM_WHITE
        );
        this.setButtonState(endless, endlessUnlocked ? 'available' : 'disabled');

        title.string = `战役选关  ${this.stagePage + 1}/3`;
        pageLabel.string = `最高通关：${this.save.maxCompletedStage}/30`;
        this.setLayerRecursively(overlay);
    }

    private closeModal() {
        if (this.modalNode?.isValid) this.modalNode.destroy();
        this.modalNode = null;
        this.modalOpen = false;
        this.campGoldLabel = null;
        this.campWeaponLabel = null;
        this.campWeaponIconNode = null;
        this.campBladeButton = null;
        this.campSlotLabels = [];
        this.campSlotButtons = [];
        this.campSlotIconNodes = [];
        this.campUpgradeLabels = {};
        this.campUpgradeButtons = {};
        this.campSkillLabels = {};
        this.campSkillButtons = {};
        this.campSkillIconNodes = {};
    }

    private startCampaign(stage: number) {
        if (stage < 1 || stage > 30 || stage > this.save.maxCompletedStage + 1) return;
        this.closeModal();
        this.currentStage = stage;
        this.endlessMode = false;
        this.save.selectedStage = stage;
        this.savePersistentData();
        this.safeInitGame();
    }

    private startEndless() {
        if (this.save.maxCompletedStage < 30) {
            this.showMessage('通关第 30 关后解锁极限模式', new Color(255, 139, 91));
            return;
        }
        this.closeModal();
        this.currentStage = 30;
        this.endlessMode = true;
        this.safeInitGame();
    }

    private createSummonButtons(parent: Node) {
        const types: SoldierType[] = ['infantry', 'archer', 'spearman', 'heavy', 'healer', 'knight'];
        const xs = [-228, 0, 228];
        const ys = [-59, -153];
        types.forEach((type, index) => {
            const cfg = this.SOLDIER_CONFIG[type];
            const btn = this.createStyledButton(
                parent,
                `Summon_${type}`,
                xs[index % 3],
                ys[Math.floor(index / 3)],
                212,
                84,
                () => this.summon(type),
                cfg.color
            );
            this.soldierButtons[type] = btn;

            // 上图标、中名称、下价格标签（带银锭小图标），最底排底边 y = -580（距 -640 留 60px）
            const frame = this.getSoldierFrame(type);
            if (frame) {
                const iconNode = this.createNode(btn.node, 'UnitSprite', 0, 19);
                iconNode.addComponent(UITransform).setContentSize(34, 34);
                const sprite = iconNode.addComponent(Sprite);
                sprite.sizeMode = Sprite.SizeMode.CUSTOM;
                sprite.spriteFrame = this.getCleanUnitFrame(frame);
            } else {
                const badgeNode = this.createNode(btn.node, 'UnitBadge', 0, 19);
                this.drawSoldierIcon(badgeNode, type);
                badgeNode.setScale(0.76, 0.76, 1);
            }

            const nameLabel = this.createLabel(btn.node, cfg.name, 0, -6, 14, THEME.TEXT_WARM_WHITE);
            nameLabel.node.getComponent(UITransform)!.setContentSize(180, 24);
            this.soldierButtonLabels[type] = nameLabel;

            this.drawCurrencyGlyph(btn.node, -32, -27, 'silver', 0.64);
            const costLabel = this.createLabel(btn.node, `${cfg.cost}`, 12, -27, 13, THEME.SILVER_BLUE);
            costLabel.node.getComponent(UITransform)!.setContentSize(96, 24);
            this.soldierCostLabels[type] = costLabel;
        });
    }

    private getSoldierFrame(type: SoldierType): SpriteFrame | null {
        if (type === 'infantry') return this.infantrySprite;
        if (type === 'archer') return this.archerSprite;
        if (type === 'spearman') return this.pikemanSprite;
        if (type === 'heavy') return this.heavyInfantrySprite;
        if (type === 'healer') return this.healingMageSprite || this.iceSprite;
        if (type === 'knight') return this.roundTableKnightSprite;
        return null;
    }

    private summon(type: SoldierType) {
        if (this.isGameOver || this.modalOpen) return;
        const cfg = this.SOLDIER_CONFIG[type];
        if (!this.isSoldierUnlocked(type)) {
            this.showMessage(`通关第 ${cfg.unlockStage} 关解锁${cfg.name}`, new Color(255, 139, 91));
            return;
        }
        if (this.silver < cfg.cost) {
            this.showMessage('银锭不足', new Color(255, 125, 90));
            return;
        }
        this.silver -= cfg.cost;
        const count = this.soldiers.length;
        const yOffset = ((count % 3) - 1) * 17;
        const x = this.GATE_X + 85 - Math.floor(count / 3) * 17;
        const node = this.createNode(this.world, cfg.name, x, this.LANE_Y + yOffset);
        const body = this.createNode(node, 'Body');
        const frame = this.getSoldierFrame(type);
        if (frame) {
            const size = 58;
            const displayScale = this.UNIT_DISPLAY_SCALES[type];
            const spriteNode = this.createNode(body, 'SoldierSprite', 0, -22);
            const trans = spriteNode.addComponent(UITransform);
            trans.setContentSize(size, size);
            trans.setAnchorPoint(0.5, 0);
            spriteNode.setScale(displayScale, displayScale, 1);
            const sprite = spriteNode.addComponent(Sprite);
            sprite.sizeMode = Sprite.SizeMode.CUSTOM;
            sprite.spriteFrame = this.getCleanUnitFrame(frame);
        } else {
            this.drawSoldierIcon(body, type);
        }
        const barY = frame
            ? -22 + 58 * this.UNIT_DISPLAY_SCALES[type] + 6
            : 28;
        const bar = this.createNode(node, 'SoldierHpBar', 0, barY);
        bar.addComponent(UITransform).setContentSize(36, 7);
        this.drawBufferedBar(bar, 36, 6, cfg.hp, cfg.hp, cfg.hp, THEME.ALLY_GREEN, THEME.BORDER_GOLD);
        const anim = this.createUnitAnim(
            body,
            type === 'knight' || type === 'heavy' ? 24 : 20,
            this.WALK_PROFILES[type],
            -22
        );
        this.soldiers.push({ type, x, yOffset, hp: cfg.hp, maxHp: cfg.hp, bufferHp: cfg.hp, attackCd: 0.25, node, body, bar, anim });
        this.sound.playBuild();
        this.refreshUI();
    }

    private onBattlefieldTouch(event: EventTouch) {
        if (this.isGameOver || this.modalOpen || this.hero.reviveTimer > 0) return;
        this.sound.unlock();
        const pos = event.getUILocation();
        const local = this.world.getComponent(UITransform)!.convertToNodeSpaceAR(new Vec3(pos.x, pos.y, 0));
        this.hero.targetX = Math.max(this.HERO_MIN_X, Math.min(this.HERO_MAX_X, local.x));
        if (Math.abs(this.hero.targetX - this.hero.x) > 2) {
            this.hero.facingRight = this.hero.targetX > this.hero.x;
        }
        this.showMessage(this.hero.facingRight ? '英雄前进冲锋' : '英雄后撤', new Color(255, 224, 135));
        this.spawnMoveMarker(this.hero.targetX);
    }

    private upgradeHero() {
        if (this.isGameOver || this.modalOpen || this.hero.level >= 5) return;
        const cost = this.HERO_UPGRADE_COSTS[this.hero.level - 1];
        if (this.silver < cost) {
            this.showMessage('银锭不足', new Color(255, 125, 90));
            return;
        }
        this.silver -= cost;
        this.hero.level++;
        this.hero.maxHp += 38;
        this.hero.hp = Math.min(this.hero.maxHp, this.hero.hp + 48);
        this.hero.bufferHp = Math.max(this.hero.bufferHp, this.hero.hp);
        this.sound.playUpgrade();
        this.drawHeroHp();
        this.createShockwave();
        this.refreshUI();
    }

    private createShockwave() {
        const ring = this.createNode(this.world, 'UpgradeShockwave', this.hero.x, this.LANE_Y);
        const g = ring.addComponent(Graphics);
        g.strokeColor = new Color(255, 226, 105, 235);
        g.lineWidth = 8;
        g.circle(0, 0, 42);
        g.stroke();
        for (const enemy of [...this.enemies]) {
            if (Math.abs(enemy.x - this.hero.x) <= 235) {
                enemy.x = Math.min(350, enemy.x + 115);
                this.damageEnemy(enemy, 42 + this.hero.level * 6, true, true);
                if (this.enemies.includes(enemy)) enemy.node.setPosition(enemy.x, this.LANE_Y);
            }
        }
        tween(ring)
            .to(0.3, { scale: new Vec3(4.4, 4.4, 1) })
            .call(() => { if (ring.isValid) ring.destroy(); })
            .start();
        this.triggerScreenShake(5, 0.12);
        this.sound.playCatapultSplash();
    }

    private toggleWeapon() {
        if (this.isGameOver || this.modalOpen) return;
        if (!this.save.bladeUnlocked) {
            this.openCamp();
            return;
        }
        this.weapon = this.weapon === 'shotgun' ? 'blade' : 'shotgun';
        this.save.equippedWeapon = this.weapon;
        this.savePersistentData();
        this.drawHero();
        this.refreshUI();
        this.showMessage(this.weapon === 'blade' ? '烈焰大刀已装备' : '散弹枪与拳头已装备', new Color(255, 211, 110));
    }

    private castSkill(skill: SkillType | null) {
        if (this.isGameOver || this.modalOpen) return;
        if (!skill) {
            this.openCamp();
            return;
        }
        if (!this.isSkillUnlocked(skill) || this.skillCooldowns[skill] > 0) return;
        this.suppressUnitWalkPose(this.hero.anim, 0.36);
        const skillDamage = (damage: number) => damage * (1 + this.save.skillPowerLevel * 0.16);
        if (skill === 'shotgunBlast') {
            const direction = this.hero.facingRight ? 1 : -1;
            for (let i = -2; i <= 2; i++) {
                this.spawnProjectile(
                    this.hero.x + direction * 24,
                    this.LANE_Y + i * 5,
                    direction * 650,
                    i * 45,
                    skillDamage(23),
                    false,
                    0
                );
            }
            this.sound.playCatapultSplash();
            this.showMessage('散弹轰击！', new Color(255, 209, 113));
        } else if (skill === 'arrowRain') {
            for (const enemy of [...this.enemies]) {
                if (Math.abs(enemy.x - this.hero.x) < 330) this.damageEnemy(enemy, skillDamage(48));
            }
            this.sound.playHeroVolley();
            this.showMessage('箭雨落下！', new Color(255, 231, 119));
        } else if (skill === 'iceRing') {
            for (const enemy of [...this.enemies]) {
                if (Math.abs(enemy.x - this.hero.x) < 205) {
                    enemy.slowTimer = Math.max(enemy.slowTimer, 3.8);
                    this.damageEnemy(enemy, skillDamage(34));
                }
            }
            this.sound.playIceHit();
            this.showMessage('冰环冻结敌军！', new Color(135, 223, 255));
        } else if (skill === 'kingHorn') {
            this.hornTimer = 8 * (1 + this.save.skillPowerLevel * 0.1);
            this.sound.playHeroVolley();
            this.showMessage('王者号角：全军奋起！', new Color(255, 221, 100));
        } else if (skill === 'firewave') {
            const direction = this.hero.facingRight ? 1 : -1;
            this.spawnProjectile(this.hero.x + direction * 25, this.LANE_Y, direction * 570, 0, skillDamage(72), true, 4.5);
            this.sound.playMeteor();
            this.showMessage('烈焰斩空波！', new Color(255, 137, 63));
        } else {
            for (const enemy of [...this.enemies]) {
                this.damageEnemy(enemy, skillDamage(68), false, true);
                if (this.enemies.includes(enemy)) {
                    enemy.burnTimer = Math.max(enemy.burnTimer, 5);
                    enemy.burnTick = 0.3;
                    this.drawEnemyBar(enemy);
                }
            }
            this.sound.playMeteor();
            this.showMessage('业火焚城！', new Color(255, 99, 50));
        }
        this.triggerScreenShake(5.5, 0.12);
        this.skillCooldowns[skill] = this.SKILL_COOLDOWNS[skill];
        this.refreshUI();
    }

    update(dt: number) {
        if (!this.gameRoot?.isValid) return;
        const safeDt = Math.min(dt, 0.05);
        if (this.isGameOver || this.modalOpen) {
            this.updateFootDustParticles(safeDt);
            return;
        }
        for (const skill of Object.keys(this.skillCooldowns) as SkillType[]) {
            this.skillCooldowns[skill] = Math.max(0, this.skillCooldowns[skill] - safeDt);
        }
        this.hornTimer = Math.max(0, this.hornTimer - safeDt);
        this.updateWave(safeDt);
        this.updateHero(safeDt);
        this.updateSoldiers(safeDt);
        this.updateProjectiles(safeDt);
        this.updateEnemies(safeDt);
        this.updateSilverDrops(safeDt);
        this.updateBufferBars(safeDt);
        this.updateAllUnitAnims(safeDt);
        this.updateFootDustParticles(safeDt);
        this.updateScreenShake(safeDt);
        this.uiTimer -= safeDt;
        if (this.uiTimer <= 0) {
            this.uiTimer = 0.15;
            this.refreshUI();
        }
    }

    private wavesPerStage(): number {
        return 3 + Math.floor((this.currentStage - 1) / 5);
    }

    private updateWave(dt: number) {
        if (this.waveActive) {
            if (this.waveRemaining <= 0) {
                if (this.enemies.length === 0 && this.silverDrops.length === 0 && this.pendingFlyingCurrencies.length === 0) {
                    this.waveActive = false;
                    this.waveTimer = 1.5;
                }
                return;
            }
            this.spawnTimer -= dt;
            if (this.spawnTimer <= 0) {
                const spawned = this.waveSpawnTotal - this.waveRemaining;
                const boss = this.bossWave && this.waveRemaining === 1;
                const eliteChance = Math.min(0.62, 0.1 + this.currentStage * 0.012 + (this.endlessMode ? this.wave * 0.004 : 0));
                const elite = boss || Math.random() < eliteChance;
                this.createEnemy(elite, boss);
                this.waveRemaining--;
                this.spawnTimer = Math.max(0.26, 1.05 - this.currentStage * 0.012 - this.wave * 0.008);
                if (boss) {
                    this.showMessage(`Boss 来袭：第 ${this.currentStage} 关`, THEME.ENEMY_RED);
                    this.triggerScreenShake(5, 0.12);
                }
            }
            return;
        }

        if (!this.endlessMode && this.wave >= this.wavesPerStage()) {
            this.completeStage();
            return;
        }

        this.waveTimer -= dt;
        if (this.waveTimer <= 0) {
            this.wave++;
            this.bossWave = this.endlessMode
                ? this.wave % 5 === 0
                : this.currentStage % 5 === 0 && this.wave === this.wavesPerStage();
            this.waveSpawnTotal = this.endlessMode
                ? 4 + Math.floor(this.wave * 0.75) + Math.floor(this.currentStage / 5)
                : 4 + Math.floor(this.currentStage / 4) + this.wave;
            this.waveRemaining = this.waveSpawnTotal;
            this.spawnTimer = 0;
            this.waveActive = true;
            this.showMessage(
                this.bossWave ? `第 ${this.wave} 波 · Boss 战！` : `第 ${this.wave} 波敌军来袭！`,
                this.bossWave ? new Color(255, 103, 70) : new Color(255, 193, 104)
            );
        }
    }

    private completeStage() {
        if (this.isGameOver) return;
        this.flushPendingCurrencies();
        this.isGameOver = true;
        const reward = 150 + this.currentStage * 35;
        this.save.gold += reward;
        this.save.maxCompletedStage = Math.max(this.save.maxCompletedStage, this.currentStage);
        this.save.selectedStage = Math.min(30, this.currentStage + 1);
        this.savePersistentData();
        this.resultTitle.string = `第 ${this.currentStage} 关胜利！`;
        this.setLabelColor(this.resultTitle, THEME.HIGHLIGHT_GOLD);
        const unlocked = this.getUnlockSummary(this.currentStage);
        this.resultDetail.string = `战役金币 +${reward} · 当前金币 ${this.save.gold}\n${unlocked || `通关进度 ${this.save.maxCompletedStage}/30`}`;
        this.resultNextLabel.string = this.currentStage >= 30 ? '进入极限' : '下一关';
        this.resultNextButton.active = true;
        this.resultNode.active = true;
        this.refreshUI();
        this.sound.playVictory();
    }

    private getUnlockSummary(stage: number): string {
        const unlocked: string[] = [];
        for (const type of Object.keys(this.SOLDIER_UNLOCK_STAGE) as SoldierType[]) {
            if (this.SOLDIER_UNLOCK_STAGE[type] === stage) unlocked.push(`${this.SOLDIER_CONFIG[type].name}已解锁`);
        }
        for (const skill of Object.keys(this.SKILL_UNLOCK_STAGE) as SkillType[]) {
            if (this.SKILL_UNLOCK_STAGE[skill] === stage) unlocked.push(`${this.SKILL_NAMES[skill]}已解锁`);
        }
        if (stage === 30) unlocked.push('极限模式已解锁');
        return unlocked.join(' · ');
    }

    private updateHero(dt: number) {
        const hero = this.hero;
        if (hero.reviveTimer > 0) {
            hero.reviveTimer = Math.max(0, hero.reviveTimer - dt);
            this.resetUnitWalkAnim(hero.anim);
            if (hero.reviveTimer === 0) {
                hero.hp = hero.maxHp;
                hero.x = this.HERO_MIN_X;
                hero.targetX = hero.x;
                hero.node.setPosition(hero.x, this.LANE_Y);
                hero.anim.attackTimer = 0;
                hero.anim.hitTimer = 0;
                hero.anim.hitCooldown = 0;
            }
            this.drawHero();
            return;
        }

        const dx = hero.targetX - hero.x;
        if (Math.abs(dx) > 1.5) {
            const moveDir = dx > 0 ? 1 : -1;
            hero.x += moveDir * Math.min(Math.abs(dx), 205 * dt);
            hero.node.setPosition(hero.x, this.LANE_Y);
            hero.facingRight = moveDir > 0;
            this.setUnitMoving(hero.anim, true, moveDir, moveDir > 0 ? 1.06 : 1.14);
        } else {
            this.setUnitMoving(hero.anim, false, hero.facingRight ? 1 : -1, 1);
        }
        hero.attackCd = Math.max(0, hero.attackCd - dt);
        hero.hurtCd = Math.max(0, hero.hurtCd - dt);

        const target = this.findHeroTarget();
        if (target) {
            const distance = Math.abs(target.x - hero.x);
            hero.facingRight = target.x >= hero.x;
            const atkDir = hero.facingRight ? 1 : -1;
            if (this.weapon === 'shotgun') {
                this.heroCombatStance = distance <= 115 ? 'melee' : 'ranged';
                if (hero.attackCd <= 0) {
                    if (distance <= 115) {
                        hero.combo = (hero.combo + 1) % 3;
                        this.triggerUnitAttack(hero.anim, 'punch', 0.20, atkDir);
                        this.damageEnemy(target, this.getHeroDamage(25 + hero.level * 6));
                        this.applyHeroKnockback(target, this.HERO_PUNCH_KNOCKBACK);
                        hero.attackCd = 0.24;
                        this.drawPunchEffect(target);
                    } else if (distance <= 340) {
                        this.triggerUnitAttack(hero.anim, 'shotgun', 0.24, atkDir);
                        this.fireShotgun(target.x, distance);
                        this.drawMuzzleFlash(hero.x + atkDir * 24, this.LANE_Y + 2, atkDir, THEME.HIGHLIGHT_GOLD);
                        hero.attackCd = 0.85;
                    }
                }
            } else {
                this.heroCombatStance = distance <= 145 ? 'melee' : 'ranged';
                if (hero.attackCd <= 0) {
                    if (distance <= 145) {
                        this.triggerUnitAttack(hero.anim, 'blade', 0.30, atkDir);
                        this.fireBladeCombo(target);
                    } else if (distance <= 340) {
                        this.triggerUnitAttack(hero.anim, 'bladeWave', 0.26, atkDir);
                        this.fireBladeWave(target.x);
                        this.drawMuzzleFlash(hero.x + atkDir * 26, this.LANE_Y + 4, atkDir, THEME.GOLD_AMBER);
                        hero.attackCd = 0.78;
                    }
                }
            }
        }
        this.drawHeroHp();
    }

    private findHeroTarget(): EnemyData | null {
        let closest: EnemyData | null = null;
        let nearest = Infinity;
        for (const enemy of this.enemies) {
            const distance = Math.abs(enemy.x - this.hero.x);
            if (distance < nearest && distance <= 340) {
                nearest = distance;
                closest = enemy;
            }
        }
        return closest;
    }

    private fireShotgun(targetX: number, targetDistance: number) {
        const direction = targetX >= this.hero.x ? 1 : -1;
        const spreads = [-0.24, -0.12, 0, 0.12, 0.24];
        const knockback = targetDistance <= 175
            ? this.SHOTGUN_CLOSE_KNOCKBACK
            : targetDistance <= 260
                ? this.SHOTGUN_MID_KNOCKBACK
                : this.SHOTGUN_FAR_KNOCKBACK;
        for (const angle of spreads) {
            this.spawnProjectile(
                this.hero.x + direction * 23,
                this.LANE_Y,
                direction * Math.cos(angle) * 610,
                Math.sin(angle) * 610,
                this.getHeroDamage(14 + this.hero.level * 3),
                false,
                0,
                knockback
            );
        }
        this.sound.playHeroVolley();
    }

    private fireBladeWave(targetX: number) {
        const direction = targetX >= this.hero.x ? 1 : -1;
        this.spawnProjectile(
            this.hero.x + direction * 26,
            this.LANE_Y,
            direction * 520,
            0,
            this.getHeroDamage(28 + this.hero.level * 5),
            true,
            2.2
        );
        this.sound.playHeroVolley();
    }

    private fireBladeCombo(target: EnemyData) {
        const hero = this.hero;
        hero.combo = (hero.combo + 1) % 3;
        const direction = target.x >= hero.x ? 1 : -1;
        const damages = [32, 42, 58];
        const reaches = [112, 128, 150];
        for (const enemy of [...this.enemies]) {
            const offset = (enemy.x - hero.x) * direction;
            if (offset >= -24 && offset <= reaches[hero.combo]) {
                this.damageEnemy(enemy, this.getHeroDamage(damages[hero.combo] + hero.level * 6), false, true);
                if (this.enemies.includes(enemy)) {
                    this.applyHeroKnockback(enemy, this.HERO_BLADE_KNOCKBACK);
                    enemy.burnTimer = Math.max(enemy.burnTimer, 3.2);
                    enemy.burnTick = Math.min(enemy.burnTick || 0.5, 0.5);
                    this.drawEnemyBar(enemy);
                }
            }
        }
        this.drawBladeArc(direction, reaches[hero.combo], hero.combo);
        hero.attackCd = hero.combo === 2 ? 0.58 : 0.4;
    }

    private getHeroDamage(baseDamage: number): number {
        return baseDamage * (1 + this.save.attackLevel * 0.1 + this.save.weaponLevel * 0.07);
    }

    private drawPunchEffect(target: EnemyData) {
        const effect = this.createNode(this.world, 'PunchImpact', this.hero.x + (target.x >= this.hero.x ? 31 : -31), this.LANE_Y);
        const g = effect.addComponent(Graphics);
        g.strokeColor = new Color(255, 231, 176, 230);
        g.lineWidth = 5;
        g.circle(0, 0, 19);
        g.stroke();
        tween(effect).to(0.12, { scale: new Vec3(1.7, 1.7, 1) }).call(() => { if (effect.isValid) effect.destroy(); }).start();
    }

    private drawBladeArc(direction: number, reach: number, combo: number) {
        const arc = this.createNode(this.world, 'FlameBladeArc', this.hero.x + direction * 38, this.LANE_Y);
        arc.setScale(direction, 1, 1);
        const g = arc.addComponent(Graphics);
        g.strokeColor = combo === 2 ? new Color(255, 227, 108, 250) : new Color(255, 115, 43, 240);
        g.lineWidth = combo === 2 ? 13 : 9;
        g.arc(0, 0, Math.min(66, reach * 0.52), -1.0, 0.9, false);
        g.stroke();
        g.strokeColor = new Color(255, 195, 72, 190);
        g.lineWidth = 4;
        g.arc(0, 0, Math.min(50, reach * 0.4), -0.85, 0.75, false);
        g.stroke();
        tween(arc).to(0.17, { scale: new Vec3(direction * 1.35, 1.35, 1) }).call(() => { if (arc.isValid) arc.destroy(); }).start();
    }

    private drawMuzzleFlash(x: number, y: number, dir: number, color: Color) {
        const flash = this.createNode(this.world, 'MuzzleFlash', x, y);
        const g = flash.addComponent(Graphics);
        g.fillColor = new Color(color.r, color.g, color.b, 210);
        g.circle(0, 0, 10);
        g.fill();
        g.strokeColor = THEME.TEXT_WARM_WHITE;
        g.lineWidth = 2.5;
        g.moveTo(0, 0);
        g.lineTo(dir * 20, 7);
        g.moveTo(0, 0);
        g.lineTo(dir * 24, 0);
        g.moveTo(0, 0);
        g.lineTo(dir * 20, -7);
        g.stroke();
        tween(flash).to(0.09, { scale: new Vec3(1.5, 1.5, 1) }).call(() => { if (flash.isValid) flash.destroy(); }).start();
    }

    private drawEnemyStrikeEffect(enemy: EnemyData) {
        const reach = enemy.boss ? 34 : enemy.elite ? 26 : 20;
        const arc = this.createNode(this.world, 'EnemyStrikeArc', enemy.x - reach * 0.85, this.LANE_Y);
        const g = arc.addComponent(Graphics);
        g.strokeColor = enemy.boss ? THEME.HIGHLIGHT_GOLD : THEME.ENEMY_RED;
        g.lineWidth = enemy.boss ? 7 : 4.5;
        g.arc(0, 0, reach, Math.PI * 0.58, Math.PI * 1.42, false);
        g.stroke();
        tween(arc).to(0.14, { scale: new Vec3(1.3, 1.3, 1) }).call(() => { if (arc.isValid) arc.destroy(); }).start();
    }

    private drawBowFlash(soldier: SoldierData) {
        const mark = this.createNode(this.world, 'BowFlash', soldier.x + 16, this.LANE_Y + soldier.yOffset + 2);
        const g = mark.addComponent(Graphics);
        g.strokeColor = THEME.ALLY_GREEN;
        g.lineWidth = 2.5;
        g.arc(0, 0, 11, -0.8, 0.8, false);
        g.stroke();
        tween(mark).to(0.11, { scale: new Vec3(1.4, 1.4, 1) }).call(() => { if (mark.isValid) mark.destroy(); }).start();
    }

    private drawHealerCastAura(soldier: SoldierData) {
        const aura = this.createNode(this.world, 'HealerCastAura', soldier.x, this.LANE_Y + soldier.yOffset + 6);
        const g = aura.addComponent(Graphics);
        g.fillColor = new Color(56, 161, 105, 65);
        g.circle(0, 0, 22);
        g.fill();
        g.strokeColor = THEME.HIGHLIGHT_GOLD;
        g.lineWidth = 2.5;
        g.circle(0, 0, 18);
        g.stroke();
        tween(aura).to(0.28, { scale: new Vec3(1.65, 1.65, 1) }).call(() => { if (aura.isValid) aura.destroy(); }).start();
    }

    private updateSoldiers(dt: number) {
        for (const soldier of [...this.soldiers]) {
            if (soldier.hp <= 0 || !soldier.node?.isValid) continue;
            const cfg = this.SOLDIER_CONFIG[soldier.type];
            soldier.attackCd = Math.max(0, soldier.attackCd - dt);
            const y = this.LANE_Y + soldier.yOffset;
            if (soldier.type === 'healer') {
                this.setUnitMoving(soldier.anim, false, 1, 1);
                if (soldier.attackCd <= 0) {
                    const healed = this.healGroup(soldier.x, 215);
                    if (healed) {
                        this.triggerUnitAttack(soldier.anim, 'healerCast', 0.38, 1);
                        this.drawHealerCastAura(soldier);
                    }
                    soldier.attackCd = cfg.cooldown;
                }
                continue;
            }

            const target = this.findSoldierTarget(soldier);
            if (!target || target.x - soldier.x > cfg.range) {
                const prevX = soldier.x;
                soldier.x = Math.min(310, soldier.x + cfg.speed * dt);
                soldier.node.setPosition(soldier.x, y);
                this.setUnitMoving(soldier.anim, soldier.x - prevX > 0.01, 1, 1);
                continue;
            }
            this.setUnitMoving(soldier.anim, false, 1, 1);
            if (soldier.attackCd > 0) continue;

            const hornBonus = this.hornTimer > 0 ? 1.5 + this.save.skillPowerLevel * 0.03 : 1;
            soldier.attackCd = cfg.cooldown / hornBonus;
            if (soldier.type === 'archer') {
                this.triggerUnitAttack(soldier.anim, 'bowShot', 0.30, 1);
                this.drawBowFlash(soldier);
                this.spawnProjectile(soldier.x + 16, y, 520, 0, cfg.damage, false, 0);
            } else if (soldier.type === 'spearman') {
                this.triggerUnitAttack(soldier.anim, 'spearThrust', 0.26, 1);
                for (const enemy of [...this.enemies]) {
                    if (enemy.x >= target.x - 20 && enemy.x <= target.x + 42) {
                        this.damageEnemy(enemy, cfg.damage * (enemy.elite ? 1.35 : 1), true);
                    }
                }
                this.drawSoldierStrike(soldier, new Color(155, 225, 242));
            } else if (soldier.type === 'heavy') {
                this.triggerUnitAttack(soldier.anim, 'heavySmash', 0.34, 1);
                for (const enemy of [...this.enemies]) {
                    if (Math.abs(enemy.x - target.x) <= 78) this.damageEnemy(enemy, cfg.damage * 0.72);
                }
                this.drawSoldierStrike(soldier, new Color(210, 220, 225));
            } else if (soldier.type === 'knight') {
                this.triggerUnitAttack(soldier.anim, 'knightCharge', 0.32, 1);
                soldier.x = Math.max(soldier.x, target.x - 56);
                soldier.node.setPosition(soldier.x, y);
                this.damageEnemy(target, cfg.damage * 1.7, true, true);
                if (this.enemies.includes(target)) {
                    target.x = Math.min(350, target.x + 48);
                    target.node.setPosition(target.x, this.LANE_Y);
                }
                this.drawSoldierStrike(soldier, new Color(255, 209, 90));
            } else {
                this.triggerUnitAttack(soldier.anim, 'infantrySlash', 0.24, 1);
                this.damageEnemy(target, cfg.damage);
                if (this.enemies.includes(target)) {
                    target.x = Math.min(350, target.x + 4);
                    target.node.setPosition(target.x, this.LANE_Y);
                }
                this.drawSoldierStrike(soldier, cfg.color);
            }
        }
    }

    private findSoldierTarget(soldier: SoldierData): EnemyData | null {
        let target: EnemyData | null = null;
        let distance = Infinity;
        for (const enemy of this.enemies) {
            if (enemy.hp <= 0 || !enemy.node?.isValid) continue;
            const d = Math.abs(enemy.x - soldier.x);
            if (d < distance && enemy.x >= soldier.x - 45) {
                distance = d;
                target = enemy;
            }
        }
        return target;
    }

    private healGroup(x: number, range: number): boolean {
        let healed = false;
        for (const soldier of this.soldiers) {
            if (soldier.hp < soldier.maxHp && Math.abs(soldier.x - x) <= range) {
                soldier.hp = Math.min(soldier.maxHp, soldier.hp + 23);
                healed = true;
                this.drawHealEffect(soldier.x, this.LANE_Y + soldier.yOffset);
            }
        }
        if (this.hero.reviveTimer <= 0 && this.hero.hp < this.hero.maxHp && Math.abs(this.hero.x - x) <= range) {
            this.hero.hp = Math.min(this.hero.maxHp, this.hero.hp + 25);
            healed = true;
            this.drawHealEffect(this.hero.x, this.LANE_Y);
        }
        if (healed) this.drawHeroHp();
        return healed;
    }

    private drawSoldierStrike(soldier: SoldierData, color: Color) {
        const mark = this.createNode(this.world, 'SoldierStrike', soldier.x + 25, this.LANE_Y + soldier.yOffset);
        const g = mark.addComponent(Graphics);
        g.strokeColor = color;
        g.lineWidth = 5;
        g.arc(0, 0, 23, -0.9, 0.9, false);
        g.stroke();
        tween(mark).to(0.12, { scale: new Vec3(1.5, 1.5, 1) }).call(() => { if (mark.isValid) mark.destroy(); }).start();
    }

    private createEnemy(elite: boolean, boss = false) {
        const x = 352;
        const node = this.createNode(this.world, boss ? 'BossEnemy' : elite ? 'EliteEnemy' : 'Enemy', x, this.LANE_Y);
        const body = this.createNode(node, 'Body');
        const frame = elite ? this.trollSprite : this.orcSprite;
        if (frame) {
            body.addComponent(UITransform).setContentSize(elite ? 76 : 58, elite ? 76 : 58);
            const sprite = body.addComponent(Sprite);
            sprite.sizeMode = Sprite.SizeMode.CUSTOM;
            sprite.spriteFrame = this.getCleanUnitFrame(frame);
        } else {
            const g = body.addComponent(Graphics);
            g.fillColor = elite ? new Color(126, 40, 46) : new Color(191, 69, 53);
            g.circle(0, 0, elite ? 30 : 23);
            g.fill();
            g.fillColor = elite ? new Color(205, 167, 107) : new Color(232, 184, 116);
            g.circle(8, 9, elite ? 8 : 6);
            g.fill();
            g.strokeColor = new Color(54, 35, 30);
            g.lineWidth = 4;
            g.moveTo(-13, -17);
            g.lineTo(14, -17);
            g.stroke();
        }
        const bar = this.createNode(node, 'EnemyHpBar', 0, boss ? 62 : elite ? 48 : 40);
        bar.addComponent(UITransform).setContentSize(52, 10);
        const stageScale = 1 + Math.max(0, this.currentStage - 1) * 0.065;
        const waveScale = 1 + Math.max(0, this.wave - 1) * (this.endlessMode ? 0.075 : 0.035);
        const hp = (elite ? 245 : 82) * stageScale * waveScale * (boss ? 3.2 : 1);
        const gateDamage = boss ? 42 : elite ? 26 : 12;
        const difficultyScale = 1 + (this.currentStage - 1) * 0.025 + (this.endlessMode ? this.wave * 0.01 : 0);
        const enemy: EnemyData = {
            x,
            hp,
            maxHp: hp,
            bufferHp: hp,
            speed: Math.min(92, (elite ? 31 : 48) * (1 + (this.currentStage - 1) * 0.008 + (this.endlessMode ? this.wave * 0.006 : 0))),
            reward: boss
                ? 35
                : elite
                    ? 12 + (!this.endlessMode && this.currentStage <= 3 ? this.EARLY_STAGE_ELITE_SILVER_BONUS : 0)
                    : 5 + (!this.endlessMode && this.currentStage <= 3 ? this.EARLY_STAGE_SILVER_BONUS : 0),
            goldReward: boss ? 45 + this.currentStage * 2 : elite ? 8 + Math.floor(this.currentStage / 2) : 3 + Math.floor(this.currentStage / 4),
            gateDamage: Math.ceil(gateDamage * difficultyScale),
            attackDamage: Math.ceil((boss ? 34 : elite ? 22 : 13) * difficultyScale),
            hitStopTimer: 0,
            heroKnockbackCooldown: 0,
            elite,
            boss,
            slowTimer: 0, burnTimer: 0, burnTick: 0, attackCd: 0, node, body, bar,
            anim: this.createUnitAnim(
                body,
                boss ? 38 : elite ? 32 : 25,
                boss ? this.WALK_PROFILES.boss : elite ? this.WALK_PROFILES.troll : this.WALK_PROFILES.orc,
                boss ? -55 : elite ? -38 : -29
            )
        };
        if (boss) {
            body.setScale(1.45, 1.45, 1);
            this.createLabel(node, 'BOSS', 0, 76, 15, THEME.HIGHLIGHT_GOLD);
        }
        this.enemies.push(enemy);
        this.drawEnemyBar(enemy);
    }

    private drawEnemyBar(enemy: EnemyData) {
        const width = enemy.boss ? 68 : enemy.elite ? 52 : 44;
        const fillColor = enemy.burnTimer > 0
            ? THEME.GOLD_AMBER
            : enemy.slowTimer > 0
                ? THEME.SILVER_BLUE
                : THEME.ENEMY_RED;
        const borderColor = enemy.boss ? THEME.HIGHLIGHT_GOLD : THEME.BORDER_GOLD;
        this.drawBufferedBar(enemy.bar, width, 8, enemy.hp, enemy.bufferHp, enemy.maxHp, fillColor, borderColor);
    }

    private spawnProjectile(
        x: number,
        y: number,
        vx: number,
        vy: number,
        damage: number,
        armorPierce: boolean,
        burn: number,
        heroKnockback = 0
    ) {
        const node = this.createNode(this.world, 'Projectile', x, y);
        const g = node.addComponent(Graphics);
        g.fillColor = burn > 0 ? new Color(255, 120, 40) : armorPierce ? new Color(170, 225, 245) : new Color(255, 225, 113);
        g.circle(0, 0, burn > 0 ? 8 : 5);
        g.fill();
        this.projectiles.push({ x, y, vx, vy, damage, armorPierce, burn, heroKnockback, node });
    }

    private updateProjectiles(dt: number) {
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const shot = this.projectiles[i];
            shot.x += shot.vx * dt;
            shot.y += shot.vy * dt;
            shot.node.setPosition(shot.x, shot.y);
            const target = this.enemies.find(enemy =>
                Math.abs(enemy.x - shot.x) < (shot.burn > 0 ? 35 : 22) &&
                Math.abs(this.LANE_Y - shot.y) < (shot.burn > 0 ? 42 : 27)
            );
            if (target) {
                this.damageEnemy(target, shot.damage, shot.armorPierce, shot.burn > 0);
                if (shot.heroKnockback > 0) this.applyHeroKnockback(target, shot.heroKnockback);
                if (shot.burn > 0 && this.enemies.includes(target)) {
                    target.burnTimer = Math.max(target.burnTimer, shot.burn);
                    target.burnTick = 0.35;
                    this.drawEnemyBar(target);
                }
                shot.node.destroy();
                this.projectiles.splice(i, 1);
            } else if (shot.x < -380 || shot.x > 380 || shot.y < -250 || shot.y > 320) {
                shot.node.destroy();
                this.projectiles.splice(i, 1);
            }
        }
    }

    private findEnemyBlocker(enemy: EnemyData): { kind: 'soldier'; target: SoldierData } | { kind: 'hero' } | null {
        const engageRange = enemy.boss ? 58 : enemy.elite ? 48 : 42;
        let closestSoldier: SoldierData | null = null;
        let closestSoldierDist = Infinity;

        for (const soldier of this.soldiers) {
            if (soldier.hp <= 0 || !soldier.node?.isValid) continue;
            const dx = enemy.x - soldier.x;
            if (dx >= -18 && dx <= engageRange) {
                const absDx = Math.abs(dx);
                if (absDx < closestSoldierDist) {
                    closestSoldierDist = absDx;
                    closestSoldier = soldier;
                }
            }
        }

        let heroDist = Infinity;
        if (this.hero && this.hero.reviveTimer <= 0 && this.hero.hp > 0) {
            const hdx = enemy.x - this.hero.x;
            if (hdx >= -18 && hdx <= engageRange) {
                heroDist = Math.abs(hdx);
            }
        }

        if (closestSoldier && (heroDist === Infinity || closestSoldierDist <= heroDist + 4)) {
            return { kind: 'soldier', target: closestSoldier };
        }
        if (heroDist < Infinity) {
            return { kind: 'hero' };
        }
        return null;
    }

    private damageSoldier(soldier: SoldierData, amount: number) {
        if (soldier.hp <= 0 || !this.soldiers.includes(soldier)) return;
        soldier.hp = Math.max(0, soldier.hp - amount);
        if (soldier.hp <= 0) {
            const idx = this.soldiers.indexOf(soldier);
            if (idx >= 0) this.soldiers.splice(idx, 1);
            if (soldier.node?.isValid) soldier.node.destroy();
            return;
        }
        this.drawBufferedBar(soldier.bar, 36, 6, soldier.hp, soldier.bufferHp, soldier.maxHp, THEME.ALLY_GREEN, THEME.BORDER_GOLD);
        this.triggerUnitHit(soldier.anim, -1, amount >= 25);
    }

    private damageHero(amount: number) {
        const hero = this.hero;
        if (!hero || hero.reviveTimer > 0 || hero.hp <= 0 || hero.hurtCd > 0) return;
        hero.hurtCd = 0.55;
        hero.hp = Math.max(0, hero.hp - amount);
        this.triggerUnitHit(hero.anim, -1, amount >= 25);
        this.drawHeroHp();
        if (hero.hp <= 0) {
            hero.reviveTimer = 5;
            hero.hp = 0;
            this.resetUnitWalkAnim(hero.anim);
            this.showMessage('英雄倒地，正在复活！', THEME.ENEMY_RED);
            this.drawHero();
        }
    }

    private updateEnemies(dt: number) {
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const enemy = this.enemies[i];
            if (enemy.slowTimer > 0) enemy.slowTimer = Math.max(0, enemy.slowTimer - dt);
            enemy.attackCd = Math.max(0, enemy.attackCd - dt);
            enemy.heroKnockbackCooldown = Math.max(0, enemy.heroKnockbackCooldown - dt);
            if (enemy.hitStopTimer > 0) {
                enemy.hitStopTimer = Math.max(0, enemy.hitStopTimer - dt);
                continue;
            }
            if (enemy.burnTimer > 0) {
                enemy.burnTimer = Math.max(0, enemy.burnTimer - dt);
                enemy.burnTick -= dt;
                if (enemy.burnTick <= 0) {
                    enemy.burnTick = 0.55;
                    this.damageEnemy(enemy, 8, true);
                    if (!this.enemies.includes(enemy)) continue;
                }
            }

            const blocker = this.findEnemyBlocker(enemy);
            if (blocker) {
                this.setUnitMoving(enemy.anim, false, -1, 1);
                if (enemy.attackCd <= 0) {
                    enemy.attackCd = enemy.boss ? 1.05 : enemy.elite ? 0.95 : 0.85;
                    this.triggerUnitAttack(
                        enemy.anim,
                        enemy.boss ? 'bossSmash' : 'enemySlash',
                        enemy.boss ? 0.44 : 0.34,
                        -1
                    );
                    this.drawEnemyStrikeEffect(enemy);
                    if (blocker.kind === 'soldier') {
                        this.damageSoldier(blocker.target, enemy.attackDamage);
                    } else {
                        this.damageHero(enemy.attackDamage);
                    }
                }
                continue;
            }

            this.setUnitMoving(enemy.anim, true, -1, enemy.slowTimer > 0 ? 0.55 : 1);
            enemy.x -= enemy.speed * (enemy.slowTimer > 0 ? 0.48 : 1) * dt;
            enemy.node.setPosition(enemy.x, this.LANE_Y);
            if (enemy.x <= this.GATE_X + 52) {
                this.gateHp = Math.max(0, this.gateHp - enemy.gateDamage);
                this.triggerScreenShake(5, 0.12);
                this.sound.playWallHit();
                enemy.node.destroy();
                this.enemies.splice(i, 1);
                if (this.gateHp <= 0) {
                    this.endGame();
                    return;
                }
            }
        }
    }

    private damageEnemy(enemy: EnemyData, damage: number, armorPierce = false, isCritOrFlame = false) {
        if (!this.enemies.includes(enemy)) return;
        const critRoll = !isCritOrFlame && Math.random() < 0.15;
        const crit = isCritOrFlame || critRoll;
        const rawDamage = critRoll ? damage * 1.35 : damage;
        const finalDamage = Math.max(1, Math.round(enemy.elite && !armorPierce ? rawDamage * 0.68 : rawDamage));
        enemy.hp -= finalDamage;
        this.spawnDamageText(enemy.x, this.LANE_Y + (enemy.boss ? 68 : 44), finalDamage, crit);
        if (enemy.hp <= 0) {
            this.spawnFlyingCurrency(enemy.x - 10, this.LANE_Y + 26, enemy.reward, 'silver');
            this.spawnFlyingCurrency(enemy.x + 10, this.LANE_Y + 26, enemy.goldReward, 'gold');
            enemy.node.destroy();
            this.enemies.splice(this.enemies.indexOf(enemy), 1);
            this.sound.playArrowHit();
        } else {
            this.drawEnemyBar(enemy);
            this.triggerUnitHit(enemy.anim, 1, crit);
        }
    }

    private applyHeroKnockback(enemy: EnemyData, distance: number) {
        if (
            !this.enemies.includes(enemy) ||
            enemy.heroKnockbackCooldown > 0 ||
            !Number.isFinite(distance) ||
            distance <= 0
        ) return;

        const direction = enemy.x >= this.hero.x ? 1 : -1;
        enemy.x = Math.max(this.GATE_X + 56, Math.min(350, enemy.x + direction * distance));
        enemy.node.setPosition(enemy.x, this.LANE_Y);
        enemy.heroKnockbackCooldown = this.HERO_KNOCKBACK_COOLDOWN;
        enemy.hitStopTimer = this.HERO_HIT_STOP_DURATION;
    }

    private spawnDamageText(x: number, y: number, amount: number, isCritOrFlame: boolean) {
        if (!this.world?.isValid) return;
        const text = isCritOrFlame ? `${amount}!` : `${amount}`;
        const color = isCritOrFlame ? THEME.GOLD_AMBER : THEME.TEXT_WARM_WHITE;
        const label = this.createLabel(this.world, text, x + (Math.random() - 0.5) * 14, y, 24, color, 2);
        if (isCritOrFlame) {
            const outline = label.node.getComponent(LabelOutline);
            if (outline) outline.color = THEME.ENEMY_RED;
            (label as any).outlineColor = THEME.ENEMY_RED;
        }
        const opacity = label.node.addComponent(UIOpacity);
        opacity.opacity = 255;
        const baseScale = isCritOrFlame ? 1.35 : 1.0;
        label.node.setScale(baseScale, baseScale, 1);
        const startPos = label.node.position.clone();
        if (isCritOrFlame) {
            tween(label.node)
                .to(0.03, { position: new Vec3(startPos.x - 5, startPos.y + 4, 0) })
                .to(0.03, { position: new Vec3(startPos.x + 5, startPos.y + 8, 0) })
                .to(0.03, { position: new Vec3(startPos.x - 3, startPos.y + 12, 0) })
                .to(0.46, { position: new Vec3(startPos.x, startPos.y + 48, 0) })
                .call(() => { if (label.node.isValid) label.node.destroy(); })
                .start();
            tween(opacity).delay(0.18).to(0.37, { opacity: 0 }).start();
        } else {
            tween(label.node)
                .to(0.5, { position: new Vec3(startPos.x, startPos.y + 38, 0) })
                .call(() => { if (label.node.isValid) label.node.destroy(); })
                .start();
            tween(opacity).delay(0.16).to(0.34, { opacity: 0 }).start();
        }
    }

    private spawnFlyingCurrency(worldX: number, worldY: number, amount: number, currency: 'silver' | 'gold') {
        if (!this.gameRoot?.isValid || amount <= 0) return;
        const node = this.createNode(this.gameRoot, currency === 'silver' ? 'FlyingSilver' : 'FlyingGold', worldX, worldY);
        const g = node.addComponent(Graphics);
        g.fillColor = new Color(THEME.HIGHLIGHT_GOLD.r, THEME.HIGHLIGHT_GOLD.g, THEME.HIGHLIGHT_GOLD.b, 85);
        g.circle(0, 0, 16);
        g.fill();
        this.drawCurrencyGlyph(node, 0, 0, currency, 1.05);

        const item = { currency, amount, node };
        this.pendingFlyingCurrencies.push(item);

        const target = currency === 'silver' ? this.silverTargetPos : this.goldTargetPos;
        const popY = worldY + 26;
        tween(node)
            .to(0.1, { position: new Vec3(worldX, popY, 0), scale: new Vec3(1.2, 1.2, 1) })
            .to(0.42, { position: target.clone(), scale: new Vec3(0.85, 0.85, 1) })
            .call(() => {
                const idx = this.pendingFlyingCurrencies.indexOf(item);
                if (idx >= 0) {
                    this.pendingFlyingCurrencies.splice(idx, 1);
                    this.applyCurrencyGain(currency, amount);
                }
                if (node.isValid) node.destroy();
            })
            .start();
    }

    private applyCurrencyGain(currency: 'silver' | 'gold', amount: number) {
        if (currency === 'silver') {
            this.silver += amount;
            if (this.silverValueLabel) this.silverValueLabel.string = `银锭: ${this.silver}`;
            this.pulseNode(this.silverValueLabel?.node);
            this.pulseNode(this.silverIconNode);
        } else {
            this.save.gold += amount;
            this.savePersistentData();
            if (this.goldValueLabel) this.goldValueLabel.string = `金币: ${this.save.gold}`;
            this.pulseNode(this.goldValueLabel?.node);
            this.pulseNode(this.goldIconNode);
        }
        this.refreshUI();
    }

    private pulseNode(node: Node | null | undefined) {
        if (!node || !node.isValid) return;
        Tween.stopAllByTarget(node);
        node.setScale(1, 1, 1);
        tween(node)
            .to(0.075, { scale: new Vec3(1.25, 1.25, 1) })
            .to(0.075, { scale: new Vec3(1, 1, 1) })
            .start();
    }

    private flushPendingCurrencies() {
        for (const item of this.pendingFlyingCurrencies) {
            if (item.node.isValid) {
                Tween.stopAllByTarget(item.node);
                item.node.destroy();
            }
            if (item.currency === 'silver') {
                this.silver += item.amount;
            } else {
                this.save.gold += item.amount;
            }
        }
        if (this.pendingFlyingCurrencies.length > 0) {
            this.savePersistentData();
            this.pendingFlyingCurrencies = [];
        }
    }

    private createUnitAnim(
        body: Node,
        flashRadius: number,
        walkProfile: WalkAnimProfile,
        dustOffsetY: number
    ): UnitAnimState {
        const flash = this.createNode(body, 'HitFlash', 0, 0);
        const fg = flash.addComponent(Graphics);
        fg.fillColor = new Color(255, 224, 195, 130);
        fg.circle(0, 0, flashRadius);
        fg.fill();
        fg.strokeColor = new Color(255, 245, 220, 215);
        fg.lineWidth = 2.5;
        fg.circle(0, 0, flashRadius);
        fg.stroke();
        flash.active = false;
        return {
            attackTimer: 0,
            attackDuration: 0.25,
            attackStyle: 'none',
            attackDir: 1,
            hitTimer: 0,
            hitDuration: 0.1,
            hitDir: 1,
            hitCooldown: 0,
            poseLockTimer: 0,
            flashNode: flash,
            walkProfile,
            isMoving: false,
            moveDir: 1,
            moveSpeedFactor: 1,
            walkBlend: 0,
            dustTimer: 0,
            dustOffsetY
        };
    }

    private setUnitMoving(anim: UnitAnimState, moving: boolean, moveDir: number, speedFactor = 1) {
        anim.isMoving = moving;
        if (moving) {
            anim.moveDir = moveDir >= 0 ? 1 : -1;
            anim.moveSpeedFactor = speedFactor;
        } else {
            anim.walkBlend = 0;
            anim.dustTimer = 0;
        }
    }

    private resetUnitWalkAnim(anim: UnitAnimState) {
        anim.isMoving = false;
        anim.walkBlend = 0;
        anim.moveSpeedFactor = 1;
        anim.poseLockTimer = 0;
        anim.dustTimer = 0;
    }

    private suppressUnitWalkPose(anim: UnitAnimState, duration: number) {
        anim.poseLockTimer = Math.max(anim.poseLockTimer, duration);
        anim.walkBlend = 0;
        anim.dustTimer = 0;
    }

    private triggerUnitAttack(anim: UnitAnimState, style: AttackAnimStyle, duration: number, dir: number) {
        this.suppressUnitWalkPose(anim, duration);
        anim.attackStyle = style;
        anim.attackDuration = Math.max(0.08, duration);
        anim.attackTimer = anim.attackDuration;
        anim.attackDir = dir >= 0 ? 1 : -1;
    }

    private triggerUnitHit(anim: UnitAnimState, knockbackDir: number, heavy = false) {
        this.suppressUnitWalkPose(anim, heavy ? 0.13 : 0.10);
        anim.hitDir = knockbackDir >= 0 ? 1 : -1;
        if (anim.hitCooldown > 0) {
            anim.hitTimer = Math.max(anim.hitTimer, 0.06);
            return;
        }
        anim.hitCooldown = 0.06;
        anim.hitDuration = heavy ? 0.13 : 0.10;
        anim.hitTimer = anim.hitDuration;
    }

    private updateAllUnitAnims(dt: number) {
        if (this.hero?.body?.isValid) {
            const baseScaleX = this.hero.facingRight ? 1 : -1;
            this.updateUnitAnim(this.hero.body, this.hero.anim, dt, baseScaleX, 1);
        }
        for (const soldier of this.soldiers) {
            if (soldier.body?.isValid) {
                this.updateUnitAnim(soldier.body, soldier.anim, dt, 1, 1);
            }
        }
        for (const enemy of this.enemies) {
            if (enemy.body?.isValid) {
                const base = enemy.boss ? 1.45 : 1;
                this.updateUnitAnim(enemy.body, enemy.anim, dt, base, base);
            }
        }
    }

    private updateFootDust(unitNode: Node, anim: UnitAnimState, dt: number, inAction: boolean) {
        if (!anim.isMoving || inAction) {
            anim.dustTimer = 0;
            return;
        }

        anim.dustTimer -= dt;
        if (anim.dustTimer > 0) return;
        anim.dustTimer = this.FOOT_DUST_INTERVAL / Math.max(0.7, anim.moveSpeedFactor);
        if (!this.world?.isValid || this.footDustParticles.length >= this.MAX_FOOT_DUST_PARTICLES) return;

        const node = this.createNode(
            this.world,
            'FootDust',
            unitNode.position.x + (Math.random() - 0.5) * 8,
            unitNode.position.y + anim.dustOffsetY
        );
        const graphics = node.addComponent(Graphics);
        graphics.fillColor = new Color(178, 153, 121, 105);
        graphics.circle(0, 0, 2 + Math.random() * 1.5);
        graphics.fill();
        const opacity = node.addComponent(UIOpacity);
        opacity.opacity = 150;
        node.setSiblingIndex(Math.max(0, unitNode.getSiblingIndex() - 1));
        this.footDustParticles.push({
            node,
            age: 0,
            lifetime: 0.34 + Math.random() * 0.12,
            velocityX: -anim.moveDir * (3 + Math.random() * 5) + (Math.random() - 0.5) * 6,
            velocityY: 7 + Math.random() * 9,
            startOpacity: opacity.opacity
        });
    }

    private updateFootDustParticles(dt: number) {
        for (let i = this.footDustParticles.length - 1; i >= 0; i--) {
            const particle = this.footDustParticles[i];
            if (!particle.node.isValid) {
                this.footDustParticles.splice(i, 1);
                continue;
            }

            particle.age += dt;
            if (particle.age >= particle.lifetime) {
                particle.node.destroy();
                this.footDustParticles.splice(i, 1);
                continue;
            }

            const progress = particle.age / particle.lifetime;
            particle.node.setPosition(
                particle.node.position.x + particle.velocityX * dt,
                particle.node.position.y + particle.velocityY * dt,
                0
            );
            const scale = 0.45 + progress * 0.75;
            particle.node.setScale(scale, scale, 1);
            const opacity = particle.node.getComponent(UIOpacity);
            if (opacity) opacity.opacity = Math.round(particle.startOpacity * (1 - progress));
        }
    }

    private updateUnitAnim(body: Node, anim: UnitAnimState, dt: number, baseScaleX: number, baseScaleY: number) {
        if (anim.hitCooldown > 0) anim.hitCooldown = Math.max(0, anim.hitCooldown - dt);
        if (anim.poseLockTimer > 0) anim.poseLockTimer = Math.max(0, anim.poseLockTimer - dt);
        const inAction = anim.attackTimer > 0 || anim.hitTimer > 0 || anim.poseLockTimer > 0;

        let atkX = 0;
        let atkY = 0;
        let atkAngle = 0;
        let atkSx = 1;
        let atkSy = 1;

        if (anim.attackTimer > 0) {
            anim.attackTimer = Math.max(0, anim.attackTimer - dt);
            const p = 1 - anim.attackTimer / Math.max(0.001, anim.attackDuration);
            const d = anim.attackDir;
            switch (anim.attackStyle) {
                case 'punch': {
                    const lunge = p < 0.38 ? p / 0.38 : Math.max(0, 1 - (p - 0.38) / 0.62);
                    atkX = d * 16 * lunge;
                    atkAngle = -d * 10 * lunge;
                    atkSx = 1 + 0.12 * lunge;
                    atkSy = 1 - 0.08 * lunge;
                    break;
                }
                case 'blade': {
                    if (p < 0.22) {
                        const w = p / 0.22;
                        atkX = -d * 6 * w;
                        atkAngle = d * 12 * w;
                    } else if (p < 0.58) {
                        const s = (p - 0.22) / 0.36;
                        atkX = d * (-6 + 28 * s);
                        atkAngle = d * (12 - 30 * s);
                        atkSx = 1 + 0.18 * s;
                        atkSy = 1 - 0.10 * s;
                    } else {
                        const r = 1 - (p - 0.58) / 0.42;
                        atkX = d * 22 * r;
                        atkAngle = -d * 18 * r;
                        atkSx = 1 + 0.18 * r;
                        atkSy = 1 - 0.10 * r;
                    }
                    break;
                }
                case 'shotgun':
                case 'bladeWave': {
                    const recoil = p < 0.28 ? p / 0.28 : Math.max(0, 1 - (p - 0.28) / 0.72);
                    atkX = -d * 8 * recoil;
                    atkAngle = d * 8 * recoil;
                    atkSx = 1 - 0.08 * recoil;
                    atkSy = 1 + 0.08 * recoil;
                    break;
                }
                case 'infantrySlash': {
                    const lunge = p < 0.35 ? p / 0.35 : Math.max(0, 1 - (p - 0.35) / 0.65);
                    atkX = d * 14 * lunge;
                    atkAngle = -d * 12 * lunge;
                    atkSx = 1 + 0.10 * lunge;
                    break;
                }
                case 'spearThrust': {
                    const thrust = p < 0.32 ? p / 0.32 : Math.max(0, 1 - (p - 0.32) / 0.68);
                    atkX = d * 18 * thrust;
                    atkSx = 1 + 0.16 * thrust;
                    atkSy = 1 - 0.08 * thrust;
                    break;
                }
                case 'heavySmash':
                case 'knightCharge': {
                    const maxPush = anim.attackStyle === 'knightCharge' ? 22 : 16;
                    if (p < 0.26) {
                        const w = p / 0.26;
                        atkX = -d * 5 * w;
                        atkAngle = d * 8 * w;
                    } else if (p < 0.58) {
                        const s = (p - 0.26) / 0.32;
                        atkX = d * (-5 + (maxPush + 5) * s);
                        atkAngle = d * (8 - 25 * s);
                        atkSx = 1 + 0.14 * s;
                    } else {
                        const r = 1 - (p - 0.58) / 0.42;
                        atkX = d * maxPush * r;
                        atkAngle = -d * 17 * r;
                        atkSx = 1 + 0.14 * r;
                    }
                    break;
                }
                case 'bowShot': {
                    if (p < 0.45) {
                        const draw = p / 0.45;
                        atkX = -d * 6 * draw;
                        atkAngle = d * 10 * draw;
                        atkSx = 1 - 0.06 * draw;
                    } else {
                        const rel = Math.max(0, 1 - (p - 0.45) / 0.55);
                        atkX = d * 5 * rel;
                        atkAngle = -d * 4 * rel;
                    }
                    break;
                }
                case 'healerCast': {
                    const wave = Math.sin(p * Math.PI);
                    atkY = 8 * wave;
                    atkAngle = Math.sin(p * Math.PI * 2) * 5;
                    atkSx = 1 + 0.12 * wave;
                    atkSy = 1 + 0.12 * wave;
                    break;
                }
                case 'enemySlash':
                case 'bossSmash': {
                    const maxLunge = anim.attackStyle === 'bossSmash' ? 22 : 15;
                    const maxTilt = anim.attackStyle === 'bossSmash' ? 20 : 14;
                    if (p < 0.32) {
                        const w = p / 0.32;
                        atkX = -d * 6 * w;
                        atkY = 4 * w;
                        atkAngle = d * 10 * w;
                    } else if (p < 0.62) {
                        const s = (p - 0.32) / 0.30;
                        atkX = d * (-6 + (maxLunge + 6) * s);
                        atkY = 4 * (1 - s);
                        atkAngle = d * (10 - (maxTilt + 10) * s);
                        atkSx = 1 + 0.14 * s;
                        atkSy = 1 - 0.08 * s;
                    } else {
                        const r = 1 - (p - 0.62) / 0.38;
                        atkX = d * maxLunge * r;
                        atkAngle = -d * maxTilt * r;
                        atkSx = 1 + 0.14 * r;
                        atkSy = 1 - 0.08 * r;
                    }
                    break;
                }
                default:
                    break;
            }
            if (anim.attackTimer === 0) anim.attackStyle = 'none';
        }

        let hitX = 0;
        let hitY = 0;
        let hitAngle = 0;
        let hitSx = 1;
        let hitSy = 1;
        const isHit = anim.hitTimer > 0;

        if (isHit) {
            anim.hitTimer = Math.max(0, anim.hitTimer - dt);
            const hp = 1 - anim.hitTimer / Math.max(0.001, anim.hitDuration);
            const k = Math.sin(hp * Math.PI);
            hitX = anim.hitDir * 6 * k;
            hitY = 2 * k;
            hitAngle = -anim.hitDir * 10 * k;
            hitSx = 1 - 0.09 * k;
            hitSy = 1 + 0.08 * k;
        }

        let walkAngle = 0;

        if (inAction) {
            anim.walkBlend = 0;
        } else {
            if (anim.isMoving) {
                anim.walkBlend = Math.min(1, anim.walkBlend + dt * 10);
            } else {
                anim.walkBlend = 0;
            }
            if (anim.walkBlend > 0) {
                const prof = anim.walkProfile;
                const dir = anim.moveDir >= 0 ? 1 : -1;
                walkAngle = -dir * prof.leanAngle * anim.walkBlend;
            }
        }

        if (anim.flashNode?.isValid) {
            anim.flashNode.active = anim.hitTimer > 0;
        }
        const sprite = body.getComponent(Sprite);
        if (sprite) {
            sprite.color = anim.hitTimer > 0 ? new Color(255, 205, 190, 255) : Color.WHITE;
        }

        body.setPosition(atkX + hitX, atkY + hitY, 0);
        body.angle = walkAngle + atkAngle + hitAngle;
        body.setScale(baseScaleX * atkSx * hitSx, baseScaleY * atkSy * hitSy, 1);
        const unitNode = body.parent;
        if (unitNode) this.updateFootDust(unitNode, anim, dt, inAction);
    }

    private triggerScreenShake(amplitude = 5, duration = 0.12) {
        this.shakeTimer = Math.max(this.shakeTimer, duration);
        if (!this.world?.isValid) return;
        const ox = (Math.random() * 2 - 1) * amplitude;
        const oy = (Math.random() * 2 - 1) * amplitude;
        this.world.setPosition(ox, oy, 0);
    }

    private updateScreenShake(dt: number) {
        if (this.shakeTimer <= 0 || !this.world?.isValid) return;
        this.shakeTimer = Math.max(0, this.shakeTimer - dt);
        if (this.shakeTimer === 0) {
            this.world.setPosition(0, 0, 0);
        } else {
            const amp = 4 + Math.random() * 2;
            this.world.setPosition((Math.random() * 2 - 1) * amp, (Math.random() * 2 - 1) * amp, 0);
        }
    }

    private updateBufferBars(dt: number) {
        const decay = 48 * dt;
        if (this.hero && this.hero.bufferHp > this.hero.hp) {
            this.hero.bufferHp = Math.max(this.hero.hp, this.hero.bufferHp - decay);
            this.drawHeroHp();
        } else if (this.hero) {
            this.hero.bufferHp = this.hero.hp;
        }
        if (this.gateBufferHp > this.gateHp) {
            this.gateBufferHp = Math.max(this.gateHp, this.gateBufferHp - decay * 0.8);
            this.drawGateBar();
        } else {
            this.gateBufferHp = this.gateHp;
        }
        for (const enemy of this.enemies) {
            if (enemy.bufferHp > enemy.hp) {
                enemy.bufferHp = Math.max(enemy.hp, enemy.bufferHp - decay * 1.4);
                this.drawEnemyBar(enemy);
            } else {
                enemy.bufferHp = enemy.hp;
            }
        }
        for (const soldier of this.soldiers) {
            if (soldier.bufferHp > soldier.hp) {
                soldier.bufferHp = Math.max(soldier.hp, soldier.bufferHp - decay);
            } else {
                soldier.bufferHp = soldier.hp;
            }
            this.drawBufferedBar(soldier.bar, 36, 6, soldier.hp, soldier.bufferHp, soldier.maxHp, THEME.ALLY_GREEN, THEME.BORDER_GOLD);
        }
    }

    private createCurrencyDrop(x: number, amount: number, currency: 'silver' | 'gold') {
        const node = this.createNode(this.world, currency === 'silver' ? 'SilverDrop' : 'GoldDrop', x, this.LANE_Y + 32);
        const g = node.addComponent(Graphics);
        g.fillColor = currency === 'silver' ? new Color(190, 218, 228) : new Color(255, 202, 64);
        g.circle(0, 0, currency === 'silver' ? 9 : 11);
        g.fill();
        g.strokeColor = currency === 'silver' ? new Color(255, 255, 220) : new Color(255, 242, 165);
        g.lineWidth = 3;
        g.moveTo(-3, -4);
        g.lineTo(3, 4);
        g.stroke();
        this.silverDrops.push({ x, age: 0, phase: Math.random() * 6.28, amount, currency, node });
        const pop = tween(node)
            .to(0.12, { scale: new Vec3(1.35, 1.35, 1) })
            .to(0.12, { scale: new Vec3(1, 1, 1) });
        pop.start();
    }

    private updateSilverDrops(dt: number) {
        for (let i = this.silverDrops.length - 1; i >= 0; i--) {
            const drop = this.silverDrops[i];
            drop.age += dt;
            drop.phase += dt * 8;
            drop.node.active = Math.sin(drop.phase) > -0.55;
            drop.node.setPosition(drop.x, this.LANE_Y + 32 + Math.sin(drop.phase * 0.5) * 5);
            const distance = Math.abs(drop.x - this.hero.x);
            if (distance < 38) {
                this.applyCurrencyGain(drop.currency, drop.amount);
                if (drop.currency === 'silver') {
                    this.spawnFloatingText(drop.x, this.LANE_Y + 60, `+${drop.amount}银`, THEME.SILVER_BLUE);
                } else {
                    this.spawnFloatingText(drop.x, this.LANE_Y + 60, `+${drop.amount}金币`, THEME.GOLD_AMBER);
                }
                drop.node.destroy();
                this.silverDrops.splice(i, 1);
                continue;
            }
            if (drop.age > 1.4) {
                drop.x += Math.sign(this.hero.x - drop.x) * Math.min(Math.abs(this.hero.x - drop.x), 65 * dt);
            }
        }
    }

    private spawnFloatingText(x: number, y: number, text: string, color: Color) {
        const label = this.createLabel(this.world, text, x, y, 17, color);
        tween(label.node)
            .to(0.55, { position: new Vec3(x, y + 34, 0) })
            .call(() => { if (label.node.isValid) label.node.destroy(); })
            .start();
    }

    private drawHealEffect(x: number, y: number) {
        const effect = this.createNode(this.world, 'HealEffect', x, y);
        const g = effect.addComponent(Graphics);
        g.strokeColor = new Color(125, 255, 190, 230);
        g.lineWidth = 3;
        g.circle(0, 0, 20);
        g.stroke();
        tween(effect).to(0.26, { scale: new Vec3(1.7, 1.7, 1) }).call(() => { if (effect.isValid) effect.destroy(); }).start();
    }

    private spawnMoveMarker(x: number) {
        const marker = this.createNode(this.world, 'MoveMarker', x, this.LANE_Y - 36);
        const g = marker.addComponent(Graphics);
        g.strokeColor = new Color(255, 226, 112, 220);
        g.lineWidth = 3;
        g.circle(0, 0, 14);
        g.stroke();
        tween(marker).to(0.24, { scale: new Vec3(1.7, 1.7, 1) }).call(() => { if (marker.isValid) marker.destroy(); }).start();
    }

    private drawGateBar() {
        if (!this.gateBar?.isValid) return;
        this.drawBufferedBar(
            this.gateBar,
            244,
            12,
            this.gateHp,
            this.gateBufferHp,
            this.gateMaxHp,
            this.gateHp > 35 ? THEME.ALLY_GREEN : THEME.ENEMY_RED,
            THEME.BORDER_GOLD
        );
        if (this.gateHpLabel) {
            this.gateHpLabel.string = `${this.gateHp}/${this.gateMaxHp}`;
        }
    }

    private refreshUI() {
        if (!this.gameRoot || !this.hero) return;
        const stageTitle = this.endlessMode
            ? `极限模式 · 第 ${this.wave} 波`
            : `第 ${this.currentStage} 关 ${this.STAGE_NAMES[this.currentStage - 1]} · 波 ${this.wave}/${this.wavesPerStage()}`;
        this.infoLabel.string = stageTitle;
        if (this.silverValueLabel) this.silverValueLabel.string = `银锭: ${this.silver}`;
        if (this.goldValueLabel) this.goldValueLabel.string = `金币: ${this.save.gold}`;
        this.drawGateBar();

        const progressGraphics = this.progressBar.getComponent(Graphics) || this.progressBar.addComponent(Graphics);
        progressGraphics.clear();
        progressGraphics.fillColor = THEME.OUTLINE_DARK;
        progressGraphics.roundRect(-178, -6, 356, 12, 4);
        progressGraphics.fill();
        let progress = 0;
        if (this.endlessMode) {
            progress = (this.wave % 5) / 5;
        } else {
            const waveFraction = this.waveSpawnTotal > 0
                ? (this.waveSpawnTotal - this.waveRemaining) / this.waveSpawnTotal
                : 0;
            progress = Math.min(1, (this.wave - 1 + waveFraction) / this.wavesPerStage());
        }
        progressGraphics.fillColor = this.bossWave ? THEME.ENEMY_RED : THEME.ALLY_GREEN;
        progressGraphics.roundRect(-176, -4, 352 * Math.max(0, Math.min(1, progress)), 8, 3);
        progressGraphics.fill();
        progressGraphics.strokeColor = THEME.BORDER_GOLD;
        progressGraphics.lineWidth = 1.4;
        progressGraphics.roundRect(-178, -6, 356, 12, 4);
        progressGraphics.stroke();

        if (this.upgradeLabel) {
            if (this.hero.level < 5) {
                const cost = this.HERO_UPGRADE_COSTS[this.hero.level - 1];
                this.upgradeLabel.string = `英雄升级 Lv.${this.hero.level} → ${this.hero.level + 1} (${cost}银)`;
                this.setButtonState(this.upgradeButton, this.silver >= cost ? 'available' : 'disabled');
            } else {
                this.upgradeLabel.string = '英雄已满级';
                this.setButtonState(this.upgradeButton, 'selected');
            }
        }
        if (this.weaponLabel) {
            this.weaponLabel.string = this.weapon === 'blade'
                ? `烈焰大刀 · ${this.heroCombatStance === 'melee' ? '近战斩击' : '远程刀波'}`
                : `自动攻击 · ${this.heroCombatStance === 'melee' ? '拳头近战' : '散弹远程'}`;
        }
        for (let i = 0; i < this.skillLabels.length; i++) {
            const skill = this.skillLoadout[i];
            const btn = this.skillButtons[i];
            const cdBar = this.skillCooldownBars[i];
            if (!skill) {
                this.skillLabels[i].string = `${i + 1}. 点击装配技能`;
                if (this.skillIconNodes[i]) this.drawEmptySkillIcon(this.skillIconNodes[i], 38);
                if (cdBar) {
                    const cg = cdBar.getComponent(Graphics);
                    if (cg) cg.clear();
                }
                this.setButtonState(btn, 'normal');
                continue;
            }
            const cooldown = this.skillCooldowns[skill];
            const maxCd = this.SKILL_COOLDOWNS[skill];
            this.skillLabels[i].string = `${i + 1}. ${this.SKILL_NAMES[skill]}  ${cooldown > 0 ? `${cooldown.toFixed(1)}s` : '就绪'}`;
            if (this.skillIconNodes[i]) this.drawSkillIcon(this.skillIconNodes[i], skill, 38);
            if (cdBar) {
                const ratio = maxCd > 0 ? Math.max(0, 1 - cooldown / maxCd) : 1;
                this.drawBufferedBar(cdBar, 190, 8, ratio, ratio, 1, cooldown > 0 ? THEME.SILVER_BLUE : THEME.ALLY_GREEN, THEME.BORDER_GOLD);
            }
            this.setButtonState(btn, cooldown > 0 ? 'disabled' : 'available');
        }
        if (this.weaponIconNode) this.drawWeaponStateIcon(this.weaponIconNode, this.weapon);
        for (const type of Object.keys(this.soldierButtonLabels) as SoldierType[]) {
            const label = this.soldierButtonLabels[type];
            const costLabel = this.soldierCostLabels[type];
            const btn = this.soldierButtons[type];
            if (!label) continue;
            const config = this.SOLDIER_CONFIG[type];
            const unlocked = this.isSoldierUnlocked(type);
            if (unlocked) {
                label.string = config.name;
                this.setLabelColor(label, THEME.TEXT_WARM_WHITE);
                if (costLabel) {
                    costLabel.string = `${config.cost} 银`;
                    this.setLabelColor(costLabel, this.silver >= config.cost ? THEME.SILVER_BLUE : THEME.ENEMY_RED);
                }
                this.setButtonState(btn, this.silver >= config.cost ? 'available' : 'disabled');
            } else {
                label.string = `${config.name}(未解锁)`;
                this.setLabelColor(label, THEME.TEXT_WARM_GRAY);
                if (costLabel) {
                    costLabel.string = `通${config.unlockStage}关`;
                    this.setLabelColor(costLabel, THEME.TEXT_WARM_GRAY);
                }
                this.setButtonState(btn, 'disabled');
            }
        }
    }

    private showMessage(text: string, color: Color) {
        this.alertLabel.string = text;
        this.alertLabel.color = color;
        Tween.stopAllByTarget(this.alertLabel.node);
        tween(this.alertLabel.node)
            .delay(1.15)
            .call(() => { if (this.alertLabel?.node.isValid) this.alertLabel.string = ''; })
            .start();
    }

    private endGame() {
        if (this.isGameOver) return;
        this.flushPendingCurrencies();
        this.isGameOver = true;
        this.resultTitle.string = '城门失守';
        this.setLabelColor(this.resultTitle, THEME.ENEMY_RED);
        let rewardText = '';
        if (this.endlessMode) {
            const reward = 150 + this.wave * 45;
            this.save.gold += reward;
            this.save.highestEndlessWave = Math.max(this.save.highestEndlessWave, this.wave);
            this.savePersistentData();
            rewardText = `\n极限结算金币 +${reward} · 最高纪录 ${this.save.highestEndlessWave} 波`;
        }
        this.resultDetail.string = `城门耐久归零 · ${this.endlessMode ? `极限第 ${this.wave} 波` : `第 ${this.currentStage} 关 · 第 ${this.wave} 波`}\n局内银锭：${this.silver} · 局外金币：${this.save.gold}${rewardText}`;
        this.resultNextButton.active = this.endlessMode;
        this.resultNextLabel.string = '再次挑战';
        this.resultNode.active = true;
        this.refreshUI();
        this.sound.playGameOver();
    }

    private soldierGlow(type: SoldierType): Color {
        const colors: Record<SoldierType, Color> = {
            infantry: new Color(99, 184, 232),
            archer: new Color(69, 224, 153),
            spearman: new Color(112, 203, 234),
            heavy: new Color(173, 184, 202),
            healer: new Color(132, 239, 154),
            knight: new Color(245, 180, 77)
        };
        return colors[type];
    }

    private skillGlow(skill: SkillType): Color {
        const colors: Record<SkillType, Color> = {
            shotgunBlast: new Color(255, 116, 49),
            arrowRain: new Color(67, 220, 136),
            iceRing: new Color(80, 190, 255),
            kingHorn: new Color(255, 205, 72),
            firewave: new Color(255, 99, 36),
            inferno: new Color(255, 65, 29)
        };
        return colors[skill];
    }

    private drawIconFrame(node: Node, glow: Color) {
        const transform = node.getComponent(UITransform) || node.addComponent(UITransform);
        transform.setContentSize(44, 44);
        const g = node.getComponent(Graphics) || node.addComponent(Graphics);
        g.clear();
        g.fillColor = new Color(glow.r, glow.g, glow.b, 42);
        g.roundRect(-22, -22, 44, 44, 10);
        g.fill();
        g.strokeColor = THEME.OUTLINE_DARK;
        g.lineWidth = 3;
        g.roundRect(-21, -21, 42, 42, 9);
        g.stroke();
        g.fillColor = THEME.PANEL_BG;
        g.roundRect(-18, -18, 36, 36, 7);
        g.fill();
        g.strokeColor = THEME.BORDER_GOLD;
        g.lineWidth = 1.6;
        g.roundRect(-18, -18, 36, 36, 7);
        g.stroke();
        g.strokeColor = new Color(glow.r, glow.g, glow.b, 210);
        g.lineWidth = 1.4;
        g.roundRect(-15.5, -15.5, 31, 31, 5);
        g.stroke();
        g.strokeColor = THEME.INNER_HIGHLIGHT;
        g.lineWidth = 1.2;
        g.moveTo(-11, 15);
        g.lineTo(11, 15);
        g.stroke();
    }

    private fillIconPolygon(g: Graphics, color: Color, points: [number, number][]) {
        if (points.length < 3) return;
        g.fillColor = color;
        g.moveTo(points[0][0], points[0][1]);
        for (let i = 1; i < points.length; i++) g.lineTo(points[i][0], points[i][1]);
        g.close();
        g.fill();
    }

    private strokeIconPath(g: Graphics, color: Color, width: number, points: [number, number][]) {
        if (points.length < 2) return;
        g.strokeColor = color;
        g.lineWidth = width;
        g.moveTo(points[0][0], points[0][1]);
        for (let i = 1; i < points.length; i++) g.lineTo(points[i][0], points[i][1]);
        g.stroke();
    }

    private drawIconStar(g: Graphics, x: number, y: number, radius: number, innerRadius: number, color: Color) {
        const points: [number, number][] = [];
        for (let i = 0; i < 8; i++) {
            const angle = -Math.PI / 2 + i * Math.PI / 4;
            const r = i % 2 === 0 ? radius : innerRadius;
            points.push([x + Math.cos(angle) * r, y + Math.sin(angle) * r]);
        }
        this.fillIconPolygon(g, color, points);
    }

    private drawSoldierIcon(node: Node, type: SoldierType) {
        this.drawIconFrame(node, this.soldierGlow(type));
        const g = node.getComponent(Graphics)!;
        if (type === 'infantry') {
            this.fillIconPolygon(g, new Color(85, 153, 191), [[-15, 11], [-13, -5], [0, -13], [13, -5], [15, 11], [0, 17]]);
            this.strokeIconPath(g, new Color(218, 238, 244), 2, [[-15, 11], [-13, -5], [0, -13], [13, -5], [15, 11], [0, 17], [-15, 11]]);
            this.strokeIconPath(g, new Color(146, 205, 225), 1.4, [[0, -10], [0, 13]]);
            this.fillIconPolygon(g, new Color(224, 231, 221), [[4, -15], [8, -17], [14, 8], [11, 13], [8, 8]]);
            this.fillIconPolygon(g, new Color(197, 149, 77), [[1, -8], [6, -8], [13, 9], [9, 11]]);
            this.strokeIconPath(g, new Color(239, 200, 111), 2.4, [[2, -8], [10, -5]]);
        } else if (type === 'archer') {
            g.strokeColor = new Color(62, 215, 145);
            g.lineWidth = 3;
            g.arc(-7, 0, 14, -1.08, 1.08, false);
            g.stroke();
            this.strokeIconPath(g, new Color(202, 242, 206), 1.3, [[-3, -12], [-3, 12]]);
            this.strokeIconPath(g, new Color(224, 193, 91), 2.2, [[-9, -11], [12, 10]]);
            this.fillIconPolygon(g, new Color(255, 220, 118), [[12, 10], [6, 8], [10, 4]]);
            this.strokeIconPath(g, new Color(146, 113, 56), 1.2, [[-11, 0], [-4, 0]]);
        } else if (type === 'spearman') {
            this.strokeIconPath(g, new Color(185, 157, 105), 2.5, [[-14, -13], [13, 13]]);
            this.strokeIconPath(g, new Color(205, 177, 115), 2.5, [[-14, 13], [13, -13]]);
            this.fillIconPolygon(g, new Color(204, 230, 238), [[11, 10], [18, 17], [9, 15]]);
            this.fillIconPolygon(g, new Color(204, 230, 238), [[11, -10], [18, -17], [9, -15]]);
            this.fillIconPolygon(g, new Color(193, 220, 232), [[-11, -10], [-18, -17], [-9, -15]]);
            this.fillIconPolygon(g, new Color(193, 220, 232), [[-11, 10], [-18, 17], [-9, 15]]);
            g.fillColor = new Color(226, 191, 103);
            g.circle(0, 0, 3.2);
            g.fill();
        } else if (type === 'heavy') {
            this.fillIconPolygon(g, new Color(108, 132, 151), [[-16, 13], [-15, -12], [-5, -17], [8, -14], [13, -8], [12, 13], [-1, 17]]);
            this.strokeIconPath(g, new Color(204, 218, 227), 1.8, [[-16, 13], [-15, -12], [-5, -17], [8, -14], [13, -8], [12, 13], [-1, 17], [-16, 13]]);
            this.strokeIconPath(g, new Color(160, 181, 193), 1.2, [[-7, -13], [-4, 12]]);
            this.fillIconPolygon(g, new Color(175, 184, 194), [[6, -12], [12, -16], [17, -10], [12, -7], [16, 8], [12, 13], [9, 6]]);
            this.strokeIconPath(g, new Color(237, 199, 116), 2, [[5, -11], [12, -7]]);
            this.fillIconPolygon(g, new Color(214, 223, 226), [[-6, -16], [-2, -20], [2, -16], [0, -12]]);
        } else if (type === 'healer') {
            this.strokeIconPath(g, new Color(210, 170, 82), 3, [[-8, -15], [-3, 13]]);
            this.strokeIconPath(g, new Color(113, 223, 145), 1.4, [[-7, -13], [-2, 11]]);
            g.fillColor = new Color(132, 241, 161);
            g.circle(-9, -13, 4);
            g.fill();
            g.strokeColor = new Color(239, 219, 117);
            g.lineWidth = 1.8;
            g.circle(-9, -13, 5.5);
            g.stroke();
            this.drawIconStar(g, 8, -4, 8, 3.2, new Color(143, 239, 167));
            this.fillIconPolygon(g, new Color(226, 255, 196), [[-1, 1], [2, 1], [2, 5], [6, 5], [6, 8], [2, 8], [2, 12], [-1, 12], [-1, 8], [-5, 8], [-5, 5], [-1, 5]]);
        } else {
            this.fillIconPolygon(g, new Color(173, 53, 56), [[-12, -9], [-18, -16], [-7, -13], [-3, -8], [3, -8], [7, -13], [18, -16], [12, -7], [8, -3], [8, 11], [0, 16], [-8, 11], [-8, -3]]);
            this.strokeIconPath(g, new Color(246, 209, 113), 1.6, [[-12, -9], [-18, -16], [-7, -13], [-3, -8], [3, -8], [7, -13], [18, -16], [12, -7]]);
            this.fillIconPolygon(g, new Color(222, 187, 94), [[-5, -11], [-3, -17], [0, -12], [3, -17], [5, -11]]);
            g.fillColor = new Color(234, 213, 160);
            g.circle(0, 0, 3);
            g.fill();
            this.strokeIconPath(g, new Color(234, 197, 99), 2.4, [[8, -13], [16, 12]]);
            this.fillIconPolygon(g, new Color(255, 219, 111), [[13, 8], [19, 16], [10, 12]]);
        }
    }

    private getSkillFrame(skill: SkillType): SpriteFrame | null {
        if (skill === 'shotgunBlast') return this.skillShotgunBlastSprite;
        if (skill === 'arrowRain') return this.skillArrowRainSprite;
        if (skill === 'iceRing') return this.skillIceRingSprite;
        if (skill === 'kingHorn') return this.skillKingHornSprite;
        if (skill === 'firewave') return this.skillFirewaveSprite;
        if (skill === 'inferno') return this.skillInfernoSprite;
        return null;
    }

    private drawSkillIcon(node: Node, skill: SkillType, size = 44) {
        const frame = this.getSkillFrame(skill);
        const cacheKey = frame ? `SpriteSkill:${skill}:${size}` : `VectorSkill:${skill}:${size}`;
        if (node.name === cacheKey) return;
        node.name = cacheKey;
        this.drawIconFrame(node, this.skillGlow(skill));
        node.setScale(size / 44, size / 44, 1);
        let spriteNode = node.getChildByName('SkillSprite');
        if (frame) {
            if (!spriteNode) {
                spriteNode = this.createNode(node, 'SkillSprite', 0, 0);
                spriteNode.addComponent(UITransform).setContentSize(36, 36);
                const sp = spriteNode.addComponent(Sprite);
                sp.sizeMode = Sprite.SizeMode.CUSTOM;
            }
            spriteNode.active = true;
            spriteNode.getComponent(Sprite)!.spriteFrame = frame;
            return;
        }
        if (spriteNode) spriteNode.active = false;
        const g = node.getComponent(Graphics)!;
        if (skill === 'shotgunBlast') {
            this.fillIconPolygon(g, new Color(229, 83, 39), [[-16, -7], [-8, -11], [-3, -5], [-5, 2], [-13, 5]]);
            this.fillIconPolygon(g, new Color(255, 174, 62), [[-11, -7], [-7, -9], [-4, -4], [-7, 0], [-11, 1]]);
            this.strokeIconPath(g, new Color(255, 207, 100), 1.5, [[-4, 0], [8, 11]]);
            this.strokeIconPath(g, new Color(255, 207, 100), 1.5, [[-4, 0], [12, 2]]);
            this.strokeIconPath(g, new Color(255, 207, 100), 1.5, [[-4, 0], [8, -8]]);
            for (const [x, y] of [[9, 12], [14, 2], [9, -9]]) {
                g.fillColor = new Color(255, 231, 142);
                g.circle(x, y, 2.2);
                g.fill();
            }
        } else if (skill === 'arrowRain') {
            for (let i = 0; i < 3; i++) {
                const offset = (i - 1) * 7;
                this.strokeIconPath(g, new Color(88, 230, 147), 1.8, [[-13 + offset, -10], [8 + offset, 11]]);
                this.fillIconPolygon(g, new Color(204, 255, 176), [[8 + offset, 11], [5 + offset, 3], [13 + offset, 8]]);
                this.strokeIconPath(g, new Color(178, 221, 130), 1, [[-8 + offset, -4], [-12 + offset, -3]]);
            }
        } else if (skill === 'iceRing') {
            g.strokeColor = new Color(83, 208, 255, 220);
            g.lineWidth = 1.8;
            g.circle(0, 0, 14);
            g.stroke();
            g.strokeColor = new Color(163, 239, 255);
            g.lineWidth = 2.2;
            for (let i = 0; i < 6; i++) {
                const a = i * Math.PI / 3;
                const x = Math.cos(a) * 12;
                const y = Math.sin(a) * 12;
                this.strokeIconPath(g, new Color(177, 242, 255), 1.8, [[-x, -y], [x, y]]);
                const px = -Math.sin(a) * 3;
                const py = Math.cos(a) * 3;
                this.strokeIconPath(g, new Color(177, 242, 255), 1.3, [[x, y], [x - Math.cos(a) * 4 + px, y - Math.sin(a) * 4 + py]]);
                this.strokeIconPath(g, new Color(177, 242, 255), 1.3, [[x, y], [x - Math.cos(a) * 4 - px, y - Math.sin(a) * 4 - py]]);
            }
            this.fillIconPolygon(g, new Color(202, 250, 255), [[0, 8], [3, 0], [0, -8], [-3, 0]]);
        } else if (skill === 'kingHorn') {
            this.fillIconPolygon(g, new Color(190, 133, 38), [[-14, -5], [-6, -6], [-3, -10], [1, -8], [3, -3], [15, -12], [17, -9], [8, 3], [6, 10], [0, 8], [-5, 3], [-14, 3]]);
            this.strokeIconPath(g, new Color(255, 219, 110), 1.7, [[-14, -5], [-6, -6], [-3, -10], [1, -8], [3, -3], [15, -12]]);
            this.fillIconPolygon(g, new Color(255, 214, 92), [[-15, -8], [-15, 0], [-11, 0], [-11, -7]]);
            g.strokeColor = new Color(255, 220, 103, 210);
            g.lineWidth = 1.6;
            g.arc(0, 0, 19, -0.65, 0.65, false);
            g.stroke();
            g.arc(1, 0, 22, -0.48, 0.48, false);
            g.stroke();
        } else if (skill === 'firewave') {
            this.fillIconPolygon(g, new Color(212, 54, 29), [[-17, -5], [-9, -2], [-4, 4], [3, 8], [8, 14], [8, 5], [15, 9], [13, 1], [17, -6], [8, -3], [3, -12], [1, -4], [-6, -11], [-7, -3]]);
            this.fillIconPolygon(g, new Color(255, 150, 43), [[-12, -3], [-5, -1], [0, 5], [6, 8], [4, 1], [10, 4], [8, -2], [12, -5], [4, -3], [1, -8], [-2, -2], [-7, -7]]);
            this.strokeIconPath(g, new Color(255, 225, 125), 2, [[-14, 11], [-6, 8], [2, 10], [12, 7]]);
        } else {
            this.fillIconPolygon(g, new Color(215, 72, 32), [[-4, 15], [-7, 7], [-5, -10], [-2, -17], [1, -10], [4, -17], [7, -9], [6, 9], [3, 15]]);
            this.fillIconPolygon(g, new Color(220, 224, 218), [[-2, 12], [-1, -10], [1, -14], [3, -10], [4, 12], [1, 17]]);
            this.strokeIconPath(g, new Color(255, 204, 87), 2.4, [[-9, 15], [-5, 9], [-7, 4]]);
            this.strokeIconPath(g, new Color(255, 130, 42), 2.4, [[9, 15], [5, 9], [7, 4]]);
            this.fillIconPolygon(g, new Color(184, 130, 58), [[-6, 13], [6, 13], [8, 17], [-8, 17]]);
        }
    }

    private drawEmptySkillIcon(node: Node, size = 44) {
        const cacheKey = `VectorSkill:empty:${size}`;
        if (node.name === cacheKey) return;
        node.name = cacheKey;
        const spriteNode = node.getChildByName('SkillSprite');
        if (spriteNode) spriteNode.active = false;
        this.drawIconFrame(node, new Color(131, 150, 165));
        node.setScale(size / 44, size / 44, 1);
        const g = node.getComponent(Graphics)!;
        g.fillColor = new Color(196, 209, 218);
        for (const x of [-7, 0, 7]) {
            g.circle(x, 0, 2);
            g.fill();
        }
    }

    private drawWeaponStateIcon(node: Node, weapon: WeaponType) {
        const cacheKey = `WeaponState:${weapon}`;
        if (node.name === cacheKey) return;
        node.name = cacheKey;
        const glow = weapon === 'blade' ? new Color(255, 98, 42) : new Color(231, 186, 92);
        this.drawIconFrame(node, glow);
        const g = node.getComponent(Graphics)!;
        if (weapon === 'blade') {
            this.fillIconPolygon(g, new Color(228, 229, 218), [[-5, -16], [1, -17], [11, 9], [8, 14], [4, 10]]);
            this.strokeIconPath(g, new Color(255, 166, 54), 2.8, [[-8, -8], [9, 4]]);
            this.fillIconPolygon(g, new Color(170, 55, 39), [[-15, 12], [-8, 6], [-2, 12], [-8, 17]]);
            this.strokeIconPath(g, new Color(255, 122, 42), 1.8, [[-15, -10], [-11, -15], [-10, -9]]);
            this.strokeIconPath(g, new Color(255, 122, 42), 1.8, [[14, -8], [17, -13], [17, -6]]);
        } else {
            this.fillIconPolygon(g, new Color(163, 176, 181), [[-15, 3], [-5, 3], [1, -1], [12, -1], [14, 3], [8, 7], [-1, 7], [-5, 12], [-12, 11]]);
            this.fillIconPolygon(g, new Color(195, 205, 205), [[-6, 3], [-2, -3], [11, -3], [15, 0], [11, 3]]);
            this.strokeIconPath(g, new Color(224, 187, 105), 2.4, [[-8, -2], [-4, 4]]);
            this.fillIconPolygon(g, new Color(126, 91, 62), [[-13, 8], [-7, 8], [-6, 15], [-12, 15]]);
            this.fillIconPolygon(g, new Color(240, 178, 75), [[14, -5], [18, -1], [14, 2], [10, -1]]);
        }
    }

    private createPanel(parent: Node, name: string, x: number, y: number, width: number, height: number, primary = true, epicBorder = false): Node {
        const node = this.createNode(parent, name, x, y);
        node.addComponent(UITransform).setContentSize(width, height);

        const shadow = this.createNode(node, 'ShadowLayer', 0, -4);
        shadow.addComponent(UITransform).setContentSize(width, height);
        const sg = shadow.addComponent(Graphics);
        sg.fillColor = THEME.DROP_SHADOW;
        sg.roundRect(-width / 2, -height / 2, width, height, 10);
        sg.fill();

        const body = this.createNode(node, 'BodyLayer', 0, 0);
        body.addComponent(UITransform).setContentSize(width, height);
        const bg = body.addComponent(Graphics);
        bg.fillColor = primary ? THEME.PANEL_BG : THEME.CARD_BG;
        bg.roundRect(-width / 2, -height / 2, width, height, 10);
        bg.fill();
        bg.fillColor = new Color(12, 9, 8, 95);
        bg.roundRect(-width / 2 + 2, -height / 2 + 2, width - 4, Math.max(8, Math.floor(height * 0.28)), 8);
        bg.fill();
        bg.strokeColor = epicBorder ? THEME.HIGHLIGHT_GOLD : THEME.BORDER_GOLD;
        bg.lineWidth = epicBorder ? 3 : 2;
        bg.roundRect(-width / 2, -height / 2, width, height, 10);
        bg.stroke();

        if (width >= 200 && height >= 120) {
            bg.fillColor = epicBorder ? THEME.HIGHLIGHT_GOLD : THEME.BORDER_GOLD;
            const inset = 10;
            for (const [rx, ry] of [
                [-width / 2 + inset, height / 2 - inset],
                [width / 2 - inset, height / 2 - inset],
                [-width / 2 + inset, -height / 2 + inset],
                [width / 2 - inset, -height / 2 + inset]
            ]) {
                bg.circle(rx, ry, 2.5);
                bg.fill();
            }
        }

        const highlight = this.createNode(node, 'HighlightLayer', 0, 0);
        highlight.addComponent(UITransform).setContentSize(width, height);
        const hg = highlight.addComponent(Graphics);
        hg.strokeColor = THEME.INNER_HIGHLIGHT;
        hg.lineWidth = 1;
        hg.moveTo(-width / 2 + 10, height / 2 - 2);
        hg.lineTo(width / 2 - 10, height / 2 - 2);
        hg.stroke();

        return node;
    }

    private createStyledButton(
        parent: Node,
        name: string,
        x: number,
        y: number,
        width: number,
        height: number,
        onClick: () => void,
        accentColor?: Color
    ): UIButtonHandle {
        const w = Math.max(84, width);
        const h = Math.max(56, height);
        const node = this.createNode(parent, name, x, y);
        node.addComponent(UITransform).setContentSize(w, h);

        const shadowLayer = this.createNode(node, 'ShadowLayer', 0, -4);
        shadowLayer.addComponent(UITransform).setContentSize(w, h);
        const sg = shadowLayer.addComponent(Graphics);
        sg.fillColor = THEME.DROP_SHADOW;
        sg.roundRect(-w / 2, -h / 2, w, h, 10);
        sg.fill();

        const bodyLayer = this.createNode(node, 'BodyLayer', 0, 0);
        bodyLayer.addComponent(UITransform).setContentSize(w, h);
        bodyLayer.addComponent(Graphics);

        const highlightLayer = this.createNode(node, 'HighlightLayer', 0, 0);
        highlightLayer.addComponent(UITransform).setContentSize(w, h);
        const hg = highlightLayer.addComponent(Graphics);
        hg.strokeColor = THEME.INNER_HIGHLIGHT;
        hg.lineWidth = 1;
        hg.moveTo(-w / 2 + 10, h / 2 - 2);
        hg.lineTo(w / 2 - 10, h / 2 - 2);
        hg.stroke();

        const btn = node.addComponent(Button);
        btn.target = node;
        btn.transition = Button.Transition.SCALE;
        btn.zoomScale = 0.92;
        btn.duration = 0.08;
        node.on(Button.EventType.CLICK, () => {
            if (!btn.interactable) return;
            this.sound.unlock();
            onClick();
        });

        const handle: UIButtonHandle = {
            node,
            button: btn,
            bodyLayer,
            highlightLayer,
            width: w,
            height: h,
            accentColor
        };
        this.setButtonState(handle, 'normal');
        return handle;
    }

    private setButtonState(handle: UIButtonHandle | null | undefined, state: ButtonState) {
        if (!handle || !handle.node.isValid) return;
        if (handle.state === state) return;
        handle.state = state;
        const disabled = state === 'disabled';
        handle.button.interactable = !disabled;

        const g = handle.bodyLayer.getComponent(Graphics) || handle.bodyLayer.addComponent(Graphics);
        g.clear();
        const w = handle.width;
        const h = handle.height;
        const fill = disabled
            ? new Color(42, 38, 36, 225)
            : state === 'selected'
                ? THEME.CARD_SELECTED_BG
                : state === 'available'
                    ? THEME.CARD_READY_BG
                    : THEME.CARD_BG;
        g.fillColor = fill;
        g.roundRect(-w / 2, -h / 2, w, h, 10);
        g.fill();

        if (handle.accentColor && !disabled) {
            g.fillColor = new Color(handle.accentColor.r, handle.accentColor.g, handle.accentColor.b, state === 'available' ? 42 : 24);
            g.roundRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 8);
            g.fill();
        } else {
            g.fillColor = new Color(12, 9, 8, 80);
            g.roundRect(-w / 2 + 2, -h / 2 + 2, w - 4, Math.max(8, Math.floor(h * 0.3)), 8);
            g.fill();
        }

        const borderColor = disabled
            ? THEME.DISABLED_GRAY
            : state === 'selected' || state === 'available'
                ? THEME.HIGHLIGHT_GOLD
                : THEME.BORDER_GOLD;
        g.strokeColor = borderColor;
        g.lineWidth = state === 'selected' ? 3 : 2;
        g.roundRect(-w / 2, -h / 2, w, h, 10);
        g.stroke();

        const hg = handle.highlightLayer.getComponent(Graphics);
        if (hg) {
            hg.clear();
            hg.strokeColor = disabled ? new Color(119, 119, 119, 70) : THEME.INNER_HIGHLIGHT;
            hg.lineWidth = 1;
            hg.moveTo(-w / 2 + 10, h / 2 - 2);
            hg.lineTo(w / 2 - 10, h / 2 - 2);
            hg.stroke();
        }

        this.applyDisabledTintRecursively(handle.node, disabled);
    }

    private applyDisabledTintRecursively(root: Node, disabled: boolean) {
        for (const child of root.children) {
            if (child.name === 'ShadowLayer' || child.name === 'BodyLayer' || child.name === 'HighlightLayer') continue;
            const sprite = child.getComponent(Sprite);
            if (sprite) {
                sprite.color = disabled ? THEME.DISABLED_GRAY : Color.WHITE;
            }
            const label = child.getComponent(Label);
            if (label) {
                let base = this.labelBaseColors.get(label);
                if (!base) {
                    base = label.color.clone();
                    this.labelBaseColors.set(label, base);
                }
                label.color = disabled
                    ? new Color(Math.floor(base.r * 0.47), Math.floor(base.g * 0.47), Math.floor(base.b * 0.47), base.a)
                    : base;
            }
            this.applyDisabledTintRecursively(child, disabled);
        }
    }

    private createBox(parent: Node, name: string, x: number, y: number, width: number, height: number, color: Color): Node {
        const node = this.createNode(parent, name, x, y);
        node.addComponent(UITransform).setContentSize(width, height);
        const g = node.addComponent(Graphics);
        g.fillColor = color;
        g.roundRect(-width / 2, -height / 2, width, height, 10);
        g.fill();
        g.strokeColor = THEME.BORDER_GOLD;
        g.lineWidth = 2;
        g.roundRect(-width / 2, -height / 2, width, height, 10);
        g.stroke();
        return node;
    }

    private createLabel(
        parent: Node,
        text: string,
        x: number,
        y: number,
        fontSize: number,
        color: Color = THEME.TEXT_WARM_WHITE,
        outlineWidth = 2
    ): Label {
        const node = this.createNode(parent, 'Label', x, y);
        const tf = node.getComponent(UITransform) || node.addComponent(UITransform);
        tf.setAnchorPoint(0.5, 0.5);
        tf.setContentSize(Math.max(tf.width, 80), Math.max(36, fontSize + 18));
        const label = node.addComponent(Label);
        label.string = text;
        label.fontSize = fontSize;
        label.lineHeight = Math.max(fontSize + 10, 28);
        label.horizontalAlign = Label.HorizontalAlign.CENTER;
        label.verticalAlign = Label.VerticalAlign.CENTER;
        label.overflow = Label.Overflow.NONE;
        label.color = color;
        this.labelBaseColors.set(label, color.clone());
        if (outlineWidth > 0) {
            const outline = node.getComponent(LabelOutline) || node.addComponent(LabelOutline);
            outline.color = THEME.OUTLINE_DARK;
            outline.width = outlineWidth;
            (label as any).enableOutline = true;
            (label as any).outlineColor = THEME.OUTLINE_DARK;
            (label as any).outlineWidth = outlineWidth;
        }
        return label;
    }

    private setLabelColor(label: Label | null | undefined, color: Color) {
        if (!label) return;
        this.labelBaseColors.set(label, color.clone());
        label.color = color;
    }

    private drawBufferedBar(
        node: Node,
        width: number,
        height: number,
        hp: number,
        bufferHp: number,
        maxHp: number,
        fillColor: Color,
        borderColor: Color = THEME.BORDER_GOLD
    ) {
        const g = node.getComponent(Graphics) || node.addComponent(Graphics);
        g.clear();
        const safeMax = Math.max(1, maxHp);
        const ratio = Math.max(0, Math.min(1, hp / safeMax));
        const bufRatio = Math.max(ratio, Math.min(1, bufferHp / safeMax));
        g.fillColor = THEME.OUTLINE_DARK;
        g.roundRect(-width / 2, -height / 2, width, height, 3);
        g.fill();
        const innerW = width - 2;
        const innerH = height - 2;
        if (bufRatio > ratio + 0.005) {
            g.fillColor = THEME.HP_BUFFER;
            g.rect(-innerW / 2, -innerH / 2, innerW * bufRatio, innerH);
            g.fill();
        }
        if (ratio > 0) {
            g.fillColor = fillColor;
            g.rect(-innerW / 2, -innerH / 2, innerW * ratio, innerH);
            g.fill();
        }
        g.strokeColor = borderColor;
        g.lineWidth = 1.5;
        g.roundRect(-width / 2, -height / 2, width, height, 3);
        g.stroke();
    }

    private createNode(parent: Node, name: string, x = 0, y = 0): Node {
        const node = new Node(name);
        node.setPosition(x, y);
        parent.addChild(node);
        this.setLayerRecursively(node);
        return node;
    }

    private setLayerRecursively(node: Node) {
        node.layer = Layers.Enum.UI_2D;
        for (const child of node.children) this.setLayerRecursively(child);
    }
}
