import type { Button, Color, Label, Node, SpriteFrame } from 'cc';

export type WeaponType = 'shotgun' | 'blade';
export type SkillType = 'shotgunBlast' | 'arrowRain' | 'iceRing' | 'kingHorn' | 'firewave' | 'inferno';
export type ProjectileVisual = 'default' | 'shotgunBlast' | 'firewave';
export type SoldierType = 'infantry' | 'archer' | 'spearman' | 'heavy' | 'healer' | 'knight';
export type EnemyType = 'club' | 'archer' | 'spear' | 'swordShield' | 'axe' | 'flail' | 'trident' | 'imp' | 'drum';
export type SkillSlot = 0 | 1;
export type PermanentUpgrade = 'health' | 'attack' | 'weapon' | 'skill';

export type RoguelikeUpgradeType =
    | 'heroPower'
    | 'barracksDiscount'
    | 'soldierFrenzy'
    | 'gateFortitude'
    | 'skillMastery'
    | 'archerVolley'
    | 'infantryThorns';

export type ButtonState = 'normal' | 'available' | 'selected' | 'disabled';

export type ModalType =
    | 'healthNotice'
    | 'pause'
    | 'settings'
    | 'gallery'
    | 'comingSoon'
    | 'sidebarReward'
    | 'camp'
    | 'stageSelect'
    | 'signIn'
    | 'dailyTasks'
    | 'roguelikeUpgrade';

export type AttackAnimStyle =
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

export interface WalkAnimProfile {
    leanAngle: number;
}

export interface UnitAnimState {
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

export interface FootDustParticle {
    node: Node;
    age: number;
    lifetime: number;
    velocityX: number;
    velocityY: number;
    startOpacity: number;
}

export interface BufferedBarDrawState {
    width: number;
    height: number;
    hp: number;
    bufferHp: number;
    maxHp: number;
    fillColor: Color;
    borderColor: Color;
}

export interface MenuButtonBounds {
    top?: number;
    bottom?: number;
    height?: number;
}

export type UIButtonVariant = 'default' | 'primaryGold' | 'secondarySlate';

export interface UIButtonHandle {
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

export interface EnemyConfig {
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

export interface EnemyData {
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

export interface SoldierData {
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

export interface ProjectileData {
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

export interface SilverDropData {
    x: number;
    age: number;
    phase: number;
    amount: number;
    currency: 'silver' | 'gold';
    node: Node;
}

export interface SaveData {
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

export interface DouyinRewardedVideoAd {
    show: () => Promise<void>;
    onClose: (callback: (result?: { isEnded?: boolean }) => void) => void;
    onError: (callback: (error?: { errMsg?: string }) => void) => void;
}

export interface DouyinSidebarApi {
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

export interface HeroData {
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
