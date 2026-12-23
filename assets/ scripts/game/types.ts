import type { Button, Color, Label, Node, SpriteFrame } from 'cc';

export type WeaponType = 'shotgun' | 'blade' | 'hammer';
export type HeroId = 'knight' | 'paladin' | 'ranger' | 'warlord' | 'mage';
export type HeroUnlockType = 'default' | 'gold' | 'signIn' | 'shards' | 'ads';

export interface HeroConfig {
    id: HeroId;
    name: string;
    role: string;
    weaponName: string;
    skillName: string;
    skillDesc: string;
    unlockType: HeroUnlockType;
    unlockTarget: number;
    unlockDesc: string;
    hpMult: number;
    atkMult: number;
    speedMult: number;
    color: Color;
    accentColor: Color;
}

export type HeroSkinId = 'classic' | 'paladin' | 'shadow' | 'inferno';

export interface HeroSkinConfig {
    id: HeroSkinId;
    name: string;
    desc: string;
    unlockDesc: string;
    tint: Color;
    accentColor: Color;
    auraColor: Color;
    hasAura: boolean;
}
export type SkillType = 'shotgunBlast' | 'arrowRain' | 'iceRing' | 'kingHorn' | 'firewave' | 'inferno' | 'randomSummon';
export type ProjectileVisual = 'default' | 'shotgunBlast' | 'firewave';
export type SoldierType = 'infantry' | 'archer' | 'spearman' | 'heavy' | 'healer' | 'knight' | 'giant' | 'bomber';
export type SoldierSynergyId = 'shieldSpear' | 'holyCrusade' | 'archerNetwork' | 'titanBastion' | 'siegeWorkshop';

export interface SoldierSynergyConfig {
    id: SoldierSynergyId;
    name: string;
    shortDesc: string;
    color: Color;
}
export type EnemyType =
    | 'club'
    | 'archer'
    | 'spear'
    | 'swordShield'
    | 'axe'
    | 'flail'
    | 'trident'
    | 'imp'
    | 'drum'
    | 'necromancer'
    | 'siegeCart'
    | 'boneGiant'
    | 'skeletonKing';

export type SkeletonKingAffix = 'lifesteal' | 'thorns' | 'blinkStrike' | 'mirrorClone';

export interface SkeletonKingEvolution {
    tier: number;
    title: string;
    hpMult: number;
    atkMult: number;
    drBonus: number;
    extraShieldPct: number;
    cdMult: number;
    speedBonus: number;
    scaleBonus: number;
    rewardMult: number;
    skillPhase: number;
    extraAffixesCount: number;
}
export type SkillSlot = 0 | 1;
export type PermanentUpgrade = 'health' | 'attack' | 'weapon' | 'skill' | 'legion' | 'fortress';

export type RoguelikeUpgradeType =
    | 'heroPower'
    | 'barracksDiscount'
    | 'soldierFrenzy'
    | 'gateFortitude'
    | 'skillMastery'
    | 'archerVolley'
    | 'infantryThorns'
    | 'heroRapidFire'
    | 'ricochetShot'
    | 'gateThorns'
    | 'skillEcho'
    | 'executeCrit';

export type EndlessAffixType =
    | 'frenzyEnemies'
    | 'armoredHorde'
    | 'silverRush'
    | 'arcaneSurge'
    | 'volatileFoes';

export interface EndlessAffixConfig {
    id: EndlessAffixType;
    name: string;
    desc: string;
    color: Color;
}

export type DailyBonusAffixType =
    | 'eliteParade'
    | 'rapidBarracks'
    | 'gateSiege'
    | 'loneWolf';

export interface DailyBonusAffixConfig {
    id: DailyBonusAffixType;
    name: string;
    desc: string;
    color: Color;
}

export interface DailyWeekChestConfig {
    days: number;
    rewardGold: number;
    rewardHonor: number;
}

export interface HonorRankConfig {
    level: number;
    title: string;
    minPoints: number;
    startSilverBonus: number;
    color: Color;
}

export type AchievementMetric =
    | 'totalKills'
    | 'perfectClears'
    | 'unlockedSoldiers'
    | 'totalSummons'
    | 'highestEndlessWave'
    | 'dailyChallengeClears'
    | 'threeStarStages'
    | 'totalResonances'
    | 'totalBossKills'
    | 'enemyMilestonesCount'
    | 'skeletonKingMaxTier';

export interface AchievementConfig {
    id: string;
    title: string;
    desc: string;
    metric: AchievementMetric;
    target: number;
    rewardGold: number;
    rewardHonor: number;
}

export type ButtonState = 'normal' | 'available' | 'selected' | 'disabled';

export type RoguelikeResonanceId = 'shrapnelBounce' | 'thornsShockwave' | 'arcaneBarrage';

export interface RoguelikeResonanceConfig {
    id: RoguelikeResonanceId;
    name: string;
    requires: [RoguelikeUpgradeType, RoguelikeUpgradeType];
    requireLabel: string;
    desc: string;
    color: Color;
}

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
    | 'dailyChallenge'
    | 'heroSkins'
    | 'roguelikeUpgrade'
    | 'roguelikeOverview'
    | 'endlessRank'
    | 'throneRaid';

export type AttackAnimStyle =
    | 'none'
    | 'taunt'
    | 'punch'
    | 'blade'
    | 'hammer'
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
    baseTint?: Color;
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
    bossName?: string;
    bossHornTriggered?: boolean;
    bossSmashCd?: number;
    bossSmashChargeTimer?: number;
    bossSmashWarningNode?: Node | null;
    kingTier?: number;
    kingTitle?: string;
    kingPhase?: 1 | 2 | 3;
    kingAttackCount?: number;
    kingBoneShield?: number;
    kingMaxBoneShield?: number;
    kingSummonCd?: number;
    kingSpearCd?: number;
    kingPressureCd?: number;
    kingBlinkCd?: number;
    kingRageTriggered?: boolean;
    kingReviveUsed?: boolean;
    kingReviveTimer?: number;
    kingReapStacks?: number;
    kingReapHealCd?: number;
    kingCloneTriggered?: boolean;
    kingIsClone?: boolean;
    kingAffixes?: SkeletonKingAffix[];
    kingThornsCd?: number;
    kingAuraNode?: Node | null;
    kingReviveNode?: Node | null;
    slowTimer: number;
    stunTimer?: number;
    stunNode?: Node | null;
    burnTimer: number;
    burnTick: number;
    buffTimer: number;
    supportCd: number;
    displayScale: number;
    attackCd: number;
    giantAttackCount?: number;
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
    crusadeBuffTimer?: number;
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
    ricochetLeft?: number;
    pierceLeft?: number;
    hitEnemies?: EnemyData[];
    isShrapnel?: boolean;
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
    hammerUnlocked?: boolean;
    equippedWeapon: WeaponType;
    equippedHero?: HeroId;
    unlockedHeroes?: HeroId[];
    heroShards?: Partial<Record<HeroId, number>>;
    totalAdsWatched?: number;
    gameSpeedAdUnlockCount?: number;
    heroAutoMoveAdUnlockCount?: number;
    equippedHeroSkin?: HeroSkinId;
    healthLevel: number;
    attackLevel: number;
    weaponLevel: number;
    skillPowerLevel: number;
    legionLevel?: number;
    fortressLevel?: number;
    skillLoadout: [SkillType | null, SkillType | null];
    totalKills: number;
    totalClears: number;
    totalSummons: number;
    perfectClears: number;
    dailyChallengeDate?: string;
    dailyChallengeCleared: boolean;
    dailyChallengeClears: number;
    dailyChallengeWeekKey?: string;
    dailyChallengeWeekCount: number;
    dailyChallengeWeekChests: number[];
    dailyChallengeBestGatePct?: number;
    dailyChallengeBestDate?: string;
    honorPoints: number;
    totalResonances: number;
    totalBossKills: number;
    stamina?: number;
    staminaUpdatedAt?: number;
    dailyAdStaminaDate?: string;
    dailyAdStaminaCount?: number;
    staminaPotions?: number;
    doubleSilverTickets?: number;
    freeRerollTickets?: number;
    achievementClaimed: string[];
    tutorialDone?: boolean;
    stageStars?: Record<number, number>;
    starChestsClaimed?: number[];
    enemyKills?: Partial<Record<EnemyType, number>>;
    enemyMilestoneClaimed?: Partial<Record<EnemyType, number[]>>;
    endlessRankHistory?: { wave: number; date: string; weapon: WeaponType }[];
    skeletonKingTier?: number;
    skeletonKingMaxTier?: number;
    skeletonKingMilestonesClaimed?: number[];
    dailyKingAttempts?: number;
    dailyKingDate?: string;
}

export interface DouyinRewardedVideoAd {
    show: () => Promise<void>;
    load?: () => Promise<void>;
    onClose: (callback: (result?: { isEnded?: boolean }) => void) => void;
    offClose?: (callback?: (result?: { isEnded?: boolean }) => void) => void;
    onError: (callback: (error?: { errMsg?: string; errCode?: number }) => void) => void;
    offError?: (callback?: (error?: { errMsg?: string; errCode?: number }) => void) => void;
}

export interface DouyinSidebarApi {
    createRewardedVideoAd?: (options: { adUnitId: string }) => DouyinRewardedVideoAd;
    checkScene?: (options: {
        scene: 'sidebar';
        success: (result: { isExist?: boolean }) => void;
        fail?: () => void;
    }) => void;
    onShow?: (callback: (result?: { launch_from?: string; location?: string }) => void) => void;
    onHide?: (callback: () => void) => void;
    getLaunchOptionsSync?: () => { launch_from?: string; location?: string; query?: Record<string, string> } | undefined;
    navigateToScene?: (options: {
        scene: 'sidebar';
        fail?: (error?: { errMsg?: string }) => void;
    }) => void;
    shareAppMessage?: (options: {
        title?: string;
        desc?: string;
        imageUrl?: string;
        query?: string;
        success?: () => void;
        fail?: (error?: { errMsg?: string }) => void;
    }) => void;
    setUserCloudStorage?: (options: {
        KVDataList: { key: string; value: string }[];
        success?: () => void;
        fail?: (error?: { errMsg?: string }) => void;
    }) => void;
    getOpenDataContext?: () => {
        postMessage?: (message: unknown) => void;
    };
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
