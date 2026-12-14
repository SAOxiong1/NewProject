import { _decorator, Component, Node, Graphics, Color, Label, LabelOutline, Button, UIOpacity, UITransform, Widget, Vec3, EventTouch, Sprite, SpriteFrame, ImageAsset, Texture2D, Tween, tween, Layers, sys, view, AudioClip, AudioSource, assetManager, AssetManager, Mask, BlockInputEvents } from 'cc';
const { ccclass, property } = _decorator;

type WeaponType = 'shotgun' | 'blade';
type SkillType = 'shotgunBlast' | 'arrowRain' | 'iceRing' | 'kingHorn' | 'firewave' | 'inferno';
type ProjectileVisual = 'default' | 'shotgunBlast' | 'firewave';
type SoldierType = 'infantry' | 'archer' | 'spearman' | 'heavy' | 'healer' | 'knight';
type EnemyType = 'club' | 'archer' | 'spear' | 'swordShield' | 'axe' | 'flail' | 'trident' | 'imp' | 'drum';
type SkillSlot = 0 | 1;
type PermanentUpgrade = 'health' | 'attack' | 'weapon' | 'skill';
type RoguelikeUpgradeType =
    | 'heroPower'
    | 'barracksDiscount'
    | 'soldierFrenzy'
    | 'gateFortitude'
    | 'skillMastery'
    | 'archerVolley'
    | 'infantryThorns';
type ButtonState = 'normal' | 'available' | 'selected' | 'disabled';
type ModalType = 'healthNotice' | 'pause' | 'settings' | 'gallery' | 'comingSoon' | 'sidebarReward' | 'camp' | 'stageSelect' | 'signIn' | 'dailyTasks' | 'roguelikeUpgrade';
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

const ROGUELIKE_UPGRADE_POOL: RoguelikeUpgradeType[] = [
    'heroPower', 'barracksDiscount', 'soldierFrenzy', 'gateFortitude', 'skillMastery', 'archerVolley', 'infantryThorns'
];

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

interface BufferedBarDrawState {
    width: number;
    height: number;
    hp: number;
    bufferHp: number;
    maxHp: number;
    fillColor: Color;
    borderColor: Color;
}

interface MenuButtonBounds {
    top?: number;
    bottom?: number;
    height?: number;
}

type UIButtonVariant = 'default' | 'primaryGold' | 'secondarySlate';

interface UIButtonHandle {
    node: Node;
    button: Button;
    bodyLayer: Node;
    highlightLayer: Node;
    shadowLayer?: Node;
    width: number;
    height: number;
    accentColor?: Color;
    state?: ButtonState;
    variant?: UIButtonVariant;
    spriteFrame?: SpriteFrame | null;
    autoSpriteKey?: 'btn_battle_card' | 'btn_square_icon';
}

const THEME = {
    PANEL_BG: new Color(22, 26, 35, 244),         // #161A23 深石板夜蓝
    DOCK_BG: new Color(20, 24, 32, 236),          // #141820
    CARD_BG: new Color(34, 40, 52, 242),          // #222834
    CARD_READY_BG: new Color(42, 50, 66, 246),    // #2A3242
    CARD_SELECTED_BG: new Color(52, 60, 78, 250), // #343C4E
    BORDER_GOLD: new Color(214, 168, 72, 255),    // #D6A848 暖金铆钉边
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

interface EnemyConfig {
    unlockStage: number;
    hp: number;
    speed: number;
    attackDamage: number;
    attackRange: number;
    attackCooldown: number;
    gateDamage: number;
    silverReward: number;
    goldReward: number;
    damageReduction: number;
    displayScale: number;
    supportRange: number;
    color: Color;
}

const ENEMY_TYPES: EnemyType[] = [
    'club', 'archer', 'spear', 'swordShield', 'axe', 'flail', 'trident', 'imp', 'drum'
];

const ENEMY_CONFIG: Record<EnemyType, EnemyConfig> = {
    club: {
        unlockStage: 1, hp: 82, speed: 48, attackDamage: 13,
        attackRange: 42, attackCooldown: 0.85, gateDamage: 12, silverReward: 5,
        goldReward: 3, damageReduction: 0, displayScale: 1, supportRange: 0,
        color: new Color(191, 69, 53)
    },
    archer: {
        unlockStage: 3, hp: 68, speed: 38, attackDamage: 15,
        attackRange: 220, attackCooldown: 1.25, gateDamage: 9, silverReward: 6,
        goldReward: 4, damageReduction: 0, displayScale: 1, supportRange: 0,
        color: new Color(166, 78, 60)
    },
    spear: {
        unlockStage: 6, hp: 118, speed: 42, attackDamage: 21,
        attackRange: 68, attackCooldown: 1.02, gateDamage: 17, silverReward: 8,
        goldReward: 6, damageReduction: 0, displayScale: 1.06, supportRange: 0,
        color: new Color(169, 82, 54)
    },
    swordShield: {
        unlockStage: 9, hp: 196, speed: 29, attackDamage: 19,
        attackRange: 46, attackCooldown: 1.02, gateDamage: 19, silverReward: 10,
        goldReward: 7, damageReduction: 0.48, displayScale: 1.08, supportRange: 0,
        color: new Color(131, 57, 55)
    },
    axe: {
        unlockStage: 13, hp: 158, speed: 35, attackDamage: 30,
        attackRange: 52, attackCooldown: 1.18, gateDamage: 25, silverReward: 12,
        goldReward: 9, damageReduction: 0, displayScale: 1.1, supportRange: 0,
        color: new Color(178, 78, 48)
    },
    flail: {
        unlockStage: 17, hp: 185, speed: 31, attackDamage: 27,
        attackRange: 78, attackCooldown: 1.32, gateDamage: 27, silverReward: 15,
        goldReward: 11, damageReduction: 0, displayScale: 1.18, supportRange: 0,
        color: new Color(149, 64, 58)
    },
    trident: {
        unlockStage: 21, hp: 218, speed: 34, attackDamage: 33,
        attackRange: 92, attackCooldown: 1.08, gateDamage: 31, silverReward: 18,
        goldReward: 13, damageReduction: 0, displayScale: 1.17, supportRange: 0,
        color: new Color(142, 78, 70)
    },
    imp: {
        unlockStage: 25, hp: 96, speed: 76, attackDamage: 20,
        attackRange: 38, attackCooldown: 0.48, gateDamage: 17, silverReward: 17,
        goldReward: 14, damageReduction: 0, displayScale: 0.78, supportRange: 0,
        color: new Color(194, 66, 66)
    },
    drum: {
        unlockStage: 27, hp: 226, speed: 25, attackDamage: 16,
        attackRange: 48, attackCooldown: 1.05, gateDamage: 21, silverReward: 20,
        goldReward: 16, damageReduction: 0, displayScale: 1.1, supportRange: 230,
        color: new Color(171, 82, 49)
    }
};

const ENEMY_GALLERY_NAMES: Record<EnemyType, string> = {
    club: '骷髅棍兵',
    archer: '骷髅弓手',
    spear: '骷髅长枪兵',
    swordShield: '骷髅刀盾兵',
    axe: '骷髅战斧兵',
    flail: '骷髅链锤兵',
    trident: '骷髅三叉戟兵',
    imp: '骷髅小鬼',
    drum: '骷髅战鼓手'
};

const ENEMY_GALLERY_HINTS: Record<EnemyType, string> = {
    club: '近战突进，持续压迫城门',
    archer: '远程射击，威胁我方后排',
    spear: '长枪突刺，攻击范围较远',
    swordShield: '高减伤护甲，破甲攻击可克制',
    axe: '重击高伤，对城门威胁较大',
    flail: '长柄挥击，打击范围宽',
    trident: '高血量，长距离突刺',
    imp: '高速突进，攻击频率极高',
    drum: '战鼓支援，鼓舞附近敌军'
};

const SKILL_GALLERY_EFFECTS: Record<SkillType, string> = {
    shotgunBlast: '近距离扇形爆发',
    arrowRain: '范围箭雨打击敌军',
    iceRing: '范围伤害并减速',
    kingHorn: '鼓舞全军，强化战斗',
    firewave: '发射烈焰斩空波',
    inferno: '范围爆发并施加灼烧'
};

interface EnemyData {
    type: EnemyType;
    x: number;
    yOffset: number;
    hp: number;
    maxHp: number;
    bufferHp: number;
    speed: number;
    reward: number;
    goldReward: number;
    gateDamage: number;
    attackDamage: number;
    attackRange: number;
    attackCooldown: number;
    damageReduction: number;
    hitStopTimer: number;
    heroKnockbackCooldown: number;
    elite: boolean;
    boss: boolean;
    slowTimer: number;
    burnTimer: number;
    burnTick: number;
    buffTimer: number;
    supportCd: number;
    displayScale: number;
    attackCd: number;
    node: Node;
    body: Node;
    bar: Node;
    anim: UnitAnimState;
    animFrameTimer: number;
    animFrameIndex: number;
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
    animFrameTimer: number;
    animFrameIndex: number;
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
    targetFaction: 'enemy' | 'ally';
    visual?: ProjectileVisual;
    age?: number;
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
    version: number;
    gold: number;
    dailyAdGoldDate?: string;
    dailyAdGoldCount: number;
    maxCompletedStage: number;
    selectedStage: number;
    highestEndlessWave: number;
    soundEnabled: boolean;
    bgmEnabled: boolean;
    sfxEnabled: boolean;
    reduceScreenShakeAndFlash: boolean;
    lastSidebarRewardDate?: string;
    signInDays: number;
    lastSignInDate?: string;
    dailyTaskDate?: string;
    dailyKills: number;
    dailyClears: number;
    dailyUpgrades: number;
    dailyClaimed: boolean[];
    bladeUnlocked: boolean;
    equippedWeapon: WeaponType;
    healthLevel: number;
    attackLevel: number;
    weaponLevel: number;
    skillPowerLevel: number;
    skillLoadout: [SkillType | null, SkillType | null];
}

const SAVE_VERSION = 4;
const SAVE_MIGRATIONS: Partial<Record<number, (data: Partial<SaveData>) => Partial<SaveData>>> = {
    1: (data) => ({
        ...data,
        signInDays: data.signInDays ?? 0,
        dailyKills: data.dailyKills ?? 0,
        dailyClears: data.dailyClears ?? 0,
        dailyUpgrades: data.dailyUpgrades ?? 0,
        dailyClaimed: data.dailyClaimed ?? [false, false, false]
    }),
    2: (data) => ({
        ...data,
        dailyAdGoldCount: data.dailyAdGoldCount ?? 0
    }),
    3: (data) => ({
        ...data,
        bgmEnabled: data.bgmEnabled ?? (data.soundEnabled !== false),
        sfxEnabled: data.sfxEnabled ?? (data.soundEnabled !== false)
    })
};
const DAILY_AD_GOLD_LIMIT = 5;
const DAILY_AD_GOLD_REWARD = 100;
const REWARDED_VIDEO_AD_UNIT_ID = 'replace-with-douyin-ad-unit-id';
const SIGN_IN_REWARDS = [60, 80, 100, 120, 150, 180, 300] as const;
const DAILY_TASKS = [
    { title: '击杀 50 名敌人', target: 50, reward: 80 },
    { title: '通关任意 1 关', target: 1, reward: 100 },
    { title: '在营地升级 1 次', target: 1, reward: 60 }
] as const;
const DESIGN_SCREEN_WIDTH = 720;
const BATTLEFIELD_WIDTH = DESIGN_SCREEN_WIDTH * 3;
const BATTLEFIELD_LEFT = -DESIGN_SCREEN_WIDTH / 2;
const BATTLEFIELD_RIGHT = BATTLEFIELD_LEFT + BATTLEFIELD_WIDTH;
const ENEMY_SPAWN_X = BATTLEFIELD_RIGHT - 120;
const ENEMY_CAVE_X = BATTLEFIELD_RIGHT - 50;

interface DouyinRewardedVideoAd {
    show: () => Promise<void>;
    onClose: (callback: (result?: { isEnded?: boolean }) => void) => void;
    onError: (callback: (error?: { errMsg?: string }) => void) => void;
}

interface DouyinSidebarApi {
    createRewardedVideoAd?: (options: { adUnitId: string }) => DouyinRewardedVideoAd;
    checkScene?: (options: {
        scene: 'sidebar';
        success: (result: { isExist?: boolean }) => void;
        fail?: () => void;
    }) => void;
    onShow?: (callback: (result?: { launch_from?: string; location?: string }) => void) => void;
    navigateToScene?: (options: {
        scene: 'sidebar';
        fail?: (error?: { errMsg?: string }) => void;
    }) => void;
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
    bladeSlashHorizontal: boolean;
    animFrameTimer: number;
    animFrameIndex: number;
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
    public enabled = true;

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
        if (!this.enabled) return;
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
        if (!this.enabled) return;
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

    @property({ type: SpriteFrame, tooltip: '敌军洞窟图，留空回退 Graphics 绘制' })
    public caveSprite: SpriteFrame | null = null;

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

    @property({ type: SpriteFrame, tooltip: '木棍骷髅贴图' })
    public skeletonClubSprite: SpriteFrame | null = null;

    @property({ type: SpriteFrame, tooltip: '弓箭骷髅贴图' })
    public skeletonArcherSprite: SpriteFrame | null = null;

    @property({ type: SpriteFrame, tooltip: '长枪骷髅贴图' })
    public skeletonSpearSprite: SpriteFrame | null = null;

    @property({ type: SpriteFrame, tooltip: '刀盾骷髅贴图' })
    public skeletonSwordShieldSprite: SpriteFrame | null = null;

    @property({ type: SpriteFrame, tooltip: '斧头骷髅贴图' })
    public skeletonAxeSprite: SpriteFrame | null = null;

    @property({ type: SpriteFrame, tooltip: '流星锤骷髅贴图' })
    public skeletonFlailSprite: SpriteFrame | null = null;

    @property({ type: SpriteFrame, tooltip: '三叉戟骷髅贴图' })
    public skeletonTridentSprite: SpriteFrame | null = null;

    @property({ type: SpriteFrame, tooltip: '小鬼骷髅贴图' })
    public skeletonImpSprite: SpriteFrame | null = null;

    @property({ type: SpriteFrame, tooltip: '鼓骷髅贴图' })
    public skeletonDrumSprite: SpriteFrame | null = null;

    @property({ type: SpriteFrame, tooltip: '英雄初始形态贴图 (hero.png)' })
    public heroSprite: SpriteFrame | null = null;

    @property({ type: [SpriteFrame], tooltip: '英雄初始形态走路序列帧 (hero_walk_0..3)' })
    public heroWalkFrames: SpriteFrame[] = [];

    @property({ type: [SpriteFrame], tooltip: '英雄初始形态打拳序列帧 (hero_punch_0..3)' })
    public heroPunchFrames: SpriteFrame[] = [];

    @property({ type: [SpriteFrame], tooltip: '英雄初始形态开枪序列帧 (hero_shoot_0..3)' })
    public heroShootFrames: SpriteFrame[] = [];

    @property({ type: SpriteFrame, tooltip: '英雄烈焰大刀形态贴图 (hero_flame_sword.png)' })
    public heroFlameSwordSprite: SpriteFrame | null = null;

    @property({ type: [SpriteFrame], tooltip: '英雄烈焰大刀走路序列帧 (hero_blade_walk_0..3)' })
    public heroBladeWalkFrames: SpriteFrame[] = [];

    @property({ type: [SpriteFrame], tooltip: '英雄烈焰大刀竖砍序列帧 (hero_blade_slash_v_0..3)' })
    public heroBladeSlashVFrames: SpriteFrame[] = [];

    @property({ type: [SpriteFrame], tooltip: '英雄烈焰大刀横砍序列帧 (hero_blade_slash_h_0..3)' })
    public heroBladeSlashHFrames: SpriteFrame[] = [];

    @property({ type: SpriteFrame, tooltip: '步兵贴图 (infantry.png)' })
    public infantrySprite: SpriteFrame | null = null;

    @property({ type: [SpriteFrame], tooltip: '步兵走路序列帧 (infantry_walk_0..3)' })
    public infantryWalkFrames: SpriteFrame[] = [];

    @property({ type: [SpriteFrame], tooltip: '步兵攻击序列帧 (infantry_attack_0..3)' })
    public infantryAttackFrames: SpriteFrame[] = [];

    @property({ type: [SpriteFrame], tooltip: '弓箭兵走路序列帧 (archer_walk_0..3)' })
    public archerWalkFrames: SpriteFrame[] = [];

    @property({ type: [SpriteFrame], tooltip: '弓箭兵射击序列帧 (archer_shoot_0..3)' })
    public archerShootFrames: SpriteFrame[] = [];

    @property({ type: SpriteFrame, tooltip: '长枪兵贴图 (pikeman.png)' })
    public pikemanSprite: SpriteFrame | null = null;

    @property({ type: [SpriteFrame], tooltip: '长枪兵走路序列帧 (pikeman_walk_0..3)' })
    public pikemanWalkFrames: SpriteFrame[] = [];

    @property({ type: [SpriteFrame], tooltip: '长枪兵突刺序列帧 (pikeman_thrust_0..3)' })
    public pikemanThrustFrames: SpriteFrame[] = [];

    @property({ type: SpriteFrame, tooltip: '重甲兵贴图 (heavy_infantry.png)' })
    public heavyInfantrySprite: SpriteFrame | null = null;

    @property({ type: [SpriteFrame], tooltip: '重甲兵走路序列帧 (heavy_infantry_walk_0..3)' })
    public heavyInfantryWalkFrames: SpriteFrame[] = [];

    @property({ type: [SpriteFrame], tooltip: '重甲兵攻击序列帧 (heavy_infantry_attack_0..3)' })
    public heavyInfantryAttackFrames: SpriteFrame[] = [];

    @property({ type: SpriteFrame, tooltip: '治疗术师贴图 (healing_mage.png)' })
    public healingMageSprite: SpriteFrame | null = null;

    @property({ type: [SpriteFrame], tooltip: '治疗法师走路序列帧 (healing_mage_walk_0..3)' })
    public healingMageWalkFrames: SpriteFrame[] = [];

    @property({ type: [SpriteFrame], tooltip: '治疗法师施法序列帧 (healing_mage_cast_0..3)' })
    public healingMageCastFrames: SpriteFrame[] = [];

    @property({ type: SpriteFrame, tooltip: '圆桌骑士贴图 (round_table_knight.png)' })
    public roundTableKnightSprite: SpriteFrame | null = null;

    @property({ type: [SpriteFrame], tooltip: '圆桌骑士走路序列帧 (round_table_knight_walk_0..3)' })
    public roundTableKnightWalkFrames: SpriteFrame[] = [];

    @property({ type: [SpriteFrame], tooltip: '圆桌骑士攻击序列帧 (round_table_knight_attack_0..3)' })
    public roundTableKnightAttackFrames: SpriteFrame[] = [];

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

    @property({ type: SpriteFrame, tooltip: '主界面背景图 (menu_bg.jpeg)，留空回退 bgSprite' })
    public menuBgSprite: SpriteFrame | null = null;

    @property({ type: SpriteFrame, tooltip: '主界面主按钮贴图 (btn_primary_gold.png)，留空使用升级版亮金/翠绿矢量样式' })
    public btnPrimaryGoldSprite: SpriteFrame | null = null;

    @property({ type: SpriteFrame, tooltip: '主界面次级按钮贴图 (btn_secondary_slate.png)，留空使用暗石金边矢量样式' })
    public btnSecondarySlateSprite: SpriteFrame | null = null;

    @property({ type: SpriteFrame, tooltip: '主界面暗金面板贴图 (panel_dark_gold.png)，留空使用多层暗金矢量面板' })
    public panelDarkGoldSprite: SpriteFrame | null = null;

    @property({ type: SpriteFrame, tooltip: '战斗底栏卡片底板 (btn_battle_card.png)，留空自动从 resources/ui 加载' })
    public btnBattleCardSprite: SpriteFrame | null = null;

    @property({ type: SpriteFrame, tooltip: '方形小图标按钮底板 (btn_square_icon.png)，留空自动从 resources/ui 加载' })
    public btnSquareIconSprite: SpriteFrame | null = null;

    @property({ type: AudioClip })
    public menuBgmClip: AudioClip | null = null;

    @property({ type: AudioClip })
    public battleBgmClip: AudioClip | null = null;

    @property({ type: AudioClip })
    public battleStartClip: AudioClip | null = null;

    @property({ type: AudioClip })
    public victoryClip: AudioClip | null = null;

    @property({ type: AudioClip })
    public defeatClip: AudioClip | null = null;

    private readonly LANE_Y = -5;
    private readonly GATE_X = BATTLEFIELD_LEFT + 50;
    private readonly EARLY_STAGE_SILVER_BONUS = 2;
    private readonly EARLY_STAGE_ELITE_SILVER_BONUS = 3;
    private readonly HERO_PUNCH_KNOCKBACK = 10;
    private readonly HERO_BLADE_KNOCKBACK = 14;
    private readonly SHOTGUN_CLOSE_KNOCKBACK = 8;
    private readonly SHOTGUN_MID_KNOCKBACK = 5;
    private readonly SHOTGUN_FAR_KNOCKBACK = 3;
    private readonly HERO_HIT_STOP_DURATION = 0.055;
    private readonly SCREEN_SHAKE_MAX_OFFSET = 12;
    private readonly SCREEN_SHAKE_TRAUMA_DECAY = 1.8;
    private readonly HERO_KNOCKBACK_COOLDOWN = 0.10;
    private readonly HERO_MIN_X = this.GATE_X + 60;
    private readonly HERO_MAX_X = ENEMY_SPAWN_X - 80;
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
    // 统一配置：需通关第几关解锁（0 表示开局自带）
    private readonly SOLDIER_UNLOCK_STAGE: Record<SoldierType, number> = {
        infantry: 0, archer: 1, spearman: 2, heavy: 10, healer: 16, knight: 22
    };
    private readonly SKILL_UNLOCK_STAGE: Partial<Record<SkillType, number>> = {
        shotgunBlast: 0, arrowRain: 4, iceRing: 12, kingHorn: 22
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
        infantry: { name: '步兵', cost: 10, hp: 100, damage: 18, range: 48, speed: 46, cooldown: 0.72, color: new Color(76, 152, 108), unlockStage: 0 },
        archer: { name: '弓箭兵', cost: 10, hp: 68, damage: 20, range: 235, speed: 22, cooldown: 1.05, color: new Color(208, 173, 98), unlockStage: 1 },
        spearman: { name: '长枪兵', cost: 15, hp: 132, damage: 32, range: 82, speed: 34, cooldown: 0.92, color: new Color(96, 158, 198), unlockStage: 2 },
        heavy: { name: '重甲兵', cost: 20, hp: 285, damage: 38, range: 62, speed: 20, cooldown: 1.1, color: new Color(148, 154, 166), unlockStage: 10 },
        healer: { name: '治疗术师', cost: 40, hp: 92, damage: 0, range: 190, speed: 0, cooldown: 1.65, color: new Color(92, 186, 148), unlockStage: 16 },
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
    private readonly WALK_PROFILES: Record<'hero' | SoldierType | EnemyType | 'boss', WalkAnimProfile> = {
        hero:     { leanAngle: 3.5 },
        infantry: { leanAngle: 3.2 },
        archer:   { leanAngle: 2.8 },
        spearman: { leanAngle: 3.3 },
        heavy:    { leanAngle: 2.5 },
        healer:   { leanAngle: 2.2 },
        knight:   { leanAngle: 3.7 },
        club:     { leanAngle: 3.4 },
        spear:    { leanAngle: 3.3 },
        swordShield: { leanAngle: 2.5 },
        axe:      { leanAngle: 3.1 },
        flail:    { leanAngle: 2.8 },
        trident:  { leanAngle: 3.0 },
        imp:      { leanAngle: 4.2 },
        drum:     { leanAngle: 2.3 },
        boss:     { leanAngle: 2.5 }
    };
    private readonly FOOT_DUST_INTERVAL = 0.24;
    private readonly MAX_FOOT_DUST_PARTICLES = 24;
    private readonly CHROMA_KEY_SEED_GREEN = 140;
    private readonly CHROMA_KEY_SEED_MAX_RED = 85;
    private readonly CHROMA_KEY_SEED_MAX_BLUE = 85;
    private readonly CHROMA_KEY_SEED_MIN_DOMINANCE = 75;
    private readonly CHROMA_KEY_START_GREEN = 75;
    private readonly CHROMA_KEY_START_DOMINANCE = 45;
    private readonly CHROMA_KEY_MAX_RED = 90;
    private readonly CHROMA_KEY_MAX_BLUE = 100;
    private readonly CHROMA_SPILL_REDUCTION = 0.72;

    private save: SaveData = {
        version: SAVE_VERSION,
        gold: 0,
        dailyAdGoldCount: 0,
        maxCompletedStage: 0,
        selectedStage: 1,
        highestEndlessWave: 0,
        soundEnabled: true,
        bgmEnabled: true,
        sfxEnabled: true,
        reduceScreenShakeAndFlash: false,
        signInDays: 0,
        dailyKills: 0,
        dailyClears: 0,
        dailyUpgrades: 0,
        dailyClaimed: [false, false, false],
        bladeUnlocked: false,
        equippedWeapon: 'shotgun',
        healthLevel: 0,
        attackLevel: 0,
        weaponLevel: 0,
        skillPowerLevel: 0,
        skillLoadout: ['shotgunBlast', null]
    };
    private preserveUnsupportedSave = false;
    private silver = 15;
    private silverRegenTimer = 0;
    private roguelikeUpgradeStacks: Record<RoguelikeUpgradeType, number> = {
        heroPower: 0,
        barracksDiscount: 0,
        soldierFrenzy: 0,
        gateFortitude: 0,
        skillMastery: 0,
        archerVolley: 0,
        infantryThorns: 0
    };
    private roguelikeShotgunPelletBonus = 0;
    private roguelikeBladeRangeStacks = 0;
    private gateHp = 100;
    private gateBufferHp = 100;
    private readonly gateMaxHp = 100;
    private isGameOver = false;
    private isVictoryResult = false;
    private isRewardedVideoAdShowing = false;
    private stageDoubleRewardUsed = false;
    private reviveAdUsed = false;
    private stageClearReward = 0;
    private sceneMode: 'menu' | 'battle' = 'menu';
    private wave = 0;
    private waveTimer = 2;
    private previewedWave = -1;
    private spawnTimer = 0;
    private waveRemaining = 0;
    private waveSpawnTotal = 0;
    private waveActive = false;
    private bossWave = false;
    private endlessMode = false;
    private currentStage = 1;
    private weapon: WeaponType = 'shotgun';
    private heroAutoMove = true;
    private heroCombatStance: 'melee' | 'ranged' = 'ranged';
    private skillLoadout: [SkillType | null, SkillType | null] = ['shotgunBlast', null];
    private skillCooldowns: Record<SkillType, number> = {
        shotgunBlast: 0, arrowRain: 0, iceRing: 0, kingHorn: 0, firewave: 0, inferno: 0
    };
    private hornTimer = 0;
    private hornAuraPhase = 0;
    private activeSkillVfxNodes: Set<Node> = new Set();
    private uiTimer = 0;
    private gameRoot: Node | null = null;
    private viewportBackdropNode: Node | null = null;
    private menuPowerLabel: Label | null = null;
    private menuGoldLabel: Label | null = null;
    private menuAdNoticeLabel: Label | null = null;
    private adToastNode: Node | null = null;
    private adToastBg: Graphics | null = null;
    private adToastLabel: Label | null = null;
    private adToastOpacity: UIOpacity | null = null;
    private menuAdGoldRemainingLabel: Label | null = null;
    private menuAdGoldButton: UIButtonHandle | null = null;
    private menuTitleNode: Node | null = null;
    private menuStageLabel: Label | null = null;
    private menuStageHintLabel: Label | null = null;
    private menuNextUnlockLabel: Label | null = null;
    private menuHeroSprite: Sprite | null = null;
    private menuWeaponLabel: Label | null = null;
    private menuCampRedDot: Node | null = null;
    private menuSignInRedDot: Node | null = null;
    private menuDailyTaskRedDot: Node | null = null;
    private menuStartButton: UIButtonHandle | null = null;
    private menuEndlessButton: UIButtonHandle | null = null;
    private menuPulseTime = 0;
    private modalNode: Node | null = null;
    private modalStack: { type: ModalType; node: Node }[] = [];
    private modalButtonStates = new Map<Button, boolean>();
    private get modalOpen(): boolean { return this.modalStack.length > 0; }
    private gameSpeed: 1 | 2 = 1;
    private speedButton: UIButtonHandle | null = null;
    private speedToggleLabel: Label | null = null;
    private heroAutoMoveButton: UIButtonHandle | null = null;
    private heroAutoMoveLabel: Label | null = null;
    private healthNoticeShown = false;
    private sidebarSupported = false;
    private enteredFromHomepageSidebarDate: string | null = null;
    private sidebarEntryButton: UIButtonHandle | null = null;
    private menuSidebarButton: UIButtonHandle | null = null;
    private sidebarRewardActionButton: UIButtonHandle | null = null;
    private sidebarRewardActionLabel: Label | null = null;
    private sidebarRewardStatusLabel: Label | null = null;
    private activeSkillSlot: SkillSlot = 0;
    private world!: Node;
    private hero!: HeroData;
    private enemies: EnemyData[] = [];
    private soldiers: SoldierData[] = [];
    private projectiles: ProjectileData[] = [];
    private projectilePool: Node[] = [];
    private damageTextPool: Node[] = [];
    private footDustPool: Node[] = [];
    private enemyBarStatuses = new WeakMap<EnemyData, 'burning' | 'slowed' | 'normal'>();
    private bufferedBarDrawStates = new WeakMap<Node, BufferedBarDrawState>();
    private silverDrops: SilverDropData[] = [];
    private pendingFlyingCurrencies: {
        currency: 'silver' | 'gold';
        amount: number;
        node: Node;
        age: number;
        startX: number;
        startY: number;
    }[] = [];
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
    private battleLineBar: Node | null = null;
    private gateAttackAlertLabel: Label | null = null;
    private alertToastNode: Node | null = null;
    private alertToastBg: Graphics | null = null;
    private alertToastOpacity: UIOpacity | null = null;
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
    private resultOverlay: Node | null = null;
    private resultNode!: Node;
    private resultTitle!: Label;
    private resultDetail!: Label;
    private resultNextButton!: Node;
    private resultNextBtnHandle: UIButtonHandle | null = null;
    private resultNextLabel!: Label;
    private resultDoubleRewardButton: UIButtonHandle | null = null;
    private resultDoubleRewardLabel: Label | null = null;
    private resultReviveButton: UIButtonHandle | null = null;
    private soldierButtonLabels: Partial<Record<SoldierType, Label>> = {};
    private soldierCostLabels: Partial<Record<SoldierType, Label>> = {};
    private soldierButtons: Partial<Record<SoldierType, UIButtonHandle>> = {};
    private campGoldLabel: Label | null = null;
    private campWeaponLabel: Label | null = null;
    private campWeaponIconNode: Node | null = null;
    private campBladeButton: UIButtonHandle | null = null;
    private campWeaponCompareBg: Partial<Record<WeaponType, Graphics>> = {};
    private campWeaponCompareStatus: Partial<Record<WeaponType, Label>> = {};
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
    private shakeTrauma = 0;
    private shakeTime = 0;
    private cameraX = 0;
    private shakeOffsetX = 0;
    private shakeOffsetY = 0;
    private battleLineTimer = 0;
    private gateAttackAlertTimer = 0;
    private stagePage = 0;
    private sound = new RetroSound();
    private readonly BGM_BASE_VOLUME = 0.42;
    private readonly BGM_DUCK_VOLUME = 0.22;
    private readonly SFX_BASE_VOLUME = 0.78;
    private bgmSource!: AudioSource;
    private stingerSource!: AudioSource;
    private sfxSource!: AudioSource;
    private sfxClipsMap = new Map<string, AudioClip>();
    private sfxLastPlayedAt = new Map<string, number>();
    private currentBgmClip: AudioClip | null = null;
    private bgmPlaybackPaused = false;
    private bgmNeedsUserGesture = false;
    private hasAudioUserGesture = false;
    private animFramesMap = new Map<string, SpriteFrame[]>();
    private uiFramesMap = new Map<string, SpriteFrame>();
    private styledButtonHandles: UIButtonHandle[] = [];

    onLoad() {
        try {
            this.bgmSource = this.node.addComponent(AudioSource);
            this.bgmSource.loop = true;
            this.bgmSource.volume = this.BGM_BASE_VOLUME;
            this.stingerSource = this.node.addComponent(AudioSource);
            this.stingerSource.loop = false;
            this.stingerSource.volume = this.SFX_BASE_VOLUME;
            this.sfxSource = this.node.addComponent(AudioSource);
            this.sfxSource.loop = false;
            this.sfxSource.volume = this.SFX_BASE_VOLUME;
            this.node.on(Node.EventType.TOUCH_START, this.handleAudioUserInteraction, this);
            this.loadPersistentSave();
            if (this.resetDailyTasksIfNeeded()) this.savePersistentData();
            this.currentStage = this.save.selectedStage;
            this.weapon = this.save.equippedWeapon;
            this.skillLoadout = [this.save.skillLoadout[0], this.save.skillLoadout[1]];
            this.setLayerRecursively(this.node);
            view.on('canvas-resize', this.applyViewportFit, this);
            this.initializeSidebarIntegration();
            this.loadUiFrames(() => {
                if (!this.isValid) return;
                this.loadSfxClips();
                this.loadAnimFrames();
            });
        } catch (e) {
            console.error(e);
        }
    }

    private resourcesBundlePromise: Promise<AssetManager.Bundle | null> | null = null;

    private ensureResourcesBundle(): Promise<AssetManager.Bundle | null> {
        const existing = assetManager.getBundle('resources');
        if (existing) {
            return Promise.resolve(existing);
        }
        if (!this.resourcesBundlePromise) {
            this.resourcesBundlePromise = new Promise<AssetManager.Bundle | null>((resolve) => {
                assetManager.loadBundle('resources', (err, bundle) => {
                    if (err || !bundle) {
                        console.warn('[GamePrototype] Failed to load resources bundle:', err);
                        this.resourcesBundlePromise = null;
                        resolve(null);
                        return;
                    }
                    resolve(bundle);
                });
            });
        }
        return this.resourcesBundlePromise;
    }

    private loadAnimFrames() {
        this.ensureResourcesBundle().then((bundle) => {
            if (!bundle || !this.isValid) return;
            bundle.loadDir('anims', SpriteFrame, (err, frames) => {
                if (!this.isValid) return;
                if (err) {
                    console.warn('[GamePrototype] Failed to load anims:', err);
                    return;
                }
                const grouped = new Map<string, Array<{ index: number; frame: SpriteFrame }>>();
                for (const frame of frames) {
                    if (!frame) continue;
                    const rawName = (frame.name || '').replace(/\/spriteFrame$/, '');
                    const baseName = rawName.split('/').pop() || rawName;
                    const match = /^(.+)_(\d+)$/.exec(baseName);
                    if (!match) continue;
                    const key = match[1];
                    const index = parseInt(match[2], 10);
                    let list = grouped.get(key);
                    if (!list) {
                        list = [];
                        grouped.set(key, list);
                    }
                    list.push({ index, frame });
                }
                this.animFramesMap.clear();
                for (const [key, entries] of grouped) {
                    entries.sort((a, b) => a.index - b.index);
                    this.animFramesMap.set(key, entries.map(entry => entry.frame));
                }
            });
        });
    }

    private loadSfxClips() {
        this.ensureResourcesBundle().then((bundle) => {
            if (!bundle || !this.isValid) return;
            bundle.loadDir('sfx', AudioClip, (err, clips) => {
                if (!this.isValid) return;
                if (err) {
                    console.warn('[GamePrototype] Failed to load sfx:', err);
                    return;
                }
                this.sfxClipsMap.clear();
                for (const clip of clips) {
                    if (!clip) continue;
                    const rawName = (clip.name || '').split('/').pop() || '';
                    const baseName = rawName.replace(/\.[^.]+$/, '');
                    if (!baseName) continue;
                    this.sfxClipsMap.set(baseName, clip);
                }
            });
        });
    }

    private ensureSlicedSpriteFrame(frame: SpriteFrame | null | undefined): SpriteFrame | null {
        if (!frame) return null;
        if (
            frame.insetTop === 0 &&
            frame.insetBottom === 0 &&
            frame.insetLeft === 0 &&
            frame.insetRight === 0
        ) {
            const rw = frame.rect?.width || frame.originalSize?.width || 0;
            const rh = frame.rect?.height || frame.originalSize?.height || 0;
            if (rw > 0 && rh > 0) {
                const base = Math.max(12, Math.min(36, Math.round(Math.min(rw, rh) * 0.16)));
                const insetX = Math.min(base, Math.max(4, Math.floor((rw - 4) / 2)));
                const insetY = Math.min(base, Math.max(4, Math.floor((rh - 4) / 2)));
                frame.insetLeft = insetX;
                frame.insetRight = insetX;
                frame.insetTop = insetY;
                frame.insetBottom = insetY;
            }
        }
        return frame;
    }

    private resolveUiFrame(key: 'btn_battle_card' | 'btn_square_icon'): SpriteFrame | null {
        const manual = key === 'btn_battle_card' ? this.btnBattleCardSprite : this.btnSquareIconSprite;
        const frame = manual || this.uiFramesMap.get(key) || null;
        return this.ensureSlicedSpriteFrame(frame);
    }

    private loadUiFrames(onDone?: () => void) {
        this.ensureResourcesBundle().then((bundle) => {
            if (!bundle || !this.isValid) {
                onDone?.();
                return;
            }
            bundle.loadDir('ui', SpriteFrame, (err, frames) => {
                if (!this.isValid) return;
                if (err) {
                    console.warn('[GamePrototype] Failed to load ui frames:', err);
                    onDone?.();
                    return;
                }
                this.uiFramesMap.clear();
                for (const frame of frames) {
                    if (!frame) continue;
                    const rawName = (frame.name || '').replace(/\/spriteFrame$/, '');
                    const baseName = (rawName.split('/').pop() || rawName).replace(/\.[^.]+$/, '');
                    if (!baseName) continue;
                    this.ensureSlicedSpriteFrame(frame);
                    this.uiFramesMap.set(baseName, frame);
                }
                this.refreshAutoUiButtons();
                onDone?.();
            });
        });
    }

    private refreshAutoUiButtons() {
        const alive: UIButtonHandle[] = [];
        for (const handle of this.styledButtonHandles) {
            if (!handle.node || !handle.node.isValid) continue;
            if (handle.autoSpriteKey && !handle.spriteFrame) {
                const frame = this.resolveUiFrame(handle.autoSpriteKey);
                if (frame) {
                    this.applyCustomSpriteToButton(handle, frame);
                    continue;
                }
                alive.push(handle);
            }
        }
        this.styledButtonHandles = alive;
    }

    private applyCustomSpriteToButton(handle: UIButtonHandle, frame: SpriteFrame) {
        if (!handle.node || !handle.node.isValid) return;
        this.ensureSlicedSpriteFrame(frame);
        handle.spriteFrame = frame;

        if (handle.shadowLayer && handle.shadowLayer.isValid) {
            handle.shadowLayer.active = false;
        }
        if (handle.highlightLayer && handle.highlightLayer.isValid) {
            handle.highlightLayer.active = false;
        }

        let sp = handle.bodyLayer.isValid ? handle.bodyLayer.getComponent(Sprite) : null;
        if (!sp) {
            const oldBody = handle.bodyLayer;
            const siblingIndex = oldBody && oldBody.isValid ? oldBody.getSiblingIndex() : 0;
            const newBody = this.createNode(handle.node, 'BodyLayer', 0, 0);
            newBody.addComponent(UITransform).setContentSize(handle.width, handle.height);
            newBody.setSiblingIndex(siblingIndex);
            this.setLayerRecursively(newBody);
            if (oldBody && oldBody.isValid) {
                oldBody.destroy();
            }
            handle.bodyLayer = newBody;
            sp = newBody.addComponent(Sprite);
        }

        sp.type = Sprite.Type.SLICED;
        sp.sizeMode = Sprite.SizeMode.CUSTOM;
        sp.spriteFrame = frame;
        sp.color = Color.WHITE;

        const prevState = handle.state ?? 'normal';
        handle.state = undefined;
        this.setButtonState(handle, prevState);
    }

    private resolveAnimFrames(manualFrames: SpriteFrame[] | undefined, key: string): SpriteFrame[] {
        const validManual = Array.isArray(manualFrames)
            ? manualFrames.filter((frame): frame is SpriteFrame => !!frame)
            : [];
        if (validManual.length > 0) return validManual;
        const autoFrames = this.animFramesMap.get(key);
        return autoFrames && autoFrames.length > 0 ? autoFrames : [];
    }

    onDestroy() {
        this.node.off(Node.EventType.TOUCH_START, this.handleAudioUserInteraction, this);
        view.off('canvas-resize', this.applyViewportFit, this);
        if (this.bgmSource) Tween.stopAllByTarget(this.bgmSource);
        this.clearEffectPools();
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

    private setBgm(clip: AudioClip | null) {
        if (!this.bgmSource?.isValid) return;
        const changed = this.currentBgmClip !== clip;
        Tween.stopAllByTarget(this.bgmSource);
        this.bgmSource.volume = this.BGM_BASE_VOLUME;
        if (changed) {
            this.bgmSource.stop();
            this.currentBgmClip = clip;
            this.bgmSource.clip = clip;
            this.bgmPlaybackPaused = false;
        }

        if (!clip) {
            this.bgmSource.stop();
            this.bgmPlaybackPaused = false;
            this.bgmNeedsUserGesture = false;
            return;
        }
        if (!this.save.bgmEnabled || this.isRewardedVideoAdShowing) {
            this.pauseBgm();
            return;
        }
        if (changed || this.bgmPlaybackPaused) {
            this.bgmSource.play();
            this.bgmPlaybackPaused = false;
        }
        this.bgmNeedsUserGesture = !this.hasAudioUserGesture;
    }

    private pauseBgm() {
        if (this.bgmSource) {
            Tween.stopAllByTarget(this.bgmSource);
            if (this.bgmSource.isValid) this.bgmSource.volume = this.BGM_BASE_VOLUME;
        }
        if (!this.currentBgmClip || this.bgmPlaybackPaused) return;
        if (this.bgmSource?.isValid) this.bgmSource.pause();
        this.bgmPlaybackPaused = true;
    }

    private resumeBgm() {
        if (!this.bgmSource?.isValid || !this.currentBgmClip || !this.save.bgmEnabled || this.isRewardedVideoAdShowing) return;
        if (this.bgmPlaybackPaused) {
            this.bgmSource.play();
            this.bgmPlaybackPaused = false;
        }
        this.bgmNeedsUserGesture = !this.hasAudioUserGesture;
    }

    private duckBgm(duration = 1.0) {
        if (!this.bgmSource?.isValid || !this.save.bgmEnabled || !this.currentBgmClip || this.isRewardedVideoAdShowing) return;
        Tween.stopAllByTarget(this.bgmSource);
        tween(this.bgmSource)
            .to(0.12, { volume: this.BGM_DUCK_VOLUME })
            .delay(duration)
            .to(0.45, { volume: this.BGM_BASE_VOLUME })
            .start();
    }

    private playStinger(clip: AudioClip | null, oneShot = false) {
        this.stingerSource.stop();
        if (!clip || !this.save.sfxEnabled) return;
        if (oneShot) {
            this.stingerSource.playOneShot(clip);
            return;
        }
        this.stingerSource.clip = clip;
        this.stingerSource.loop = false;
        this.stingerSource.play();
    }

    private playSfx(
        name: string,
        options?: {
            key?: string;
            cooldown?: number;
            volume?: number;
            worldX?: number;
            fallback?: () => void;
        }
    ) {
        if (!this.save.sfxEnabled || this.isRewardedVideoAdShowing) return;

        const throttleKey = options?.key ?? name;
        const baseCooldown = options?.cooldown ?? 0.06;
        const cooldown = options?.worldX !== undefined && this.gameSpeed === 2 ? baseCooldown * 1.25 : baseCooldown;
        const now = Date.now() / 1000;
        const lastPlayed = this.sfxLastPlayedAt.get(throttleKey);
        if (lastPlayed !== undefined && now - lastPlayed < cooldown) return;

        let distanceFactor = 1.0;
        if (options?.worldX !== undefined) {
            const cameraCenterX = -this.cameraX;
            const dist = Math.abs(options.worldX - cameraCenterX);
            if (dist > 900) return;
            if (dist > 360) {
                distanceFactor = 1.0 - ((dist - 360) / (900 - 360)) * (1.0 - 0.25);
            }
        }

        this.sfxLastPlayedAt.set(throttleKey, now);

        const clip = this.sfxClipsMap.get(name);
        if (clip && this.sfxSource?.isValid) {
            const baseVolume = options?.volume ?? 1.0;
            const finalVolume = Math.max(0, Math.min(1, baseVolume * distanceFactor));
            this.sfxSource.playOneShot(clip, finalVolume);
            return;
        }
        options?.fallback?.();
    }

    private handleAudioUserInteraction() {
        this.sound.unlock();
        if (this.hasAudioUserGesture) return;
        this.hasAudioUserGesture = true;
        if (!this.bgmNeedsUserGesture || !this.currentBgmClip || !this.save.bgmEnabled || this.isRewardedVideoAdShowing) return;
        if (!this.bgmSource.playing) this.bgmSource.play();
        this.bgmPlaybackPaused = false;
        this.bgmNeedsUserGesture = false;
    }

    private ensureViewportBackdrop(visWidth: number, visHeight: number) {
        if (!this.node?.isValid) return;
        let backdrop = this.viewportBackdropNode;
        if (!backdrop || !backdrop.isValid) {
            backdrop = new Node('ViewportBackdrop');
            this.node.addChild(backdrop);
            backdrop.setSiblingIndex(0);
            this.viewportBackdropNode = backdrop;
        }
        backdrop.setPosition(0, 0, 0);
        const tf = backdrop.getComponent(UITransform) || backdrop.addComponent(UITransform);
        tf.setContentSize(Math.max(720, visWidth + 4), Math.max(1280, visHeight + 4));

        const g = backdrop.getComponent(Graphics) || backdrop.addComponent(Graphics);
        g.clear();
        g.fillColor = this.sceneMode === 'menu' ? new Color(14, 12, 11, 255) : new Color(18, 20, 22, 255);
        g.rect(-tf.width / 2, -tf.height / 2, tf.width, tf.height);
        g.fill();

        const bgFrame = this.sceneMode === 'menu' ? (this.menuBgSprite || this.bgSprite) : this.bgSprite;
        let spriteNode = backdrop.getChildByName('BackdropSprite');
        if (bgFrame) {
            if (!spriteNode || !spriteNode.isValid) {
                spriteNode = this.createNode(backdrop, 'BackdropSprite');
            }
            const coverScale = Math.max(tf.width / 720, tf.height / 1280);
            const spriteTf = spriteNode.getComponent(UITransform) || spriteNode.addComponent(UITransform);
            spriteTf.setContentSize(Math.ceil(720 * coverScale), Math.ceil(1280 * coverScale));
            const sp = spriteNode.getComponent(Sprite) || spriteNode.addComponent(Sprite);
            sp.sizeMode = Sprite.SizeMode.CUSTOM;
            sp.spriteFrame = bgFrame;
            sp.color = this.sceneMode === 'menu' ? new Color(108, 102, 96, 255) : new Color(82, 86, 88, 255);
            spriteNode.active = true;
        } else if (spriteNode?.isValid) {
            spriteNode.active = false;
        }
        this.setLayerRecursively(backdrop);
    }

    private applyGameRootViewportMask(gameRoot: Node) {
        const mask = gameRoot.getComponent(Mask) || gameRoot.addComponent(Mask);
        mask.type = Mask.Type.GRAPHICS_RECT;
    }

    private applyViewportFit() {
        if (!this.gameRoot?.isValid) return;
        try {
            const vis = view.getVisibleSize();
            let scale = 1;
            if (vis && vis.width > 0 && vis.height > 0) {
                scale = Math.min(vis.width / 720, vis.height / 1280);
                this.gameRoot.setScale(scale, scale, 1);
                this.gameRoot.setPosition(0, 0, 0);
                this.ensureViewportBackdrop(vis.width, vis.height);
            }
            const topWidget = this.topHudLayoutNode?.getComponent(Widget);
            if (topWidget) {
                let topInset = 176;
                const runtime = globalThis as typeof globalThis & {
                    wx?: {
                        getMenuButtonBoundingClientRect?: () => MenuButtonBounds;
                        getSystemInfoSync?: () => { windowWidth?: number };
                    };
                    tt?: {
                        getMenuButtonBoundingClientRect?: () => MenuButtonBounds;
                        getSystemInfoSync?: () => { windowWidth?: number };
                    };
                };
                for (const api of [runtime.tt, runtime.wx]) {
                    if (typeof api?.getMenuButtonBoundingClientRect !== 'function') continue;
                    try {
                        const bounds = api.getMenuButtonBoundingClientRect();
                        const bottom = bounds.bottom ??
                            (bounds.top !== undefined && bounds.height !== undefined ? bounds.top + bounds.height : undefined);
                        if (bottom !== undefined && Number.isFinite(bottom) && bottom > 0) {
                            const sysInfo = typeof api.getSystemInfoSync === 'function' ? api.getSystemInfoSync() : undefined;
                            const winW = sysInfo?.windowWidth && sysInfo.windowWidth > 0 ? sysInfo.windowWidth : 0;
                            const cssToVis = winW > 0 && vis?.width > 0 ? vis.width / winW : 1.83;
                            topInset = bottom * cssToVis + 18;
                            break;
                        }
                    } catch (error) {
                        console.warn('读取小游戏胶囊区域失败，使用默认顶部安全边距。', error);
                    }
                }
                const extraVerticalSpace = vis && vis.height > 1280 * scale ? (vis.height - 1280 * scale) * 0.5 : 0;
                const adjustedTopInset = Math.max(18, topInset - extraVerticalSpace);
                topWidget.top = adjustedTopInset / scale;
                topWidget.updateAlignment();
            }
            if (this.sceneMode === 'menu' && this.menuTitleNode?.isValid && this.topHudLayoutNode?.isValid) {
                const topHalfH = (this.topHudLayoutNode.getComponent(UITransform)?.height ?? 76) * 0.5;
                const titleHalfH = (this.menuTitleNode.getComponent(UITransform)?.height ?? 92) * 0.5;
                const topBottomY = this.topHudLayoutNode.position.y - topHalfH;
                const maxTitleCenterY = topBottomY - 24 - titleHalfH;
                if (this.menuTitleNode.position.y > maxTitleCenterY) {
                    this.menuTitleNode.setPosition(0, maxTitleCenterY, 0);
                }
            }
            const bottomWidget = this.bottomDockLayoutNode?.getComponent(Widget);
            if (bottomWidget) {
                const extraVerticalSpace = vis && vis.height > 1280 * scale ? (vis.height - 1280 * scale) * 0.5 : 0;
                const adjustedBottomInset = Math.max(12, 35 - extraVerticalSpace);
                bottomWidget.bottom = adjustedBottomInset / scale;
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
            this.preserveUnsupportedSave = false;
            const raw = sys.localStorage.getItem(this.SAVE_KEY);
            let parsed: Partial<SaveData> | null = null;
            let recoveredFromBackup = false;

            if (raw) {
                try {
                    parsed = this.parseSaveData(raw);
                } catch (e) {
                    console.error('主存档解析失败，尝试读取备份。', e);
                }
            }

            if (!parsed) {
                const backupRaw = sys.localStorage.getItem(`${this.SAVE_KEY}-bak`);
                if (!backupRaw) return;
                try {
                    parsed = this.parseSaveData(backupRaw);
                    recoveredFromBackup = true;
                } catch (e) {
                    console.error('读取营地存档备份失败，使用默认存档。', e);
                    return;
                }
            }

            let version = parsed.version === undefined ? 1 : parsed.version;
            if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) {
                console.error('营地存档版本无效，使用默认存档。');
                return;
            }
            const needsMigration = parsed.version === undefined || version < SAVE_VERSION;
            if (version > SAVE_VERSION) {
                this.preserveUnsupportedSave = true;
                console.warn(`营地存档版本 ${version} 高于当前版本 ${SAVE_VERSION}，已拒绝加载和覆盖。`);
                return;
            }

            while (version < SAVE_VERSION) {
                const migrate = SAVE_MIGRATIONS[version];
                if (!migrate) {
                    console.error(`缺少营地存档版本 ${version} 的迁移逻辑，使用默认存档。`);
                    return;
                }
                parsed = migrate(parsed);
                version++;
                parsed.version = version;
            }
            parsed.version = version;

            if (recoveredFromBackup) {
                try {
                    sys.localStorage.setItem(this.SAVE_KEY, JSON.stringify(parsed));
                    console.warn('主存档不可用，已从备份恢复。');
                } catch (e) {
                    console.error('恢复营地存档备份失败。', e);
                }
            }

            this.save.version = version;
            this.save.gold = this.nonNegativeInteger(parsed.gold, 0);
            this.save.dailyAdGoldCount = Math.min(
                DAILY_AD_GOLD_LIMIT,
                this.nonNegativeInteger(parsed.dailyAdGoldCount, 0)
            );
            this.save.dailyAdGoldDate =
                typeof parsed.dailyAdGoldDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.dailyAdGoldDate)
                    ? parsed.dailyAdGoldDate
                    : undefined;
            this.save.maxCompletedStage = Math.min(30, this.nonNegativeInteger(parsed.maxCompletedStage, 0));
            this.save.selectedStage = Math.max(1, Math.min(30, this.nonNegativeInteger(parsed.selectedStage, 1)));
            this.save.highestEndlessWave = this.nonNegativeInteger(parsed.highestEndlessWave, 0);
            const legacySound = parsed.soundEnabled !== false;
            this.save.bgmEnabled = parsed.bgmEnabled !== undefined ? parsed.bgmEnabled !== false : legacySound;
            this.save.sfxEnabled = parsed.sfxEnabled !== undefined ? parsed.sfxEnabled !== false : legacySound;
            this.save.soundEnabled = this.save.bgmEnabled || this.save.sfxEnabled;
            this.sound.enabled = this.save.sfxEnabled;
            this.save.reduceScreenShakeAndFlash = parsed.reduceScreenShakeAndFlash === true;
            this.save.signInDays = Math.min(7, this.nonNegativeInteger(parsed.signInDays, 0));
            this.save.lastSignInDate =
                typeof parsed.lastSignInDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.lastSignInDate)
                    ? parsed.lastSignInDate
                    : undefined;
            this.save.dailyTaskDate =
                typeof parsed.dailyTaskDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.dailyTaskDate)
                    ? parsed.dailyTaskDate
                    : undefined;
            this.save.dailyKills = Math.min(DAILY_TASKS[0].target, this.nonNegativeInteger(parsed.dailyKills, 0));
            this.save.dailyClears = Math.min(DAILY_TASKS[1].target, this.nonNegativeInteger(parsed.dailyClears, 0));
            this.save.dailyUpgrades = Math.min(DAILY_TASKS[2].target, this.nonNegativeInteger(parsed.dailyUpgrades, 0));
            const claimedTasks = Array.isArray(parsed.dailyClaimed) ? parsed.dailyClaimed : [];
            this.save.dailyClaimed = DAILY_TASKS.map((_, index) => claimedTasks[index] === true);
            this.save.bladeUnlocked = parsed.bladeUnlocked === true;
            this.save.equippedWeapon = parsed.equippedWeapon === 'blade' && this.save.bladeUnlocked ? 'blade' : 'shotgun';
            this.save.healthLevel = Math.min(10, this.nonNegativeInteger(parsed.healthLevel, 0));
            this.save.attackLevel = Math.min(10, this.nonNegativeInteger(parsed.attackLevel, 0));
            this.save.weaponLevel = Math.min(10, this.nonNegativeInteger(parsed.weaponLevel, 0));
            this.save.skillPowerLevel = Math.min(10, this.nonNegativeInteger(parsed.skillPowerLevel, 0));
            this.save.lastSidebarRewardDate =
                typeof parsed.lastSidebarRewardDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.lastSidebarRewardDate)
                    ? parsed.lastSidebarRewardDate
                    : undefined;
            const slots = Array.isArray(parsed.skillLoadout) ? parsed.skillLoadout : [];
            const firstSkill = slots[0];
            const secondSkill = slots[1];
            this.save.skillLoadout = [
                this.isSkillType(firstSkill) && this.isSkillUnlocked(firstSkill) ? firstSkill : 'shotgunBlast',
                this.isSkillType(secondSkill) && this.isSkillUnlocked(secondSkill) && secondSkill !== firstSkill ? secondSkill : null
            ];
            const dailyTasksReset = this.resetDailyTasksIfNeeded();
            const dailyAdGoldReset = this.resetDailyAdGoldIfNeeded();
            if (needsMigration || dailyTasksReset || dailyAdGoldReset) this.savePersistentData();
        } catch (e) {
            console.error('读取营地存档失败，使用默认存档。', e);
        }
    }

    private savePersistentData() {
        try {
            if (this.preserveUnsupportedSave) return;

            const currentRaw = sys.localStorage.getItem(this.SAVE_KEY);
            if (currentRaw) {
                const currentVersion = this.getPersistentSaveVersion(currentRaw);
                if (currentVersion !== null && currentVersion > SAVE_VERSION) {
                    this.preserveUnsupportedSave = true;
                    console.warn(`营地存档版本 ${currentVersion} 高于当前版本 ${SAVE_VERSION}，已拒绝覆盖。`);
                    return;
                }
                if (currentVersion !== null) {
                    sys.localStorage.setItem(`${this.SAVE_KEY}-bak`, currentRaw);
                }
            }

            this.save.version = SAVE_VERSION;
            sys.localStorage.setItem(this.SAVE_KEY, JSON.stringify(this.save));
        } catch (e) {
            console.error('保存营地进度失败。', e);
        }
    }

    private parseSaveData(raw: string): Partial<SaveData> {
        const parsed: unknown = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
            throw new Error('存档内容不是有效对象。');
        }
        return parsed as Partial<SaveData>;
    }

    private getPersistentSaveVersion(raw: string): number | null {
        try {
            const parsed = this.parseSaveData(raw);
            const version = parsed.version === undefined ? 1 : parsed.version;
            return typeof version === 'number' && Number.isInteger(version) && version >= 1 ? version : null;
        } catch {
            return null;
        }
    }

    private getDouyinSidebarApi(): DouyinSidebarApi | null {
        const tt = (globalThis as typeof globalThis & { tt?: DouyinSidebarApi }).tt;
        return tt ?? null;
    }

    private initializeSidebarIntegration() {
        const tt = this.getDouyinSidebarApi();
        if (!tt) return;

        if (typeof tt.onShow === 'function') {
            tt.onShow((res) => {
                this.enteredFromHomepageSidebarDate =
                    res?.launch_from === 'homepage' && res?.location === 'sidebar_card'
                        ? this.getLocalDateString()
                        : null;
                this.refreshSidebarRewardModal();
            });
        }

        if (typeof tt.checkScene === 'function') {
            tt.checkScene({
                scene: 'sidebar',
                success: (res) => {
                    this.sidebarSupported = res?.isExist === true;
                    this.refreshSidebarEntryButton();
                },
                fail: () => {
                    this.sidebarSupported = false;
                    this.refreshSidebarEntryButton();
                }
            });
        }
    }

    private getLocalDateString(): string {
        const now = new Date();
        const month = now.getMonth() + 1;
        const day = now.getDate();
        return `${now.getFullYear()}-${month < 10 ? `0${month}` : month}-${day < 10 ? `0${day}` : day}`;
    }

    private createRedDot(parent: Node, name: string, x: number, y: number): Node {
        const node = this.createNode(parent, name, x, y);
        node.addComponent(UITransform).setContentSize(20, 20);
        const graphics = node.addComponent(Graphics);
        graphics.fillColor = THEME.ENEMY_RED;
        graphics.circle(0, 0, 8);
        graphics.fill();
        graphics.strokeColor = THEME.HIGHLIGHT_GOLD;
        graphics.lineWidth = 2;
        graphics.circle(0, 0, 8);
        graphics.stroke();
        return node;
    }

    private hasClaimedSidebarRewardToday(): boolean {
        return this.save.lastSidebarRewardDate === this.getLocalDateString();
    }

    private refreshSidebarEntryButton() {
        if (this.sidebarEntryButton?.node.isValid) {
            // 战斗画面保持战场清爽，仅在主界面展示侧边栏好礼入口
            this.sidebarEntryButton.node.active = false;
        }
        if (this.menuSidebarButton?.node.isValid) {
            this.menuSidebarButton.node.active = this.sidebarSupported;
        }
    }

    private resetDailyTasksIfNeeded(): boolean {
        const today = this.getLocalDateString();
        if (this.save.dailyTaskDate === today) return false;
        this.save.dailyTaskDate = today;
        this.save.dailyKills = 0;
        this.save.dailyClears = 0;
        this.save.dailyUpgrades = 0;
        this.save.dailyClaimed = DAILY_TASKS.map(() => false);
        return true;
    }

    private resetDailyAdGoldIfNeeded(): boolean {
        const today = this.getLocalDateString();
        if (this.save.dailyAdGoldDate === today) return false;
        this.save.dailyAdGoldDate = today;
        this.save.dailyAdGoldCount = 0;
        return true;
    }

    private claimDailyAdGold() {
        if (this.resetDailyAdGoldIfNeeded()) this.savePersistentData();
        if (this.save.dailyAdGoldCount >= DAILY_AD_GOLD_LIMIT) {
            this.showRewardedAdNotice('今日广告金币已领满', THEME.GOLD_AMBER);
            return;
        }
        this.showRewardedVideoAd('每日金币 +100 局外金币', () => {
            this.resetDailyAdGoldIfNeeded();
            if (this.save.dailyAdGoldCount >= DAILY_AD_GOLD_LIMIT) return;
            this.save.dailyAdGoldCount++;
            this.save.gold += DAILY_AD_GOLD_REWARD;
            this.savePersistentData();
            this.refreshCurrencyUI('gold');
        });
    }

    private showRewardedVideoAd(rewardName: string, onReward: () => void) {
        if (this.isRewardedVideoAdShowing) {
            this.showRewardedAdNotice('广告正在播放，请稍候', THEME.TEXT_WARM_WHITE);
            return;
        }

        const tt = (globalThis as typeof globalThis & { tt?: DouyinSidebarApi }).tt;
        if (!tt?.createRewardedVideoAd) {
            onReward();
            this.refreshMainMenuUI();
            this.showRewardedAdNotice(`模拟广告奖励已发放：${rewardName}`, THEME.GOLD_AMBER);
            return;
        }

        this.isRewardedVideoAdShowing = true;
        this.pauseBgm();
        this.refreshMainMenuUI();
        let settled = false;
        const finish = (rewarded: boolean, message: string) => {
            if (settled) return;
            settled = true;
            this.isRewardedVideoAdShowing = false;
            if (rewarded) onReward();
            if (this.save.bgmEnabled) this.resumeBgm();
            this.refreshMainMenuUI();
            this.showRewardedAdNotice(message, rewarded ? THEME.GOLD_AMBER : THEME.TEXT_WARM_WHITE);
        };

        try {
            const ad = tt.createRewardedVideoAd({ adUnitId: REWARDED_VIDEO_AD_UNIT_ID });
            ad.onClose((result) => {
                const rewarded = result?.isEnded === true;
                finish(
                    rewarded,
                    rewarded ? `广告奖励已发放：${rewardName}` : '未完整观看广告，未发放奖励'
                );
            });
            ad.onError((error) => {
                console.error('抖音激励视频广告播放失败。', error);
                finish(false, '广告暂不可用，请稍后再试');
            });
            void ad.show().catch((error: unknown) => {
                console.error('抖音激励视频广告展示失败。', error);
                finish(false, '广告暂不可用，请稍后再试');
            });
        } catch (error) {
            console.error('创建抖音激励视频广告失败。', error);
            finish(false, '广告暂不可用，请稍后再试');
        }
    }

    private getDailyTaskProgress(index: number): number {
        if (index === 0) return this.save.dailyKills;
        if (index === 1) return this.save.dailyClears;
        return this.save.dailyUpgrades;
    }

    private hasClaimableDailyTaskReward(): boolean {
        return DAILY_TASKS.some((task, index) =>
            !this.save.dailyClaimed[index] && this.getDailyTaskProgress(index) >= task.target
        );
    }

    private recordDailyTaskProgress(task: 'kills' | 'clears' | 'upgrades'): boolean {
        let changed = this.resetDailyTasksIfNeeded();
        if (task === 'kills') {
            if (this.save.dailyKills < DAILY_TASKS[0].target) {
                this.save.dailyKills++;
                changed = true;
            }
        } else if (task === 'clears') {
            if (this.save.dailyClears < DAILY_TASKS[1].target) {
                this.save.dailyClears++;
                changed = true;
            }
        } else if (this.save.dailyUpgrades < DAILY_TASKS[2].target) {
            this.save.dailyUpgrades++;
            changed = true;
        }
        if (changed) this.refreshMainMenuUI();
        return changed;
    }

    private refreshSidebarRewardModal() {
        if (!this.sidebarRewardActionButton?.node.isValid || !this.sidebarRewardActionLabel) return;

        const claimed = this.hasClaimedSidebarRewardToday();
        this.sidebarRewardActionLabel.string = claimed
            ? '今日已领取'
            : this.enteredFromHomepageSidebarDate === this.getLocalDateString() ? '立即领奖' : '去首页侧边栏';
        this.setButtonState(this.sidebarRewardActionButton, claimed ? 'disabled' : 'available');

        if (this.sidebarRewardStatusLabel) {
            this.sidebarRewardStatusLabel.string = claimed
                ? '今日奖励已领取，已获得 +80 局外金币。'
                : this.enteredFromHomepageSidebarDate === this.getLocalDateString()
                    ? '已从首页侧边栏返回，可领取 +80 局外金币。'
                    : '完成以上步骤后，每日可领取一次 +80 局外金币。';
        }
    }

    private handleSidebarRewardAction() {
        if (this.hasClaimedSidebarRewardToday()) {
            this.refreshSidebarRewardModal();
            return;
        }

        if (this.enteredFromHomepageSidebarDate === this.getLocalDateString()) {
            this.save.gold += 80;
            this.save.lastSidebarRewardDate = this.getLocalDateString();
            this.savePersistentData();
            this.refreshCurrencyUI('gold');
            this.refreshSidebarRewardModal();
            this.showMessage('侧边栏奖励已领取：+80 局外金币', THEME.GOLD_AMBER);
            return;
        }

        const tt = this.getDouyinSidebarApi();
        if (!this.sidebarSupported || !tt || typeof tt.navigateToScene !== 'function') {
            this.sidebarSupported = false;
            this.refreshSidebarEntryButton();
            this.closeModal();
            return;
        }

        tt.navigateToScene({
            scene: 'sidebar',
            fail: (error) => {
                const detail = typeof error?.errMsg === 'string' ? `：${error.errMsg}` : '';
                if (this.sidebarRewardStatusLabel?.isValid) {
                    this.sidebarRewardStatusLabel.string = `暂时无法打开首页侧边栏${detail}，请稍后重试。`;
                }
                console.warn('打开抖音首页侧边栏失败。', error);
            }
        });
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
        if (skill === 'firewave' || skill === 'inferno') return this.save.bladeUnlocked;
        const required = this.SKILL_UNLOCK_STAGE[skill] ?? 0;
        return required <= 0 || this.save.maxCompletedStage >= required;
    }

    private isSoldierUnlocked(type: SoldierType): boolean {
        const required = this.SOLDIER_UNLOCK_STAGE[type];
        return required <= 0 || this.save.maxCompletedStage >= required;
    }

    start() {
        try {
            this.sceneMode = 'menu';
            this.initMainMenu();
            if (!this.healthNoticeShown) this.openHealthNotice();
        } catch (e) {
            console.error(e);
        }
    }

    private initMainMenu() {
        this.unscheduleAllCallbacks();
        this.clearEffectPools();
        if (this.gameRoot?.isValid) {
            Tween.stopAllByTarget(this.gameRoot);
            this.gameRoot.destroy();
        }
        this.modalStack = [];
        this.modalButtonStates.clear();
        this.modalNode = null;
        this.resultOverlay = null;
        this.enemies = [];
        this.soldiers = [];
        this.projectiles = [];
        this.silverDrops = [];
        this.pendingFlyingCurrencies = [];
        this.footDustParticles = [];
        this.hornTimer = 0;
        this.hornAuraPhase = 0;
        this.sceneMode = 'menu';
        this.stingerSource.stop();
        this.setBgm(this.menuBgmClip);
        this.currentStage = Math.max(1, Math.min(
            this.save.selectedStage,
            Math.min(30, this.save.maxCompletedStage + 1)
        ));
        this.endlessMode = false;
        this.weapon = this.save.equippedWeapon === 'blade' && this.save.bladeUnlocked ? 'blade' : 'shotgun';
        this.skillLoadout = [this.save.skillLoadout[0], this.save.skillLoadout[1]];
        this.activeSkillSlot = 0;
        this.skillLabels = [];
        this.skillButtons = [];
        this.skillCooldownBars = [];
        this.skillIconNodes = [];
        this.soldierButtonLabels = {};
        this.soldierCostLabels = {};
        this.soldierButtons = {};
        this.topHudLayoutNode = null;
        this.bottomDockLayoutNode = null;
        this.menuPowerLabel = null;
        this.menuGoldLabel = null;
        this.menuTitleNode = null;
        this.menuStageLabel = null;
        this.menuStageHintLabel = null;
        this.menuNextUnlockLabel = null;
        this.menuHeroSprite = null;
        this.menuWeaponLabel = null;
        this.menuCampRedDot = null;
        this.menuSignInRedDot = null;
        this.menuDailyTaskRedDot = null;
        this.menuSidebarButton = null;
        this.menuStartButton = null;
        this.menuEndlessButton = null;
        this.menuPulseTime = 0;

        const gameRoot = new Node('GameRoot');
        this.gameRoot = gameRoot;
        gameRoot.addComponent(UITransform).setContentSize(720, 1280);
        this.applyGameRootViewportMask(gameRoot);
        this.node.addChild(gameRoot);

        // 1. 全屏背景与深色暗角遮罩（无多余色块/方框杂物）
        const background = this.createNode(gameRoot, 'MainMenuBackground');
        background.addComponent(UITransform).setContentSize(720, 1280);
        const bgFallback = background.addComponent(Graphics);
        bgFallback.fillColor = new Color(16, 14, 13, 255);
        bgFallback.rect(-360, -640, 720, 1280);
        bgFallback.fill();

        const bgFrame = this.menuBgSprite || this.bgSprite;
        if (bgFrame) {
            const imageNode = this.createNode(background, 'BackgroundImage');
            imageNode.addComponent(UITransform).setContentSize(720, 1280);
            const sprite = imageNode.addComponent(Sprite);
            sprite.sizeMode = Sprite.SizeMode.CUSTOM;
            sprite.spriteFrame = bgFrame;
            // 微调为暖黄昏琥珀色调，呼应战斗场景的黄昏光线，缩小视觉落差
            sprite.color = new Color(246, 206, 168, 255);
        }

        const vignette = this.createNode(background, 'MenuVignetteOverlay');
        vignette.addComponent(UITransform).setContentSize(720, 1280);
        const vg = vignette.addComponent(Graphics);
        // 暖色黄昏天际与英雄背后火光光晕，衔接战场暖色调
        vg.fillColor = new Color(255, 166, 72, 26);
        vg.circle(0, 120, 290);
        vg.fill();
        vg.fillColor = new Color(245, 132, 48, 34);
        vg.circle(0, 110, 190);
        vg.fill();
        vg.fillColor = new Color(235, 148, 68, 22);
        vg.rect(-360, -140, 720, 420);
        vg.fill();
        // 顶部暗角（提升顶部信息条与标题可读性）
        vg.fillColor = new Color(18, 12, 10, 165);
        vg.rect(-360, 390, 720, 250);
        vg.fill();
        vg.fillColor = new Color(18, 12, 10, 88);
        vg.rect(-360, 290, 720, 100);
        vg.fill();
        // 底部暗角（衬托关卡卡片、主按钮与底部导航栏）
        vg.fillColor = new Color(16, 11, 9, 188);
        vg.rect(-360, -640, 720, 420);
        vg.fill();
        vg.fillColor = new Color(16, 11, 9, 92);
        vg.rect(-360, -220, 720, 140);
        vg.fill();
        // 左右边缘轻量暗角
        vg.fillColor = new Color(14, 10, 8, 82);
        vg.rect(-360, -640, 64, 1280);
        vg.rect(296, -640, 64, 1280);
        vg.fill();
        // 中央英雄脚下地面投影，增强立体感
        vg.fillColor = new Color(10, 7, 5, 160);
        vg.ellipse(0, -18, 132, 24);
        vg.fill();

        // 轻量暖色火星粒子缓慢飘浮，营造战火黄昏氛围
        const emberSpecs = [
            { x: -210, y: -40, r: 3.5, dy: 240, dur: 4.2, delay: 0.0 },
            { x: -115, y: 20, r: 2.5, dy: 210, dur: 3.8, delay: 0.9 },
            { x: 135, y: -20, r: 3.0, dy: 230, dur: 4.5, delay: 0.4 },
            { x: 225, y: 30, r: 2.5, dy: 190, dur: 3.6, delay: 1.5 },
            { x: -45, y: 60, r: 2.2, dy: 180, dur: 3.4, delay: 2.1 },
            { x: 65, y: -60, r: 3.2, dy: 250, dur: 4.8, delay: 1.1 }
        ];
        for (let i = 0; i < emberSpecs.length; i++) {
            const spec = emberSpecs[i];
            const ember = this.createNode(background, `MenuEmber${i}`, spec.x, spec.y);
            const eg = ember.addComponent(Graphics);
            eg.fillColor = i % 2 === 0 ? new Color(255, 196, 98, 210) : new Color(255, 138, 64, 190);
            eg.circle(0, 0, spec.r);
            eg.fill();
            const op = ember.addComponent(UIOpacity);
            op.opacity = 0;
            const driftX = (i % 2 === 0 ? 1 : -1) * 18;
            tween(ember)
                .delay(spec.delay)
                .repeatForever(
                    tween()
                        .call(() => ember.setPosition(spec.x, spec.y))
                        .to(spec.dur, { position: new Vec3(spec.x + driftX, spec.y + spec.dy, 0) })
                )
                .start();
            tween(op)
                .delay(spec.delay)
                .repeatForever(
                    tween()
                        .call(() => { op.opacity = 185; })
                        .to(spec.dur, { opacity: 0 })
                )
                .start();
        }

        // 2. 顶部栏（避让 95px 抖音胶囊区：top = 100）
        const topLayout = this.createNode(gameRoot, 'MenuTopBarLayout');
        topLayout.addComponent(UITransform).setContentSize(720, 76);
        const topWidget = topLayout.addComponent(Widget);
        topWidget.isAlignTop = true;
        topWidget.top = 100;
        topWidget.isAlignHorizontalCenter = true;
        this.topHudLayoutNode = topLayout;
        this.menuAdNoticeLabel = this.createLabel(gameRoot, '', 0, 445, 15, THEME.GOLD_AMBER);
        this.menuAdNoticeLabel.node.getComponent(UITransform)!.setContentSize(620, 28);
        this.menuAdNoticeLabel.enableWrapText = false;

        const powerPanel = this.createPanel(
            topLayout, 'MenuPowerPanel', -194, 0, 284, 76, false, false, null
        );
        this.menuPowerLabel = this.createLabel(powerPanel, '', 0, 15, 17, THEME.HIGHLIGHT_GOLD);
        this.menuPowerLabel.node.getComponent(UITransform)!.setContentSize(256, 28);
        this.menuPowerLabel.enableWrapText = false;
        this.menuPowerLabel.overflow = Label.Overflow.SHRINK;
        this.menuGoldLabel = this.createLabel(powerPanel, '', 0, -15, 16, THEME.GOLD_AMBER);
        this.menuGoldLabel.node.getComponent(UITransform)!.setContentSize(256, 26);
        this.menuGoldLabel.enableWrapText = false;
        this.menuGoldLabel.overflow = Label.Overflow.SHRINK;
        this.menuAdGoldButton = this.createStyledButton(
            topLayout, 'MenuAdGoldButton', 42, 0, 156, 76,
            () => this.claimDailyAdGold(), THEME.GOLD_AMBER, 84, 'primaryGold'
        );
        this.drawRewardVideoIcon(this.menuAdGoldButton.node, -44, 0, 0.86);
        const adGoldTitle = this.createLabel(this.menuAdGoldButton.node, '+100金币', 18, 12, 16, THEME.HIGHLIGHT_GOLD, 2);
        adGoldTitle.isBold = true;
        adGoldTitle.node.getComponent(UITransform)!.setContentSize(96, 24);
        adGoldTitle.enableWrapText = false;
        this.menuAdGoldRemainingLabel = this.createLabel(
            this.menuAdGoldButton.node,
            `看广告 ${DAILY_AD_GOLD_LIMIT - this.save.dailyAdGoldCount}/5`,
            18,
            -14,
            13,
            THEME.TEXT_WARM_WHITE,
            2
        );
        this.menuAdGoldRemainingLabel.node.getComponent(UITransform)!.setContentSize(96, 20);
        this.menuAdGoldRemainingLabel.enableWrapText = false;

        const settings = this.createStyledButton(
            topLayout, 'MenuSettings', 274, 0, 120, 76,
            () => this.openSettingsModal(),
            THEME.BORDER_GOLD,
            84,
            'secondarySlate',
            this.btnSecondarySlateSprite
        );
        this.createLabel(settings.node, '设置', 0, 0, 18, THEME.TEXT_WARM_WHITE);

        // 3. 独立安全区主标题与副标题（完全分离于顶部栏下方）
        const titleArea = this.createNode(gameRoot, 'MenuTitleArea', 0, 384);
        titleArea.addComponent(UITransform).setContentSize(640, 92);
        this.menuTitleNode = titleArea;

        const title = this.createLabel(titleArea, '我的圆桌军团', 0, 20, 44, THEME.HIGHLIGHT_GOLD, 3);
        title.isBold = true;
        title.node.getComponent(UITransform)!.setContentSize(620, 58);

        const titleDivider = this.createNode(titleArea, 'MenuTitleDivider', 0, -12);
        titleDivider.addComponent(UITransform).setContentSize(300, 4);
        const divG = titleDivider.addComponent(Graphics);
        divG.strokeColor = new Color(245, 208, 118, 170);
        divG.lineWidth = 2;
        divG.moveTo(-140, 0);
        divG.lineTo(140, 0);
        divG.stroke();
        divG.fillColor = THEME.HIGHLIGHT_GOLD;
        divG.circle(0, 0, 3);
        divG.fill();

        const subtitle = this.createLabel(titleArea, '集结圆桌骑士，守卫圣盔谷', 0, -32, 18, THEME.TEXT_WARM_WHITE, 2);
        subtitle.node.getComponent(UITransform)!.setContentSize(560, 30);

        // 4. 中央英雄立绘 + 两侧辅助入口 + 脚下武器徽章
        const heroNode = this.createNode(gameRoot, 'MenuHero', 0, 132);
        heroNode.addComponent(UITransform).setContentSize(270, 310);
        const heroFrame = this.getHeroFrame();
        if (heroFrame) {
            this.menuHeroSprite = heroNode.addComponent(Sprite);
            this.menuHeroSprite.sizeMode = Sprite.SizeMode.CUSTOM;
            this.menuHeroSprite.spriteFrame = this.getCleanUnitFrame(heroFrame);
        } else {
            const heroGraphics = heroNode.addComponent(Graphics);
            heroGraphics.fillColor = new Color(55, 148, 88);
            heroGraphics.circle(0, 10, 52);
            heroGraphics.fill();
            heroGraphics.fillColor = new Color(226, 190, 146);
            heroGraphics.circle(0, 68, 28);
            heroGraphics.fill();
            heroGraphics.strokeColor = THEME.GOLD_AMBER;
            heroGraphics.lineWidth = 8;
            heroGraphics.moveTo(48, 4);
            heroGraphics.lineTo(106, 82);
            heroGraphics.stroke();
        }

        const daily = this.createStyledButton(
            gameRoot, 'MenuDailyBenefits', -274, 158, 116, 92,
            () => this.openSignInModal(),
            THEME.GOLD_AMBER,
            84,
            'secondarySlate',
            this.btnSecondarySlateSprite
        );
        this.createLabel(daily.node, '七日签到', 0, 0, 16, THEME.TEXT_WARM_WHITE);
        this.menuSignInRedDot = this.createRedDot(daily.node, 'SignInAvailableDot', 44, 32);

        this.menuSidebarButton = this.createStyledButton(
            gameRoot, 'MenuSidebarReward', -274, 48, 124, 92,
            () => this.openSidebarRewardModal(),
            THEME.GOLD_AMBER,
            84,
            'secondarySlate',
            this.btnSecondarySlateSprite
        );
        this.createLabel(this.menuSidebarButton.node, '侧边栏好礼', 0, 0, 15, THEME.TEXT_WARM_WHITE);
        this.menuSidebarButton.node.active = this.sidebarSupported;

        const gallery = this.createStyledButton(
            gameRoot, 'MenuGallery', 274, 158, 124, 92,
            () => this.openGallery(),
            THEME.SILVER_BLUE,
            84,
            'secondarySlate',
            this.btnSecondarySlateSprite
        );
        this.createLabel(gallery.node, '图鉴\n兵种 / 技能', 0, 0, 15, THEME.TEXT_WARM_WHITE);

        const weaponBadge = this.createNode(gameRoot, 'MenuWeaponBadge', 0, -52);
        weaponBadge.addComponent(UITransform).setContentSize(252, 42);
        const wbg = weaponBadge.addComponent(Graphics);
        wbg.fillColor = new Color(20, 16, 14, 228);
        wbg.roundRect(-126, -21, 252, 42, 18);
        wbg.fill();
        wbg.strokeColor = THEME.BORDER_GOLD;
        wbg.lineWidth = 2;
        wbg.roundRect(-126, -21, 252, 42, 18);
        wbg.stroke();
        this.menuWeaponLabel = this.createLabel(
            weaponBadge,
            this.weapon === 'blade' ? '烈焰大刀 · 已装备' : '散弹枪 · 已装备',
            0,
            0,
            16,
            THEME.GOLD_AMBER,
            2
        );
        this.menuWeaponLabel.node.getComponent(UITransform)!.setContentSize(230, 32);

        // 5. 关卡选择区（切关箭头位于卡片外部两侧，与全界面石板金边质感保持一致）
        const stageCard = this.createStyledButton(
            gameRoot, 'MenuStageCard', 0, -166, 468, 172,
            () => this.openStageSelect(),
            THEME.BORDER_GOLD,
            84,
            'secondarySlate',
            this.btnSecondarySlateSprite
        );
        this.menuStageLabel = this.createLabel(stageCard.node, '', 0, 26, 24, THEME.HIGHLIGHT_GOLD, 2);
        this.menuStageLabel.node.getComponent(UITransform)!.setContentSize(390, 34);
        this.menuStageHintLabel = this.createLabel(stageCard.node, '点击查看全部已解锁关卡', 0, -4, 15, THEME.TEXT_WARM_GRAY, 2);
        this.menuStageHintLabel.node.getComponent(UITransform)!.setContentSize(390, 24);
        this.menuNextUnlockLabel = this.createLabel(stageCard.node, '', 0, -30, 14, THEME.GOLD_AMBER, 2);
        this.menuNextUnlockLabel.node.getComponent(UITransform)!.setContentSize(390, 24);

        const previousStage = this.createStyledButton(
            gameRoot, 'MenuPreviousStage', -292, -166, 84, 84,
            () => this.changeMenuStage(-1),
            THEME.SILVER_BLUE,
            84,
            'secondarySlate',
            undefined,
            'btn_square_icon'
        );
        this.createLabel(previousStage.node, '‹', 0, 2, 40, THEME.HIGHLIGHT_GOLD, 2);

        const nextStage = this.createStyledButton(
            gameRoot, 'MenuNextStage', 292, -166, 84, 84,
            () => this.changeMenuStage(1),
            THEME.SILVER_BLUE,
            84,
            'secondarySlate',
            undefined,
            'btn_square_icon'
        );
        this.createLabel(nextStage.node, '›', 0, 2, 40, THEME.HIGHLIGHT_GOLD, 2);

        // 6. 主次行动按钮区（明确区分主行动与次级挑战）
        const endlessUnlocked = this.save.maxCompletedStage >= 30;
        if (endlessUnlocked) {
            this.menuEndlessButton = this.createStyledButton(
                gameRoot, 'MenuEndlessShortcut', 0, -290, 340, 60,
                () => this.startEndless(),
                THEME.GOLD_AMBER,
                84,
                'secondarySlate',
                this.btnSecondarySlateSprite
            );
            this.createLabel(this.menuEndlessButton.node, '极限模式 · 快速挑战', 0, 0, 17, THEME.HIGHLIGHT_GOLD, 2);
        }

        const startBtnY = endlessUnlocked ? -398 : -358;
        const startBtnH = endlessUnlocked ? 98 : 100;
        this.menuStartButton = this.createStyledButton(
            gameRoot, 'MenuStartBattle', 0, startBtnY, 436, startBtnH,
            () => this.startCampaign(this.currentStage),
            THEME.ALLY_GREEN,
            84,
            'primaryGold',
            this.btnPrimaryGoldSprite
        );
        const startLabel = this.createLabel(this.menuStartButton.node, '开始战斗', 0, 0, 28, THEME.TEXT_WARM_WHITE, 3);
        startLabel.isBold = true;

        // 7. 底部 3 个导航按钮（底部安全边距 >= 35px，红点固定右上角安全边距内）
        const bottomLayout = this.createNode(gameRoot, 'MenuBottomNavigation');
        bottomLayout.addComponent(UITransform).setContentSize(720, 118);
        const bottomWidget = bottomLayout.addComponent(Widget);
        bottomWidget.isAlignBottom = true;
        bottomWidget.bottom = 35;
        bottomWidget.isAlignHorizontalCenter = true;
        this.bottomDockLayoutNode = bottomLayout;

        this.createPanel(bottomLayout, 'MenuBottomPanel', 0, 0, 688, 108, true, false);

        const camp = this.createStyledButton(
            bottomLayout, 'MenuCamp', -222, 0, 204, 84,
            () => this.openCamp(),
            THEME.BORDER_GOLD,
            84,
            'secondarySlate',
            this.btnSecondarySlateSprite
        );
        this.createLabel(camp.node, '营地 / 武器库', 0, 0, 17, THEME.TEXT_WARM_WHITE);
        this.menuCampRedDot = this.createNode(camp.node, 'UpgradeAvailableDot', 86, 28);
        const dot = this.menuCampRedDot.addComponent(Graphics);
        dot.fillColor = THEME.ENEMY_RED;
        dot.circle(0, 0, 8);
        dot.fill();
        dot.strokeColor = THEME.HIGHLIGHT_GOLD;
        dot.lineWidth = 2;
        dot.circle(0, 0, 8);
        dot.stroke();

        const stageNav = this.createStyledButton(
            bottomLayout, 'MenuStageSelect', 0, 0, 204, 84,
            () => this.openStageSelect(),
            THEME.SILVER_BLUE,
            84,
            'secondarySlate',
            this.btnSecondarySlateSprite
        );
        this.createLabel(stageNav.node, '选关 / 极限', 0, 0, 17, THEME.TEXT_WARM_WHITE);

        const activity = this.createStyledButton(
            bottomLayout, 'MenuActivity', 222, 0, 204, 84,
            () => this.openDailyTasksModal(),
            THEME.BORDER_GOLD,
            84,
            'secondarySlate',
            this.btnSecondarySlateSprite
        );
        this.createLabel(activity.node, '每日活动', 0, 0, 17, THEME.TEXT_WARM_WHITE);
        this.menuDailyTaskRedDot = this.createRedDot(activity.node, 'DailyTaskClaimableDot', 88, 30);

        this.setLayerRecursively(gameRoot);
        this.refreshMainMenuUI();
        this.applyViewportFit();
    }

    private changeMenuStage(direction: -1 | 1) {
        const maxUnlockedStage = Math.min(30, this.save.maxCompletedStage + 1);
        this.currentStage = Math.max(1, Math.min(maxUnlockedStage, this.currentStage + direction));
        this.save.selectedStage = this.currentStage;
        this.savePersistentData();
        this.refreshMainMenuUI();
    }

    private refreshMainMenuUI() {
        const dailyTasksReset = this.resetDailyTasksIfNeeded();
        const dailyAdGoldReset = this.resetDailyAdGoldIfNeeded();
        if (dailyTasksReset || dailyAdGoldReset) this.savePersistentData();
        if (this.menuPowerLabel) {
            const power = 100 +
                this.save.healthLevel * 22 +
                this.save.attackLevel * 18 +
                this.save.weaponLevel * 14 +
                this.save.skillPowerLevel * 12 +
                (this.save.bladeUnlocked ? 50 : 0);
            this.menuPowerLabel.string = `军团战力估值  ${power}`;
        }
        if (this.menuGoldLabel) this.menuGoldLabel.string = `局外金币  ${this.save.gold}`;
        if (this.menuAdGoldRemainingLabel) {
            const remaining = Math.max(0, DAILY_AD_GOLD_LIMIT - this.save.dailyAdGoldCount);
            this.menuAdGoldRemainingLabel.string = remaining > 0 ? `看广告 ${remaining}/5` : '今日已满';
        }
        if (this.menuAdGoldButton) {
            const canClaim = this.save.dailyAdGoldCount < DAILY_AD_GOLD_LIMIT && !this.isRewardedVideoAdShowing;
            this.setButtonState(
                this.menuAdGoldButton,
                canClaim ? 'available' : 'disabled'
            );
            Tween.stopAllByTarget(this.menuAdGoldButton.node);
            if (canClaim) {
                tween(this.menuAdGoldButton.node)
                    .to(0.75, { scale: new Vec3(1.03, 1.03, 1) })
                    .to(0.75, { scale: new Vec3(1, 1, 1) })
                    .union()
                    .repeatForever()
                    .start();
            } else {
                this.menuAdGoldButton.node.setScale(1, 1, 1);
            }
        }
        if (this.menuStageLabel) {
            this.menuStageLabel.string = `第 ${this.currentStage} 关 · ${this.STAGE_NAMES[this.currentStage - 1]}`;
        }
        if (this.menuStageHintLabel) {
            this.menuStageHintLabel.string = `已解锁 1 – ${Math.min(30, this.save.maxCompletedStage + 1)} 关 · 点击选择关卡`;
        }
        if (this.menuNextUnlockLabel) this.menuNextUnlockLabel.string = this.getNextUnlockHint();
        if (this.menuHeroSprite) {
            const frame = this.getHeroFrame();
            this.menuHeroSprite.spriteFrame = frame ? this.getCleanUnitFrame(frame) : null;
        }
        if (this.menuWeaponLabel) {
            this.menuWeaponLabel.string = this.weapon === 'blade' ? '烈焰大刀 · 已装备' : '散弹枪 · 已装备';
        }
        if (this.menuCampRedDot) {
            const bladeAffordable = !this.save.bladeUnlocked && this.save.gold >= 500;
            const upgradeAffordable = (['health', 'attack', 'weapon', 'skill'] as PermanentUpgrade[]).some(
                (type) => this.getUpgradeLevel(type) < this.getUpgradeMaxLevel(type) && this.save.gold >= this.getUpgradeCost(type)
            );
            this.menuCampRedDot.active = bladeAffordable || upgradeAffordable;
        }
        if (this.menuSignInRedDot) {
            this.menuSignInRedDot.active = this.save.signInDays < SIGN_IN_REWARDS.length &&
                this.save.lastSignInDate !== this.getLocalDateString();
        }
        if (this.menuDailyTaskRedDot) this.menuDailyTaskRedDot.active = this.hasClaimableDailyTaskReward();
    }

    private getNextUnlockHint(): string {
        const upcoming: { stage: number; name: string }[] = [];
        for (const type of Object.keys(this.SOLDIER_UNLOCK_STAGE) as SoldierType[]) {
            if (!this.isSoldierUnlocked(type)) {
                upcoming.push({ stage: this.SOLDIER_UNLOCK_STAGE[type], name: this.SOLDIER_CONFIG[type].name });
            }
        }
        for (const skill of Object.keys(this.SKILL_UNLOCK_STAGE) as SkillType[]) {
            const stage = this.SKILL_UNLOCK_STAGE[skill];
            if (stage !== undefined && stage > 0 && !this.isSkillUnlocked(skill)) {
                upcoming.push({ stage, name: this.SKILL_NAMES[skill] });
            }
        }
        if (upcoming.length === 0) return '下一解锁：全兵种与技能已解锁';
        const nextStage = Math.min(...upcoming.map((unlock) => unlock.stage));
        const names = upcoming.filter((unlock) => unlock.stage === nextStage).map((unlock) => unlock.name);
        return `下一解锁：通关第 ${nextStage} 关解锁 ${names.join(' / ')}`;
    }

    private updateMainMenu(dt: number) {
        if (!this.menuStartButton?.node.isValid) return;
        if (this.resetDailyAdGoldIfNeeded()) {
            this.savePersistentData();
            this.refreshMainMenuUI();
        }
        this.menuPulseTime += dt;
        const scale = 1 + Math.sin(this.menuPulseTime * 2.8) * 0.018;
        this.menuStartButton.node.setScale(scale, scale, 1);
    }

    private initGame() {
        this.sceneMode = 'battle';
        this.sfxLastPlayedAt.clear();
        this.setBgm(this.battleBgmClip);
        this.playStinger(this.battleStartClip, true);
        this.resetRunUpgrades();
        this.unscheduleAllCallbacks();
        this.clearEffectPools();
        if (this.gameRoot?.isValid) {
            Tween.stopAllByTarget(this.gameRoot);
            this.gameRoot.destroy();
        }

        this.silver = this.endlessMode || this.currentStage < 8
            ? 15
            : 20 + Math.floor((this.currentStage - 8) / 3) * 5;
        this.gateHp = this.gateMaxHp;
        this.gateBufferHp = this.gateMaxHp;
        this.isGameOver = false;
        this.isVictoryResult = false;
        this.stageDoubleRewardUsed = false;
        this.reviveAdUsed = false;
        this.wave = 0;
        this.waveTimer = 1.8;
        this.previewedWave = -1;
        this.spawnTimer = 0;
        this.waveRemaining = 0;
        this.waveSpawnTotal = 0;
        this.waveActive = false;
        this.bossWave = false;
        this.modalStack = [];
        this.modalButtonStates.clear();
        this.modalNode = null;
        this.resultOverlay = null;
        this.activeSkillSlot = 0;
        this.weapon = this.save.equippedWeapon === 'blade' && this.save.bladeUnlocked ? 'blade' : 'shotgun';
        this.heroAutoMove = true;
        this.heroCombatStance = 'ranged';
        this.skillLoadout = [this.save.skillLoadout[0], this.save.skillLoadout[1]];
        this.skillCooldowns = { shotgunBlast: 0, arrowRain: 0, iceRing: 0, kingHorn: 0, firewave: 0, inferno: 0 };
        this.hornTimer = 0;
        this.hornAuraPhase = 0;
        this.uiTimer = 0;
        this.shakeTrauma = 0;
        this.shakeTime = 0;
        this.cameraX = 0;
        this.shakeOffsetX = 0;
        this.shakeOffsetY = 0;
        this.battleLineTimer = 0;
        this.gateAttackAlertTimer = 0;
        this.enemies = [];
        this.soldiers = [];
        this.projectiles = [];
        this.enemyBarStatuses = new WeakMap<EnemyData, 'burning' | 'slowed' | 'normal'>();
        this.bufferedBarDrawStates = new WeakMap<Node, BufferedBarDrawState>();
        this.silverDrops = [];
        this.pendingFlyingCurrencies = [];
        this.footDustParticles = [];
        this.soldierButtonLabels = {};
        this.soldierCostLabels = {};
        this.soldierButtons = {};
        this.upgradeButton = null;
        this.weaponButton = null;
        this.speedButton = null;
        this.speedToggleLabel = null;
        this.heroAutoMoveButton = null;
        this.heroAutoMoveLabel = null;
        this.sidebarEntryButton = null;
        this.sidebarRewardActionButton = null;
        this.sidebarRewardActionLabel = null;
        this.sidebarRewardStatusLabel = null;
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
        this.menuPowerLabel = null;
        this.menuGoldLabel = null;
        this.menuAdNoticeLabel = null;
        this.adToastNode = null;
        this.adToastBg = null;
        this.adToastLabel = null;
        this.adToastOpacity = null;
        this.alertToastNode = null;
        this.alertToastBg = null;
        this.alertToastOpacity = null;
        this.menuAdGoldRemainingLabel = null;
        this.menuAdGoldButton = null;
        this.menuStageLabel = null;
        this.menuStageHintLabel = null;
        this.menuNextUnlockLabel = null;
        this.menuHeroSprite = null;
        this.menuWeaponLabel = null;
        this.menuCampRedDot = null;
        this.menuSignInRedDot = null;
        this.menuDailyTaskRedDot = null;
        this.menuSidebarButton = null;
        this.menuStartButton = null;
        this.menuEndlessButton = null;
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
        this.applyGameRootViewportMask(gameRoot);
        this.node.addChild(gameRoot);
        this.applyViewportFit();
        this.setLayerRecursively(this.node);

        this.world = this.createNode(gameRoot, 'BattleWorld');
        this.world.addComponent(UITransform).setContentSize(BATTLEFIELD_WIDTH, 1280);
        this.drawBattlefield();
        this.createHero();
        this.createTouchLayer();
        this.createUI();
        this.applyViewportFit();
        this.setLayerRecursively(this.node);
        this.refreshUI();

        // 进场暖暗金淡出转场，使主界面切入战斗时视觉过渡更自然
        const transitionCurtain = this.createNode(gameRoot, 'BattleTransitionCurtain');
        transitionCurtain.addComponent(UITransform).setContentSize(720, 1280);
        const cg = transitionCurtain.addComponent(Graphics);
        cg.fillColor = new Color(28, 18, 12, 255);
        cg.rect(-360, -640, 720, 1280);
        cg.fill();
        const curtainOpacity = transitionCurtain.addComponent(UIOpacity);
        curtainOpacity.opacity = 220;
        this.setLayerRecursively(transitionCurtain);
        tween(curtainOpacity)
            .to(0.28, { opacity: 0 })
            .call(() => {
                if (transitionCurtain.isValid) transitionCurtain.destroy();
            })
            .start();
    }

    private drawBattlefield() {
        const bgMarginX = this.SCREEN_SHAKE_MAX_OFFSET + 64;
        const background = this.createNode(this.world, 'Background');
        const bgGraphics = background.addComponent(Graphics);
        bgGraphics.fillColor = new Color(18, 22, 24);
        bgGraphics.rect(
            BATTLEFIELD_LEFT - bgMarginX,
            -720,
            BATTLEFIELD_WIDTH + bgMarginX * 2,
            1440
        );
        bgGraphics.fill();

        if (!this.bgSprite) {
            bgGraphics.fillColor = new Color(28, 36, 36);
            for (let segment = 0; segment < 3; segment++) {
                bgGraphics.circle(-225 + segment * DESIGN_SCREEN_WIDTH, 345, 220);
                bgGraphics.fill();
                bgGraphics.fillColor = new Color(33, 41, 39);
                bgGraphics.circle(180 + segment * DESIGN_SCREEN_WIDTH, 365, 275);
                bgGraphics.fill();
                bgGraphics.fillColor = new Color(28, 36, 36);
            }
            bgGraphics.fillColor = new Color(14, 11, 10, 165);
            bgGraphics.rect(BATTLEFIELD_LEFT - bgMarginX, 540, BATTLEFIELD_WIDTH + bgMarginX * 2, 100);
            bgGraphics.fill();
        }

        if (this.bgSprite) {
            for (let i = 0; i < 3; i++) {
                const extraLeft = i === 0 ? bgMarginX : 0;
                const extraRight = i === 2 ? bgMarginX : 0;
                const tileW = DESIGN_SCREEN_WIDTH + 8 + extraLeft + extraRight;
                const centerX = BATTLEFIELD_LEFT + DESIGN_SCREEN_WIDTH * (0.5 + i) + (extraRight - extraLeft) * 0.5;
                const imageNode = this.createNode(
                    this.world,
                    `BackgroundImage${i}`,
                    centerX,
                    0
                );
                imageNode.addComponent(UITransform).setContentSize(tileW, 1340);
                const sprite = imageNode.addComponent(Sprite);
                sprite.sizeMode = Sprite.SizeMode.CUSTOM;
                sprite.spriteFrame = this.bgSprite;
                if (i === 1) imageNode.setScale(-1, 1, 1);
                imageNode.setSiblingIndex(1);
            }
        } else {
            const grass = this.createNode(this.world, 'GrassAndRoad');
            const g = grass.addComponent(Graphics);
            g.fillColor = new Color(40, 62, 42);
            g.rect(BATTLEFIELD_LEFT - 16, -75, BATTLEFIELD_WIDTH + 32, 345);
            g.fill();
            g.fillColor = new Color(62, 82, 50);
            g.rect(BATTLEFIELD_LEFT - 16, -75, BATTLEFIELD_WIDTH + 32, 15);
            g.rect(BATTLEFIELD_LEFT - 16, 255, BATTLEFIELD_WIDTH + 32, 15);
            g.fill();
            g.fillColor = new Color(76, 63, 49);
            g.rect(BATTLEFIELD_LEFT - 16, -35, BATTLEFIELD_WIDTH + 32, 260);
            g.fill();
            g.fillColor = new Color(102, 84, 62);
            g.rect(BATTLEFIELD_LEFT - 16, -28, BATTLEFIELD_WIDTH + 32, 7);
            g.rect(BATTLEFIELD_LEFT - 16, 218, BATTLEFIELD_WIDTH + 32, 7);
            g.fill();
            g.fillColor = new Color(122, 101, 74, 140);
            for (let x = BATTLEFIELD_LEFT + 90; x < BATTLEFIELD_RIGHT; x += 95) {
                g.ellipse(x, 15 + (x % 3) * 7, 24, 5);
                g.fill();
                g.ellipse(x + 36, 144 - (x % 2) * 10, 15, 4);
                g.fill();
            }
            g.fillColor = new Color(34, 54, 36);
            for (let x = BATTLEFIELD_LEFT + 15; x < BATTLEFIELD_RIGHT; x += 42) {
                g.moveTo(x, 260);
                g.lineTo(x + 8, 278);
                g.lineTo(x + 17, 260);
                g.fill();
                g.moveTo(x + 15, -80);
                g.lineTo(x + 23, -98);
                g.lineTo(x + 31, -80);
                g.fill();
            }
        }

        const gate = this.createNode(this.world, 'HelmsDeepGate', this.GATE_X, 95);
        if (this.wallSprite) {
            gate.setPosition(BATTLEFIELD_LEFT + 145, 52);
            gate.addComponent(UITransform).setContentSize(330, 220);
            const sprite = gate.addComponent(Sprite);
            sprite.sizeMode = Sprite.SizeMode.CUSTOM;
            sprite.spriteFrame = this.getCleanUnitFrame(this.wallSprite);
            gate.setScale(1, 1, 1);
        } else {
            this.drawGateFallback(gate);
        }

        const cave = this.createNode(this.world, 'EnemyCave', ENEMY_CAVE_X, -22);
        if (this.caveSprite) {
            const cleanFrame = this.getCleanUnitFrame(this.caveSprite);
            const frameRect = cleanFrame.rect;
            const aspect = frameRect.width > 0 && frameRect.height > 0 ? frameRect.width / frameRect.height : 1456 / 861;
            const caveHeight = 210;
            const caveWidth = Math.round(caveHeight * aspect);
            const maxCaveX = BATTLEFIELD_RIGHT - caveWidth * 0.5 - 8;
            cave.setPosition(Math.min(ENEMY_CAVE_X - 40, maxCaveX), 48);
            cave.addComponent(UITransform).setContentSize(caveWidth, caveHeight);
            const sprite = cave.addComponent(Sprite);
            sprite.sizeMode = Sprite.SizeMode.CUSTOM;
            sprite.spriteFrame = cleanFrame;
            cave.setScale(1, 1, 1);
        } else {
            cave.addComponent(UITransform).setContentSize(100, 300);
            const caveGraphics = cave.addComponent(Graphics);
            caveGraphics.fillColor = new Color(45, 37, 39);
            caveGraphics.moveTo(-50, -150);
            caveGraphics.lineTo(-50, -5);
            caveGraphics.lineTo(-42, 44);
            caveGraphics.lineTo(-22, 84);
            caveGraphics.lineTo(0, 98);
            caveGraphics.lineTo(22, 84);
            caveGraphics.lineTo(42, 44);
            caveGraphics.lineTo(50, -5);
            caveGraphics.lineTo(50, -150);
            caveGraphics.close();
            caveGraphics.fill();
            caveGraphics.fillColor = new Color(15, 13, 16);
            caveGraphics.ellipse(0, -18, 35, 84);
            caveGraphics.fill();
            caveGraphics.strokeColor = THEME.BORDER_GOLD;
            caveGraphics.lineWidth = 3;
            caveGraphics.moveTo(-50, -5);
            caveGraphics.lineTo(-42, 44);
            caveGraphics.lineTo(-22, 84);
            caveGraphics.lineTo(0, 98);
            caveGraphics.lineTo(22, 84);
            caveGraphics.lineTo(42, 44);
            caveGraphics.lineTo(50, -5);
            caveGraphics.stroke();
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
            bladeSlashHorizontal: true,
            animFrameTimer: 0,
            animFrameIndex: 0,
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
        const ttCreateCanvas = (globalThis as { tt?: { createCanvas?: () => HTMLCanvasElement } }).tt?.createCanvas;
        const hasDomCanvas = typeof document !== 'undefined' && typeof document.createElement === 'function';
        if (!(texture instanceof Texture2D) || (!hasDomCanvas && typeof ttCreateCanvas !== 'function')) {
            this.unitFrameCache.set(frame, frame);
            return frame;
        }
        const image = texture.image;
        let source: ImageAsset['data'] | undefined;
        try {
            source = image?.data;
        } catch {
            this.unitFrameCache.set(frame, frame);
            return frame;
        }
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

        const canvas = hasDomCanvas ? document.createElement('canvas') : ttCreateCanvas!();
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext('2d');
        if (!context) return frame;
        try {
            context.drawImage(source, 0, 0, width, height);
        } catch {
            this.unitFrameCache.set(frame, frame);
            return frame;
        }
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
            pixels[i] = 0;
            pixels[i + 1] = 0;
            pixels[i + 2] = 0;
            pixels[i + 3] = 0;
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
        const touch = this.createNode(
            this.world,
            'BattlefieldTouch',
            BATTLEFIELD_LEFT + BATTLEFIELD_WIDTH / 2,
            0
        );
        touch.addComponent(UITransform).setContentSize(BATTLEFIELD_WIDTH, 1280);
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

        const topPanel = this.createPanel(topHudLayout, 'TopHudPanel', -156, 35, 364, 64, true, false);
        this.infoLabel = this.createLabel(topPanel, '', 0, 12, 15, THEME.TEXT_WARM_WHITE);
        const infoTf = this.infoLabel.node.getComponent(UITransform)!;
        infoTf.setContentSize(368, 40);
        infoTf.setAnchorPoint(0.5, 0.5);
        this.infoLabel.enableWrapText = false;

        this.progressBar = this.createNode(topPanel, 'StageProgress', 0, -15);
        this.progressBar.addComponent(UITransform).setContentSize(356, 12);

        const campBtn = this.createStyledButton(
            topHudLayout, 'CampButton', 72, 35, 78, 64,
            () => this.openCamp(), undefined, 84, 'secondarySlate', undefined, 'btn_square_icon'
        );
        const campLabel = this.createLabel(campBtn.node, '营地\n武器库', 0, 0, 14, THEME.TEXT_WARM_WHITE);
        campLabel.lineHeight = 17;

        const stageBtn = this.createStyledButton(
            topHudLayout, 'StageSelectButton', 156, 35, 78, 64,
            () => this.openStageSelect(), undefined, 84, 'secondarySlate', undefined, 'btn_square_icon'
        );
        const stageLabel = this.createLabel(stageBtn.node, '选关\n极限', 0, 0, 14, THEME.TEXT_WARM_WHITE);
        stageLabel.lineHeight = 17;

        const pauseBtn = this.createStyledButton(
            topHudLayout, 'PauseButton', 240, 35, 78, 64,
            () => this.openPauseModal(), undefined, 84, 'secondarySlate', undefined, 'btn_square_icon'
        );
        const pauseIcon = this.createNode(pauseBtn.node, 'PauseGlyph', 0, 10);
        const pg = pauseIcon.addComponent(Graphics);
        pg.fillColor = THEME.HIGHLIGHT_GOLD;
        pg.roundRect(-7, -7, 4, 14, 2);
        pg.roundRect(3, -7, 4, 14, 2);
        pg.fill();
        const pauseLabel = this.createLabel(pauseBtn.node, '暂停', 0, -10, 14, THEME.TEXT_WARM_WHITE);
        pauseLabel.node.getComponent(UITransform)!.setContentSize(50, 18);

        this.speedButton = this.createStyledButton(
            topHudLayout,
            'GameSpeedButton',
            320,
            35,
            66,
            64,
            () => this.toggleGameSpeed(),
            THEME.SILVER_BLUE,
            48,
            'secondarySlate',
            undefined,
            'btn_square_icon'
        );
        this.speedToggleLabel = this.createLabel(
            this.speedButton.node,
            `${this.gameSpeed}x`,
            0,
            0,
            15,
            THEME.TEXT_WARM_WHITE
        );
        this.speedToggleLabel.node.getComponent(UITransform)!.setContentSize(38, 36);
        this.speedToggleLabel.enableWrapText = false;
        this.refreshSpeedToggle();

        this.heroAutoMoveButton = this.createStyledButton(
            topHudLayout,
            'HeroAutoMoveButton',
            263,
            -88,
            146,
            48,
            () => this.toggleHeroAutoMove(),
            THEME.ALLY_GREEN
        );
        this.heroAutoMoveLabel = this.createLabel(
            this.heroAutoMoveButton.node,
            '',
            0,
            0,
            15,
            THEME.TEXT_WARM_WHITE
        );
        this.heroAutoMoveLabel.node.getComponent(UITransform)!.setContentSize(138, 38);
        this.heroAutoMoveLabel.enableWrapText = false;
        this.refreshHeroAutoMoveToggle();

        this.sidebarEntryButton = this.createStyledButton(
            topHudLayout,
            'SidebarBenefitButton',
            0,
            -88,
            184,
            52,
            () => this.openSidebarRewardModal(),
            THEME.GOLD_AMBER
        );
        const sidebarEntryLabel = this.createLabel(this.sidebarEntryButton.node, '侧边栏福利', 0, 0, 15, THEME.TEXT_WARM_WHITE);
        sidebarEntryLabel.node.getComponent(UITransform)!.setContentSize(168, 36);
        this.refreshSidebarEntryButton();

        this.battleLineBar = this.createNode(topHudLayout, 'BattleLineMiniMap', -226, -88);
        this.battleLineBar.addComponent(UITransform).setContentSize(252, 48);
        this.createLabel(this.battleLineBar, '战线', 0, 14, 12, THEME.TEXT_WARM_WHITE, 2);
        const gateEndLabel = this.createLabel(this.battleLineBar, '城门', -98, -14, 12, THEME.HIGHLIGHT_GOLD, 2);
        gateEndLabel.node.getComponent(UITransform)!.setContentSize(46, 22);
        const caveEndLabel = this.createLabel(this.battleLineBar, '洞窟', 98, -14, 12, new Color(255, 146, 128), 2);
        caveEndLabel.node.getComponent(UITransform)!.setContentSize(46, 22);
        this.gateAttackAlertLabel = this.createLabel(
            topHudLayout,
            '! 城门受袭',
            -226,
            -134,
            16,
            new Color(255, 118, 96),
            2
        );
        this.gateAttackAlertLabel.node.getComponent(UITransform)!.setContentSize(220, 28);
        this.gateAttackAlertLabel.node.active = false;
        this.refreshBattleLineUI();

        this.alertToastNode = this.createNode(topHudLayout, 'BattleAlertToast', 0, -162);
        this.alertToastNode.addComponent(UITransform).setContentSize(620, 44);
        this.alertToastBg = this.alertToastNode.addComponent(Graphics);
        this.alertToastOpacity = this.alertToastNode.addComponent(UIOpacity);
        this.alertToastOpacity.opacity = 0;
        this.alertToastNode.active = false;
        this.alertLabel = this.createLabel(this.alertToastNode, '', 0, 0, 20, THEME.HIGHLIGHT_GOLD, 2);
        this.alertLabel.node.getComponent(UITransform)!.setContentSize(600, 36);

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
            THEME.ALLY_GREEN,
            84,
            'default',
            undefined,
            'btn_battle_card'
        );
        this.upgradeLabel = this.createLabel(this.upgradeButton.node, '', 0, 0, 16, THEME.TEXT_WARM_WHITE);

        this.weaponButton = this.createStyledButton(
            bottomDockLayout,
            'WeaponStatusPanel',
            171,
            108,
            326,
            70,
            () => this.toggleWeapon(),
            THEME.SILVER_BLUE,
            84,
            'default',
            undefined,
            'btn_battle_card'
        );
        // 缩放仅作用于视觉层，保持根节点点击热区在连点/高频攻击期间恒定不变
        this.weaponButton.button.target = this.weaponButton.bodyLayer;
        this.weaponButton.button.zoomScale = 0.95;
        const weaponHitGraphics = this.weaponButton.node.getComponent(Graphics) || this.weaponButton.node.addComponent(Graphics);
        weaponHitGraphics.clear();
        weaponHitGraphics.fillColor = new Color(255, 255, 255, 1);
        weaponHitGraphics.roundRect(-163, -35, 326, 70, 10);
        weaponHitGraphics.fill();
        this.weaponIconNode = this.createNode(this.weaponButton.node, 'WeaponStateIcon', -122, 0);
        this.drawWeaponStateIcon(this.weaponIconNode, this.weapon);
        this.weaponLabel = this.createLabel(this.weaponButton.node, '', 22, 4, 14, THEME.TEXT_WARM_WHITE);
        this.weaponLabel.node.getComponent(UITransform)!.setContentSize(230, 56);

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
                THEME.SILVER_BLUE,
                84,
                'default',
                undefined,
                'btn_battle_card'
            );
            this.skillButtons.push(btn);
            const icon = this.createNode(btn.node, `SkillSlotIcon${slot + 1}`, -122, 0);
            this.skillIconNodes.push(icon);
            const skillLabel = this.createLabel(btn.node, '', 22, 7, 15, THEME.TEXT_WARM_WHITE);
            skillLabel.node.getComponent(UITransform)!.setContentSize(230, 36);
            this.skillLabels.push(skillLabel);
            const cdBar = this.createNode(btn.node, `SkillCdBar${slot + 1}`, 22, -18);
            cdBar.addComponent(UITransform).setContentSize(190, 8);
            this.skillCooldownBars.push(cdBar);
        }

        this.createSummonButtons(bottomDockLayout);
        const battleHint = this.createLabel(
            bottomDockLayout,
            '点击战场任意位置前进或后撤 · 击杀敌军获得银锭（自动入账）',
            0,
            173,
            14,
            THEME.TEXT_WARM_WHITE,
            2
        );
        battleHint.node.getComponent(UITransform)!.setContentSize(700, 30);

        const resultOverlay = this.createNode(this.gameRoot!, 'ResultOverlay');
        resultOverlay.addComponent(UITransform).setContentSize(720, 1280);
        const resultShade = resultOverlay.addComponent(Graphics);
        resultShade.fillColor = new Color(8, 6, 5, 225);
        resultShade.rect(-360, -640, 720, 1280);
        resultShade.fill();
        resultOverlay.addComponent(BlockInputEvents);
        this.resultOverlay = resultOverlay;

        this.resultNode = this.createPanel(resultOverlay, 'ResultPanel', 0, 10, 656, 620, true, true);
        this.resultTitle = this.createLabel(this.resultNode, '', 0, 196, 36, THEME.HIGHLIGHT_GOLD);
        this.resultTitle.node.getComponent(UITransform)!.setContentSize(560, 56);
        this.resultTitle.enableWrapText = false;
        this.resultDetail = this.createLabel(this.resultNode, '', 0, 104, 20, THEME.TEXT_WARM_WHITE);
        this.resultDetail.node.getComponent(UITransform)!.setContentSize(580, 110);
        this.resultDetail.lineHeight = 32;
        const replay = this.createStyledButton(this.resultNode, 'ReplayButton', -204, -38, 186, 76, () => this.safeInitGame(), THEME.ALLY_GREEN, 84, 'secondarySlate');
        this.createLabel(replay.node, '重试本关', 0, 0, 18, THEME.TEXT_WARM_WHITE);
        const resultCamp = this.createStyledButton(this.resultNode, 'ResultCampButton', 0, -38, 186, 76, () => this.openCamp(), THEME.BORDER_GOLD, 84, 'secondarySlate');
        this.createLabel(resultCamp.node, '营地 / 武器库', 0, 0, 17, THEME.TEXT_WARM_WHITE);
        this.resultDoubleRewardButton = this.createStyledButton(
            this.resultNode, 'ResultDoubleRewardButton', 0, -138, 480, 80,
            () => this.claimStageDoubleReward(), THEME.GOLD_AMBER, 84, 'primaryGold'
        );
        this.drawRewardVideoIcon(this.resultDoubleRewardButton.node, -162, 0, 1.08);
        this.resultDoubleRewardLabel = this.createLabel(
            this.resultDoubleRewardButton.node, '双倍领取', 20, 0, 22, THEME.HIGHLIGHT_GOLD, 2
        );
        this.resultDoubleRewardLabel.isBold = true;
        this.resultDoubleRewardLabel.node.getComponent(UITransform)!.setContentSize(310, 42);
        this.resultDoubleRewardButton.node.active = false;
        this.resultReviveButton = this.createStyledButton(
            this.resultNode, 'ResultReviveButton', 0, -138, 480, 76,
            () => this.reviveAfterRewardedAd(), THEME.ALLY_GREEN, 84, 'primaryGold'
        );
        this.createLabel(this.resultReviveButton.node, '看广告复活（城门回满血）', 0, 0, 20, THEME.TEXT_WARM_WHITE);
        this.resultReviveButton.node.active = false;
        this.resultNextBtnHandle = this.createStyledButton(this.resultNode, 'ResultNextButton', 204, -38, 186, 76, () => {
            if (this.endlessMode) this.startEndless();
            else if (this.currentStage >= 30 && this.save.maxCompletedStage >= 30) this.startEndless();
            else this.startCampaign(this.currentStage + 1);
        }, THEME.SILVER_BLUE, 84, 'secondarySlate');
        this.resultNextButton = this.resultNextBtnHandle.node;
        this.resultNextLabel = this.createLabel(this.resultNextButton, '下一关', 0, 0, 18, THEME.TEXT_WARM_WHITE);
        const returnHome = this.createStyledButton(
            this.resultNode, 'ResultReturnToMenu', 0, -234, 420, 72,
            () => this.returnToMainMenu(),
            THEME.ENEMY_RED,
            84,
            'secondarySlate'
        );
        this.createLabel(returnHome.node, '返回主界面', 0, 0, 18, THEME.TEXT_WARM_WHITE);
        this.resultNode.active = false;
        resultOverlay.active = false;
    }

    private safeInitGame() {
        try {
            this.initGame();
        } catch (e) {
            console.error(e);
        }
    }

    private returnToMainMenu() {
        this.sceneMode = 'menu';
        this.sfxLastPlayedAt.clear();
        this.resetRunUpgrades();
        this.unscheduleAllCallbacks();
        this.clearEffectPools();
        if (this.gameRoot?.isValid) {
            Tween.stopAllByTarget(this.gameRoot);
            this.gameRoot.destroy();
        }
        this.modalStack = [];
        this.modalButtonStates.clear();
        this.modalNode = null;
        this.resultOverlay = null;
        this.enemies = [];
        this.soldiers = [];
        this.projectiles = [];
        this.silverDrops = [];
        this.pendingFlyingCurrencies = [];
        this.footDustParticles = [];
        this.hornTimer = 0;
        this.hornAuraPhase = 0;
        this.isGameOver = false;
        this.isVictoryResult = false;
        this.currentStage = Math.max(1, Math.min(
            this.save.selectedStage,
            Math.min(30, this.save.maxCompletedStage + 1)
        ));
        this.weapon = this.save.equippedWeapon === 'blade' && this.save.bladeUnlocked ? 'blade' : 'shotgun';
        this.initMainMenu();
    }

    private openHealthNotice(force = false) {
        if (!this.gameRoot || !this.gameRoot.isValid || (this.healthNoticeShown && !force)) return;
        this.healthNoticeShown = true;

        const overlay = this.createNode(this.gameRoot, 'HealthNoticeOverlay');
        overlay.addComponent(UITransform).setContentSize(720, 1280);
        const shade = overlay.addComponent(Graphics);
        shade.fillColor = new Color(8, 6, 5, 235);
        shade.rect(-360, -640, 720, 1280);
        shade.fill();
        this.pushModal('healthNotice', overlay);

        const panel = this.createPanel(overlay, 'HealthNoticePanel', 0, 0, 640, 900, true, true);
        this.createLabel(panel, '我的圆桌军团', 0, 325, 28, THEME.HIGHLIGHT_GOLD);
        this.createLabel(panel, '健康游戏忠告', 0, 190, 36, THEME.HIGHLIGHT_GOLD);
        const notice = this.createLabel(
            panel,
            '抵制不良游戏，拒绝盗版游戏。\n注意自我保护，谨防受骗上当。\n适度游戏益脑，沉迷游戏伤身。\n合理安排时间，享受健康生活。',
            0,
            5,
            24,
            THEME.TEXT_WARM_WHITE
        );
        notice.lineHeight = 46;
        notice.node.getComponent(UITransform)!.setContentSize(580, 220);

        const start = this.createStyledButton(
            panel,
            'HealthNoticeConfirm',
            0,
            -300,
            360,
            88,
            () => this.closeModal(),
            THEME.ALLY_GREEN
        );
        this.createLabel(start.node, '我知道了', 0, 0, 22, THEME.TEXT_WARM_WHITE);
        this.setLayerRecursively(overlay);
    }

    private openSettingsModal() {
        if (!this.gameRoot?.isValid) return;
        const overlay = this.createNode(this.gameRoot, 'SettingsOverlay');
        overlay.addComponent(UITransform).setContentSize(720, 1280);
        const shade = overlay.addComponent(Graphics);
        shade.fillColor = new Color(8, 6, 5, 230);
        shade.rect(-360, -640, 720, 1280);
        shade.fill();
        this.pushModal('settings', overlay);

        const panel = this.createPanel(overlay, 'SettingsPanel', 0, 0, 600, 580, true, true);
        this.createLabel(panel, '设置', 0, 220, 30, THEME.HIGHLIGHT_GOLD);
        const close = this.createStyledButton(panel, 'SettingsClose', 250, 220, 76, 76, () => this.closeModal(), THEME.ENEMY_RED);
        this.createLabel(close.node, '关闭', 0, 0, 15, THEME.TEXT_WARM_WHITE);

        const bgmButton = this.createStyledButton(
            panel, 'BgmToggle', 0, 125, 420, 68,
            () => {
                this.save.bgmEnabled = !this.save.bgmEnabled;
                this.save.soundEnabled = this.save.bgmEnabled || this.save.sfxEnabled;
                if (this.save.bgmEnabled) {
                    this.resumeBgm();
                } else {
                    this.pauseBgm();
                }
                this.savePersistentData();
                bgmLabel.string = `音乐（BGM）：${this.save.bgmEnabled ? '开启' : '关闭'}`;
                this.setButtonState(bgmButton, this.save.bgmEnabled ? 'selected' : 'normal');
            },
            THEME.SILVER_BLUE
        );
        const bgmLabel = this.createLabel(
            bgmButton.node,
            `音乐（BGM）：${this.save.bgmEnabled ? '开启' : '关闭'}`,
            0,
            0,
            18,
            THEME.TEXT_WARM_WHITE
        );
        this.setButtonState(bgmButton, this.save.bgmEnabled ? 'selected' : 'normal');

        const sfxButton = this.createStyledButton(
            panel, 'SfxToggle', 0, 40, 420, 68,
            () => {
                this.save.sfxEnabled = !this.save.sfxEnabled;
                this.save.soundEnabled = this.save.bgmEnabled || this.save.sfxEnabled;
                this.sound.enabled = this.save.sfxEnabled;
                if (!this.save.sfxEnabled) {
                    this.stingerSource.stop();
                } else {
                    this.playSfx('sfx_ui_click', { cooldown: 0.05, volume: 0.7 });
                }
                this.savePersistentData();
                sfxLabel.string = `音效（SFX）：${this.save.sfxEnabled ? '开启' : '关闭'}`;
                this.setButtonState(sfxButton, this.save.sfxEnabled ? 'selected' : 'normal');
            },
            THEME.SILVER_BLUE
        );
        const sfxLabel = this.createLabel(
            sfxButton.node,
            `音效（SFX）：${this.save.sfxEnabled ? '开启' : '关闭'}`,
            0,
            0,
            18,
            THEME.TEXT_WARM_WHITE
        );
        this.setButtonState(sfxButton, this.save.sfxEnabled ? 'selected' : 'normal');

        const feedbackButton = this.createStyledButton(
            panel, 'FeedbackToggle', 0, -45, 420, 68,
            () => {
                this.save.reduceScreenShakeAndFlash = !this.save.reduceScreenShakeAndFlash;
                this.savePersistentData();
                feedbackLabel.string = `震屏 / 闪光：${this.save.reduceScreenShakeAndFlash ? '减弱' : '开启'}`;
                this.setButtonState(feedbackButton, this.save.reduceScreenShakeAndFlash ? 'selected' : 'normal');
            },
            THEME.BORDER_GOLD
        );
        const feedbackLabel = this.createLabel(
            feedbackButton.node,
            `震屏 / 闪光：${this.save.reduceScreenShakeAndFlash ? '减弱' : '开启'}`,
            0,
            0,
            18,
            THEME.TEXT_WARM_WHITE
        );
        this.setButtonState(feedbackButton, this.save.reduceScreenShakeAndFlash ? 'selected' : 'normal');

        const notice = this.createStyledButton(
            panel, 'ViewHealthNotice', 0, -130, 420, 68,
            () => this.openHealthNotice(true),
            THEME.ALLY_GREEN
        );
        this.createLabel(notice.node, '查看健康忠告', 0, 0, 18, THEME.TEXT_WARM_WHITE);
        this.setLayerRecursively(overlay);
    }

    private openGallery() {
        if (!this.gameRoot?.isValid) return;
        const overlay = this.createNode(this.gameRoot, 'GalleryOverlay');
        overlay.addComponent(UITransform).setContentSize(720, 1280);
        const shade = overlay.addComponent(Graphics);
        shade.fillColor = new Color(8, 6, 5, 230);
        shade.rect(-360, -640, 720, 1280);
        shade.fill();
        this.pushModal('gallery', overlay);

        const panel = this.createPanel(overlay, 'GalleryPanel', 0, 0, 640, 1040, true, true);
        this.createLabel(panel, '军团图鉴', 0, 466, 28, THEME.HIGHLIGHT_GOLD);
        const close = this.createStyledButton(panel, 'GalleryClose', 270, 466, 84, 84, () => this.closeModal(), THEME.ENEMY_RED);
        this.createLabel(close.node, '关闭', 0, 0, 15, THEME.TEXT_WARM_WHITE);

        const categoryNames = ['我方兵种', '英雄技能', '敌军图鉴'];
        const tabButtons: UIButtonHandle[] = [];
        const tabLabels: Label[] = [];
        const tabBorders: Node[] = [];
        let selectedCategory = 0;
        let enemyPage = 0;
        let refreshGallery = () => {};
        categoryNames.forEach((name, index) => {
            const tab = this.createStyledButton(
                panel,
                `GalleryTab_${index}`,
                (index - 1) * 200,
                374,
                184,
                68,
                () => {
                    selectedCategory = index;
                    enemyPage = 0;
                    refreshGallery();
                },
                THEME.BORDER_GOLD,
                84,
                'secondarySlate',
                this.btnSecondarySlateSprite
            );
            tabButtons.push(tab);
            const label = this.createLabel(tab.node, name, 0, 0, 17, THEME.TEXT_WARM_WHITE);
            tabLabels.push(label);
            const border = this.createNode(tab.node, 'SelectedGoldBorder');
            border.addComponent(UITransform).setContentSize(184, 68);
            const borderGraphics = border.addComponent(Graphics);
            borderGraphics.strokeColor = THEME.HIGHLIGHT_GOLD;
            borderGraphics.lineWidth = 3;
            borderGraphics.roundRect(-91, -33, 182, 66, 10);
            borderGraphics.stroke();
            border.active = false;
            tabBorders.push(border);
        });

        const galleryContent = this.createNode(panel, 'GalleryContent');
        const soldierCards = this.createNode(galleryContent, 'SoldierCards');
        const skillCards = this.createNode(galleryContent, 'SkillCards');
        const enemyCards = this.createNode(galleryContent, 'EnemyCards');
        const enemyPageRoots: Node[] = [];
        const galleryCardWidth = 286;
        const galleryCardHeight = 236;
        const cardPosition = (index: number) => ({
            x: index % 2 === 0 ? -148 : 148,
            y: 190 - Math.floor(index / 2) * 244
        });

        const createStatusTag = (card: Node, unlocked: boolean) => {
            const tag = this.createNode(card, 'UnlockStatus', 0, 66);
            tag.addComponent(UITransform).setContentSize(100, 26);
            const graphics = tag.addComponent(Graphics);
            graphics.fillColor = unlocked ? new Color(31, 75, 48, 240) : new Color(55, 49, 45, 240);
            graphics.roundRect(-50, -13, 100, 26, 8);
            graphics.fill();
            graphics.strokeColor = unlocked ? THEME.HIGHLIGHT_GOLD : THEME.TEXT_WARM_GRAY;
            graphics.lineWidth = 1.5;
            graphics.roundRect(-50, -13, 100, 26, 8);
            graphics.stroke();
            const label = this.createLabel(
                tag,
                unlocked ? '已解锁' : '未解锁',
                0,
                0,
                13,
                unlocked ? THEME.HIGHLIGHT_GOLD : THEME.TEXT_WARM_GRAY
            );
            label.node.getComponent(UITransform)!.setContentSize(92, 22);
        };

        const drawLockMark = (parent: Node) => {
            const lock = this.createNode(parent, 'GalleryLockMark', 0, 10);
            lock.addComponent(UITransform).setContentSize(36, 36);
            const graphics = lock.addComponent(Graphics);
            graphics.strokeColor = THEME.TEXT_WARM_GRAY;
            graphics.lineWidth = 3;
            graphics.circle(0, 5, 7);
            graphics.stroke();
            graphics.fillColor = new Color(116, 106, 98, 255);
            graphics.roundRect(-11, -11, 22, 17, 3);
            graphics.fill();
            graphics.fillColor = THEME.PANEL_BG;
            graphics.circle(0, -3, 2);
            graphics.fill();
            graphics.rect(-1, -8, 2, 5);
            graphics.fill();
        };

        const createGalleryCard = (
            parent: Node,
            name: string,
            title: string,
            detail: string,
            unlocked: boolean,
            position: { x: number; y: number },
            drawPortrait: (portrait: Node) => void
        ) => {
            const card = this.createPanel(
                parent,
                name,
                position.x,
                position.y,
                galleryCardWidth,
                galleryCardHeight,
                false,
                unlocked
            );
            if (!unlocked) {
                const tint = this.createNode(card, 'LockedCardTint');
                tint.addComponent(UITransform).setContentSize(galleryCardWidth - 4, galleryCardHeight - 4);
                const tintGraphics = tint.addComponent(Graphics);
                tintGraphics.fillColor = new Color(7, 6, 6, 108);
                tintGraphics.roundRect(
                    -galleryCardWidth / 2 + 2,
                    -galleryCardHeight / 2 + 2,
                    galleryCardWidth - 4,
                    galleryCardHeight - 4,
                    9
                );
                tintGraphics.fill();
            }

            const portrait = this.createNode(card, 'GalleryPortrait', 0, 8);
            portrait.addComponent(UITransform).setContentSize(92, 92);
            drawPortrait(portrait);
            if (!unlocked) {
                const opacity = portrait.addComponent(UIOpacity);
                opacity.opacity = 150;
                drawLockMark(portrait);
            }

            const titleLabel = this.createLabel(
                card,
                title,
                0,
                101,
                17,
                unlocked ? THEME.TEXT_WARM_WHITE : THEME.TEXT_WARM_GRAY,
                2
            );
            titleLabel.node.getComponent(UITransform)!.setContentSize(264, 28);
            createStatusTag(card, unlocked);

            const detailLabel = this.createLabel(
                card,
                detail,
                0,
                -82,
                unlocked ? 13 : 12,
                unlocked ? THEME.TEXT_WARM_WHITE : THEME.TEXT_WARM_GRAY,
                2
            );
            detailLabel.node.getComponent(UITransform)!.setContentSize(264, 48);
            return card;
        };

        (Object.keys(this.SOLDIER_CONFIG) as SoldierType[]).forEach((type, index) => {
            const config = this.SOLDIER_CONFIG[type];
            const unlocked = this.isSoldierUnlocked(type);
            const detail = unlocked
                ? `生命 ${config.hp} · 攻击 ${config.damage}\n费用 ${config.cost} 银`
                : `通关第 ${this.SOLDIER_UNLOCK_STAGE[type]} 关解锁`;
            createGalleryCard(
                soldierCards,
                `GallerySoldier_${type}`,
                config.name,
                detail,
                unlocked,
                cardPosition(index),
                (portrait) => {
                    const frame = this.getSoldierFrame(type);
                    if (frame) {
                        const sprite = portrait.addComponent(Sprite);
                        sprite.sizeMode = Sprite.SizeMode.CUSTOM;
                        sprite.spriteFrame = this.getCleanUnitFrame(frame);
                        sprite.color = unlocked ? Color.WHITE : new Color(32, 28, 26, 210);
                    } else {
                        this.drawSoldierIcon(portrait, type);
                        portrait.setScale(1.8, 1.8, 1);
                    }
                }
            );
        });

        (Object.keys(this.SKILL_NAMES) as SkillType[]).forEach((skill, index) => {
            const unlocked = this.isSkillUnlocked(skill);
            const detail = unlocked
                ? `冷却 ${this.SKILL_COOLDOWNS[skill]}s\n${SKILL_GALLERY_EFFECTS[skill]}`
                : this.skillUnlockDescription(skill);
            createGalleryCard(
                skillCards,
                `GallerySkill_${skill}`,
                this.SKILL_NAMES[skill],
                detail,
                unlocked,
                cardPosition(index),
                (portrait) => {
                    this.drawSkillIcon(portrait, skill, 84);
                    if (!unlocked) {
                        const iconOpacity = portrait.addComponent(UIOpacity);
                        iconOpacity.opacity = 150;
                    }
                }
            );
        });

        const enemyFrames: Record<EnemyType, SpriteFrame | null> = {
            club: this.skeletonClubSprite,
            archer: this.skeletonArcherSprite,
            spear: this.skeletonSpearSprite,
            swordShield: this.skeletonSwordShieldSprite,
            axe: this.skeletonAxeSprite,
            flail: this.skeletonFlailSprite,
            trident: this.skeletonTridentSprite,
            imp: this.skeletonImpSprite,
            drum: this.skeletonDrumSprite
        };
        const enemyPageSize = 6;
        const enemyPageCount = Math.ceil(ENEMY_TYPES.length / enemyPageSize);
        for (let page = 0; page < enemyPageCount; page++) {
            const pageRoot = this.createNode(enemyCards, `EnemyPage_${page + 1}`);
            enemyPageRoots.push(pageRoot);
            ENEMY_TYPES.slice(page * enemyPageSize, (page + 1) * enemyPageSize).forEach((type, index) => {
                const config = ENEMY_CONFIG[type];
                const unlocked = this.save.maxCompletedStage + 1 >= config.unlockStage;
                const detail = unlocked
                    ? ENEMY_GALLERY_HINTS[type]
                    : `推进至第 ${config.unlockStage} 关遭遇后解锁`;
                createGalleryCard(
                    pageRoot,
                    `GalleryEnemy_${type}`,
                    ENEMY_GALLERY_NAMES[type],
                    detail,
                    unlocked,
                    cardPosition(index),
                    (portrait) => {
                        const frame = enemyFrames[type] || this.orcSprite || this.trollSprite;
                        if (!frame) return;
                        const sprite = portrait.addComponent(Sprite);
                        sprite.sizeMode = Sprite.SizeMode.CUSTOM;
                        sprite.spriteFrame = this.getCleanUnitFrame(frame);
                        sprite.color = unlocked ? Color.WHITE : new Color(32, 28, 26, 210);
                    }
                );
            });
            pageRoot.active = page === 0;
        }

        const previousPage = this.createStyledButton(
            panel,
            'GalleryPreviousPage',
            -134,
            -466,
            96,
            84,
            () => {
                enemyPage = Math.max(0, enemyPage - 1);
                refreshGallery();
            },
            THEME.BORDER_GOLD,
            84,
            'secondarySlate',
            this.btnSecondarySlateSprite
        );
        this.createLabel(previousPage.node, '‹', 0, 0, 32, THEME.HIGHLIGHT_GOLD);
        const pageLabel = this.createLabel(panel, '', 0, -466, 17, THEME.TEXT_WARM_WHITE);
        pageLabel.node.getComponent(UITransform)!.setContentSize(140, 32);
        const nextPage = this.createStyledButton(
            panel,
            'GalleryNextPage',
            134,
            -466,
            96,
            84,
            () => {
                enemyPage = Math.min(enemyPageCount - 1, enemyPage + 1);
                refreshGallery();
            },
            THEME.BORDER_GOLD,
            84,
            'secondarySlate',
            this.btnSecondarySlateSprite
        );
        this.createLabel(nextPage.node, '›', 0, 0, 32, THEME.HIGHLIGHT_GOLD);

        refreshGallery = () => {
            soldierCards.active = selectedCategory === 0;
            skillCards.active = selectedCategory === 1;
            enemyCards.active = selectedCategory === 2;
            tabButtons.forEach((tab, index) => {
                const selected = index === selectedCategory;
                this.setButtonState(tab, selected ? 'selected' : 'normal');
                tabLabels[index].color = selected ? THEME.HIGHLIGHT_GOLD : THEME.TEXT_WARM_WHITE;
                tabBorders[index].active = selected;
            });
            enemyPageRoots.forEach((pageRoot, index) => {
                pageRoot.active = selectedCategory === 2 && index === enemyPage;
            });
            const showEnemyPages = selectedCategory === 2;
            previousPage.node.active = showEnemyPages;
            nextPage.node.active = showEnemyPages;
            pageLabel.node.active = showEnemyPages;
            pageLabel.string = `第 ${enemyPage + 1} / ${enemyPageCount} 页`;
            this.setButtonState(previousPage, enemyPage > 0 ? 'normal' : 'disabled');
            this.setButtonState(nextPage, enemyPage < enemyPageCount - 1 ? 'normal' : 'disabled');
        };
        refreshGallery();
        this.setLayerRecursively(overlay);
    }

    private openComingSoonModal(entryName: string) {
        if (!this.gameRoot?.isValid) return;
        const overlay = this.createNode(this.gameRoot, 'ComingSoonOverlay');
        overlay.addComponent(UITransform).setContentSize(720, 1280);
        const shade = overlay.addComponent(Graphics);
        shade.fillColor = new Color(8, 6, 5, 230);
        shade.rect(-360, -640, 720, 1280);
        shade.fill();
        this.pushModal('comingSoon', overlay);

        const panel = this.createPanel(overlay, 'ComingSoonPanel', 0, 0, 560, 380, true, true);
        this.createLabel(panel, entryName, 0, 110, 28, THEME.HIGHLIGHT_GOLD);
        this.createLabel(panel, '即将开放，敬请期待', 0, 15, 22, THEME.TEXT_WARM_WHITE);
        const close = this.createStyledButton(panel, 'ComingSoonClose', 0, -100, 300, 76, () => this.closeModal(), THEME.ALLY_GREEN);
        this.createLabel(close.node, '返回主界面', 0, 0, 18, THEME.TEXT_WARM_WHITE);
        this.setLayerRecursively(overlay);
    }

    private openSignInModal() {
        if (!this.gameRoot?.isValid) return;
        const overlay = this.createNode(this.gameRoot, 'SignInOverlay');
        overlay.addComponent(UITransform).setContentSize(720, 1280);
        const shade = overlay.addComponent(Graphics);
        shade.fillColor = new Color(8, 6, 5, 230);
        shade.rect(-360, -640, 720, 1280);
        shade.fill();
        this.pushModal('signIn', overlay);

        const panel = this.createPanel(overlay, 'SignInPanel', 0, 0, 640, 800, true, true);
        this.createLabel(panel, '七日签到', 0, 328, 30, THEME.HIGHLIGHT_GOLD);
        const close = this.createStyledButton(panel, 'SignInClose', 270, 332, 76, 68, () => this.closeModal(), THEME.ENEMY_RED);
        this.createLabel(close.node, '关闭', 0, 0, 15, THEME.TEXT_WARM_WHITE);
        const today = this.getLocalDateString();
        const signedInToday = this.save.lastSignInDate === today;
        const hint = this.createLabel(
            panel,
            signedInToday ? '今日已签到，明天再来领取奖励' : `七日签到进度 ${this.save.signInDays}/7`,
            0,
            276,
            17,
            THEME.TEXT_WARM_WHITE
        );
        hint.node.getComponent(UITransform)!.setContentSize(420, 34);

        SIGN_IN_REWARDS.forEach((reward, index) => {
            const row = this.createPanel(panel, `SignInDay_${index + 1}`, 0, 218 - index * 60, 560, 52, true, false);
            const dayLabel = this.createLabel(row, `第 ${index + 1} 天    +${reward} 金币`, -82, 0, 18, THEME.TEXT_WARM_WHITE);
            dayLabel.node.getComponent(UITransform)!.setContentSize(350, 34);
            const status = index < this.save.signInDays
                ? '已领取'
                : index === this.save.signInDays && !signedInToday && this.save.signInDays < SIGN_IN_REWARDS.length
                    ? '今日可领'
                    : index === this.save.signInDays && signedInToday ? '明日继续' : '待签到';
            const statusLabel = this.createLabel(
                row,
                status,
                207,
                0,
                16,
                status === '今日可领' ? THEME.HIGHLIGHT_GOLD : THEME.TEXT_WARM_GRAY
            );
            statusLabel.node.getComponent(UITransform)!.setContentSize(110, 30);
        });

        const claim = this.createStyledButton(
            panel,
            'SignInClaim',
            0,
            -278,
            360,
            72,
            () => this.claimSignInReward(),
            THEME.ALLY_GREEN
        );
        this.createLabel(claim.node, this.save.signInDays >= SIGN_IN_REWARDS.length ? '七日奖励已领完' : '领取今日签到奖励', 0, 0, 19, THEME.TEXT_WARM_WHITE);
        const canClaim = !signedInToday && this.save.signInDays < SIGN_IN_REWARDS.length;
        this.setButtonState(claim, canClaim ? 'available' : 'disabled');
        this.setLayerRecursively(overlay);
    }

    private claimSignInReward() {
        const today = this.getLocalDateString();
        if (this.save.lastSignInDate === today || this.save.signInDays >= SIGN_IN_REWARDS.length) return;
        const reward = SIGN_IN_REWARDS[this.save.signInDays];
        if (reward === undefined) return;
        this.save.signInDays++;
        this.save.lastSignInDate = today;
        this.save.gold += reward;
        this.playSfx('sfx_coin_collect', { cooldown: 0.06, volume: 0.6 });
        this.savePersistentData();
        this.refreshMainMenuUI();
        this.closeModal();
        this.openSignInModal();
    }

    private openDailyTasksModal() {
        if (!this.gameRoot?.isValid) return;
        if (this.resetDailyTasksIfNeeded()) this.savePersistentData();
        const overlay = this.createNode(this.gameRoot, 'DailyTasksOverlay');
        overlay.addComponent(UITransform).setContentSize(720, 1280);
        const shade = overlay.addComponent(Graphics);
        shade.fillColor = new Color(8, 6, 5, 230);
        shade.rect(-360, -640, 720, 1280);
        shade.fill();
        this.pushModal('dailyTasks', overlay);

        const panel = this.createPanel(overlay, 'DailyTasksPanel', 0, 0, 640, 760, true, true);
        this.createLabel(panel, '每日任务', 0, 310, 30, THEME.HIGHLIGHT_GOLD);
        const close = this.createStyledButton(panel, 'DailyTasksClose', 270, 312, 76, 68, () => this.closeModal(), THEME.ENEMY_RED);
        this.createLabel(close.node, '关闭', 0, 0, 15, THEME.TEXT_WARM_WHITE);
        const dateLabel = this.createLabel(panel, `每日 0 点重置 · ${this.getLocalDateString()}`, 0, 252, 17, THEME.TEXT_WARM_WHITE);
        dateLabel.node.getComponent(UITransform)!.setContentSize(420, 34);

        DAILY_TASKS.forEach((task, index) => {
            const row = this.createPanel(panel, `DailyTask_${index}`, 0, 150 - index * 132, 580, 116, true, false);
            const title = this.createLabel(row, task.title, -76, 26, 18, THEME.TEXT_WARM_WHITE);
            title.node.getComponent(UITransform)!.setContentSize(360, 32);
            const progress = Math.min(task.target, this.getDailyTaskProgress(index));
            const progressLabel = this.createLabel(
                row,
                `进度 ${progress}/${task.target}    奖励 +${task.reward} 金币`,
                -76,
                -20,
                15,
                THEME.TEXT_WARM_GRAY
            );
            progressLabel.node.getComponent(UITransform)!.setContentSize(360, 30);
            const claimed = this.save.dailyClaimed[index] === true;
            const canClaim = !claimed && progress >= task.target;
            const claim = this.createStyledButton(
                row,
                `DailyTaskClaim_${index}`,
                210,
                0,
                128,
                60,
                () => this.claimDailyTask(index),
                canClaim ? THEME.ALLY_GREEN : THEME.BORDER_GOLD
            );
            this.createLabel(claim.node, claimed ? '已领取' : canClaim ? '领取' : '未完成', 0, 0, 16, THEME.TEXT_WARM_WHITE);
            this.setButtonState(claim, canClaim ? 'available' : 'disabled');
        });

        this.setLayerRecursively(overlay);
    }

    private claimDailyTask(index: number) {
        const task = DAILY_TASKS[index];
        if (!task) return;
        if (this.resetDailyTasksIfNeeded()) {
            this.savePersistentData();
            this.closeModal();
            this.openDailyTasksModal();
            return;
        }
        if (this.save.dailyClaimed[index] || this.getDailyTaskProgress(index) < task.target) return;
        this.save.dailyClaimed[index] = true;
        this.save.gold += task.reward;
        this.playSfx('sfx_coin_collect', { cooldown: 0.06, volume: 0.6 });
        this.savePersistentData();
        this.refreshMainMenuUI();
        this.closeModal();
        this.openDailyTasksModal();
    }

    private openPauseModal() {
        if (!this.gameRoot || !this.gameRoot.isValid || this.isGameOver) return;
        const overlay = this.createNode(this.gameRoot, 'PauseModalOverlay');
        overlay.addComponent(UITransform).setContentSize(720, 1280);
        const shade = overlay.addComponent(Graphics);
        shade.fillColor = new Color(8, 6, 5, 225);
        shade.rect(-360, -640, 720, 1280);
        shade.fill();
        this.pushModal('pause', overlay);

        const panel = this.createPanel(overlay, 'PausePanel', 0, 0, 560, 640, true, true);
        this.createLabel(panel, '战局暂停', 0, 250, 30, THEME.HIGHLIGHT_GOLD);
        const closeBtn = this.createStyledButton(panel, 'PauseClose', 224, 250, 84, 84, () => this.closeModal(), THEME.ENEMY_RED);
        this.createLabel(closeBtn.node, '关闭', 0, 0, 16, THEME.TEXT_WARM_WHITE);

        const resumeBtn = this.createStyledButton(panel, 'PauseResume', 0, 145, 340, 76, () => this.closeModal(), THEME.ALLY_GREEN);
        this.createLabel(resumeBtn.node, '继续战斗', 0, 0, 20, THEME.TEXT_WARM_WHITE);

        const restartBtn = this.createStyledButton(panel, 'PauseRestart', 0, 48, 340, 76, () => this.safeInitGame(), THEME.GOLD_AMBER);
        this.createLabel(restartBtn.node, '重新开始本关', 0, 0, 19, THEME.TEXT_WARM_WHITE);

        const campBtn = this.createStyledButton(panel, 'PauseCamp', 0, -49, 340, 76, () => this.openCamp(), THEME.BORDER_GOLD);
        this.createLabel(campBtn.node, '营地 / 武器库', 0, 0, 19, THEME.TEXT_WARM_WHITE);
        const settingsBtn = this.createStyledButton(
            panel,
            'PauseSettings',
            0,
            -146,
            340,
            76,
            () => this.openSettingsModal(),
            THEME.BORDER_GOLD
        );
        this.createLabel(settingsBtn.node, '设置', 0, 0, 19, THEME.TEXT_WARM_WHITE);
        const home = this.createStyledButton(panel, 'PauseReturnToMenu', 0, -243, 340, 76, () => this.returnToMainMenu(), THEME.ENEMY_RED);
        this.createLabel(home.node, '返回主界面', 0, 0, 19, THEME.TEXT_WARM_WHITE);
        this.setLayerRecursively(overlay);
    }

    private openSidebarRewardModal() {
        if (!this.sidebarSupported || !this.gameRoot?.isValid) return;

        const overlay = this.createNode(this.gameRoot, 'SidebarRewardOverlay');
        overlay.addComponent(UITransform).setContentSize(720, 1280);
        const shade = overlay.addComponent(Graphics);
        shade.fillColor = new Color(8, 6, 5, 235);
        shade.rect(-360, -640, 720, 1280);
        shade.fill();
        this.pushModal('sidebarReward', overlay);

        const panel = this.createPanel(overlay, 'SidebarRewardPanel', 0, 0, 640, 680, true, true);
        const title = this.createLabel(panel, '抖音首页侧边栏入口奖励', -38, 270, 24, THEME.HIGHLIGHT_GOLD);
        title.node.getComponent(UITransform)!.setContentSize(420, 44);
        const close = this.createStyledButton(panel, 'SidebarRewardClose', 270, 270, 76, 72, () => this.closeModal(), THEME.ENEMY_RED);
        this.createLabel(close.node, '关闭', 0, 0, 15, THEME.TEXT_WARM_WHITE);

        const firstStep = this.createLabel(panel, '1. 点击下方“去首页侧边栏”按钮', 0, 150, 19, THEME.TEXT_WARM_WHITE);
        firstStep.node.getComponent(UITransform)!.setContentSize(580, 36);
        const secondStep = this.createLabel(panel, '2. 在侧边栏点击“我的圆桌军团”', 0, 80, 19, THEME.TEXT_WARM_WHITE);
        secondStep.node.getComponent(UITransform)!.setContentSize(580, 36);
        const thirdStep = this.createLabel(panel, '3. 返回游戏领取奖励（+80 局外金币）', 0, 10, 19, THEME.TEXT_WARM_WHITE);
        thirdStep.node.getComponent(UITransform)!.setContentSize(580, 36);

        this.sidebarRewardActionButton = this.createStyledButton(
            panel,
            'SidebarRewardAction',
            0,
            -100,
            420,
            80,
            () => this.handleSidebarRewardAction(),
            THEME.ALLY_GREEN
        );
        this.sidebarRewardActionLabel = this.createLabel(
            this.sidebarRewardActionButton.node,
            '',
            0,
            0,
            19,
            THEME.TEXT_WARM_WHITE
        );
        this.sidebarRewardActionLabel.node.getComponent(UITransform)!.setContentSize(390, 48);
        this.sidebarRewardStatusLabel = this.createLabel(panel, '', 0, -205, 15, THEME.TEXT_WARM_GRAY);
        this.sidebarRewardStatusLabel.node.getComponent(UITransform)!.setContentSize(580, 48);
        this.refreshSidebarRewardModal();
        this.setLayerRecursively(overlay);
    }

    private openCamp() {
        if (!this.gameRoot || !this.gameRoot.isValid) return;
        const overlay = this.createNode(this.gameRoot, 'CampModalOverlay');
        overlay.addComponent(UITransform).setContentSize(720, 1280);
        const shade = overlay.addComponent(Graphics);
        shade.fillColor = new Color(8, 6, 5, 225);
        shade.rect(-360, -640, 720, 1280);
        shade.fill();
        this.pushModal('camp', overlay);

        // 安全区 y: -558 ~ +510，避让顶部 95px 胶囊区与底部 35px 手势区
        const panel = this.createPanel(overlay, 'CampPanel', 0, -24, 684, 1068, true, true);
        const campTitle = this.createLabel(panel, '营地 / 武器库', 0, 480, 30, THEME.HIGHLIGHT_GOLD);
        campTitle.node.getComponent(UITransform)!.setContentSize(400, 44);
        const close = this.createStyledButton(panel, 'CampClose', 280, 480, 84, 84, () => this.closeModal(), THEME.ENEMY_RED, 84, 'secondarySlate');
        this.createLabel(close.node, '关闭', 0, 0, 16, THEME.TEXT_WARM_WHITE);
        this.campGoldLabel = this.createLabel(panel, '', 0, 424, 20, THEME.GOLD_AMBER);
        this.campGoldLabel.node.getComponent(UITransform)!.setContentSize(360, 34);

        this.campBladeButton = this.createStyledButton(panel, 'BladePurchaseButton', 0, 362, 640, 84, () => this.purchaseOrEquipBlade(), THEME.GOLD_AMBER, 84, 'primaryGold');
        this.campWeaponIconNode = this.createNode(this.campBladeButton.node, 'CampWeaponIcon', -266, 0);
        this.drawWeaponStateIcon(this.campWeaponIconNode, this.save.bladeUnlocked ? this.weapon : 'blade');
        this.campWeaponLabel = this.createLabel(this.campBladeButton.node, '', 22, 0, 19, THEME.TEXT_WARM_WHITE);
        this.campWeaponLabel.node.getComponent(UITransform)!.setContentSize(510, 40);

        this.campWeaponCompareBg = {};
        this.campWeaponCompareStatus = {};
        const weaponSpecs: {
            type: WeaponType;
            x: number;
            title: string;
            stats: string;
            trait: string;
        }[] = [
            {
                type: 'shotgun',
                x: -164,
                title: '散弹枪',
                stats: '攻击 14×5/25拳  攻速 0.85s/0.24s',
                trait: '射程 340 · 扇形击退+近身快拳'
            },
            {
                type: 'blade',
                x: 164,
                title: '烈焰大刀',
                stats: '攻击 32~58斩/28波  攻速 0.40s',
                trait: '射程 145~340 · 群伤灼烧+专属火技'
            }
        ];
        for (const spec of weaponSpecs) {
            const card = this.createNode(panel, `WeaponCompare_${spec.type}`, spec.x, 268);
            card.addComponent(UITransform).setContentSize(312, 84);
            const bg = card.addComponent(Graphics);
            this.campWeaponCompareBg[spec.type] = bg;

            const titleLabel = this.createLabel(card, spec.title, -142, 24, 15, THEME.HIGHLIGHT_GOLD, 2);
            titleLabel.node.getComponent(UITransform)!.setAnchorPoint(0, 0.5);
            titleLabel.horizontalAlign = Label.HorizontalAlign.LEFT;
            titleLabel.isBold = true;

            const statusLabel = this.createLabel(card, '', 142, 24, 12, THEME.GOLD_AMBER, 2);
            statusLabel.node.getComponent(UITransform)!.setAnchorPoint(1, 0.5);
            statusLabel.horizontalAlign = Label.HorizontalAlign.RIGHT;
            this.campWeaponCompareStatus[spec.type] = statusLabel;

            const statsLabel = this.createLabel(card, spec.stats, 0, -1, 14, THEME.TEXT_WARM_WHITE, 1);
            statsLabel.node.getComponent(UITransform)!.setContentSize(296, 24);
            statsLabel.enableWrapText = false;
            statsLabel.overflow = Label.Overflow.SHRINK;

            const traitLabel = this.createLabel(card, spec.trait, 0, -24, 13, THEME.TEXT_WARM_GRAY, 1);
            traitLabel.node.getComponent(UITransform)!.setContentSize(296, 22);
            traitLabel.enableWrapText = false;
            traitLabel.overflow = Label.Overflow.SHRINK;
        }

        this.createLabel(panel, '永久养成（跨关卡保存）', 0, 204, 18, THEME.HIGHLIGHT_GOLD);
        this.campUpgradeLabels = {};
        this.campUpgradeButtons = {};
        const upgrades: { type: PermanentUpgrade; x: number; y: number; title: string }[] = [
            { type: 'health', x: -164, y: 142, title: '英雄基础生命' },
            { type: 'attack', x: 164, y: 142, title: '英雄基础攻击' },
            { type: 'weapon', x: -164, y: 46, title: '当前武器等级' },
            { type: 'skill', x: 164, y: 46, title: '技能威力' }
        ];
        for (const upgrade of upgrades) {
            const btn = this.createStyledButton(panel, `Permanent_${upgrade.type}`, upgrade.x, upgrade.y, 312, 84, () => this.buyPermanentUpgrade(upgrade.type), THEME.ALLY_GREEN);
            const label = this.createLabel(btn.node, '', 0, 0, 16, THEME.TEXT_WARM_WHITE);
            this.campUpgradeLabels[upgrade.type] = label;
            this.campUpgradeButtons[upgrade.type] = btn;
        }

        this.createLabel(panel, '技能装配：先选槽位，再点已解锁技能', 0, -18, 17, THEME.HIGHLIGHT_GOLD);
        this.campSlotLabels = [];
        this.campSlotButtons = [];
        this.campSlotIconNodes = [];
        for (let slot = 0; slot < 2; slot++) {
            const btn = this.createStyledButton(panel, `EquipSlot${slot + 1}`, slot === 0 ? -164 : 164, -78, 312, 84, () => {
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
            const y = -176 - Math.floor(index / 2) * 96;
            const btn = this.createStyledButton(panel, `SkillChoice_${skill}`, x, y, 312, 84, () => this.equipSkill(skill), THEME.SILVER_BLUE);
            const icon = this.createNode(btn.node, `CampSkillIcon_${skill}`, -118, 0);
            this.campSkillIconNodes[skill] = icon;
            this.campSkillLabels[skill] = this.createLabel(btn.node, '', 24, 0, 14, THEME.TEXT_WARM_WHITE);
            this.campSkillButtons[skill] = btn;
        });

        this.createLabel(panel, '圆桌誓约 · 精炼兵刃与秘术，率军团守卫圣盔谷', 0, -454, 14, THEME.TEXT_WARM_GRAY);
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
        for (const wType of ['shotgun', 'blade'] as WeaponType[]) {
            const bg = this.campWeaponCompareBg[wType];
            const statusLabel = this.campWeaponCompareStatus[wType];
            const equipped = this.save.equippedWeapon === wType && (wType === 'shotgun' || this.save.bladeUnlocked);
            const unlocked = wType === 'shotgun' || this.save.bladeUnlocked;
            if (bg) {
                bg.clear();
                bg.fillColor = equipped ? new Color(46, 36, 26, 240) : new Color(38, 32, 29, 232);
                bg.roundRect(-156, -42, 312, 84, 10);
                bg.fill();
                bg.strokeColor = equipped ? THEME.HIGHLIGHT_GOLD : (unlocked ? THEME.BORDER_GOLD : new Color(110, 96, 84, 180));
                bg.lineWidth = equipped ? 3 : 2;
                bg.roundRect(-156, -42, 312, 84, 10);
                bg.stroke();
            }
            if (statusLabel) {
                if (equipped) {
                    statusLabel.string = '装备中';
                    statusLabel.color = THEME.ALLY_GREEN;
                } else if (unlocked) {
                    statusLabel.string = '已解锁';
                    statusLabel.color = THEME.GOLD_AMBER;
                } else {
                    statusLabel.string = '500金解锁';
                    statusLabel.color = THEME.TEXT_WARM_GRAY;
                }
            }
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
        this.playSfx('sfx_upgrade', { cooldown: 0.08, volume: 0.9, fallback: () => this.sound.playUpgrade() });
        if (this.sceneMode === 'battle' && this.hero?.node?.isValid) this.drawHero();
        this.recordDailyTaskProgress('upgrades');
        this.savePersistentData();
        this.refreshCampUI();
        this.refreshCurrencyUI('gold');
        if (this.sceneMode === 'battle') this.refreshWeaponUI();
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
        this.playSfx('sfx_upgrade', { cooldown: 0.08, volume: 0.9, fallback: () => this.sound.playUpgrade() });
        this.recordDailyTaskProgress('upgrades');
        this.savePersistentData();
        if (type === 'health' && this.sceneMode === 'battle' && this.hero?.node?.isValid) {
            const oldMax = this.hero.maxHp;
            this.hero.maxHp += 22;
            this.hero.hp += this.hero.maxHp - oldMax;
            this.drawHeroHp();
        }
        this.refreshCampUI();
        this.refreshCurrencyUI('gold');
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
        if (this.sceneMode === 'battle') this.refreshSkillCooldowns();
    }

    private skillUnlockDescription(skill: SkillType): string {
        if (skill === 'firewave' || skill === 'inferno') return '购买烈焰大刀解锁';
        const required = this.SKILL_UNLOCK_STAGE[skill] || 1;
        return `通关第 ${required} 关解锁`;
    }

    private openStageSelect() {
        if (!this.gameRoot || !this.gameRoot.isValid) return;
        const overlay = this.createNode(this.gameRoot, 'StageSelectOverlay');
        overlay.addComponent(UITransform).setContentSize(720, 1280);
        const shade = overlay.addComponent(Graphics);
        shade.fillColor = new Color(8, 6, 5, 225);
        shade.rect(-360, -640, 720, 1280);
        shade.fill();
        this.pushModal('stageSelect', overlay);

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

    private pushModal(type: ModalType, node: Node) {
        if (this.modalStack[this.modalStack.length - 1]?.type === type) {
            this.popModal();
        }
        if (node?.isValid) {
            if (!node.getComponent(BlockInputEvents)) {
                node.addComponent(BlockInputEvents);
            }
            if (this.gameRoot?.isValid && node.parent === this.gameRoot) {
                node.setSiblingIndex(this.gameRoot.children.length - 1);
            }
        }
        this.modalStack.push({ type, node });
        this.modalNode = node;
        this.updateModalInputState();
    }

    private popModal(): ModalType | null {
        const modal = this.modalStack.pop();
        if (!modal) return null;
        if (modal.node?.isValid) modal.node.destroy();
        if (modal.type === 'sidebarReward') {
            this.sidebarRewardActionButton = null;
            this.sidebarRewardActionLabel = null;
            this.sidebarRewardStatusLabel = null;
        } else if (modal.type === 'camp') {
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
        this.modalNode = this.modalStack[this.modalStack.length - 1]?.node ?? null;
        this.updateModalInputState();
        return modal.type;
    }

    private closeModal() {
        this.popModal();
    }

    private setResultOverlayVisible(visible: boolean) {
        if (this.resultOverlay?.isValid) {
            this.resultOverlay.active = visible;
            if (visible && this.gameRoot?.isValid && this.resultOverlay.parent === this.gameRoot) {
                this.resultOverlay.setSiblingIndex(this.gameRoot.children.length - 1);
            }
        }
        if (this.resultNode?.isValid) {
            this.resultNode.active = visible;
        }
        if (!visible) {
            this.updateDoubleRewardButtonPulse(false);
        }
        this.updateModalInputState();
    }

    private updateModalInputState() {
        this.modalStack = this.modalStack.filter(modal => modal.node?.isValid);
        this.modalNode = this.modalStack[this.modalStack.length - 1]?.node ?? null;
        for (const [button] of this.modalButtonStates) {
            if (!button?.isValid || !button.node?.isValid) {
                this.modalButtonStates.delete(button);
            }
        }
        if (!this.gameRoot?.isValid) return;
        const topModalNode = this.modalStack[this.modalStack.length - 1]?.node;
        const activeResultOverlay = this.resultOverlay?.isValid && this.resultOverlay.active ? this.resultOverlay : null;
        const topModal = topModalNode?.isValid ? topModalNode : activeResultOverlay;
        const visit = (node: Node) => {
            const button = node.getComponent(Button);
            if (button?.isValid && button.node?.isValid) {
                let isInTopModal = false;
                for (let ancestor: Node | null = node; ancestor; ancestor = ancestor.parent) {
                    if (ancestor === topModal) {
                        isInTopModal = true;
                        break;
                    }
                }
                if (isInTopModal) {
                    const wasInteractable = this.modalButtonStates.get(button);
                    if (wasInteractable !== undefined) {
                        button.interactable = wasInteractable;
                        this.modalButtonStates.delete(button);
                    }
                } else {
                    if (!this.modalButtonStates.has(button)) {
                        this.modalButtonStates.set(button, button.interactable);
                    }
                    button.interactable = false;
                }
            }
            for (const child of node.children) visit(child);
        };
        visit(this.gameRoot);

        for (const [button, wasInteractable] of this.modalButtonStates) {
            if (!button?.isValid || !button.node?.isValid) {
                this.modalButtonStates.delete(button);
            } else if (!topModal) {
                button.interactable = wasInteractable;
                this.modalButtonStates.delete(button);
            }
        }
    }

    private startCampaign(stage: number) {
        if (stage < 1 || stage > 30 || stage > this.save.maxCompletedStage + 1) return;
        this.sound.unlock();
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
        this.sound.unlock();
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
                cfg.color,
                84,
                'default',
                undefined,
                'btn_battle_card'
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
            const costLabel = this.createLabel(btn.node, `${this.getSoldierSummonCost(type)}`, 12, -27, 13, THEME.SILVER_BLUE);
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

    private getSoldierSummonCost(type: SoldierType): number {
        return Math.max(5, this.SOLDIER_CONFIG[type].cost - this.roguelikeUpgradeStacks.barracksDiscount * 2);
    }

    private summon(type: SoldierType) {
        if (this.isGameOver || this.modalOpen) return;
        const cfg = this.SOLDIER_CONFIG[type];
        if (!this.isSoldierUnlocked(type)) {
            this.showMessage(`通关第 ${this.SOLDIER_UNLOCK_STAGE[type]} 关解锁${cfg.name}`, new Color(255, 139, 91));
            return;
        }
        const cost = this.getSoldierSummonCost(type);
        if (this.silver < cost) {
            this.showMessage('银锭不足', new Color(255, 125, 90));
            return;
        }
        this.silver -= cost;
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
        this.soldiers.push({
            type, x, yOffset, hp: cfg.hp, maxHp: cfg.hp, bufferHp: cfg.hp,
            attackCd: 0.25, node, body, bar, anim,
            animFrameTimer: 0, animFrameIndex: 0
        });
        this.sortUnitDepth();
        this.playSfx('sfx_summon', { cooldown: 0.06, volume: 0.8, fallback: () => this.sound.playBuild() });
        this.refreshCurrencyUI('silver');
    }

    private onBattlefieldTouch(event: EventTouch) {
        if (this.isGameOver || this.modalOpen || this.hero.reviveTimer > 0) return;
        this.sound.unlock();
        this.handleAudioUserInteraction();
        const switchedFromAuto = this.heroAutoMove;
        if (switchedFromAuto) {
            this.heroAutoMove = false;
            this.refreshHeroAutoMoveToggle();
            this.showMessage('已切换为手动走位', THEME.HIGHLIGHT_GOLD);
        }
        const pos = event.getUILocation();
        const local = this.world.getComponent(UITransform)!.convertToNodeSpaceAR(new Vec3(pos.x, pos.y, 0));
        this.hero.targetX = Math.max(this.HERO_MIN_X, Math.min(this.HERO_MAX_X, local.x));
        if (Math.abs(this.hero.targetX - this.hero.x) > 2) {
            this.hero.facingRight = this.hero.targetX > this.hero.x;
        }
        if (!switchedFromAuto) {
            this.showMessage(this.hero.facingRight ? '英雄前进冲锋' : '英雄后撤', new Color(255, 224, 135));
        }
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
        this.playSfx('sfx_upgrade', { cooldown: 0.08, volume: 0.9, fallback: () => this.sound.playUpgrade() });
        this.drawHeroHp();
        this.createShockwave();
        this.refreshCurrencyUI('silver');
        this.openRoguelikeUpgradeModal();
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
                enemy.x = Math.min(ENEMY_SPAWN_X, enemy.x + 115);
                this.damageEnemy(enemy, 42 + this.hero.level * 6, true, true);
                if (this.enemies.includes(enemy)) enemy.node.setPosition(enemy.x, this.LANE_Y + enemy.yOffset);
            }
        }
        tween(ring)
            .to(0.3, { scale: new Vec3(4.4, 4.4, 1) })
            .call(() => { if (ring.isValid) ring.destroy(); })
            .start();
        this.triggerScreenShake(0.4);
        this.playSfx('sfx_skill_fire', { key: 'shockwave', cooldown: 0.1, volume: 0.75, fallback: () => this.sound.playCatapultSplash() });
    }

    private openRoguelikeUpgradeModal() {
        if (!this.gameRoot?.isValid) return;
        const overlay = this.createNode(this.gameRoot, 'RoguelikeUpgradeOverlay');
        overlay.addComponent(UITransform).setContentSize(720, 1280);
        const shade = overlay.addComponent(Graphics);
        shade.fillColor = new Color(8, 6, 5, 235);
        shade.rect(-360, -640, 720, 1280);
        shade.fill();

        const panel = this.createPanel(overlay, 'RoguelikeUpgradePanel', 0, 0, 644, 920, true, true);
        const title = this.createLabel(panel, '战局强化（3 选 1）', 0, 378, 30, THEME.HIGHLIGHT_GOLD);
        title.node.getComponent(UITransform)!.setContentSize(580, 46);
        const subtitle = this.createLabel(panel, '选择一项本局强化', 0, 330, 18, THEME.TEXT_WARM_WHITE);
        subtitle.node.getComponent(UITransform)!.setContentSize(580, 34);

        const available = ROGUELIKE_UPGRADE_POOL.filter(
            (item) => item !== 'archerVolley' || this.isSoldierUnlocked('archer')
        );
        const choices: RoguelikeUpgradeType[] = [];
        while (choices.length < 3 && available.length > 0) {
            const index = Math.floor(Math.random() * available.length);
            choices.push(available.splice(index, 1)[0]);
        }
        // 前 3 关保底出现至少一项兵种质变强化，提升前期爽感
        if (this.currentStage <= 3 && !choices.includes('archerVolley') && !choices.includes('infantryThorns')) {
            choices[0] = this.isSoldierUnlocked('archer') ? 'archerVolley' : 'infantryThorns';
        }

        const cardYs = [196, 0, -196];
        choices.forEach((upgrade, index) => {
            const card = this.createStyledButton(
                panel,
                `RoguelikeUpgrade_${upgrade}`,
                0,
                cardYs[index],
                580,
                174,
                () => this.chooseRoguelikeUpgrade(upgrade),
                THEME.GOLD_AMBER,
                84,
                'secondarySlate'
            );
            // 确保整张卡片根节点（含下半截暗色区域）具备完整点击热区与按下反馈
            const hitGraphics = card.node.getComponent(Graphics) || card.node.addComponent(Graphics);
            hitGraphics.clear();
            hitGraphics.fillColor = new Color(255, 255, 255, 1);
            hitGraphics.roundRect(-290, -87, 580, 174, 10);
            hitGraphics.fill();
            card.button.zoomScale = 0.94;

            const cardTitle = this.createLabel(
                card.node,
                this.getRoguelikeUpgradeTitle(upgrade),
                0,
                36,
                23,
                THEME.HIGHLIGHT_GOLD
            );
            cardTitle.node.getComponent(UITransform)!.setContentSize(520, 40);
            const description = this.createLabel(
                card.node,
                this.getRoguelikeUpgradeDescription(upgrade),
                0,
                -24,
                17,
                THEME.TEXT_WARM_WHITE
            );
            description.node.getComponent(UITransform)!.setContentSize(520, 76);
            description.enableWrapText = true;
        });

        this.setLayerRecursively(overlay);
        this.pushModal('roguelikeUpgrade', overlay);
    }

    private getRoguelikeUpgradeTitle(upgrade: RoguelikeUpgradeType): string {
        if (upgrade === 'heroPower') return this.weapon === 'shotgun' ? '散弹扩充' : '刀波增幅';
        if (upgrade === 'barracksDiscount') return '兵营减费';
        if (upgrade === 'soldierFrenzy') return '全军狂热';
        if (upgrade === 'gateFortitude') return '坚固城门';
        if (upgrade === 'archerVolley') return '弓手齐射（质变）';
        if (upgrade === 'infantryThorns') return '铁盾反伤（质变）';
        return '技能精通';
    }

    private getRoguelikeUpgradeDescription(upgrade: RoguelikeUpgradeType): string {
        if (upgrade === 'heroPower') {
            return this.weapon === 'shotgun'
                ? '英雄普攻伤害 +20%；散弹额外发射 2 颗弹片。'
                : '英雄普攻伤害 +20%；大刀攻击范围 +20%。';
        }
        if (upgrade === 'barracksDiscount') return '所有士兵召唤消耗 -2 银，最低不低于 5 银。';
        if (upgrade === 'soldierFrenzy') return '我方所有士兵攻击冷却缩短 18%。';
        if (upgrade === 'gateFortitude') return '城门立即回复 25 点耐久；英雄最大生命 +40。';
        if (upgrade === 'archerVolley') return '弓箭兵每次射击改为齐射 3 支箭，形成扇形火力覆盖！';
        if (upgrade === 'infantryThorns') return '步兵获得重盾减伤 20%，并反弹 45% 近战伤害！';
        return '所有主动技能冷却缩短 18%，技能伤害 +20%。';
    }

    private chooseRoguelikeUpgrade(upgrade: RoguelikeUpgradeType) {
        this.closeModal();
        this.roguelikeUpgradeStacks[upgrade]++;
        if (upgrade === 'heroPower' && this.weapon === 'shotgun') {
            this.roguelikeShotgunPelletBonus += 2;
        } else if (upgrade === 'heroPower') {
            this.roguelikeBladeRangeStacks++;
        } else if (upgrade === 'barracksDiscount') {
            this.refreshCurrencyUI('silver');
        } else if (upgrade === 'soldierFrenzy') {
            const previousMultiplier = Math.max(
                0.28,
                1 - (this.roguelikeUpgradeStacks.soldierFrenzy - 1) * 0.18
            );
            const multiplier = Math.max(0.28, 1 - this.roguelikeUpgradeStacks.soldierFrenzy * 0.18);
            for (const soldier of this.soldiers) soldier.attackCd *= multiplier / previousMultiplier;
        } else if (upgrade === 'gateFortitude') {
            this.gateHp = Math.min(this.gateMaxHp, this.gateHp + 25);
            this.gateBufferHp = Math.max(this.gateBufferHp, this.gateHp);
            this.hero.maxHp += 40;
            this.drawGateBar();
            this.drawHeroHp();
        } else if (upgrade === 'skillMastery') {
            for (const skill of Object.keys(this.skillCooldowns) as SkillType[]) {
                this.skillCooldowns[skill] *= 0.82;
            }
            this.refreshSkillCooldowns();
        }
    }

    private toggleWeapon() {
        if (this.isGameOver || this.modalOpen) return;
        if (!this.save.bladeUnlocked) {
            this.showMessage('需在营地解锁烈焰大刀后才能切换', new Color(255, 211, 110));
            return;
        }
        this.weapon = this.weapon === 'shotgun' ? 'blade' : 'shotgun';
        this.save.equippedWeapon = this.weapon;
        if (this.hero?.node?.isValid) {
            // 解耦旧武器攻击状态机，确保切换后立即同步外观与姿态
            this.hero.anim.attackTimer = 0;
            this.hero.anim.attackDuration = 0;
            this.hero.anim.attackStyle = 'none';
            this.hero.attackCd = Math.min(this.hero.attackCd, 0.12);
            const target = this.findHeroTarget();
            if (target) {
                const distance = Math.abs(target.x - this.hero.x);
                if (this.weapon === 'shotgun') {
                    this.heroCombatStance = distance <= 115 ? 'melee' : 'ranged';
                } else {
                    const rangeMultiplier = this.getBladeRangeMultiplier();
                    this.heroCombatStance = distance <= 145 * rangeMultiplier ? 'melee' : 'ranged';
                }
            } else {
                this.heroCombatStance = 'ranged';
            }
            this.drawHero();
        }
        this.refreshWeaponUI();
        this.savePersistentData();
        this.showMessage(this.weapon === 'blade' ? '烈焰大刀已装备' : '散弹枪与拳头已装备', new Color(255, 211, 110));
    }

    private castSkill(skill: SkillType | null) {
        if (this.isGameOver || this.modalOpen) return;
        if (!skill) {
            this.showMessage('需在营地装配技能', new Color(180, 196, 205));
            return;
        }
        if (!this.isSkillUnlocked(skill) || this.skillCooldowns[skill] > 0) return;
        this.suppressUnitWalkPose(this.hero.anim, 0.36);
        const direction = this.hero.facingRight ? 1 : -1;
        const weaponCastStyle: AttackAnimStyle = this.weapon === 'blade' ? 'blade' : 'shotgun';
        const skillDamage = (damage: number) =>
            damage * (1 + this.save.skillPowerLevel * 0.16) *
            (1 + this.roguelikeUpgradeStacks.skillMastery * 0.2);
        if (skill === 'shotgunBlast') {
            this.triggerUnitAttack(this.hero.anim, 'shotgun', 0.28, direction);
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
            this.playShotgunBlastVfx(this.hero.x + direction * 26, this.LANE_Y + 4, direction);
            this.playSfx('sfx_shotgun', { fallback: () => this.sound.playCatapultSplash() });
            this.showMessage('散弹轰击！', new Color(255, 209, 113));
        } else if (skill === 'arrowRain') {
            this.triggerUnitAttack(this.hero.anim, weaponCastStyle, 0.28, direction);
            const targetXs: number[] = [];
            for (const enemy of [...this.enemies]) {
                if (Math.abs(enemy.x - this.hero.x) < 330) {
                    targetXs.push(enemy.x);
                    this.damageEnemy(enemy, skillDamage(48));
                }
            }
            this.playArrowRainVfx(this.hero.x, direction, targetXs);
            this.playSfx('sfx_skill_arrow', { fallback: () => this.sound.playHeroVolley() });
            this.showMessage('箭雨落下！', new Color(255, 231, 119));
        } else if (skill === 'iceRing') {
            this.triggerUnitAttack(this.hero.anim, weaponCastStyle, 0.28, direction);
            const affectedEnemies: EnemyData[] = [];
            for (const enemy of [...this.enemies]) {
                if (Math.abs(enemy.x - this.hero.x) < 205) {
                    enemy.slowTimer = Math.max(enemy.slowTimer, 3.8);
                    this.damageEnemy(enemy, skillDamage(34));
                    if (this.enemies.indexOf(enemy) >= 0) affectedEnemies.push(enemy);
                }
            }
            this.playIceRingVfx(this.hero.x, affectedEnemies);
            this.playSfx('sfx_skill_ice', { fallback: () => this.sound.playIceHit() });
            this.showMessage('冰环冻结敌军！', new Color(135, 223, 255));
        } else if (skill === 'kingHorn') {
            this.triggerUnitAttack(this.hero.anim, weaponCastStyle, 0.28, direction);
            this.hornTimer = 8 * (1 + this.save.skillPowerLevel * 0.1);
            this.playKingHornVfx();
            this.syncKingHornBuffAuras(0);
            this.duckBgm(1.0);
            this.playSfx('sfx_skill_horn', { fallback: () => this.sound.playHeroVolley() });
            this.showMessage('王者号角：全军奋起！', new Color(255, 221, 100));
        } else if (skill === 'firewave') {
            this.triggerUnitAttack(this.hero.anim, 'bladeWave', 0.32, direction);
            this.playFirewaveCastFlash(this.hero.x + direction * 20, this.LANE_Y + 4, direction);
            this.spawnProjectile(
                this.hero.x + direction * 25,
                this.LANE_Y,
                direction * 570,
                0,
                skillDamage(72),
                true,
                4.5,
                0,
                'enemy',
                'firewave'
            );
            this.playSfx('sfx_skill_fire', { fallback: () => this.sound.playMeteor() });
            this.showMessage('烈焰斩空波！', new Color(255, 137, 63));
        } else {
            this.triggerUnitAttack(this.hero.anim, 'blade', 0.32, direction);
            for (const enemy of [...this.enemies]) {
                this.damageEnemy(enemy, skillDamage(68), false, true);
                if (this.enemies.includes(enemy)) {
                    enemy.burnTimer = Math.max(enemy.burnTimer, 5);
                    enemy.burnTick = 0.3;
                    this.drawEnemyBar(enemy);
                }
            }
            this.playInfernoVfx();
            this.duckBgm(1.0);
            this.playSfx('sfx_skill_fire', { fallback: () => this.sound.playMeteor() });
            this.showMessage('业火焚城！', new Color(255, 99, 50));
        }
        this.triggerScreenShake(skill === 'firewave' || skill === 'inferno' ? 0.85 : 0.4);
        this.skillCooldowns[skill] = this.getSkillCooldown(skill);
        this.uiTimer = 0.15;
        this.refreshSkillCooldowns(new Set([skill]));
    }

    private playShotgunBlastVfx(x: number, y: number, dir: number) {
        if (!this.world?.isValid) return;
        const reduced = this.save.reduceScreenShakeAndFlash;
        // 强化版枪口火光
        const flash = this.registerSkillVfxNode(this.createNode(this.world, 'ShotgunBlastFlash', x, y));
        const flashOp = flash.addComponent(UIOpacity);
        flashOp.opacity = reduced ? 175 : 245;
        const fg = flash.addComponent(Graphics);
        fg.fillColor = new Color(255, 148, 42, 160);
        fg.circle(dir * 6, 0, 20);
        fg.fill();
        fg.fillColor = new Color(THEME.HIGHLIGHT_GOLD.r, THEME.HIGHLIGHT_GOLD.g, THEME.HIGHLIGHT_GOLD.b, 235);
        fg.circle(dir * 3, 0, 12);
        fg.fill();
        fg.strokeColor = THEME.TEXT_WARM_WHITE;
        fg.lineWidth = 3;
        const rays = [
            [36, 15],
            [42, 7],
            [46, 0],
            [42, -7],
            [36, -15]
        ];
        for (const [rx, ry] of rays) {
            fg.moveTo(0, 0);
            fg.lineTo(dir * rx, ry);
        }
        fg.stroke();
        flash.setScale(0.7, 0.7, 1);
        const flashDur = this.getVfxDuration(0.16);
        tween(flash)
            .to(flashDur, { scale: new Vec3(1.85, 1.85, 1) }, { easing: 'quadOut' })
            .call(() => this.cleanupSkillVfxNode(flash))
            .start();
        tween(flashOp)
            .to(flashDur, { opacity: 0 }, { easing: 'quadIn' })
            .start();

        // 扇形橙金色冲击波弧线
        const wave = this.registerSkillVfxNode(this.createNode(this.world, 'ShotgunBlastWave', x + dir * 8, y));
        const waveOp = wave.addComponent(UIOpacity);
        waveOp.opacity = reduced ? 170 : 235;
        const wg = wave.addComponent(Graphics);
        const startAngle = dir >= 0 ? -0.66 : Math.PI - 0.66;
        const endAngle = dir >= 0 ? 0.66 : Math.PI + 0.66;
        wg.strokeColor = new Color(255, 128, 42, 225);
        wg.lineWidth = 7;
        wg.arc(0, 0, 34, startAngle, endAngle, false);
        wg.stroke();
        wg.strokeColor = new Color(THEME.HIGHLIGHT_GOLD.r, THEME.HIGHLIGHT_GOLD.g, THEME.HIGHLIGHT_GOLD.b, 240);
        wg.lineWidth = 3.5;
        wg.arc(0, 0, 26, startAngle * 0.85 + (dir < 0 ? Math.PI * 0.15 : 0), endAngle * 0.85 + (dir < 0 ? Math.PI * 0.15 : 0), false);
        wg.stroke();
        wave.setScale(0.65, 0.65, 1);
        const waveDur = this.getVfxDuration(0.22);
        tween(wave)
            .to(
                waveDur,
                {
                    position: new Vec3(x + dir * 42, y, 0),
                    scale: new Vec3(2.25, 2.25, 1)
                },
                { easing: 'quadOut' }
            )
            .call(() => this.cleanupSkillVfxNode(wave))
            .start();
        tween(waveOp)
            .to(waveDur, { opacity: 0 }, { easing: 'quadIn' })
            .start();
    }

    private playArrowRainVfx(centerX: number, dir: number, targetXs: number[]) {
        if (!this.world?.isValid) return;
        const arrowCount = 12;
        const landXs: number[] = [];
        const clampedTargets = targetXs
            .filter(tx => Math.abs(tx - centerX) <= 330)
            .slice(0, Math.min(6, arrowCount));
        landXs.push(...clampedTargets);
        const minX = Math.max(BATTLEFIELD_LEFT + 30, centerX + (dir >= 0 ? -40 : -320));
        const maxX = Math.min(BATTLEFIELD_RIGHT - 30, centerX + (dir >= 0 ? 320 : 40));
        const remain = arrowCount - landXs.length;
        for (let i = 0; i < remain; i++) {
            const t = remain <= 1 ? 0.5 : i / (remain - 1);
            const jitter = (Math.random() - 0.5) * 38;
            landXs.push(Math.max(BATTLEFIELD_LEFT + 24, Math.min(BATTLEFIELD_RIGHT - 24, minX + (maxX - minX) * t + jitter)));
        }

        const reduced = this.save.reduceScreenShakeAndFlash;
        landXs.forEach((landX, idx) => {
            const landY = this.LANE_Y + (Math.random() - 0.5) * 30;
            const startX = landX - dir * (95 + Math.random() * 35);
            const startY = this.LANE_Y + 330 + Math.random() * 75;
            const arrow = this.registerSkillVfxNode(this.createNode(this.world, 'ArrowRainBolt', startX, startY));
            const arrowOp = arrow.addComponent(UIOpacity);
            arrowOp.opacity = 0;
            const g = arrow.addComponent(Graphics);
            // 绿金光尾
            g.strokeColor = new Color(THEME.ALLY_GREEN.r, THEME.ALLY_GREEN.g, THEME.ALLY_GREEN.b, 220);
            g.lineWidth = 4.5;
            g.moveTo(-26, 0);
            g.lineTo(6, 0);
            g.stroke();
            // 亮金箭杆
            g.strokeColor = new Color(THEME.HIGHLIGHT_GOLD.r, THEME.HIGHLIGHT_GOLD.g, THEME.HIGHLIGHT_GOLD.b, 250);
            g.lineWidth = 2.2;
            g.moveTo(-18, 0);
            g.lineTo(12, 0);
            g.stroke();
            // 亮白锐利箭头
            g.fillColor = THEME.TEXT_WARM_WHITE;
            g.moveTo(15, 0);
            g.lineTo(6, 4.5);
            g.lineTo(8, 0);
            g.lineTo(6, -4.5);
            g.close();
            g.fill();

            arrow.angle = Math.atan2(landY - startY, landX - startX) * 180 / Math.PI;
            const delay = this.getVfxDuration(idx * 0.022 + Math.random() * 0.03);
            const fallDur = this.getVfxDuration(0.18 + Math.random() * 0.05);
            tween(arrowOp)
                .delay(delay)
                .to(this.getVfxDuration(0.03), { opacity: reduced ? 190 : 255 })
                .start();
            tween(arrow)
                .delay(delay)
                .to(fallDur, { position: new Vec3(landX, landY, 0) }, { easing: 'quadIn' })
                .call(() => {
                    const shouldImpact = arrow.isValid && this.sceneMode === 'battle';
                    this.cleanupSkillVfxNode(arrow);
                    if (shouldImpact) this.playArrowImpactRing(landX, landY);
                })
                .start();
        });
    }

    private playArrowImpactRing(x: number, y: number) {
        if (!this.world?.isValid) return;
        const ring = this.registerSkillVfxNode(this.createNode(this.world, 'ArrowRainImpact', x, y));
        const op = ring.addComponent(UIOpacity);
        op.opacity = this.save.reduceScreenShakeAndFlash ? 165 : 230;
        const g = ring.addComponent(Graphics);
        g.strokeColor = new Color(THEME.ALLY_GREEN.r, THEME.ALLY_GREEN.g, THEME.ALLY_GREEN.b, 235);
        g.lineWidth = 3;
        g.ellipse(0, 0, 14, 7);
        g.stroke();
        g.strokeColor = new Color(THEME.HIGHLIGHT_GOLD.r, THEME.HIGHLIGHT_GOLD.g, THEME.HIGHLIGHT_GOLD.b, 210);
        g.lineWidth = 1.8;
        g.ellipse(0, 0, 8, 4);
        g.stroke();
        ring.setScale(0.6, 0.6, 1);
        const dur = this.getVfxDuration(0.22);
        tween(ring)
            .to(dur, { scale: new Vec3(2.2, 2.2, 1) }, { easing: 'quadOut' })
            .call(() => this.cleanupSkillVfxNode(ring))
            .start();
        tween(op)
            .to(dur, { opacity: 0 }, { easing: 'quadIn' })
            .start();
    }

    private playIceRingVfx(centerX: number, affectedEnemies: EnemyData[]) {
        if (!this.world?.isValid) return;
        const reduced = this.save.reduceScreenShakeAndFlash;
        // 外层冰蓝扩散环 + 8 向冰晶放射线（基础半径 52 -> 缩放 4.0 覆盖 ~208px）
        const outer = this.registerSkillVfxNode(this.createNode(this.world, 'IceRingOuter', centerX, this.LANE_Y));
        const outerOp = outer.addComponent(UIOpacity);
        outerOp.opacity = reduced ? 175 : 240;
        const og = outer.addComponent(Graphics);
        og.fillColor = new Color(THEME.SILVER_BLUE.r, THEME.SILVER_BLUE.g, THEME.SILVER_BLUE.b, 42);
        og.circle(0, 0, 52);
        og.fill();
        og.strokeColor = new Color(THEME.SILVER_BLUE.r, THEME.SILVER_BLUE.g, THEME.SILVER_BLUE.b, 245);
        og.lineWidth = 4.5;
        og.circle(0, 0, 52);
        og.stroke();
        og.strokeColor = new Color(226, 246, 255, 240);
        og.lineWidth = 2;
        og.circle(0, 0, 44);
        og.stroke();
        // 8 向冰晶/雪花放射线
        og.strokeColor = new Color(218, 244, 255, 235);
        og.lineWidth = 2;
        for (let i = 0; i < 8; i++) {
            const angle = (Math.PI * 2 * i) / 8;
            const cos = Math.cos(angle);
            const sin = Math.sin(angle);
            og.moveTo(cos * 14, sin * 14);
            og.lineTo(cos * 54, sin * 54);
            // 冰晶分叉
            const bx = cos * 38;
            const by = sin * 38;
            const leftAngle = angle + 0.52;
            const rightAngle = angle - 0.52;
            og.moveTo(bx, by);
            og.lineTo(bx + Math.cos(leftAngle) * 10, by + Math.sin(leftAngle) * 10);
            og.moveTo(bx, by);
            og.lineTo(bx + Math.cos(rightAngle) * 10, by + Math.sin(rightAngle) * 10);
        }
        og.stroke();
        outer.setScale(0.35, 0.35, 1);
        const outerDur = this.getVfxDuration(0.38);
        tween(outer)
            .to(outerDur, { scale: new Vec3(4.0, 4.0, 1) }, { easing: 'quadOut' })
            .call(() => this.cleanupSkillVfxNode(outer))
            .start();
        tween(outerOp)
            .to(outerDur, { opacity: 0 }, { easing: 'quadIn' })
            .start();

        // 内层滞后冰白霜雾环
        const inner = this.registerSkillVfxNode(this.createNode(this.world, 'IceRingInner', centerX, this.LANE_Y));
        const innerOp = inner.addComponent(UIOpacity);
        innerOp.opacity = 0;
        const ig = inner.addComponent(Graphics);
        ig.strokeColor = new Color(230, 248, 255, 230);
        ig.lineWidth = 3;
        ig.circle(0, 0, 46);
        ig.stroke();
        inner.setScale(0.25, 0.25, 1);
        const innerDelay = this.getVfxDuration(0.05);
        const innerDur = this.getVfxDuration(0.32);
        const innerFadeIn = this.getVfxDuration(0.04);
        tween(innerOp)
            .delay(innerDelay)
            .to(innerFadeIn, { opacity: reduced ? 145 : 210 })
            .to(Math.max(0.02, innerDur - innerFadeIn), { opacity: 0 }, { easing: 'quadIn' })
            .start();
        tween(inner)
            .delay(innerDelay)
            .to(innerDur, { scale: new Vec3(3.4, 3.4, 1) }, { easing: 'quadOut' })
            .call(() => this.cleanupSkillVfxNode(inner))
            .start();

        // 受影响且仍存活的敌人冰霜包裹环
        for (const enemy of affectedEnemies) {
            if (!enemy.node?.isValid) continue;
            this.playEnemyFrostWrapVfx(enemy);
        }
    }

    private playEnemyFrostWrapVfx(enemy: EnemyData) {
        if (!enemy.node?.isValid) return;
        const wrap = this.registerSkillVfxNode(this.createNode(enemy.node, 'EnemyFrostWrap', 0, 10));
        const op = wrap.addComponent(UIOpacity);
        op.opacity = this.save.reduceScreenShakeAndFlash ? 175 : 235;
        const g = wrap.addComponent(Graphics);
        g.fillColor = new Color(THEME.SILVER_BLUE.r, THEME.SILVER_BLUE.g, THEME.SILVER_BLUE.b, 65);
        g.circle(0, 0, 24);
        g.fill();
        g.strokeColor = new Color(185, 236, 255, 245);
        g.lineWidth = 2.8;
        for (let i = 0; i < 6; i++) {
            const a = (Math.PI * 2 * i) / 6;
            const px = Math.cos(a) * 26;
            const py = Math.sin(a) * 26;
            if (i === 0) g.moveTo(px, py);
            else g.lineTo(px, py);
        }
        g.close();
        g.stroke();
        wrap.setScale(0.8, 0.8, 1);
        const dur = this.getVfxDuration(0.45);
        tween(wrap)
            .to(this.getVfxDuration(0.12), { scale: new Vec3(1.18, 1.18, 1) }, { easing: 'quadOut' })
            .to(dur - this.getVfxDuration(0.12), { scale: new Vec3(1.0, 1.0, 1) })
            .call(() => this.cleanupSkillVfxNode(wrap))
            .start();
        tween(op)
            .delay(this.getVfxDuration(0.12))
            .to(dur - this.getVfxDuration(0.12), { opacity: 0 }, { easing: 'quadIn' })
            .start();
    }

    private playKingHornVfx() {
        if (!this.world?.isValid || !this.hero) return;
        const reduced = this.save.reduceScreenShakeAndFlash;
        const originX = this.hero.x;
        const originY = this.LANE_Y + 8;
        const waveConfigs = [
            { delay: 0, baseRadius: 28, endScale: 3.1, dur: 0.44 },
            { delay: 0.09, baseRadius: 24, endScale: 3.7, dur: 0.48 },
            { delay: 0.18, baseRadius: 20, endScale: 4.2, dur: 0.52 }
        ];
        for (const cfg of waveConfigs) {
            const wave = this.registerSkillVfxNode(this.createNode(this.world, 'KingHornWave', originX, originY));
            const op = wave.addComponent(UIOpacity);
            op.opacity = 0;
            const g = wave.addComponent(Graphics);
            g.strokeColor = new Color(THEME.HIGHLIGHT_GOLD.r, THEME.HIGHLIGHT_GOLD.g, THEME.HIGHLIGHT_GOLD.b, 240);
            g.lineWidth = 3.8;
            g.circle(0, 0, cfg.baseRadius);
            g.stroke();
            g.strokeColor = new Color(THEME.GOLD_AMBER.r, THEME.GOLD_AMBER.g, THEME.GOLD_AMBER.b, 200);
            g.lineWidth = 2.2;
            g.circle(0, 0, cfg.baseRadius + 10);
            g.stroke();
            wave.setScale(0.55, 0.55, 1);
            const delay = this.getVfxDuration(cfg.delay);
            const dur = this.getVfxDuration(cfg.dur);
            const fadeIn = this.getVfxDuration(0.05);
            tween(op)
                .delay(delay)
                .to(fadeIn, { opacity: reduced ? 165 : 235 })
                .to(Math.max(0.02, dur - fadeIn), { opacity: 0 }, { easing: 'quadIn' })
                .start();
            tween(wave)
                .delay(delay)
                .to(dur, { scale: new Vec3(cfg.endScale, cfg.endScale, 1) }, { easing: 'quadOut' })
                .call(() => this.cleanupSkillVfxNode(wave))
                .start();
        }
    }

    private ensureKingHornAura(parent: Node, offsetY: number, rx: number, ry: number): Node {
        let aura = parent.getChildByName('KingHornAura');
        if (!aura || !aura.isValid) {
            aura = this.createNode(parent, 'KingHornAura', 0, offsetY);
            aura.setSiblingIndex(0);
            aura.addComponent(UIOpacity);
            const g = aura.addComponent(Graphics);
            g.fillColor = new Color(THEME.GOLD_AMBER.r, THEME.GOLD_AMBER.g, THEME.GOLD_AMBER.b, 55);
            g.ellipse(0, 0, rx, ry);
            g.fill();
            g.strokeColor = new Color(THEME.HIGHLIGHT_GOLD.r, THEME.HIGHLIGHT_GOLD.g, THEME.HIGHLIGHT_GOLD.b, 235);
            g.lineWidth = 2.4;
            g.ellipse(0, 0, rx, ry);
            g.stroke();
            g.strokeColor = new Color(THEME.GOLD_AMBER.r, THEME.GOLD_AMBER.g, THEME.GOLD_AMBER.b, 185);
            g.lineWidth = 1.5;
            g.ellipse(0, 0, rx * 0.72, ry * 0.72);
            g.stroke();
            // 两侧金色微光点
            g.fillColor = THEME.HIGHLIGHT_GOLD;
            g.circle(-rx * 0.82, 4, 2.5);
            g.circle(rx * 0.82, 4, 2.5);
            g.fill();
        }
        return aura;
    }

    private removeKingHornAura(parent: Node | null | undefined) {
        if (!parent?.isValid) return;
        const aura = parent.getChildByName('KingHornAura');
        if (aura?.isValid) {
            Tween.stopAllByTarget(aura);
            const op = aura.getComponent(UIOpacity);
            if (op) Tween.stopAllByTarget(op);
            aura.destroy();
        }
    }

    private syncKingHornBuffAuras(dt: number) {
        const active = this.hornTimer > 0;
        if (!active) {
            if (this.hero?.node?.isValid) this.removeKingHornAura(this.hero.node);
            for (const soldier of this.soldiers) {
                if (soldier.node?.isValid) this.removeKingHornAura(soldier.node);
            }
            return;
        }
        this.hornAuraPhase += dt * 5.2;
        const pulse = Math.sin(this.hornAuraPhase);
        const scaleX = 1 + pulse * 0.08;
        const scaleY = 1 + pulse * 0.06;
        const baseOp = this.save.reduceScreenShakeAndFlash ? 145 : 210;
        const fadeFactor = this.hornTimer < 1 ? Math.max(0.25, this.hornTimer) : 1;
        const auraOpacity = Math.round((baseOp + pulse * 30) * fadeFactor);

        if (this.hero?.node?.isValid) {
            if (this.hero.reviveTimer <= 0 && this.hero.hp > 0) {
                const heroAura = this.ensureKingHornAura(this.hero.node, -22, 28, 10);
                heroAura.active = true;
                heroAura.setScale(scaleX, scaleY, 1);
                const op = heroAura.getComponent(UIOpacity);
                if (op) op.opacity = auraOpacity;
            } else {
                const heroAura = this.hero.node.getChildByName('KingHornAura');
                if (heroAura?.isValid) heroAura.active = false;
            }
        }
        for (const soldier of this.soldiers) {
            if (soldier.hp <= 0 || !soldier.node?.isValid) continue;
            const soldierAura = this.ensureKingHornAura(soldier.node, -20, 22, 8);
            soldierAura.active = true;
            soldierAura.setScale(scaleX, scaleY, 1);
            const op = soldierAura.getComponent(UIOpacity);
            if (op) op.opacity = auraOpacity;
        }
    }

    private playFirewaveCastFlash(x: number, y: number, dir: number) {
        if (!this.world?.isValid) return;
        const flash = this.registerSkillVfxNode(this.createNode(this.world, 'FirewaveCastFlash', x, y));
        const op = flash.addComponent(UIOpacity);
        op.opacity = this.save.reduceScreenShakeAndFlash ? 170 : 235;
        const g = flash.addComponent(Graphics);
        const startAngle = dir >= 0 ? -1.05 : Math.PI - 1.05;
        const endAngle = dir >= 0 ? 1.05 : Math.PI + 1.05;
        g.strokeColor = new Color(255, 86, 36, 225);
        g.lineWidth = 8;
        g.arc(0, 0, 32, startAngle, endAngle, false);
        g.stroke();
        g.strokeColor = THEME.HIGHLIGHT_GOLD;
        g.lineWidth = 3.5;
        g.arc(0, 0, 26, startAngle, endAngle, false);
        g.stroke();
        flash.setScale(0.75, 0.75, 1);
        const dur = this.getVfxDuration(0.18);
        tween(flash)
            .to(dur, { position: new Vec3(x + dir * 22, y, 0), scale: new Vec3(1.45, 1.45, 1) }, { easing: 'quadOut' })
            .call(() => this.cleanupSkillVfxNode(flash))
            .start();
        tween(op)
            .to(dur, { opacity: 0 }, { easing: 'quadIn' })
            .start();
    }

    private playInfernoVfx() {
        if (!this.world?.isValid) return;
        this.playInfernoScreenFlash();

        const viewCenterX = -this.cameraX;
        const minX = Math.max(BATTLEFIELD_LEFT + 40, viewCenterX - 300);
        const maxX = Math.min(BATTLEFIELD_RIGHT - 40, viewCenterX + 300);
        const pillarCount = 7;
        const pillarXs: number[] = [];
        for (const enemy of this.enemies) {
            if (enemy.x >= minX && enemy.x <= maxX && pillarXs.length < 4) {
                if (pillarXs.every(px => Math.abs(px - enemy.x) > 55)) {
                    pillarXs.push(enemy.x);
                }
            }
        }
        const remain = pillarCount - pillarXs.length;
        for (let i = 0; i < remain; i++) {
            const t = remain <= 1 ? 0.5 : i / (remain - 1);
            const jitter = (Math.random() - 0.5) * 42;
            const px = Math.max(minX, Math.min(maxX, minX + (maxX - minX) * t + jitter));
            pillarXs.push(px);
        }

        pillarXs.forEach((px, idx) => {
            const delay = idx * 0.045 + Math.random() * 0.03;
            this.playInfernoPillar(px, this.LANE_Y - 14, delay);
        });

        const emberCount = 4;
        for (let i = 0; i < emberCount; i++) {
            const t = (i + 0.5) / emberCount;
            const ex = minX + (maxX - minX) * t + (Math.random() - 0.5) * 35;
            this.playInfernoGroundEmber(ex, this.LANE_Y - 18, i * 0.055);
        }
    }

    private playInfernoScreenFlash() {
        if (!this.gameRoot?.isValid || !this.world?.isValid) return;
        const reduced = this.save.reduceScreenShakeAndFlash;
        const flash = this.registerSkillVfxNode(this.createNode(this.gameRoot, 'InfernoScreenFlash', 0, 0));
        flash.setSiblingIndex(this.world.getSiblingIndex() + 1);
        const op = flash.addComponent(UIOpacity);
        op.opacity = 0;
        const g = flash.addComponent(Graphics);
        g.fillColor = new Color(255, 86, 36, 255);
        g.rect(-360, -640, 720, 1280);
        g.fill();
        const peakOpacity = reduced ? 26 : 96;
        const riseDur = this.getVfxDuration(0.08);
        const fadeDur = this.getVfxDuration(reduced ? 0.24 : 0.34);
        tween(op)
            .to(riseDur, { opacity: peakOpacity }, { easing: 'quadOut' })
            .to(fadeDur, { opacity: 0 }, { easing: 'quadIn' })
            .call(() => this.cleanupSkillVfxNode(flash))
            .start();
    }

    private playInfernoPillar(x: number, y: number, baseDelay: number) {
        if (!this.world?.isValid) return;
        const reduced = this.save.reduceScreenShakeAndFlash;
        const pillar = this.registerSkillVfxNode(this.createNode(this.world, 'InfernoPillar', x, y));
        const op = pillar.addComponent(UIOpacity);
        op.opacity = 0;
        const g = pillar.addComponent(Graphics);
        // 底部爆发火圈
        g.fillColor = new Color(235, 62, 26, 145);
        g.ellipse(0, 0, 36, 13);
        g.fill();
        // 外层赤红火焰柱
        g.fillColor = new Color(228, 56, 24, 190);
        g.moveTo(-24, 0);
        g.lineTo(-14, 145);
        g.lineTo(0, 195);
        g.lineTo(14, 145);
        g.lineTo(24, 0);
        g.close();
        g.fill();
        // 中层炽橙火柱
        g.fillColor = new Color(255, 134, 38, 225);
        g.moveTo(-15, 0);
        g.lineTo(-8, 125);
        g.lineTo(0, 168);
        g.lineTo(8, 125);
        g.lineTo(15, 0);
        g.close();
        g.fill();
        // 内层亮金火芯与爆发火球
        g.fillColor = new Color(THEME.HIGHLIGHT_GOLD.r, THEME.HIGHLIGHT_GOLD.g, THEME.HIGHLIGHT_GOLD.b, 245);
        g.circle(0, 26, 14);
        g.fill();
        g.moveTo(-7, 6);
        g.lineTo(0, 128);
        g.lineTo(7, 6);
        g.close();
        g.fill();

        pillar.setScale(0.75, 0.25, 1);
        const delay = this.getVfxDuration(baseDelay);
        const riseDur = this.getVfxDuration(0.14);
        const fadeDur = this.getVfxDuration(0.32);
        tween(op)
            .delay(delay)
            .to(this.getVfxDuration(0.05), { opacity: reduced ? 175 : 240 })
            .delay(this.getVfxDuration(0.09))
            .to(fadeDur, { opacity: 0 }, { easing: 'quadIn' })
            .start();
        tween(pillar)
            .delay(delay)
            .to(riseDur, { scale: new Vec3(1.15, 1.35, 1) }, { easing: 'quadOut' })
            .to(fadeDur, { scale: new Vec3(0.85, 1.48, 1) }, { easing: 'quadIn' })
            .call(() => this.cleanupSkillVfxNode(pillar))
            .start();
    }

    private playInfernoGroundEmber(x: number, y: number, baseDelay: number) {
        if (!this.world?.isValid) return;
        const reduced = this.save.reduceScreenShakeAndFlash;
        const ember = this.registerSkillVfxNode(this.createNode(this.world, 'InfernoGroundEmber', x, y));
        const op = ember.addComponent(UIOpacity);
        op.opacity = 0;
        const g = ember.addComponent(Graphics);
        g.fillColor = new Color(210, 52, 22, 70);
        g.ellipse(0, 0, 42, 14);
        g.fill();
        g.strokeColor = new Color(255, 108, 36, 230);
        g.lineWidth = 3.5;
        g.ellipse(0, 0, 42, 14);
        g.stroke();
        g.strokeColor = new Color(THEME.HIGHLIGHT_GOLD.r, THEME.HIGHLIGHT_GOLD.g, THEME.HIGHLIGHT_GOLD.b, 220);
        g.lineWidth = 2;
        g.ellipse(0, 0, 26, 9);
        g.stroke();
        // 跃动余烬火星
        g.fillColor = THEME.GOLD_AMBER;
        g.circle(-22, 14, 3);
        g.circle(18, 20, 2.5);
        g.circle(4, 28, 2.5);
        g.fill();

        ember.setScale(0.45, 0.45, 1);
        const delay = this.getVfxDuration(baseDelay);
        const dur = this.getVfxDuration(0.55);
        const fadeIn = this.getVfxDuration(0.06);
        tween(op)
            .delay(delay)
            .to(fadeIn, { opacity: reduced ? 160 : 225 })
            .to(Math.max(0.02, dur - fadeIn), { opacity: 0 }, { easing: 'quadIn' })
            .start();
        tween(ember)
            .delay(delay)
            .to(dur, { scale: new Vec3(2.1, 1.75, 1) }, { easing: 'quadOut' })
            .call(() => this.cleanupSkillVfxNode(ember))
            .start();
    }

    private getSkillCooldown(skill: SkillType): number {
        const cooldownMultiplier = Math.pow(0.82, this.roguelikeUpgradeStacks.skillMastery);
        return this.SKILL_COOLDOWNS[skill] * cooldownMultiplier;
    }

    update(dt: number) {
        if (!this.gameRoot?.isValid) return;
        if (this.sceneMode === 'menu') {
            this.updateMainMenu(Math.min(dt, 0.05));
            return;
        }
        this.updateScreenShake(dt);
        const frameDt = Math.min(dt, 0.05);
        this.updateGateAttackAlert(frameDt);
        if (this.isGameOver || this.modalOpen) {
            this.updateBattleCamera(frameDt);
            this.updateFootDustParticles(frameDt);
            return;
        }
        const safeDt = frameDt * this.gameSpeed;
        this.silverRegenTimer += safeDt;
        if (this.silverRegenTimer >= 2) {
            const silverTicks = Math.floor(this.silverRegenTimer / 2);
            this.silver += silverTicks;
            this.silverRegenTimer %= 2;
            this.refreshCurrencyUI('silver');
        }
        const activeCooldowns = new Set<SkillType>();
        const expiredCooldowns = new Set<SkillType>();
        for (const skill of Object.keys(this.skillCooldowns) as SkillType[]) {
            const cooldown = this.skillCooldowns[skill];
            if (cooldown <= 0) continue;
            const nextCooldown = Math.max(0, cooldown - safeDt);
            this.skillCooldowns[skill] = nextCooldown;
            if (this.skillLoadout.includes(skill)) {
                if (nextCooldown > 0) activeCooldowns.add(skill);
                else expiredCooldowns.add(skill);
            }
        }
        if (expiredCooldowns.size > 0) this.refreshSkillCooldowns(expiredCooldowns);
        this.hornTimer = Math.max(0, this.hornTimer - safeDt);
        this.syncKingHornBuffAuras(safeDt);
        this.updateWave(safeDt);
        this.updateHero(safeDt);
        this.updateBattleCamera(safeDt);
        this.updateSoldiers(safeDt);
        this.updateProjectiles(safeDt);
        this.updateEnemies(safeDt);
        this.updateFlyingCurrencies(frameDt);
        this.updateSilverDrops(safeDt);
        this.updateBufferBars(safeDt);
        this.updateAllUnitAnims(safeDt);
        this.updateFootDustParticles(safeDt);
        this.battleLineTimer -= safeDt;
        if (this.battleLineTimer <= 0) {
            this.battleLineTimer = 0.12;
            this.refreshBattleLineUI();
        }
        if (activeCooldowns.size > 0) {
            this.uiTimer -= safeDt;
            if (this.uiTimer <= 0) {
                this.uiTimer = 0.15;
                this.refreshSkillCooldowns(activeCooldowns);
            }
        } else {
            this.uiTimer = 0;
        }
    }

    private wavesPerStage(): number {
        return 3 + Math.floor((this.currentStage - 1) / 5);
    }

    private eliteChanceForWave(wave: number): number {
        const waveBonus = this.endlessMode
            ? wave * 0.004
            : this.currentStage >= 8
                ? Math.max(0, wave - 2) * 0.06
                : 0;
        return Math.min(0.62, 0.1 + this.currentStage * 0.012 + waveBonus);
    }

    private waveClearSilverReward(): number {
        if (this.endlessMode || this.currentStage < 8) return 0;
        return Math.min(
            7,
            2 + Math.floor((this.currentStage - 8) / 8) + Math.max(0, this.wave - 3)
        );
    }

    private updateWave(dt: number) {
        if (this.waveActive) {
            if (this.waveRemaining <= 0) {
                if (this.enemies.length === 0 && this.silverDrops.length === 0 && this.pendingFlyingCurrencies.length === 0) {
                    const clearReward = this.waveClearSilverReward();
                    if (clearReward > 0) this.applyCurrencyGain('silver', clearReward);
                    this.waveActive = false;
                    this.waveTimer = 1.5;
                }
                return;
            }
            this.spawnTimer -= dt;
            if (this.spawnTimer <= 0) {
                const spawned = this.waveSpawnTotal - this.waveRemaining;
                const boss = this.bossWave && this.waveRemaining === 1;
                const eliteChance = this.eliteChanceForWave(this.wave);
                const elite = boss || Math.random() < eliteChance;
                this.createEnemy(elite, boss);
                this.waveRemaining--;
                this.refreshStageProgressUI();
                this.spawnTimer = Math.max(0.26, 1.05 - this.currentStage * 0.012 - this.wave * 0.008);
                if (boss) {
                    this.showMessage(`Boss 来袭：第 ${this.currentStage} 关`, THEME.ENEMY_RED);
                    this.triggerScreenShake(0.9);
                    this.duckBgm(1.0);
                    this.playSfx('sfx_boss_warn', { cooldown: 1.0, volume: 1.0 });
                }
            }
            return;
        }

        if (!this.endlessMode && this.wave >= this.wavesPerStage()) {
            this.completeStage();
            return;
        }

        const nextWave = this.wave + 1;
        const nextBoss = this.endlessMode
            ? nextWave % 5 === 0
            : this.currentStage % 5 === 0 && nextWave === this.wavesPerStage();
        const eliteChance = this.eliteChanceForWave(nextWave);
        if (
            this.waveTimer > 0 &&
            this.previewedWave !== nextWave &&
            (nextBoss || eliteChance >= 0.35)
        ) {
            this.showMessage(
                nextBoss
                    ? `下一波 Boss 来袭！建议准备长枪兵或高爆发兵种`
                    : `下一波精英约占 ${Math.round(eliteChance * 100)}%，建议准备长枪兵`,
                nextBoss ? THEME.ENEMY_RED : THEME.HIGHLIGHT_GOLD
            );
            this.previewedWave = nextWave;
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
            this.refreshStageProgressUI();
            this.showMessage(
                this.bossWave ? `第 ${this.wave} 波 · Boss 战！` : `第 ${this.wave} 波敌军来袭！`,
                this.bossWave ? new Color(255, 103, 70) : new Color(255, 193, 104)
            );
        }
    }

    private toggleGameSpeed() {
        if (this.isGameOver || this.modalOpen) return;
        this.gameSpeed = this.gameSpeed === 1 ? 2 : 1;
        this.refreshSpeedToggle();
    }

    private toggleHeroAutoMove() {
        if (this.isGameOver || this.modalOpen) return;
        this.heroAutoMove = !this.heroAutoMove;
        this.refreshHeroAutoMoveToggle();
    }

    private refreshHeroAutoMoveToggle() {
        if (this.heroAutoMoveLabel) {
            this.heroAutoMoveLabel.string = this.heroAutoMove ? '自动走位' : '手动走位';
            this.heroAutoMoveLabel.color = this.heroAutoMove ? THEME.HIGHLIGHT_GOLD : THEME.TEXT_WARM_WHITE;
        }
        this.setButtonState(this.heroAutoMoveButton, this.heroAutoMove ? 'selected' : 'normal');
    }

    private refreshSpeedToggle() {
        if (this.speedToggleLabel) this.speedToggleLabel.string = `${this.gameSpeed}x`;
        this.setButtonState(this.speedButton, this.gameSpeed === 2 ? 'selected' : 'normal');
    }

    private completeStage() {
        if (this.isGameOver) return;
        this.flushPendingCurrencies();
        this.isGameOver = true;
        this.isVictoryResult = true;
        const reward = 150 + this.currentStage * 35;
        this.stageClearReward = reward;
        this.save.gold += reward;
        this.save.maxCompletedStage = Math.max(this.save.maxCompletedStage, this.currentStage);
        this.save.selectedStage = Math.min(30, this.currentStage + 1);
        this.recordDailyTaskProgress('clears');
        this.savePersistentData();
        this.resultTitle.string = `第 ${this.currentStage} 关胜利！`;
        this.setLabelColor(this.resultTitle, THEME.HIGHLIGHT_GOLD);
        const unlocked = this.getUnlockSummary(this.currentStage);
        this.resultDetail.string = `战役金币 +${reward} · 当前金币 ${this.save.gold}\n${unlocked || `通关进度 ${this.save.maxCompletedStage}/30`}`;
        if (this.resultDoubleRewardLabel) this.resultDoubleRewardLabel.string = `看广告双倍领取 +${reward}`;
        if (this.resultDoubleRewardButton) {
            const showDouble = !this.stageDoubleRewardUsed;
            this.resultDoubleRewardButton.node.active = showDouble;
            this.updateDoubleRewardButtonPulse(showDouble);
        }
        if (this.resultReviveButton) this.resultReviveButton.node.active = false;
        this.resultNextLabel.string = this.currentStage >= 30 ? '进入极限' : '下一关';
        this.resultNextButton.active = true;
        this.setResultOverlayVisible(true);
        this.refreshCurrencyUI();
        this.refreshStageProgressUI();
        this.setBgm(null);
        if (this.victoryClip) this.playStinger(this.victoryClip);
        else this.sound.playVictory();
    }

    private claimStageDoubleReward() {
        if (!this.isVictoryResult || this.stageDoubleRewardUsed || !this.resultNode.active) return;
        this.showRewardedVideoAd(`通关双倍金币 +${this.stageClearReward}`, () => {
            if (!this.isVictoryResult || this.stageDoubleRewardUsed || !this.resultNode.active) return;
            this.stageDoubleRewardUsed = true;
            this.save.gold += this.stageClearReward;
            this.savePersistentData();
            const unlocked = this.getUnlockSummary(this.currentStage);
            this.resultDetail.string =
                `战役金币 +${this.stageClearReward * 2} · 当前金币 ${this.save.gold}\n` +
                `${unlocked || `通关进度 ${this.save.maxCompletedStage}/30`}`;
            if (this.resultDoubleRewardButton) {
                this.resultDoubleRewardButton.node.active = false;
                this.updateDoubleRewardButtonPulse(false);
            }
            this.refreshCurrencyUI('gold');
        });
    }

    private getUnlockSummary(stage: number): string {
        const unlocked: string[] = [];
        for (const type of Object.keys(this.SOLDIER_UNLOCK_STAGE) as SoldierType[]) {
            const required = this.SOLDIER_UNLOCK_STAGE[type];
            if (required > 0 && required === stage) {
                unlocked.push(`${this.SOLDIER_CONFIG[type].name}已解锁`);
            }
        }
        for (const skill of Object.keys(this.SKILL_UNLOCK_STAGE) as SkillType[]) {
            const required = this.SKILL_UNLOCK_STAGE[skill];
            if (required !== undefined && required > 0 && required === stage) {
                unlocked.push(`${this.SKILL_NAMES[skill]}已解锁`);
            }
        }
        if (stage === 30) unlocked.push('极限模式已解锁');
        return unlocked.join(' · ');
    }

    private resetRunUpgrades() {
        this.silverRegenTimer = 0;
        this.roguelikeUpgradeStacks = {
            heroPower: 0,
            barracksDiscount: 0,
            soldierFrenzy: 0,
            gateFortitude: 0,
            skillMastery: 0,
            archerVolley: 0,
            infantryThorns: 0
        };
        this.roguelikeShotgunPelletBonus = 0;
        this.roguelikeBladeRangeStacks = 0;
    }

    private updateHero(dt: number) {
        const hero = this.hero;
        const previousStance = this.heroCombatStance;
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

        if (this.heroAutoMove && hero.hp > 0) {
            const healthRatio = hero.hp / Math.max(1, hero.maxHp);
            if (healthRatio < 0.35) {
                let nearestHealer: SoldierData | null = null;
                let nearestHealerDistance = Infinity;
                for (const soldier of this.soldiers) {
                    if (soldier.type !== 'healer' || soldier.hp <= 0 || !soldier.node?.isValid) continue;
                    const distance = Math.abs(soldier.x - hero.x);
                    if (distance < nearestHealerDistance) {
                        nearestHealer = soldier;
                        nearestHealerDistance = distance;
                    }
                }
                hero.targetX = nearestHealer
                    ? Math.max(this.HERO_MIN_X, Math.min(this.HERO_MAX_X, nearestHealer.x - 30))
                    : this.HERO_MIN_X + 40;
            } else {
                let closestEnemy: EnemyData | null = null;
                let closestEnemyDistance = Infinity;
                let livingEnemyCount = 0;
                for (const enemy of this.enemies) {
                    if (enemy.hp <= 0 || !enemy.node?.isValid) continue;
                    livingEnemyCount++;
                    const distance = Math.abs(enemy.x - hero.x);
                    if (distance < closestEnemyDistance) {
                        closestEnemy = enemy;
                        closestEnemyDistance = distance;
                    }
                }

                if (closestEnemy) {
                    const targetEnemy = closestEnemy;
                    const needsFrontline = !this.soldiers.some((soldier) =>
                        soldier.hp > 0 &&
                        soldier.node?.isValid &&
                        (soldier.type === 'infantry' ||
                            soldier.type === 'spearman' ||
                            soldier.type === 'heavy' ||
                            soldier.type === 'knight') &&
                        soldier.x > hero.x + 15 &&
                        soldier.x < targetEnemy.x
                    );
                    const preferredDistance = this.weapon === 'blade' || needsFrontline
                        ? 85
                        : livingEnemyCount >= 3
                            ? 150
                            : 240;
                    hero.targetX = Math.max(
                        this.HERO_MIN_X,
                        Math.min(this.HERO_MAX_X, targetEnemy.x - preferredDistance)
                    );
                } else {
                    hero.targetX = this.HERO_MIN_X + 60;
                }
            }
            if (Math.abs(hero.targetX - hero.x) > 2) {
                hero.facingRight = hero.targetX > hero.x;
            }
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
                        this.playSfx('sfx_punch', { key: 'hero_punch', cooldown: 0.08, volume: 0.85, worldX: this.hero.x });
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
                const rangeMultiplier = this.getBladeRangeMultiplier();
                this.heroCombatStance = distance <= 145 * rangeMultiplier ? 'melee' : 'ranged';
                if (hero.attackCd <= 0) {
                    if (distance <= 145 * rangeMultiplier) {
                        hero.bladeSlashHorizontal = !hero.bladeSlashHorizontal;
                        this.triggerUnitAttack(hero.anim, 'blade', 0.34, atkDir);
                        this.fireBladeCombo(target);
                    } else if (distance <= 340 * rangeMultiplier) {
                        this.triggerUnitAttack(hero.anim, 'bladeWave', 0.26, atkDir);
                        this.fireBladeWave(target.x);
                        this.drawMuzzleFlash(hero.x + atkDir * 26, this.LANE_Y + 4, atkDir, THEME.GOLD_AMBER);
                        hero.attackCd = 0.78;
                    }
                }
            }
        }
        this.drawHeroHp();
        if (previousStance !== this.heroCombatStance) this.refreshWeaponStatusUI();
    }

    private findHeroTarget(): EnemyData | null {
        let closest: EnemyData | null = null;
        let nearest = Infinity;
        const maxRange = 340 * (this.weapon === 'blade' ? this.getBladeRangeMultiplier() : 1);
        for (const enemy of this.enemies) {
            const distance = Math.abs(enemy.x - this.hero.x);
            if (distance < nearest && distance <= maxRange) {
                nearest = distance;
                closest = enemy;
            }
        }
        return closest;
    }

    private fireShotgun(targetX: number, targetDistance: number) {
        const direction = targetX >= this.hero.x ? 1 : -1;
        const pelletCount = 5 + this.roguelikeShotgunPelletBonus;
        const spreads: number[] = [];
        for (let i = 0; i < pelletCount; i++) {
            spreads.push((i - (pelletCount - 1) / 2) * 0.12);
        }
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
        this.playSfx('sfx_shotgun', { key: 'hero_shotgun', cooldown: 0.08, volume: 0.9, worldX: this.hero.x, fallback: () => this.sound.playHeroVolley() });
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
        this.playSfx('sfx_skill_fire', { key: 'hero_blade_wave', cooldown: 0.08, volume: 0.85, worldX: this.hero.x, fallback: () => this.sound.playHeroVolley() });
    }

    private fireBladeCombo(target: EnemyData) {
        const hero = this.hero;
        hero.combo = (hero.combo + 1) % 3;
        this.playSfx('sfx_blade_slash', { key: 'hero_blade', cooldown: 0.08, volume: 0.95, worldX: this.hero.x });
        const direction = target.x >= hero.x ? 1 : -1;
        const damages = [32, 42, 58];
        const rangeMultiplier = this.getBladeRangeMultiplier();
        const reaches = [112, 128, 150].map((reach) => reach * rangeMultiplier);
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
        return baseDamage *
            (1 + this.save.attackLevel * 0.1 + this.save.weaponLevel * 0.07) *
            (1 + this.roguelikeUpgradeStacks.heroPower * 0.2);
    }

    private getBladeRangeMultiplier(): number {
        return 1 + this.roguelikeBladeRangeStacks * 0.2;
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
        const reach = Math.min(40, Math.max(20, enemy.attackRange * 0.4));
        const arc = this.createNode(this.world, 'EnemyStrikeArc', enemy.x - reach * 0.85, this.LANE_Y + enemy.yOffset);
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
            const cooldownMultiplier = Math.max(0.28, 1 - this.roguelikeUpgradeStacks.soldierFrenzy * 0.18);
            const y = this.LANE_Y + soldier.yOffset;
            if (soldier.type === 'healer') {
                this.setUnitMoving(soldier.anim, false, 1, 1);
                if (soldier.attackCd <= 0) {
                    const healed = this.healGroup(soldier.x, 215);
                    if (healed) {
                        this.triggerUnitAttack(soldier.anim, 'healerCast', 0.38, 1);
                        this.drawHealerCastAura(soldier);
                    }
                    soldier.attackCd = cfg.cooldown * cooldownMultiplier;
                }
                continue;
            }

            const target = this.findSoldierTarget(soldier);
            if (!target || target.x - soldier.x > cfg.range) {
                const prevX = soldier.x;
                soldier.x = Math.min(BATTLEFIELD_RIGHT - 140, soldier.x + cfg.speed * dt);
                soldier.node.setPosition(soldier.x, y);
                this.setUnitMoving(soldier.anim, soldier.x - prevX > 0.01, 1, 1);
                continue;
            }
            this.setUnitMoving(soldier.anim, false, 1, 1);
            if (soldier.attackCd > 0) continue;

            const hornBonus = this.hornTimer > 0 ? 1.5 + this.save.skillPowerLevel * 0.03 : 1;
            soldier.attackCd = cfg.cooldown * cooldownMultiplier / hornBonus;
            if (soldier.type === 'archer') {
                this.triggerUnitAttack(soldier.anim, 'bowShot', 0.30, 1);
                this.drawBowFlash(soldier);
                const volleyStacks = this.roguelikeUpgradeStacks.archerVolley;
                if (volleyStacks > 0) {
                    const arrowCount = Math.min(5, 2 + volleyStacks);
                    const arrowDamage = Math.round(cfg.damage * 0.72);
                    const center = (arrowCount - 1) / 2;
                    for (let i = 0; i < arrowCount; i++) {
                        const vy = (i - center) * 44;
                        this.spawnProjectile(soldier.x + 16, y, 520, vy, arrowDamage, false, 0);
                    }
                } else {
                    this.spawnProjectile(soldier.x + 16, y, 520, 0, cfg.damage, false, 0);
                }
                this.playSfx('sfx_skill_arrow', { key: 'soldier_arrow', cooldown: 0.14, volume: 0.35, worldX: soldier.x });
            } else if (soldier.type === 'spearman') {
                this.triggerUnitAttack(soldier.anim, 'spearThrust', 0.26, 1);
                this.playSfx('sfx_punch', { key: 'soldier_melee', cooldown: 0.12, volume: 0.4, worldX: soldier.x });
                for (const enemy of [...this.enemies]) {
                    if (enemy.x >= target.x - 20 && enemy.x <= target.x + 42) {
                        this.damageEnemy(enemy, cfg.damage * (enemy.elite ? 1.35 : 1), true);
                    }
                }
                this.drawSoldierStrike(soldier, new Color(155, 225, 242));
            } else if (soldier.type === 'heavy') {
                this.triggerUnitAttack(soldier.anim, 'heavySmash', 0.34, 1);
                this.playSfx('sfx_punch', { key: 'soldier_melee', cooldown: 0.12, volume: 0.4, worldX: soldier.x });
                for (const enemy of [...this.enemies]) {
                    if (Math.abs(enemy.x - target.x) <= 78) this.damageEnemy(enemy, cfg.damage * 0.72);
                }
                this.drawSoldierStrike(soldier, new Color(210, 220, 225));
            } else if (soldier.type === 'knight') {
                this.triggerUnitAttack(soldier.anim, 'knightCharge', 0.32, 1);
                this.playSfx('sfx_punch', { key: 'soldier_melee', cooldown: 0.12, volume: 0.4, worldX: soldier.x });
                soldier.x = Math.max(soldier.x, target.x - 56);
                soldier.node.setPosition(soldier.x, y);
                this.damageEnemy(target, cfg.damage * 1.7, true, true);
                if (this.enemies.includes(target)) {
                    target.x = Math.min(ENEMY_SPAWN_X, target.x + 48);
                    target.node.setPosition(target.x, this.LANE_Y + target.yOffset);
                }
                this.drawSoldierStrike(soldier, new Color(255, 209, 90));
            } else {
                this.triggerUnitAttack(soldier.anim, 'infantrySlash', 0.24, 1);
                this.playSfx('sfx_punch', { key: 'soldier_melee', cooldown: 0.12, volume: 0.4, worldX: soldier.x });
                this.damageEnemy(target, cfg.damage);
                if (this.enemies.includes(target)) {
                    target.x = Math.min(ENEMY_SPAWN_X, target.x + 4);
                    target.node.setPosition(target.x, this.LANE_Y + target.yOffset);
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

    private getEnemyFrame(type: EnemyType, elite: boolean): SpriteFrame | null {
        const frames: Record<EnemyType, SpriteFrame | null> = {
            club: this.skeletonClubSprite,
            archer: this.skeletonArcherSprite,
            spear: this.skeletonSpearSprite,
            swordShield: this.skeletonSwordShieldSprite,
            axe: this.skeletonAxeSprite,
            flail: this.skeletonFlailSprite,
            trident: this.skeletonTridentSprite,
            imp: this.skeletonImpSprite,
            drum: this.skeletonDrumSprite
        };
        return frames[type] || (elite ? this.trollSprite : this.orcSprite) || this.orcSprite || this.trollSprite;
    }

    private getEnemyAnimPrefix(type: EnemyType): string {
        return type === 'swordShield' ? 'skeleton_sword_shield' : `skeleton_${type}`;
    }

    private createEnemy(elite: boolean, boss = false) {
        const x = ENEMY_SPAWN_X;
        const yOffset = boss ? 0 : (Math.random() - 0.5) * 36;
        const availableTypes = ENEMY_TYPES.filter(type =>
            this.endlessMode || ENEMY_CONFIG[type].unlockStage <= this.currentStage
        );
        const type = boss
            ? availableTypes[availableTypes.length - 1]
            : availableTypes[Math.floor(Math.random() * availableTypes.length)];
        const config = ENEMY_CONFIG[type];
        const node = this.createNode(this.world, boss ? 'BossEnemy' : elite ? 'EliteEnemy' : `Enemy_${type}`, x, this.LANE_Y + yOffset);
        const body = this.createNode(node, 'Body');
        const frame = this.getEnemyFrame(type, elite);
        const displayScale = config.displayScale * (boss ? 1.45 : elite ? 1.08 : 1);
        if (frame) {
            body.addComponent(UITransform).setContentSize(72, 72);
            const sprite = body.addComponent(Sprite);
            sprite.sizeMode = Sprite.SizeMode.CUSTOM;
            sprite.spriteFrame = this.getCleanUnitFrame(frame);
            body.setScale(displayScale, displayScale, 1);
        } else {
            const g = body.addComponent(Graphics);
            g.fillColor = boss || elite ? new Color(126, 40, 46) : config.color;
            g.circle(0, 0, 25);
            g.fill();
            g.fillColor = new Color(232, 184, 116);
            g.circle(8, 9, 6);
            g.fill();
            g.strokeColor = new Color(54, 35, 30);
            g.lineWidth = 4;
            g.moveTo(-13, -17);
            g.lineTo(14, -17);
            g.stroke();
            body.setScale(displayScale, displayScale, 1);
        }
        const bar = this.createNode(node, 'EnemyHpBar', 0, boss ? 62 : elite ? 48 : 40);
        bar.addComponent(UITransform).setContentSize(52, 10);
        const stageHpGrowth = !this.endlessMode && this.currentStage >= 8 ? 0.05 : 0.065;
        const stageScale = 1 + Math.max(0, this.currentStage - 1) * stageHpGrowth;
        const waveScale = 1
            + Math.max(0, this.wave - 1) * (this.endlessMode ? 0.075 : 0.035)
            + (!this.endlessMode && this.currentStage >= 8 ? Math.max(0, this.wave - 2) * 0.25 : 0);
        const difficultyScale = 1 + (this.currentStage - 1) * 0.025 + (this.endlessMode ? this.wave * 0.01 : 0);
        const hp = config.hp * stageScale * waveScale * (boss ? 3.2 : elite ? 2.8 : 1);
        const enemy: EnemyData = {
            type,
            x,
            yOffset,
            hp,
            maxHp: hp,
            bufferHp: hp,
            speed: Math.min(
                110,
                config.speed *
                    (1 + (this.currentStage - 1) * 0.008 + (this.endlessMode ? this.wave * 0.006 : 0)) *
                    (boss ? 0.9 : elite ? 0.82 : 1)
            ),
            reward: boss
                ? config.silverReward * 2
                : elite
                    ? Math.ceil(config.silverReward * 1.6) +
                        (!this.endlessMode && this.currentStage <= 3 ? this.EARLY_STAGE_ELITE_SILVER_BONUS : 0)
                    : config.silverReward +
                        (!this.endlessMode && this.currentStage <= 3 ? this.EARLY_STAGE_SILVER_BONUS : 0),
            goldReward: boss
                ? config.goldReward * 3 + this.currentStage * 2
                : elite
                    ? config.goldReward * 2
                    : config.goldReward,
            gateDamage: Math.ceil(config.gateDamage * (boss ? 2.3 : elite ? 1.35 : 1) * difficultyScale),
            attackDamage: Math.ceil(config.attackDamage * (boss ? 2 : elite ? 1.35 : 1) * difficultyScale),
            attackRange: config.attackRange,
            attackCooldown: config.attackCooldown * (boss ? 0.78 : elite ? 0.9 : 1),
            damageReduction: config.damageReduction,
            hitStopTimer: 0,
            heroKnockbackCooldown: 0,
            elite,
            boss,
            slowTimer: 0, burnTimer: 0, burnTick: 0, buffTimer: 0, supportCd: 2.2,
            displayScale, attackCd: 0, node, body, bar,
            anim: this.createUnitAnim(
                body,
                boss ? 38 : elite ? 32 : 25,
                boss ? this.WALK_PROFILES.boss : this.WALK_PROFILES[type],
                boss ? -55 : elite ? -38 : -29
            ),
            animFrameTimer: 0,
            animFrameIndex: 0
        };
        if (boss) {
            this.createLabel(node, 'BOSS', 0, 76 * displayScale, 15, THEME.HIGHLIGHT_GOLD);
        }
        this.enemies.push(enemy);
        this.sortUnitDepth();
        this.drawEnemyBar(enemy);
    }

    private sortUnitDepth() {
        if (!this.world?.isValid) return;
        const unitNodes = [
            this.hero?.node,
            ...this.soldiers.map(soldier => soldier.node),
            ...this.enemies.map(enemy => enemy.node)
        ].filter((node): node is Node => !!node?.isValid && node.parent === this.world);
        const unitSet = new Set(unitNodes);
        const sortedUnits = [...unitNodes].sort((a, b) => b.position.y - a.position.y);
        let unitIndex = 0;
        const desiredChildren = this.world.children.map(child =>
            unitSet.has(child) ? sortedUnits[unitIndex++] : child
        );
        desiredChildren.forEach((child, index) => {
            if (child.getSiblingIndex() !== index) child.setSiblingIndex(index);
        });
    }

    private drawEnemyBar(enemy: EnemyData) {
        const status = enemy.burnTimer > 0 ? 'burning' : enemy.slowTimer > 0 ? 'slowed' : 'normal';
        this.enemyBarStatuses.set(enemy, status);
        const width = enemy.boss ? 68 : enemy.elite ? 52 : 44;
        const fillColor = status === 'burning'
            ? THEME.GOLD_AMBER
            : status === 'slowed'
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
        heroKnockback = 0,
        targetFaction: 'enemy' | 'ally' = 'enemy',
        visual: ProjectileVisual = 'default'
    ) {
        const node = this.acquirePooledNode(this.projectilePool, this.world, 'Projectile', x, y);
        const g = node.getComponent(Graphics) || node.addComponent(Graphics);
        g.clear();
        if (visual === 'firewave') {
            const dir = vx >= 0 ? 1 : -1;
            // 外层赤红烈焰光晕
            g.strokeColor = new Color(255, 74, 28, 120);
            g.lineWidth = 14;
            g.arc(-10, 0, 30, -1.18, 1.18, false);
            g.stroke();
            // 赤红月牙主刃
            g.fillColor = new Color(235, 58, 24, 235);
            g.moveTo(-12, 31);
            g.quadraticCurveTo(22, 0, -12, -31);
            g.quadraticCurveTo(4, 0, -12, 31);
            g.close();
            g.fill();
            // 中层炽橙弧光
            g.strokeColor = new Color(255, 146, 40, 240);
            g.lineWidth = 5;
            g.arc(-11, 0, 28, -1.05, 1.05, false);
            g.stroke();
            // 内层亮金/暖白月牙锋刃
            g.strokeColor = THEME.HIGHLIGHT_GOLD;
            g.lineWidth = 3;
            g.arc(-9, 0, 24, -0.92, 0.92, false);
            g.stroke();
            g.strokeColor = new Color(255, 248, 214, 240);
            g.lineWidth = 1.8;
            g.arc(-7, 0, 21, -0.72, 0.72, false);
            g.stroke();
            node.setScale(dir, 1, 1);
        } else {
            g.fillColor = targetFaction === 'ally'
                ? new Color(238, 92, 82)
                : burn > 0
                    ? new Color(255, 120, 40)
                    : armorPierce
                        ? new Color(170, 225, 245)
                        : new Color(255, 225, 113);
            g.circle(0, 0, burn > 0 ? 8 : 5);
            g.fill();
            if (targetFaction === 'ally') {
                g.strokeColor = new Color(255, 168, 126);
                g.lineWidth = 2;
                g.moveTo(6, 0);
                g.lineTo(13, 0);
                g.stroke();
            }
        }
        this.projectiles.push({
            x, y, vx, vy, damage, armorPierce, burn, heroKnockback, targetFaction,
            visual, age: 0, node
        });
    }

    private updateProjectiles(dt: number) {
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const shot = this.projectiles[i];
            shot.x += shot.vx * dt;
            shot.y += shot.vy * dt;
            shot.node.setPosition(shot.x, shot.y);
            if (shot.visual === 'firewave') {
                shot.age = (shot.age ?? 0) + dt;
                const dir = shot.vx >= 0 ? 1 : -1;
                const pulseX = 1.08 + Math.sin(shot.age * 24) * 0.09;
                const pulseY = 1 + Math.cos(shot.age * 24) * 0.08;
                shot.node.setScale(dir * pulseX, pulseY, 1);
            }
            let hitTarget = false;
            if (shot.targetFaction === 'enemy') {
                const target = this.enemies.find(enemy =>
                    Math.abs(enemy.x - shot.x) < (shot.burn > 0 ? 35 : 22) &&
                    Math.abs(this.LANE_Y + enemy.yOffset - shot.y) < (shot.burn > 0 ? 42 : 27)
                );
                if (target) {
                    this.damageEnemy(target, shot.damage, shot.armorPierce, shot.burn > 0);
                    if (shot.heroKnockback > 0) this.applyHeroKnockback(target, shot.heroKnockback);
                    if (shot.burn > 0 && this.enemies.includes(target)) {
                        target.burnTimer = Math.max(target.burnTimer, shot.burn);
                        target.burnTick = 0.35;
                        this.drawEnemyBar(target);
                    }
                    hitTarget = true;
                }
            } else {
                let closestSoldier: SoldierData | null = null;
                let closestDistance = Infinity;
                for (const soldier of this.soldiers) {
                    const distance = Math.abs(soldier.x - shot.x);
                    if (
                        soldier.hp > 0 &&
                        distance < 22 &&
                        Math.abs(this.LANE_Y + soldier.yOffset - shot.y) < 27 &&
                        distance < closestDistance
                    ) {
                        closestSoldier = soldier;
                        closestDistance = distance;
                    }
                }
                const heroDistance = this.hero && this.hero.reviveTimer <= 0
                    ? Math.abs(this.hero.x - shot.x)
                    : Infinity;
                const heroHit = heroDistance < 22 &&
                    Math.abs(this.LANE_Y - shot.y) < 27 &&
                    heroDistance < closestDistance;
                if (closestSoldier) {
                    this.damageSoldier(closestSoldier, shot.damage);
                    hitTarget = true;
                } else if (heroHit) {
                    this.damageHero(shot.damage);
                    hitTarget = true;
                }
            }
            if (hitTarget) {
                this.recyclePooledNode(shot.node, this.projectilePool);
                this.projectiles.splice(i, 1);
            } else if (
                shot.x < BATTLEFIELD_LEFT - 40 ||
                shot.x > BATTLEFIELD_RIGHT + 40 ||
                shot.y < -250 ||
                shot.y > 320
            ) {
                this.recyclePooledNode(shot.node, this.projectilePool);
                this.projectiles.splice(i, 1);
            }
        }
    }

    private findEnemyBlocker(enemy: EnemyData): { kind: 'soldier'; target: SoldierData } | { kind: 'hero' } | null {
        const engageRange = enemy.attackRange;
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

    private damageSoldier(soldier: SoldierData, amount: number, meleeAttacker?: EnemyData) {
        if (soldier.hp <= 0 || !this.soldiers.includes(soldier)) return;
        let finalAmount = amount;
        const thornsStacks = this.roguelikeUpgradeStacks.infantryThorns;
        if (soldier.type === 'infantry' && thornsStacks > 0) {
            const reduction = Math.min(0.45, 0.2 + (thornsStacks - 1) * 0.12);
            finalAmount = Math.max(1, Math.round(amount * (1 - reduction)));
            if (meleeAttacker && meleeAttacker.hp > 0 && this.enemies.includes(meleeAttacker)) {
                const reflectDamage = Math.max(2, Math.round(amount * (0.45 + (thornsStacks - 1) * 0.2)));
                this.damageEnemy(meleeAttacker, reflectDamage, true);
                this.drawSoldierStrike(soldier, THEME.HIGHLIGHT_GOLD);
            }
        }
        soldier.hp = Math.max(0, soldier.hp - finalAmount);
        if (soldier.hp <= 0) {
            const idx = this.soldiers.indexOf(soldier);
            if (idx >= 0) this.soldiers.splice(idx, 1);
            if (soldier.node?.isValid) soldier.node.destroy();
            return;
        }
        this.drawBufferedBar(soldier.bar, 36, 6, soldier.hp, soldier.bufferHp, soldier.maxHp, THEME.ALLY_GREEN, THEME.BORDER_GOLD);
        this.triggerUnitHit(soldier.anim, -1, finalAmount >= 25);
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

    private findEnemyRangedTarget(enemy: EnemyData, range: number): { x: number; y: number } | null {
        let target: { x: number; y: number } | null = null;
        let nearest = Infinity;
        for (const soldier of this.soldiers) {
            const distance = enemy.x - soldier.x;
            if (soldier.hp > 0 && distance >= -18 && distance <= range && distance < nearest) {
                nearest = distance;
                target = { x: soldier.x, y: this.LANE_Y + soldier.yOffset };
            }
        }
        if (this.hero && this.hero.reviveTimer <= 0 && this.hero.hp > 0) {
            const distance = enemy.x - this.hero.x;
            if (distance >= -18 && distance <= range && distance < nearest) {
                target = { x: this.hero.x, y: this.LANE_Y };
            }
        }
        return target;
    }

    private drawDrumPulse(enemy: EnemyData) {
        const wave = this.createNode(this.world, 'DrumSoundWave', enemy.x, this.LANE_Y + enemy.yOffset);
        const g = wave.addComponent(Graphics);
        g.strokeColor = new Color(255, 215, 126, 220);
        g.lineWidth = 3;
        g.circle(0, 0, 26);
        g.stroke();
        g.strokeColor = new Color(255, 150, 104, 190);
        g.lineWidth = 2;
        g.circle(0, 0, 36);
        g.stroke();
        tween(wave)
            .to(0.42, { scale: new Vec3(1.7, 1.7, 1) })
            .call(() => { if (wave.isValid) wave.destroy(); })
            .start();
    }

    private updateEnemies(dt: number) {
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const enemy = this.enemies[i];
            if (enemy.slowTimer > 0) enemy.slowTimer = Math.max(0, enemy.slowTimer - dt);
            if (enemy.buffTimer > 0) enemy.buffTimer = Math.max(0, enemy.buffTimer - dt);
            enemy.supportCd = Math.max(0, enemy.supportCd - dt);
            enemy.attackCd = Math.max(0, enemy.attackCd - dt * (enemy.buffTimer > 0 ? 1.35 : 1));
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

            let shouldMove = true;
            let moveDirection = -1;
            let isRangedStopped = false;
            if (enemy.type === 'archer') {
                const target = this.findEnemyRangedTarget(enemy, enemy.attackRange);
                if (target) {
                    isRangedStopped = true;
                    shouldMove = false;
                    if (enemy.attackCd <= 0) {
                        enemy.attackCd = enemy.attackCooldown;
                        this.triggerUnitAttack(enemy.anim, 'bowShot', 0.3, -1);
                        const projectileX = enemy.x - 20;
                        const projectileY = this.LANE_Y + enemy.yOffset + 4;
                        const distanceX = Math.max(1, Math.abs(target.x - projectileX));
                        this.spawnProjectile(
                            projectileX,
                            projectileY,
                            -430,
                            (target.y - projectileY) * 430 / distanceX,
                            enemy.attackDamage,
                            false,
                            0,
                            0,
                            'ally'
                        );
                    }
                }
            } else if (enemy.type === 'drum' && !enemy.boss) {
                const config = ENEMY_CONFIG[enemy.type];
                const target = this.findEnemyRangedTarget(enemy, config.supportRange + 50);
                if (target) {
                    const distance = enemy.x - target.x;
                    shouldMove =
                        distance > config.supportRange + 30 ||
                        distance < config.supportRange - 30;
                    if (distance < config.supportRange - 30) moveDirection = 1;
                    if (enemy.supportCd <= 0) {
                        enemy.supportCd = 3.2;
                        this.drawDrumPulse(enemy);
                        this.triggerUnitAttack(enemy.anim, 'enemySlash', 0.48, -1);
                        for (const ally of this.enemies) {
                            if (ally !== enemy && Math.abs(ally.x - enemy.x) <= config.supportRange - 50) {
                                ally.buffTimer = Math.max(ally.buffTimer, 3);
                            }
                        }
                    }
                }
            }

            const isSupportingDrum = enemy.type === 'drum' && !enemy.boss;
            const blocker = isRangedStopped || isSupportingDrum ? null : this.findEnemyBlocker(enemy);
            if (blocker) {
                shouldMove = false;
                if (enemy.attackCd <= 0) {
                    enemy.attackCd = enemy.attackCooldown;
                    this.triggerUnitAttack(
                        enemy.anim,
                        enemy.boss ? 'bossSmash' : 'enemySlash',
                        enemy.boss ? 0.44 : 0.34,
                        -1
                    );
                    this.drawEnemyStrikeEffect(enemy);
                    if (blocker.kind === 'soldier') {
                        this.damageSoldier(blocker.target, enemy.attackDamage, enemy);
                    } else {
                        this.damageHero(enemy.attackDamage);
                    }
                }
            }

            if (shouldMove) {
                const slowScale = enemy.slowTimer > 0 ? 0.48 : 1;
                const buffScale = enemy.buffTimer > 0 ? 1.25 : 1;
                this.setUnitMoving(enemy.anim, true, moveDirection, enemy.slowTimer > 0 ? 0.55 : 1);
                enemy.x += moveDirection * enemy.speed * slowScale * buffScale * dt;
                enemy.x = Math.min(ENEMY_SPAWN_X, enemy.x);
                enemy.node.setPosition(enemy.x, this.LANE_Y + enemy.yOffset);
            } else {
                this.setUnitMoving(enemy.anim, false, -1, 1);
            }
            if (shouldMove && moveDirection < 0 && enemy.x <= this.GATE_X + 52) {
                this.gateHp = Math.max(0, this.gateHp - enemy.gateDamage);
                this.signalOffscreenGateAttack();
                this.triggerScreenShake(0.4);
                this.playSfx('sfx_gate_hit', { cooldown: 0.16, volume: 1.0, fallback: () => this.sound.playWallHit() });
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
        const damageReduction = armorPierce
            ? 0
            : Math.max(enemy.damageReduction, enemy.elite ? 0.32 : 0);
        const finalDamage = Math.max(1, Math.round(rawDamage * (1 - damageReduction)));
        enemy.hp -= finalDamage;
        this.spawnDamageText(enemy.x, this.LANE_Y + enemy.yOffset + (enemy.boss ? 68 : 44), finalDamage, crit);
        if (enemy.hp <= 0) {
            this.spawnFlyingCurrency(enemy.x - 10, this.LANE_Y + enemy.yOffset + 26, enemy.reward, 'silver');
            this.spawnFlyingCurrency(enemy.x + 10, this.LANE_Y + enemy.yOffset + 26, enemy.goldReward, 'gold');
            enemy.node.destroy();
            this.enemies.splice(this.enemies.indexOf(enemy), 1);
            if (this.recordDailyTaskProgress('kills')) this.savePersistentData();
            this.playSfx('sfx_hit_flesh', { key: 'enemy_kill', cooldown: 0.08, volume: 0.75, worldX: enemy.x, fallback: () => this.sound.playArrowHit() });
        } else {
            this.drawEnemyBar(enemy);
            this.triggerUnitHit(enemy.anim, 1, crit);
            const lastKillAt = this.sfxLastPlayedAt.get('enemy_kill');
            if (lastKillAt === undefined || Date.now() / 1000 - lastKillAt >= 0.06) {
                this.playSfx('sfx_hit_flesh', { key: 'enemy_hit', cooldown: 0.1, volume: 0.45, worldX: enemy.x });
            }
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
        enemy.x = Math.max(this.GATE_X + 56, Math.min(ENEMY_SPAWN_X, enemy.x + direction * distance));
        enemy.node.setPosition(enemy.x, this.LANE_Y + enemy.yOffset);
        enemy.heroKnockbackCooldown = this.HERO_KNOCKBACK_COOLDOWN;
        enemy.hitStopTimer = Math.max(enemy.hitStopTimer, this.HERO_HIT_STOP_DURATION);
    }

    private spawnDamageText(x: number, y: number, amount: number, isCritOrFlame: boolean) {
        if (!this.world?.isValid) return;
        const text = isCritOrFlame ? `${amount}!` : `${amount}`;
        const color = isCritOrFlame ? THEME.GOLD_AMBER : THEME.TEXT_WARM_WHITE;
        const textX = x + (Math.random() - 0.5) * 14;
        const pooledNode = this.takePooledNode(this.damageTextPool);
        let label: Label;
        if (pooledNode) {
            const pooledLabel = pooledNode.getComponent(Label);
            if (pooledLabel) {
                label = pooledLabel;
                pooledNode.active = true;
                pooledNode.setPosition(textX, y, 0);
                pooledNode.setScale(1, 1, 1);
            } else {
                pooledNode.destroy();
                label = this.createLabel(this.world, text, textX, y, 24, color, 2);
            }
        } else {
            label = this.createLabel(this.world, text, textX, y, 24, color, 2);
        }
        label.string = text;
        label.color = color;
        this.labelBaseColors.set(label, color.clone());
        if (isCritOrFlame) {
            const outline = label.node.getComponent(LabelOutline);
            if (outline) outline.color = THEME.ENEMY_RED;
            (label as any).outlineColor = THEME.ENEMY_RED;
        } else {
            const outline = label.node.getComponent(LabelOutline);
            if (outline) outline.color = THEME.OUTLINE_DARK;
            (label as any).outlineColor = THEME.OUTLINE_DARK;
        }
        const opacity = label.node.getComponent(UIOpacity) || label.node.addComponent(UIOpacity);
        opacity.opacity = 255;
        const baseScale = isCritOrFlame ? 1.35 : 1.0;
        label.node.setScale(baseScale, baseScale, 1);
        tween(label.node)
            .to(0.06, { scale: new Vec3(baseScale * 1.18, baseScale * 1.18, 1) })
            .to(0.10, { scale: new Vec3(baseScale, baseScale, 1) })
            .start();
        const startPos = label.node.position.clone();
        if (isCritOrFlame) {
            tween(label.node)
                .to(0.03, { position: new Vec3(startPos.x - 5, startPos.y + 4, 0) })
                .to(0.03, { position: new Vec3(startPos.x + 5, startPos.y + 8, 0) })
                .to(0.03, { position: new Vec3(startPos.x - 3, startPos.y + 12, 0) })
                .to(0.46, { position: new Vec3(startPos.x, startPos.y + 48, 0) })
                .call(() => { if (label.node.isValid) this.recyclePooledNode(label.node, this.damageTextPool); })
                .start();
            tween(opacity).delay(0.18).to(0.37, { opacity: 0 }).start();
        } else {
            tween(label.node)
                .to(0.5, { position: new Vec3(startPos.x, startPos.y + 38, 0) })
                .call(() => { if (label.node.isValid) this.recyclePooledNode(label.node, this.damageTextPool); })
                .start();
            tween(opacity).delay(0.16).to(0.34, { opacity: 0 }).start();
        }
    }

    private spawnFlyingCurrency(worldX: number, worldY: number, amount: number, currency: 'silver' | 'gold') {
        if (!this.world?.isValid || amount <= 0) return;
        const node = this.createNode(this.world, currency === 'silver' ? 'FlyingSilver' : 'FlyingGold', worldX, worldY);
        const g = node.addComponent(Graphics);
        g.fillColor = new Color(THEME.HIGHLIGHT_GOLD.r, THEME.HIGHLIGHT_GOLD.g, THEME.HIGHLIGHT_GOLD.b, 85);
        g.circle(0, 0, 16);
        g.fill();
        this.drawCurrencyGlyph(node, 0, 0, currency, 1.05);

        const item = { currency, amount, node, age: 0, startX: worldX, startY: worldY };
        this.pendingFlyingCurrencies.push(item);
    }

    private updateFlyingCurrencies(dt: number) {
        const worldTransform = this.world?.getComponent(UITransform);
        const rootTransform = this.gameRoot?.getComponent(UITransform);
        if (!worldTransform || !rootTransform) return;

        for (let i = this.pendingFlyingCurrencies.length - 1; i >= 0; i--) {
            const item = this.pendingFlyingCurrencies[i];
            if (!item.node.isValid) {
                this.pendingFlyingCurrencies.splice(i, 1);
                continue;
            }

            item.age += dt;
            const popDuration = 0.1;
            const flightDuration = 0.42;
            if (item.age <= popDuration) {
                const progress = item.age / popDuration;
                item.node.setPosition(item.startX, item.startY + 26 * progress, 0);
                item.node.setScale(1 + 0.2 * progress, 1 + 0.2 * progress, 1);
                continue;
            }

            const target = item.currency === 'silver' ? this.silverTargetPos : this.goldTargetPos;
            const targetWorld = rootTransform.convertToWorldSpaceAR(target);
            const targetLocal = worldTransform.convertToNodeSpaceAR(targetWorld);
            const progress = Math.max(0, Math.min(1, (item.age - popDuration) / flightDuration));
            const easedProgress = progress * progress * (3 - 2 * progress);
            item.node.setPosition(
                item.startX + (targetLocal.x - item.startX) * easedProgress,
                item.startY + 26 + (targetLocal.y - item.startY - 26) * easedProgress,
                0
            );
            const scale = 1.2 - 0.35 * progress;
            item.node.setScale(scale, scale, 1);
            if (progress < 1) continue;

            this.pendingFlyingCurrencies.splice(i, 1);
            this.applyCurrencyGain(item.currency, item.amount);
            item.node.destroy();
        }
    }

    private applyCurrencyGain(currency: 'silver' | 'gold', amount: number) {
        if (currency === 'silver') {
            this.silver += amount;
            this.pulseNode(this.silverValueLabel?.node);
            this.pulseNode(this.silverIconNode);
        } else {
            this.save.gold += amount;
            this.savePersistentData();
            this.pulseNode(this.goldValueLabel?.node);
            this.pulseNode(this.goldIconNode);
        }
        this.playSfx('sfx_coin_collect', { cooldown: 0.06, volume: 0.6 });
        this.refreshCurrencyUI(currency);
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
            this.updateHeroAnimSprite(dt);
        }
        for (const soldier of this.soldiers) {
            if (soldier.body?.isValid) {
                this.updateUnitAnim(soldier.body, soldier.anim, dt, 1, 1);
                this.updateSoldierAnimSprite(soldier, dt);
            }
        }
        for (const enemy of this.enemies) {
            if (enemy.body?.isValid) {
                this.updateUnitAnim(enemy.body, enemy.anim, dt, enemy.displayScale, enemy.displayScale);
                this.updateEnemyAnimSprite(enemy, dt);
            }
        }
    }

    private updateHeroAnimSprite(dt: number) {
        const hero = this.hero;
        if (!hero?.body?.isValid) return;
        const spriteNode = hero.body.getChildByName('HeroSprite');
        const sprite = spriteNode?.getComponent(Sprite);
        if (!sprite || !spriteNode.active) return;

        let targetFrame: SpriteFrame | null = null;
        if (hero.reviveTimer > 0) {
            hero.animFrameTimer = 0;
            hero.animFrameIndex = 0;
            targetFrame = this.getHeroFrame();
        } else if (hero.anim.attackTimer > 0) {
            hero.animFrameTimer = 0;
            hero.animFrameIndex = 0;
            let frames: SpriteFrame[] = [];
            if (hero.anim.attackStyle === 'punch') {
                frames = this.resolveAnimFrames(this.heroPunchFrames, 'hero_punch');
            } else if (hero.anim.attackStyle === 'shotgun') {
                frames = this.resolveAnimFrames(this.heroShootFrames, 'hero_shoot');
            } else if (hero.anim.attackStyle === 'blade') {
                frames = hero.bladeSlashHorizontal
                    ? this.resolveAnimFrames(this.heroBladeSlashHFrames, 'hero_blade_slash_h')
                    : this.resolveAnimFrames(this.heroBladeSlashVFrames, 'hero_blade_slash_v');
            } else if (hero.anim.attackStyle === 'bladeWave') {
                const hFrames = this.resolveAnimFrames(this.heroBladeSlashHFrames, 'hero_blade_slash_h');
                frames = hFrames.length > 0
                    ? hFrames
                    : this.resolveAnimFrames(this.heroBladeSlashVFrames, 'hero_blade_slash_v');
            }
            if (frames.length > 0) {
                const progress = 1 - hero.anim.attackTimer / Math.max(0.001, hero.anim.attackDuration);
                const idx = Math.max(0, Math.min(frames.length - 1, Math.floor(progress * frames.length)));
                targetFrame = frames[idx];
            } else {
                targetFrame = this.getHeroFrame();
            }
        } else if (hero.anim.isMoving) {
            const frames = this.weapon === 'blade'
                ? this.resolveAnimFrames(this.heroBladeWalkFrames, 'hero_blade_walk')
                : this.resolveAnimFrames(this.heroWalkFrames, 'hero_walk');
            if (frames.length > 0) {
                hero.animFrameTimer += dt;
                const frameStep = 0.13;
                if (hero.animFrameTimer >= frameStep) {
                    const steps = Math.floor(hero.animFrameTimer / frameStep);
                    hero.animFrameTimer %= frameStep;
                    hero.animFrameIndex = (hero.animFrameIndex + steps) % frames.length;
                }
                targetFrame = frames[hero.animFrameIndex % frames.length];
            } else {
                hero.animFrameTimer = 0;
                hero.animFrameIndex = 0;
                targetFrame = this.getHeroFrame();
            }
        } else {
            hero.animFrameTimer = 0;
            hero.animFrameIndex = 0;
            targetFrame = this.getHeroFrame();
        }

        if (targetFrame) {
            const cleanFrame = this.getCleanUnitFrame(targetFrame);
            if (sprite.spriteFrame !== cleanFrame) {
                sprite.spriteFrame = cleanFrame;
            }
        }
        const displayScale = this.UNIT_DISPLAY_SCALES[this.weapon === 'blade' ? 'heroBlade' : 'hero'];
        if (Math.abs(spriteNode.scale.x - displayScale) > 0.001) {
            spriteNode.setScale(displayScale, displayScale, 1);
        }
    }

    private updateSoldierAnimSprite(soldier: SoldierData, dt: number) {
        if (!soldier?.body?.isValid) return;
        const spriteNode = soldier.body.getChildByName('SoldierSprite');
        const sprite = spriteNode?.getComponent(Sprite);
        if (!sprite || !spriteNode.active) return;

        let targetFrame: SpriteFrame | null = null;
        if (soldier.anim.attackTimer > 0) {
            soldier.animFrameTimer = 0;
            soldier.animFrameIndex = 0;
            let frames: SpriteFrame[] = [];
            switch (soldier.type) {
                case 'infantry':
                    frames = this.resolveAnimFrames(this.infantryAttackFrames, 'infantry_attack');
                    break;
                case 'archer':
                    frames = this.resolveAnimFrames(this.archerShootFrames, 'archer_shoot');
                    break;
                case 'spearman':
                    frames = this.resolveAnimFrames(this.pikemanThrustFrames, 'pikeman_thrust');
                    break;
                case 'heavy':
                    frames = this.resolveAnimFrames(this.heavyInfantryAttackFrames, 'heavy_infantry_attack');
                    break;
                case 'healer':
                    frames = this.resolveAnimFrames(this.healingMageCastFrames, 'healing_mage_cast');
                    break;
                case 'knight':
                    frames = this.resolveAnimFrames(this.roundTableKnightAttackFrames, 'round_table_knight_attack');
                    break;
            }
            if (frames.length > 0) {
                const progress = 1 - soldier.anim.attackTimer / Math.max(0.001, soldier.anim.attackDuration);
                const idx = Math.max(0, Math.min(frames.length - 1, Math.floor(progress * frames.length)));
                targetFrame = frames[idx];
            } else {
                targetFrame = this.getSoldierFrame(soldier.type);
            }
        } else if (soldier.anim.isMoving) {
            let frames: SpriteFrame[] = [];
            switch (soldier.type) {
                case 'infantry':
                    frames = this.resolveAnimFrames(this.infantryWalkFrames, 'infantry_walk');
                    break;
                case 'archer':
                    frames = this.resolveAnimFrames(this.archerWalkFrames, 'archer_walk');
                    break;
                case 'spearman':
                    frames = this.resolveAnimFrames(this.pikemanWalkFrames, 'pikeman_walk');
                    break;
                case 'heavy':
                    frames = this.resolveAnimFrames(this.heavyInfantryWalkFrames, 'heavy_infantry_walk');
                    break;
                case 'healer':
                    frames = this.resolveAnimFrames(this.healingMageWalkFrames, 'healing_mage_walk');
                    break;
                case 'knight':
                    frames = this.resolveAnimFrames(this.roundTableKnightWalkFrames, 'round_table_knight_walk');
                    break;
            }
            if (frames.length > 0) {
                soldier.animFrameTimer += dt;
                const frameStep = soldier.type === 'heavy' ? 0.16 : 0.14;
                if (soldier.animFrameTimer >= frameStep) {
                    const steps = Math.floor(soldier.animFrameTimer / frameStep);
                    soldier.animFrameTimer %= frameStep;
                    soldier.animFrameIndex = (soldier.animFrameIndex + steps) % frames.length;
                }
                targetFrame = frames[soldier.animFrameIndex % frames.length];
            } else {
                soldier.animFrameTimer = 0;
                soldier.animFrameIndex = 0;
                targetFrame = this.getSoldierFrame(soldier.type);
            }
        } else {
            soldier.animFrameTimer = 0;
            soldier.animFrameIndex = 0;
            targetFrame = this.getSoldierFrame(soldier.type);
        }

        if (targetFrame) {
            const cleanFrame = this.getCleanUnitFrame(targetFrame);
            if (sprite.spriteFrame !== cleanFrame) {
                sprite.spriteFrame = cleanFrame;
            }
        }
        const displayScale = this.UNIT_DISPLAY_SCALES[soldier.type];
        if (Math.abs(spriteNode.scale.x - displayScale) > 0.001 || Math.abs(spriteNode.scale.y - displayScale) > 0.001) {
            spriteNode.setScale(displayScale, displayScale, 1);
        }
    }

    private updateEnemyAnimSprite(enemy: EnemyData, dt: number) {
        if (!enemy?.body?.isValid) return;
        const sprite = enemy.body.getComponent(Sprite);
        if (!sprite) return;

        const prefix = this.getEnemyAnimPrefix(enemy.type);
        let targetFrame: SpriteFrame | null = null;

        if (enemy.anim.attackTimer > 0) {
            enemy.animFrameTimer = 0;
            enemy.animFrameIndex = 0;
            const attackKey = enemy.type === 'archer' ? `${prefix}_shoot` : `${prefix}_attack`;
            const frames = this.resolveAnimFrames(undefined, attackKey);
            if (frames.length > 0) {
                const progress = 1 - enemy.anim.attackTimer / Math.max(0.001, enemy.anim.attackDuration);
                const idx = Math.max(0, Math.min(frames.length - 1, Math.floor(progress * frames.length)));
                targetFrame = frames[idx];
            } else {
                targetFrame = this.getEnemyFrame(enemy.type, enemy.elite);
            }
        } else if (enemy.anim.isMoving) {
            const frames = this.resolveAnimFrames(undefined, `${prefix}_walk`);
            if (frames.length > 0) {
                enemy.animFrameTimer += dt;
                const frameStep = enemy.type === 'swordShield' || enemy.type === 'flail' ? 0.16 : 0.14;
                if (enemy.animFrameTimer >= frameStep) {
                    const steps = Math.floor(enemy.animFrameTimer / frameStep);
                    enemy.animFrameTimer %= frameStep;
                    enemy.animFrameIndex = (enemy.animFrameIndex + steps) % frames.length;
                }
                targetFrame = frames[enemy.animFrameIndex % frames.length];
            } else {
                enemy.animFrameTimer = 0;
                enemy.animFrameIndex = 0;
                targetFrame = this.getEnemyFrame(enemy.type, enemy.elite);
            }
        } else {
            enemy.animFrameTimer = 0;
            enemy.animFrameIndex = 0;
            targetFrame = this.getEnemyFrame(enemy.type, enemy.elite);
        }

        if (targetFrame) {
            const cleanFrame = this.getCleanUnitFrame(targetFrame);
            if (sprite.spriteFrame !== cleanFrame) {
                sprite.spriteFrame = cleanFrame;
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

        const node = this.acquirePooledNode(
            this.footDustPool,
            this.world,
            'FootDust',
            unitNode.position.x + (Math.random() - 0.5) * 8,
            unitNode.position.y + anim.dustOffsetY
        );
        const graphics = node.getComponent(Graphics) || node.addComponent(Graphics);
        graphics.clear();
        graphics.fillColor = new Color(178, 153, 121, 105);
        graphics.circle(0, 0, 2 + Math.random() * 1.5);
        graphics.fill();
        const opacity = node.getComponent(UIOpacity) || node.addComponent(UIOpacity);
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
                this.recyclePooledNode(particle.node, this.footDustPool);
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

        const showHitFlash = anim.hitTimer > 0 && !this.save.reduceScreenShakeAndFlash;
        if (anim.flashNode?.isValid) {
            anim.flashNode.active = showHitFlash;
        }
        const sprite = body.getComponent(Sprite);
        if (sprite) {
            sprite.color = showHitFlash ? new Color(255, 205, 190, 255) : Color.WHITE;
        }

        body.setPosition(atkX + hitX, atkY + hitY, 0);
        body.angle = walkAngle + atkAngle + hitAngle;
        body.setScale(baseScaleX * atkSx * hitSx, baseScaleY * atkSy * hitSy, 1);
        const unitNode = body.parent;
        if (unitNode) this.updateFootDust(unitNode, anim, dt, inAction);
    }

    private triggerScreenShake(trauma = 0.4) {
        if (!Number.isFinite(trauma)) return;
        this.shakeTrauma = Math.min(1, this.shakeTrauma + Math.max(0, Math.min(1, trauma)));
    }

    private updateScreenShake(realDt: number) {
        if (!this.world?.isValid) return;
        if (this.shakeTrauma <= 0 || !Number.isFinite(realDt) || realDt <= 0) {
            if (this.shakeTrauma <= 0) {
                this.shakeOffsetX = 0;
                this.shakeOffsetY = 0;
                this.world.setPosition(this.cameraX, 0, 0);
            }
            return;
        }

        this.shakeTrauma = Math.max(0, this.shakeTrauma - this.SCREEN_SHAKE_TRAUMA_DECAY * realDt);
        if (this.shakeTrauma === 0) {
            this.shakeTime = 0;
            this.shakeOffsetX = 0;
            this.shakeOffsetY = 0;
            this.world.setPosition(this.cameraX, 0, 0);
            return;
        }

        this.shakeTime += realDt;
        const strength = this.save.reduceScreenShakeAndFlash ? 0.35 : 1;
        const amplitude = this.shakeTrauma * this.shakeTrauma * this.SCREEN_SHAKE_MAX_OFFSET * strength;
        const waveX = (Math.sin(this.shakeTime * 17) + Math.sin(this.shakeTime * 23) * 0.5) / 1.5;
        const waveY = (Math.sin(this.shakeTime * 19) + Math.sin(this.shakeTime * 29) * 0.5) / 1.5;
        this.shakeOffsetX = amplitude * waveX;
        this.shakeOffsetY = amplitude * waveY;
        const minCameraX = DESIGN_SCREEN_WIDTH / 2 - BATTLEFIELD_RIGHT;
        const maxCameraX = -DESIGN_SCREEN_WIDTH / 2 - BATTLEFIELD_LEFT;
        const clampedX = Math.max(minCameraX, Math.min(maxCameraX, this.cameraX + this.shakeOffsetX));
        this.world.setPosition(clampedX, this.shakeOffsetY, 0);
    }

    private updateBattleCamera(dt: number) {
        if (!this.world?.isValid || !this.hero?.node?.isValid) return;
        const minCameraX = DESIGN_SCREEN_WIDTH / 2 - BATTLEFIELD_RIGHT;
        const maxCameraX = -DESIGN_SCREEN_WIDTH / 2 - BATTLEFIELD_LEFT;
        const targetX = Math.max(minCameraX, Math.min(maxCameraX, -this.hero.x));
        const follow = 1 - Math.exp(-24 * Math.max(0, dt));
        this.cameraX = Math.max(
            minCameraX,
            Math.min(maxCameraX, this.cameraX + (targetX - this.cameraX) * follow)
        );
        const clampedX = Math.max(minCameraX, Math.min(maxCameraX, this.cameraX + this.shakeOffsetX));
        this.world.setPosition(clampedX, this.shakeOffsetY, 0);
    }

    private refreshBattleLineUI() {
        if (!this.battleLineBar?.isValid) return;
        const graphics = this.battleLineBar.getComponent(Graphics) || this.battleLineBar.addComponent(Graphics);
        graphics.clear();
        // 深色半透明底板，确保战线与两侧文字在深色城堡上清晰可读
        graphics.fillColor = new Color(26, 22, 20, 225);
        graphics.roundRect(-124, -24, 248, 48, 8);
        graphics.fill();
        graphics.strokeColor = new Color(200, 157, 84, 170);
        graphics.lineWidth = 1.2;
        graphics.roundRect(-124, -24, 248, 48, 8);
        graphics.stroke();

        graphics.fillColor = THEME.OUTLINE_DARK;
        graphics.roundRect(-94, -4, 188, 8, 4);
        graphics.fill();
        graphics.fillColor = new Color(90, 75, 58, 255);
        graphics.roundRect(-91, -2, 182, 4, 2);
        graphics.fill();
        graphics.strokeColor = THEME.BORDER_GOLD;
        graphics.lineWidth = 1;
        graphics.roundRect(-94, -4, 188, 8, 4);
        graphics.stroke();

        graphics.fillColor = THEME.HIGHLIGHT_GOLD;
        graphics.circle(-91, 0, 4);
        graphics.fill();
        graphics.fillColor = THEME.ENEMY_RED;
        graphics.circle(91, 0, 4);
        graphics.fill();

        const heroProgress = Math.max(
            0,
            Math.min(1, (this.hero.x - BATTLEFIELD_LEFT) / BATTLEFIELD_WIDTH)
        );
        const heroMarkerX = -91 + heroProgress * 182;
        graphics.fillColor = THEME.HIGHLIGHT_GOLD;
        graphics.moveTo(heroMarkerX, 8);
        graphics.lineTo(heroMarkerX - 4, 2);
        graphics.lineTo(heroMarkerX + 4, 2);
        graphics.close();
        graphics.fill();

        if (this.enemies.length > 0) {
            const frontlineX = Math.min(...this.enemies.map(enemy => enemy.x));
            const frontlineProgress = Math.max(
                0,
                Math.min(1, (frontlineX - BATTLEFIELD_LEFT) / BATTLEFIELD_WIDTH)
            );
            const markerX = -91 + frontlineProgress * 182;
            graphics.fillColor = THEME.ENEMY_RED;
            graphics.roundRect(markerX - 2, -8, 4, 16, 2);
            graphics.fill();
        }
    }

    private updateGateAttackAlert(dt: number) {
        if (!this.gateAttackAlertLabel?.isValid) return;
        this.gateAttackAlertTimer = Math.max(0, this.gateAttackAlertTimer - dt);
        this.gateAttackAlertLabel.node.active =
            this.gateAttackAlertTimer > 0 && Math.floor(this.gateAttackAlertTimer * 8) % 2 === 0;
    }

    private signalOffscreenGateAttack() {
        const gateRightOnScreen = this.GATE_X + this.cameraX + 50;
        if (gateRightOnScreen < -DESIGN_SCREEN_WIDTH / 2) {
            this.gateAttackAlertTimer = 2.4;
        }
    }

    private updateBufferBars(dt: number) {
        const decay = 48 * dt;
        if (this.hero) {
            const previousBufferHp = this.hero.bufferHp;
            if (this.hero.bufferHp > this.hero.hp) {
                this.hero.bufferHp = Math.max(this.hero.hp, this.hero.bufferHp - decay);
            } else {
                this.hero.bufferHp = this.hero.hp;
            }
            if (this.hero.bufferHp !== previousBufferHp) this.drawHeroHp();
        }
        const previousGateBufferHp = this.gateBufferHp;
        if (this.gateBufferHp > this.gateHp) {
            this.gateBufferHp = Math.max(this.gateHp, this.gateBufferHp - decay * 0.8);
        } else {
            this.gateBufferHp = this.gateHp;
        }
        if (this.gateBufferHp !== previousGateBufferHp) this.drawGateBar();
        for (const enemy of this.enemies) {
            const previousBufferHp = enemy.bufferHp;
            if (enemy.bufferHp > enemy.hp) {
                enemy.bufferHp = Math.max(enemy.hp, enemy.bufferHp - decay * 1.4);
            } else {
                enemy.bufferHp = enemy.hp;
            }
            const status = enemy.burnTimer > 0 ? 'burning' : enemy.slowTimer > 0 ? 'slowed' : 'normal';
            if (enemy.bufferHp !== previousBufferHp || this.enemyBarStatuses.get(enemy) !== status) {
                this.drawEnemyBar(enemy);
            }
        }
        for (const soldier of this.soldiers) {
            const previousBufferHp = soldier.bufferHp;
            if (soldier.bufferHp > soldier.hp) {
                soldier.bufferHp = Math.max(soldier.hp, soldier.bufferHp - decay);
            } else {
                soldier.bufferHp = soldier.hp;
            }
            if (soldier.bufferHp !== previousBufferHp) {
                this.drawBufferedBar(soldier.bar, 36, 6, soldier.hp, soldier.bufferHp, soldier.maxHp, THEME.ALLY_GREEN, THEME.BORDER_GOLD);
            }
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
        this.refreshCurrencyUI();
        this.refreshStageProgressUI();
        this.drawGateBar();
        this.refreshSkillCooldowns();
        this.refreshWeaponUI();
    }

    private refreshCurrencyUI(currency?: 'silver' | 'gold') {
        if (!currency || currency === 'silver') {
            if (this.silverValueLabel?.isValid) this.silverValueLabel.string = `银锭: ${this.silver}`;
            this.refreshHeroUpgradeUI();
            this.refreshSoldierButtons();
        }
        if (!currency || currency === 'gold') {
            if (this.goldValueLabel?.isValid) this.goldValueLabel.string = `金币: ${this.save.gold}`;
            this.refreshMainMenuUI();
        }
    }

    private refreshHeroUpgradeUI() {
        if (!this.upgradeLabel || !this.hero) return;
        if (this.hero.level < 5) {
            const cost = this.HERO_UPGRADE_COSTS[this.hero.level - 1];
            this.upgradeLabel.string = `英雄升级 Lv.${this.hero.level} → ${this.hero.level + 1} (${cost}银)`;
            this.setButtonState(this.upgradeButton, this.silver >= cost ? 'available' : 'disabled');
        } else {
            this.upgradeLabel.string = '英雄已满级';
            this.setButtonState(this.upgradeButton, 'selected');
        }
    }

    private refreshWeaponUI() {
        if (this.weaponIconNode) this.drawWeaponStateIcon(this.weaponIconNode, this.weapon);
        this.refreshWeaponStatusUI();
    }

    private refreshWeaponStatusUI() {
        if (!this.weaponLabel) return;
        const weaponName = this.weapon === 'blade' ? '烈焰大刀' : '散弹枪';
        const stance = this.weapon === 'blade'
            ? this.heroCombatStance === 'melee' ? '近战斩击' : '远程刀波'
            : this.heroCombatStance === 'melee' ? '拳头近战' : '散弹远程';
        const weaponAction = this.save.bladeUnlocked ? '点击切换武器' : '营地解锁大刀后可切换';
        this.weaponLabel.string = `${weaponName} · ${stance}\n${weaponAction}`;
        this.setButtonState(this.weaponButton, this.save.bladeUnlocked ? 'available' : 'disabled');
    }

    private refreshSkillCooldowns(skills?: ReadonlySet<SkillType>) {
        for (let i = 0; i < this.skillLabels.length; i++) {
            const skill = this.skillLoadout[i];
            if (skills && (!skill || !skills.has(skill))) continue;
            const btn = this.skillButtons[i];
            const cdBar = this.skillCooldownBars[i];
            if (!skill) {
                this.skillLabels[i].string = `${i + 1}. 营地装配技能`;
                if (this.skillIconNodes[i]) this.drawEmptySkillIcon(this.skillIconNodes[i], 38, true);
                if (cdBar) {
                    const cg = cdBar.getComponent(Graphics);
                    if (cg) cg.clear();
                }
                this.setButtonState(btn, 'normal');
                continue;
            }
            const cooldown = this.skillCooldowns[skill];
            const maxCd = this.getSkillCooldown(skill);
            this.skillLabels[i].string = `${i + 1}. ${this.SKILL_NAMES[skill]}  ${cooldown > 0 ? `${cooldown.toFixed(1)}s` : '就绪'}`;
            if (!skills && this.skillIconNodes[i]) this.drawSkillIcon(this.skillIconNodes[i], skill, 38);
            if (cdBar) {
                const ratio = maxCd > 0 ? Math.max(0, 1 - cooldown / maxCd) : 1;
                this.drawBufferedBar(cdBar, 190, 8, ratio, ratio, 1, cooldown > 0 ? THEME.SILVER_BLUE : THEME.ALLY_GREEN, THEME.BORDER_GOLD);
            }
            this.setButtonState(btn, cooldown > 0 ? 'disabled' : 'available');
        }
    }

    private refreshSoldierButtons() {
        for (const type of Object.keys(this.soldierButtonLabels) as SoldierType[]) {
            const label = this.soldierButtonLabels[type];
            const costLabel = this.soldierCostLabels[type];
            const btn = this.soldierButtons[type];
            if (!label) continue;
            const config = this.SOLDIER_CONFIG[type];
            const unlocked = this.isSoldierUnlocked(type);
            if (unlocked) {
                const cost = this.getSoldierSummonCost(type);
                label.string = config.name;
                this.setLabelColor(label, THEME.TEXT_WARM_WHITE);
                if (costLabel) {
                    costLabel.string = `${cost} 银`;
                    this.setLabelColor(costLabel, this.silver >= cost ? THEME.SILVER_BLUE : THEME.ENEMY_RED);
                }
                this.setButtonState(btn, this.silver >= cost ? 'available' : 'disabled');
            } else {
                label.string = `${config.name}(未解锁)`;
                this.setLabelColor(label, THEME.TEXT_WARM_GRAY);
                if (costLabel) {
                    costLabel.string = `通${this.SOLDIER_UNLOCK_STAGE[type]}关`;
                    this.setLabelColor(costLabel, THEME.TEXT_WARM_GRAY);
                }
                this.setButtonState(btn, 'disabled');
            }
        }
    }

    private refreshStageProgressUI() {
        if (!this.infoLabel?.isValid || !this.progressBar?.isValid) return;
        const stageTitle = this.endlessMode
            ? `极限模式 · 第 ${this.wave} 波`
            : `第 ${this.currentStage} 关 ${this.STAGE_NAMES[this.currentStage - 1]} · 波 ${this.wave}/${this.wavesPerStage()}`;
        this.infoLabel.string = stageTitle;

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
    }

    private showMessage(text: string, color: Color) {
        if (!this.alertLabel?.isValid || !this.alertToastNode?.isValid || !this.alertToastBg || !this.alertToastOpacity) return;
        this.alertToastNode.active = true;
        const width = Math.max(220, Math.min(620, text.length * 22 + 56));
        const height = 44;
        this.alertToastBg.clear();
        this.alertToastBg.fillColor = new Color(26, 22, 20, 225);
        this.alertToastBg.roundRect(-width / 2, -height / 2, width, height, 22);
        this.alertToastBg.fill();
        this.alertToastBg.strokeColor = THEME.BORDER_GOLD;
        this.alertToastBg.lineWidth = 1.6;
        this.alertToastBg.roundRect(-width / 2, -height / 2, width, height, 22);
        this.alertToastBg.stroke();

        this.alertLabel.string = text;
        this.alertLabel.color = color;
        Tween.stopAllByTarget(this.alertToastOpacity);
        Tween.stopAllByTarget(this.alertToastNode);
        this.alertToastOpacity.opacity = 255;
        this.alertToastNode.setScale(0.94, 0.94, 1);
        tween(this.alertToastNode)
            .to(0.12, { scale: new Vec3(1, 1, 1) })
            .start();
        tween(this.alertToastOpacity)
            .delay(1.05)
            .to(0.25, { opacity: 0 })
            .call(() => {
                if (this.alertToastNode?.isValid) this.alertToastNode.active = false;
                if (this.alertLabel?.isValid) this.alertLabel.string = '';
            })
            .start();
    }

    private showRewardedAdNotice(text: string, color: Color) {
        if (!this.gameRoot?.isValid) {
            console.info(text);
            return;
        }
        if (!this.adToastNode?.isValid) {
            const toast = this.createNode(this.gameRoot, 'RewardedAdToast', 0, 290);
            toast.addComponent(UITransform).setContentSize(620, 56);
            this.adToastBg = toast.addComponent(Graphics);
            this.adToastOpacity = toast.addComponent(UIOpacity);
            this.adToastOpacity.opacity = 0;
            this.adToastLabel = this.createLabel(toast, '', 0, 0, 18, THEME.GOLD_AMBER, 2);
            this.adToastLabel.node.getComponent(UITransform)!.setContentSize(580, 40);
            this.adToastLabel.enableWrapText = false;
            this.adToastNode = toast;
            this.setLayerRecursively(toast);
        }

        const toast = this.adToastNode;
        const bg = this.adToastBg!;
        const label = this.adToastLabel!;
        const opacityComp = this.adToastOpacity!;

        toast.active = true;
        toast.setSiblingIndex(this.gameRoot.children.length - 1);

        const width = Math.max(260, Math.min(620, text.length * 20 + 64));
        const height = 54;
        bg.clear();
        bg.fillColor = new Color(26, 22, 20, 240);
        bg.roundRect(-width / 2, -height / 2, width, height, 14);
        bg.fill();
        bg.strokeColor = THEME.HIGHLIGHT_GOLD;
        bg.lineWidth = 2;
        bg.roundRect(-width / 2, -height / 2, width, height, 14);
        bg.stroke();

        label.string = text;
        label.color = color;

        Tween.stopAllByTarget(toast);
        Tween.stopAllByTarget(opacityComp);
        toast.setScale(0.9, 0.9, 1);
        opacityComp.opacity = 0;

        tween(toast)
            .to(0.14, { scale: new Vec3(1, 1, 1) })
            .start();
        tween(opacityComp)
            .to(0.14, { opacity: 255 })
            .delay(1.35)
            .to(0.32, { opacity: 0 })
            .call(() => {
                if (this.adToastNode?.isValid) this.adToastNode.active = false;
            })
            .start();
    }

    private endGame() {
        if (this.isGameOver) return;
        this.flushPendingCurrencies();
        this.isGameOver = true;
        this.isVictoryResult = false;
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
        if (this.resultDoubleRewardButton) {
            this.resultDoubleRewardButton.node.active = false;
            this.updateDoubleRewardButtonPulse(false);
        }
        if (this.resultReviveButton) this.resultReviveButton.node.active = !this.reviveAdUsed;
        this.setResultOverlayVisible(true);
        this.refreshCurrencyUI();
        this.setBgm(null);
        if (this.defeatClip) this.playStinger(this.defeatClip);
        else this.sound.playGameOver();
    }

    private reviveAfterRewardedAd() {
        if (this.isVictoryResult || !this.isGameOver || this.reviveAdUsed || !this.resultNode.active) return;
        this.showRewardedVideoAd('城门复活', () => {
            if (this.isVictoryResult || !this.isGameOver || this.reviveAdUsed || !this.resultNode.active) return;
            this.reviveAdUsed = true;
            this.gateHp = this.gateMaxHp;
            this.gateBufferHp = this.gateMaxHp;
            this.drawGateBar();

            const retreatX = this.GATE_X + 180;
            const approachingEnemies = this.enemies
                .filter((enemy) => enemy.x < retreatX)
                .sort((a, b) => a.x - b.x);
            approachingEnemies.forEach((enemy, index) => {
                enemy.x = retreatX + 64 + index * 42;
                enemy.node.setPosition(enemy.x, enemy.node.position.y);
            });

            this.isGameOver = false;
            this.setResultOverlayVisible(false);
            if (this.resultReviveButton) this.resultReviveButton.node.active = false;
            this.setBgm(this.battleBgmClip);
            this.showRewardedAdNotice('城门已修复，继续当前波次！', THEME.ALLY_GREEN);
        });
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

    private drawEmptySkillIcon(node: Node, size = 44, locked = false) {
        const cacheKey = `VectorSkill:${locked ? 'locked' : 'empty'}:${size}`;
        if (node.name === cacheKey) return;
        node.name = cacheKey;
        const spriteNode = node.getChildByName('SkillSprite');
        if (spriteNode) spriteNode.active = false;
        this.drawIconFrame(node, locked ? new Color(108, 121, 129) : new Color(131, 150, 165));
        node.setScale(size / 44, size / 44, 1);
        const g = node.getComponent(Graphics)!;
        if (locked) {
            g.strokeColor = new Color(169, 180, 185);
            g.lineWidth = 2.2;
            g.moveTo(-5, 1);
            g.lineTo(-5, 7);
            g.lineTo(5, 7);
            g.lineTo(5, 1);
            g.stroke();
            g.fillColor = new Color(157, 169, 174);
            g.roundRect(-8, -10, 16, 12, 2);
            g.fill();
            g.fillColor = new Color(76, 84, 88);
            g.circle(0, -5, 1.6);
            g.fill();
            return;
        }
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

    private createPanel(
        parent: Node,
        name: string,
        x: number,
        y: number,
        width: number,
        height: number,
        primary = true,
        epicBorder = false,
        customSprite?: SpriteFrame | null
    ): Node {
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
        if (customSprite) {
            shadow.active = false;
            this.ensureSlicedSpriteFrame(customSprite);
            const sp = body.addComponent(Sprite);
            sp.type = Sprite.Type.SLICED;
            sp.sizeMode = Sprite.SizeMode.CUSTOM;
            sp.spriteFrame = customSprite;
            sp.color = Color.WHITE;
            return node;
        }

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
        accentColor?: Color,
        minWidth = 84,
        variant: UIButtonVariant = 'default',
        customSprite?: SpriteFrame | null,
        autoSpriteKey?: 'btn_battle_card' | 'btn_square_icon'
    ): UIButtonHandle {
        const w = Math.max(minWidth, width);
        const h = Math.max(56, height);
        const node = this.createNode(parent, name, x, y);
        node.addComponent(UITransform).setContentSize(w, h);

        const frameName = customSprite?.name ?? '';
        const inset = autoSpriteKey === 'btn_square_icon'
            ? { x: 14, y: 14 }
            : customSprite === this.btnPrimaryGoldSprite || frameName === 'btnPrimaryGoldSprite'
                ? { x: 28, y: 24 }
                : customSprite === this.btnSecondarySlateSprite || frameName === 'btnSecondarySlateSprite'
                    ? { x: 22, y: 18 }
                    : autoSpriteKey === 'btn_battle_card' || frameName === 'btn_battle_card'
                        ? { x: 18, y: 14 }
                        : { x: 14, y: 10 };
        (node as any).__labelSafeSize = { width: Math.max(1, w - inset.x * 2), height: Math.max(1, h - inset.y * 2) };

        const autoFallbackSprite = !customSprite && !autoSpriteKey
            ? (variant === 'primaryGold'
                ? this.btnPrimaryGoldSprite
                : variant === 'secondarySlate'
                    ? this.btnSecondarySlateSprite
                    : null)
            : null;
        const resolvedSprite = customSprite
            ? this.ensureSlicedSpriteFrame(customSprite)
            : (autoSpriteKey ? this.resolveUiFrame(autoSpriteKey) : this.ensureSlicedSpriteFrame(autoFallbackSprite));

        const shadowLayer = this.createNode(node, 'ShadowLayer', 0, -4);
        shadowLayer.addComponent(UITransform).setContentSize(w, h);
        const sg = shadowLayer.addComponent(Graphics);
        sg.fillColor = THEME.DROP_SHADOW;
        sg.roundRect(-w / 2, -h / 2, w, h, 10);
        sg.fill();
        if (resolvedSprite) {
            shadowLayer.active = false;
        }

        const bodyLayer = this.createNode(node, 'BodyLayer', 0, 0);
        bodyLayer.addComponent(UITransform).setContentSize(w, h);
        if (resolvedSprite) {
            const sp = bodyLayer.addComponent(Sprite);
            sp.type = Sprite.Type.SLICED;
            sp.sizeMode = Sprite.SizeMode.CUSTOM;
            sp.spriteFrame = resolvedSprite;
            sp.color = Color.WHITE;
        } else {
            bodyLayer.addComponent(Graphics);
        }

        const highlightLayer = this.createNode(node, 'HighlightLayer', 0, 0);
        highlightLayer.addComponent(UITransform).setContentSize(w, h);
        if (resolvedSprite) {
            highlightLayer.active = false;
        } else {
            const hg = highlightLayer.addComponent(Graphics);
            hg.strokeColor = THEME.INNER_HIGHLIGHT;
            hg.lineWidth = 1;
            hg.moveTo(-w / 2 + 10, h / 2 - 2);
            hg.lineTo(w / 2 - 10, h / 2 - 2);
            hg.stroke();
        }

        const btn = node.addComponent(Button);
        btn.target = node;
        btn.transition = Button.Transition.SCALE;
        btn.zoomScale = 0.92;
        btn.duration = 0.08;
        node.on(Button.EventType.CLICK, () => {
            if (!btn.interactable) return;
            this.sound.unlock();
            this.handleAudioUserInteraction();
            this.playSfx('sfx_ui_click', { cooldown: 0.05, volume: 0.65 });
            onClick();
        });

        const handle: UIButtonHandle = {
            node,
            button: btn,
            bodyLayer,
            highlightLayer,
            shadowLayer,
            width: w,
            height: h,
            accentColor,
            variant,
            spriteFrame: resolvedSprite ?? null,
            autoSpriteKey
        };
        if (autoSpriteKey && !resolvedSprite) {
            if (this.styledButtonHandles.length > 64) {
                this.styledButtonHandles = this.styledButtonHandles.filter(
                    (entry) => entry.node && entry.node.isValid && entry.autoSpriteKey && !entry.spriteFrame
                );
            }
            this.styledButtonHandles.push(handle);
        }
        this.setButtonState(handle, 'normal');
        return handle;
    }

    private setButtonState(handle: UIButtonHandle | null | undefined, state: ButtonState) {
        if (!handle || !handle.node.isValid) return;
        if (handle.state === state) return;
        handle.state = state;
        const disabled = state === 'disabled';
        handle.button.interactable = !disabled;

        if (handle.spriteFrame) {
            this.ensureSlicedSpriteFrame(handle.spriteFrame);
            if (handle.shadowLayer && handle.shadowLayer.isValid) {
                handle.shadowLayer.active = false;
            }
            if (handle.highlightLayer && handle.highlightLayer.isValid) {
                handle.highlightLayer.active = false;
            }
            const sp = handle.bodyLayer.getComponent(Sprite);
            if (sp) {
                sp.type = Sprite.Type.SLICED;
                sp.sizeMode = Sprite.SizeMode.CUSTOM;
                sp.color = disabled
                    ? THEME.DISABLED_GRAY
                    : state === 'selected'
                        ? new Color(255, 246, 224, 255)
                        : Color.WHITE;
            }
            this.applyDisabledTintRecursively(handle.node, disabled);
            return;
        }

        const g = handle.bodyLayer.getComponent(Graphics) || handle.bodyLayer.addComponent(Graphics);
        g.clear();
        const w = handle.width;
        const h = handle.height;
        const variant = handle.variant ?? 'default';

        if (variant === 'primaryGold' && !disabled) {
            // 高对比亮金 / 翠绿多层质感主按钮
            g.fillColor = new Color(22, 66, 44, 252);
            g.roundRect(-w / 2, -h / 2, w, h, 14);
            g.fill();

            // 上半部翠绿受光高光层
            g.fillColor = new Color(47, 133, 90, 235);
            g.roundRect(-w / 2 + 4, 0, w - 8, h / 2 - 4, 10);
            g.fill();

            // 下半部深绿沉底阴影层
            g.fillColor = new Color(16, 48, 32, 215);
            g.roundRect(-w / 2 + 4, -h / 2 + 4, w - 8, h / 2 - 4, 10);
            g.fill();

            // 内层暖金描边
            g.strokeColor = THEME.BORDER_GOLD;
            g.lineWidth = 1.5;
            g.roundRect(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 10);
            g.stroke();

            // 外层亮金高光边框
            g.strokeColor = THEME.HIGHLIGHT_GOLD;
            g.lineWidth = 3.5;
            g.roundRect(-w / 2, -h / 2, w, h, 14);
            g.stroke();
        } else if (variant === 'secondarySlate' && !disabled) {
            // 暗石金属底板 + 精致暗金细边框（视觉重量低于主按钮）
            g.fillColor = state === 'selected' ? THEME.CARD_SELECTED_BG : new Color(33, 29, 27, 240);
            g.roundRect(-w / 2, -h / 2, w, h, 10);
            g.fill();

            g.fillColor = new Color(14, 11, 10, 95);
            g.roundRect(-w / 2 + 2, -h / 2 + 2, w - 4, Math.max(8, Math.floor(h * 0.34)), 8);
            g.fill();

            g.strokeColor = state === 'selected' ? THEME.HIGHLIGHT_GOLD : THEME.BORDER_GOLD;
            g.lineWidth = state === 'selected' ? 2.5 : 2;
            g.roundRect(-w / 2, -h / 2, w, h, 10);
            g.stroke();
        } else {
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

            // 统一暗金铆钉边角质感，与九宫格按钮风格对齐
            if (w >= 76 && h >= 56) {
                g.fillColor = borderColor;
                const inset = 9;
                for (const [rx, ry] of [
                    [-w / 2 + inset, h / 2 - inset],
                    [w / 2 - inset, h / 2 - inset],
                    [-w / 2 + inset, -h / 2 + inset],
                    [w / 2 - inset, -h / 2 + inset]
                ]) {
                    g.circle(rx, ry, 2.2);
                    g.fill();
                }
            }
        }

        const hg = handle.highlightLayer.getComponent(Graphics);
        if (hg) {
            hg.clear();
            hg.strokeColor = disabled
                ? new Color(119, 119, 119, 70)
                : variant === 'primaryGold'
                    ? new Color(255, 236, 179, 200)
                    : THEME.INNER_HIGHLIGHT;
            hg.lineWidth = variant === 'primaryGold' && !disabled ? 1.5 : 1;
            hg.moveTo(-w / 2 + 12, h / 2 - 2);
            hg.lineTo(w / 2 - 12, h / 2 - 2);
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

    /**
     * 绘制激励视频播放图标徽章（圆角框 + 播放三角形）。
     */
    private drawRewardVideoIcon(parent: Node, x: number, y: number, scale = 1): Node {
        const iconNode = this.createNode(parent, 'RewardVideoIcon', x, y);
        iconNode.setScale(scale, scale, 1);
        const g = iconNode.addComponent(Graphics);
        g.fillColor = new Color(26, 22, 20, 220);
        g.roundRect(-16, -12, 32, 24, 6);
        g.fill();
        g.strokeColor = THEME.HIGHLIGHT_GOLD;
        g.lineWidth = 2;
        g.roundRect(-16, -12, 32, 24, 6);
        g.stroke();
        // 播放三角形
        g.fillColor = THEME.HIGHLIGHT_GOLD;
        g.moveTo(-4, 6);
        g.lineTo(8, 0);
        g.lineTo(-4, -6);
        g.close();
        g.fill();
        return iconNode;
    }

    /**
     * 控制结算双倍领取按钮的轻微呼吸高亮动效。
     */
    private updateDoubleRewardButtonPulse(active: boolean) {
        const node = this.resultDoubleRewardButton?.node;
        if (!node?.isValid) return;
        Tween.stopAllByTarget(node);
        if (!active) {
            node.setScale(1, 1, 1);
            return;
        }
        node.setScale(1, 1, 1);
        tween(node)
            .to(0.65, { scale: new Vec3(1.045, 1.045, 1) })
            .to(0.65, { scale: new Vec3(1, 1, 1) })
            .union()
            .repeatForever()
            .start();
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
        const safeSize = (parent as any).__labelSafeSize as { width: number; height: number } | undefined;
        const lines = text ? text.split('\n') : [''];
        const maxLineLen = lines.reduce((max, line) => Math.max(max, line.length), 0);
        const estimatedWidth = Math.min(660, Math.max(120, Math.ceil(Math.max(4, maxLineLen) * fontSize * 1.18) + 32));
        const estimatedHeight = Math.max(36, lines.length * Math.max(fontSize + 12, 28) + 8);
        tf.setContentSize(
            safeSize?.width ?? Math.max(tf.width, estimatedWidth),
            safeSize?.height ?? estimatedHeight
        );
        const label = node.addComponent(Label);
        label.string = text;
        label.fontSize = fontSize;
        label.lineHeight = Math.max(fontSize + 10, 28);
        label.horizontalAlign = Label.HorizontalAlign.CENTER;
        label.verticalAlign = Label.VerticalAlign.CENTER;
        label.overflow = Label.Overflow.SHRINK;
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
        const previous = this.bufferedBarDrawStates.get(node);
        if (
            previous &&
            previous.width === width &&
            previous.height === height &&
            previous.hp === hp &&
            previous.bufferHp === bufferHp &&
            previous.maxHp === maxHp &&
            previous.fillColor.r === fillColor.r &&
            previous.fillColor.g === fillColor.g &&
            previous.fillColor.b === fillColor.b &&
            previous.fillColor.a === fillColor.a &&
            previous.borderColor.r === borderColor.r &&
            previous.borderColor.g === borderColor.g &&
            previous.borderColor.b === borderColor.b &&
            previous.borderColor.a === borderColor.a
        ) return;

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
        this.bufferedBarDrawStates.set(node, {
            width,
            height,
            hp,
            bufferHp,
            maxHp,
            fillColor: fillColor.clone(),
            borderColor: borderColor.clone()
        });
    }

    private takePooledNode(pool: Node[]): Node | null {
        while (pool.length > 0) {
            const node = pool.pop();
            if (node?.isValid) return node;
        }
        return null;
    }

    private acquirePooledNode(pool: Node[], parent: Node, name: string, x: number, y: number): Node {
        const node = this.takePooledNode(pool);
        if (!node) return this.createNode(parent, name, x, y);
        if (node.parent !== parent) node.setParent(parent);
        node.active = true;
        node.setPosition(x, y, 0);
        node.setScale(1, 1, 1);
        node.angle = 0;
        return node;
    }

    private recyclePooledNode(node: Node, pool: Node[]) {
        if (!node.isValid) return;
        Tween.stopAllByTarget(node);
        const opacity = node.getComponent(UIOpacity);
        if (opacity) {
            Tween.stopAllByTarget(opacity);
            opacity.opacity = 255;
        }
        node.active = false;
        node.setPosition(0, 0, 0);
        node.setScale(1, 1, 1);
        node.angle = 0;
        pool.push(node);
    }

    private getVfxDuration(baseSeconds: number): number {
        return Math.max(0.02, baseSeconds / this.gameSpeed);
    }

    private registerSkillVfxNode(node: Node): Node {
        this.activeSkillVfxNodes.add(node);
        return node;
    }

    private cleanupSkillVfxNode(node: Node) {
        this.activeSkillVfxNodes.delete(node);
        if (!node?.isValid) return;
        Tween.stopAllByTarget(node);
        const opacity = node.getComponent(UIOpacity);
        if (opacity) Tween.stopAllByTarget(opacity);
        node.destroy();
    }

    private clearSkillVfxNodes() {
        for (const node of [...this.activeSkillVfxNodes]) {
            this.cleanupSkillVfxNode(node);
        }
        this.activeSkillVfxNodes.clear();
        if (this.hero?.node?.isValid) this.removeKingHornAura(this.hero.node);
        for (const soldier of this.soldiers) {
            if (soldier.node?.isValid) this.removeKingHornAura(soldier.node);
        }
    }

    private clearEffectPools() {
        this.clearSkillVfxNodes();
        for (const pool of [this.projectilePool, this.damageTextPool, this.footDustPool]) {
            for (const node of pool) {
                if (!node.isValid) continue;
                Tween.stopAllByTarget(node);
                const opacity = node.getComponent(UIOpacity);
                if (opacity) Tween.stopAllByTarget(opacity);
                node.destroy();
            }
            pool.length = 0;
        }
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
