import { Color } from 'cc';
import type {
    AchievementConfig,
    DailyBonusAffixConfig,
    DailyBonusAffixType,
    DailyWeekChestConfig,
    EndlessAffixConfig,
    EndlessAffixType,
    EnemyConfig,
    EnemyType,
    HeroConfig,
    HeroId,
    HeroSkinConfig,
    HeroSkinId,
    HonorRankConfig,
    RoguelikeUpgradeType,
    RoguelikeResonanceConfig,
    SkeletonKingAffix,
    SkillType,
    SoldierSynergyConfig,
    SoldierSynergyId
} from './types';

export const ROGUELIKE_UPGRADE_POOL: RoguelikeUpgradeType[] = [
    'heroPower',
    'barracksDiscount',
    'soldierFrenzy',
    'gateFortitude',
    'skillMastery',
    'archerVolley',
    'infantryThorns',
    'heroRapidFire',
    'ricochetShot',
    'gateThorns',
    'skillEcho',
    'executeCrit'
];

export const TRANSFORMATIVE_ROGUELIKE_UPGRADES: ReadonlySet<RoguelikeUpgradeType> = new Set([
    'archerVolley',
    'infantryThorns',
    'heroRapidFire',
    'ricochetShot',
    'gateThorns',
    'skillEcho',
    'executeCrit'
]);

export const MAX_CAMPAIGN_STAGE = 40;
export const FROST_RIFT_START_STAGE = 31;
export const ENDLESS_UNLOCK_STAGE = 5;
export const BLADE_UNLOCK_COST = 500;
export const HAMMER_UNLOCK_COST = 800;
export const DAILY_CHALLENGE_UNLOCK_STAGE = 3;
export const THRONE_RAID_UNLOCK_STAGE = 15;
export const THRONE_RAID_FREE_DAILY_LIMIT = 2;
export const THRONE_RAID_AD_DAILY_LIMIT = 1;
export const THRONE_RAID_HONOR_REWARD = 30;
export const DAILY_CHALLENGE_WAVES = 5;
export const DAILY_CHALLENGE_REWARD_GOLD = 150;
export const DAILY_CHALLENGE_HONOR_REWARD = 30;
export const DAILY_CHALLENGE_THREE_STAR_BONUS = 50;

export const ENDLESS_AFFIX_KEYS: EndlessAffixType[] = [
    'frenzyEnemies',
    'armoredHorde',
    'silverRush',
    'arcaneSurge',
    'volatileFoes'
];

export const DAILY_BONUS_AFFIX_KEYS: DailyBonusAffixType[] = [
    'eliteParade',
    'rapidBarracks',
    'gateSiege',
    'loneWolf'
];

export const DAILY_WEEK_CHESTS: readonly DailyWeekChestConfig[] = [
    { days: 2, rewardGold: 120, rewardHonor: 0 },
    { days: 4, rewardGold: 200, rewardHonor: 0 },
    { days: 6, rewardGold: 350, rewardHonor: 50 }
];

export const HONOR_RANKS: readonly HonorRankConfig[] = [
    { level: 1, title: '见习守卫', minPoints: 0, startSilverBonus: 0, color: new Color(184, 172, 160, 255) },
    { level: 2, title: '圆桌骑士', minPoints: 100, startSilverBonus: 1, color: new Color(99, 179, 237, 255) },
    { level: 3, title: '圣殿统领', minPoints: 260, startSilverBonus: 2, color: new Color(72, 187, 120, 255) },
    { level: 4, title: '铁壁领主', minPoints: 500, startSilverBonus: 3, color: new Color(188, 132, 255, 255) },
    { level: 5, title: '不朽传奇', minPoints: 850, startSilverBonus: 4, color: new Color(236, 201, 75, 255) },
    { level: 6, title: '圆桌圣王', minPoints: 1300, startSilverBonus: 5, color: new Color(255, 224, 130, 255) }
];

export function getHonorRank(points: number): HonorRankConfig {
    const safePts = Math.max(0, Math.floor(points || 0));
    let current = HONOR_RANKS[0];
    for (const rank of HONOR_RANKS) {
        if (safePts >= rank.minPoints) current = rank;
    }
    return current;
}

export function getNextHonorRank(points: number): HonorRankConfig | null {
    const safePts = Math.max(0, Math.floor(points || 0));
    for (const rank of HONOR_RANKS) {
        if (safePts < rank.minPoints) return rank;
    }
    return null;
}

export function getLocalWeekKey(date: Date = new Date()): string {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const day = d.getDay(); // 0=周日, 1=周一...
    const diff = day === 0 ? -6 : 1 - day;
    d.setDate(d.getDate() + diff);
    const y = d.getFullYear();
    const mNum = d.getMonth() + 1;
    const dNum = d.getDate();
    const m = mNum < 10 ? `0${mNum}` : `${mNum}`;
    const dd = dNum < 10 ? `0${dNum}` : `${dNum}`;
    return `${y}-${m}-${dd}`;
}

export const THEME = {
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

export const HERO_ROSTER: readonly HeroConfig[] = [
    {
        id: 'knight',
        name: '暗夜守卫',
        role: '均衡指挥官',
        weaponName: '军团武装',
        skillName: '军械切换',
        skillDesc: '可自由切换散弹枪 / 烈焰大刀 / 雷霆战锤',
        unlockType: 'default',
        unlockTarget: 0,
        unlockDesc: '默认解锁',
        hpMult: 1.0,
        atkMult: 1.0,
        speedMult: 1.0,
        color: new Color(214, 180, 118, 255),
        accentColor: new Color(245, 208, 118, 255)
    },
    {
        id: 'paladin',
        name: '铁壁圣卫',
        role: '重甲守城坦克',
        weaponName: '圣盾重锤',
        skillName: '圣盾壁垒',
        skillDesc: '生命厚实，攻击附带微弱击退与稳固守城',
        unlockType: 'gold',
        unlockTarget: 3500,
        unlockDesc: '花费 3500 金币解锁',
        hpMult: 1.35,
        atkMult: 0.9,
        speedMult: 0.92,
        color: new Color(162, 208, 255, 255),
        accentColor: new Color(255, 224, 130, 255)
    },
    {
        id: 'ranger',
        name: '苍林游侠',
        role: '远程疾风射手',
        weaponName: '疾风长弓',
        skillName: '箭雨疾风',
        skillDesc: '移速最快、远程风筝输出稳定，身板偏脆',
        unlockType: 'signIn',
        unlockTarget: 7,
        unlockDesc: '累计七日签到解锁',
        hpMult: 0.8,
        atkMult: 1.08,
        speedMult: 1.12,
        color: new Color(110, 214, 148, 255),
        accentColor: new Color(72, 232, 160, 255)
    },
    {
        id: 'warlord',
        name: '赤焰督军',
        role: '狂战破甲先锋',
        weaponName: '裂地巨斧',
        skillName: '战吼督战',
        skillDesc: '劈砍爆发较高，鼓励配合前排小兵协同冲锋',
        unlockType: 'shards',
        unlockTarget: 30,
        unlockDesc: '收集 30 枚英雄碎片合成（Boss/精英掉落）',
        hpMult: 1.12,
        atkMult: 1.15,
        speedMult: 1.02,
        color: new Color(255, 132, 92, 255),
        accentColor: new Color(255, 86, 56, 255)
    },
    {
        id: 'mage',
        name: '奥术贤者',
        role: '法术控场辅助',
        weaponName: '星辉法杖',
        skillName: '星辉新星',
        skillDesc: '远程法术控场减速，配合军团稳步推进',
        unlockType: 'ads',
        unlockTarget: 10,
        unlockDesc: '累计观看 10 条激励广告解锁',
        hpMult: 0.78,
        atkMult: 0.98,
        speedMult: 1.0,
        color: new Color(188, 136, 255, 255),
        accentColor: new Color(156, 216, 255, 255)
    }
];

export function getHeroConfig(id: HeroId | undefined): HeroConfig {
    return HERO_ROSTER.find((h) => h.id === id) ?? HERO_ROSTER[0];
}

export const HERO_SKINS: readonly HeroSkinConfig[] = [
    {
        id: 'classic',
        name: '暗夜守卫',
        desc: '经典默认外观',
        unlockDesc: '默认解锁',
        tint: new Color(255, 255, 255, 255),
        accentColor: new Color(235, 226, 195, 255),
        auraColor: new Color(255, 217, 103, 200),
        hasAura: false
    },
    {
        id: 'paladin',
        name: '圣殿金甲',
        desc: '高饱和暖金甲胄 · 圣光十字',
        unlockDesc: '通关第 30 关解锁',
        tint: new Color(255, 220, 132, 255),
        accentColor: new Color(255, 245, 191, 255),
        auraColor: new Color(255, 214, 96, 225),
        hasAura: true
    },
    {
        id: 'shadow',
        name: '暗夜猎手',
        desc: '深紫水晶甲胄 · 暗月弯刃',
        unlockDesc: '主线满 90 星（全三星）解锁',
        tint: new Color(146, 112, 238, 255),
        accentColor: new Color(220, 188, 255, 255),
        auraColor: new Color(168, 120, 255, 225),
        hasAura: true
    },
    {
        id: 'inferno',
        name: '烈焰战神',
        desc: '炽焰赤金甲胄 · 焚天火纹',
        unlockDesc: '军衔达到「圣殿统领」解锁',
        tint: new Color(255, 92, 72, 255),
        accentColor: new Color(255, 225, 92, 255),
        auraColor: new Color(255, 108, 56, 230),
        hasAura: true
    }
];

export function getHeroSkinConfig(id: HeroSkinId | undefined): HeroSkinConfig {
    return HERO_SKINS.find((s) => s.id === id) ?? HERO_SKINS[0];
}

export const ENEMY_TYPES: EnemyType[] = [
    'club', 'archer', 'spear', 'swordShield', 'axe', 'flail', 'trident', 'imp', 'drum', 'necromancer', 'siegeCart', 'boneGiant', 'skeletonKing'
];

export const ENEMY_KILL_MILESTONES = [
    { target: 50, rewardGold: 60, bonusPct: 2 },
    { target: 200, rewardGold: 150, bonusPct: 4 },
    { target: 500, rewardGold: 320, bonusPct: 6 }
] as const;

export const BOSS_KILL_MILESTONES = [
    { target: 1, rewardGold: 120, bonusPct: 2 },
    { target: 5, rewardGold: 260, bonusPct: 4 },
    { target: 10, rewardGold: 500, bonusPct: 6 }
] as const;

export const SKELETON_KING_AFFIX_POOL: readonly SkeletonKingAffix[] = [
    'lifesteal',
    'thorns',
    'blinkStrike',
    'mirrorClone'
];

export const SKELETON_KING_AFFIX_LABELS: Record<SkeletonKingAffix, { name: string; desc: string }> = {
    lifesteal: { name: '吸血王剑', desc: '普攻回复实际伤害 12%' },
    thorns: { name: '反伤骨甲', desc: '反弹 15% 近战伤害' },
    blinkStrike: { name: '暗影突进', desc: '每 15s 向前闪现劈砍' },
    mirrorClone: { name: '王座分身', desc: '半血召唤 35% 血量幻影' }
};

export const SKELETON_KING_MILESTONES = [
    { tier: 1, rewardGold: 300, label: '解锁骷髅王图鉴 + 300 金' },
    { tier: 3, rewardGold: 800, label: '弑君暗金称号 + 800 金' },
    { tier: 5, rewardGold: 1500, label: '王者克星（对Boss伤+5%）+ 1500 金' },
    { tier: 10, rewardGold: 3000, label: '深渊终结者徽章 + 3000 金' }
] as const;

export const ENEMY_CONFIG: Record<EnemyType, EnemyConfig> = {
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
    },
    necromancer: {
        unlockStage: 10, hp: 168, speed: 26, attackDamage: 18,
        attackRange: 56, attackCooldown: 1.25, gateDamage: 18, silverReward: 16,
        goldReward: 14, damageReduction: 0.1, displayScale: 1.12, supportRange: 240,
        color: new Color(92, 196, 132)
    },
    siegeCart: {
        unlockStage: 12, hp: 310, speed: 21, attackDamage: 28,
        attackRange: 58, attackCooldown: 1.5, gateDamage: 42, silverReward: 20,
        goldReward: 18, damageReduction: 0.3, displayScale: 1.18, supportRange: 0,
        color: new Color(138, 92, 64)
    },
    boneGiant: {
        unlockStage: 15, hp: 520, speed: 20, attackDamage: 48,
        attackRange: 76, attackCooldown: 1.8, gateDamage: 58, silverReward: 28,
        goldReward: 24, damageReduction: 0.22, displayScale: 1.45, supportRange: 0,
        color: new Color(118, 136, 98)
    },
    skeletonKing: {
        unlockStage: 30, hp: 1500, speed: 24, attackDamage: 58,
        attackRange: 96, attackCooldown: 1.45, gateDamage: 34, silverReward: 60,
        goldReward: 80, damageReduction: 0.35, displayScale: 1.65, supportRange: 280,
        color: new Color(168, 64, 212)
    }
};

export const ENEMY_GALLERY_NAMES: Record<EnemyType, string> = {
    club: '骷髅棍兵',
    archer: '骷髅弓手',
    spear: '骷髅长枪兵',
    swordShield: '骷髅刀盾兵',
    axe: '骷髅战斧兵',
    flail: '骷髅链锤兵',
    trident: '骷髅三叉戟兵',
    imp: '骷髅小鬼',
    drum: '骷髅战鼓手',
    necromancer: '骷髅死灵法师',
    siegeCart: '骨刺攻城车',
    boneGiant: '骸骨巨像',
    skeletonKing: '骷髅王'
};

export const ENEMY_GALLERY_HINTS: Record<EnemyType, string> = {
    club: '近战突进，持续压迫城门',
    archer: '远程射击，威胁我方后排',
    spear: '长枪突刺，攻击范围较远',
    swordShield: '高减伤护甲，破甲攻击可克制',
    axe: '重击高伤，对城门威胁较大',
    flail: '长柄挥击，打击范围宽',
    trident: '高血量，长距离突刺',
    imp: '高速突进，攻击频率极高',
    drum: '战鼓支援，鼓舞附近敌军',
    necromancer: '周期召唤小鬼并治疗周围敌军，建议集火',
    siegeCart: '高甲高血且免疫击退，撞击城门极痛',
    boneGiant: '巨型攻城亡灵，高血高甲免疫常规击退，每3击蓄力重砸且阵亡裂解骷髅小鬼',
    skeletonKing: '终极宿敌：免疫击退、白骨护盾需爆发击破、冰环可打断蓄力横扫；随阶数觉醒魂斩、天灾、二命复生与终局词条'
};

export const SKILL_GALLERY_EFFECTS: Record<SkillType, string> = {
    shotgunBlast: '近距离扇形爆发',
    arrowRain: '范围箭雨打击敌军',
    iceRing: '范围伤害并减速',
    kingHorn: '鼓舞全军，强化战斗',
    firewave: '发射烈焰斩空波',
    inferno: '范围爆发并施加灼烧',
    randomSummon: '随机召0~5名基础兵'
};

export const DAILY_AD_GOLD_LIMIT = 5;
export const DAILY_AD_GOLD_REWARD = 100;
export const STAMINA_MAX = 100;
export const STAMINA_REGEN_SECONDS = 360; // 每 6 分钟恢复 1 点
export const STAMINA_COST_STAGE = 10;
export const STAMINA_COST_DAILY = 10;
export const STAMINA_COST_ENDLESS = 15;
export const STAMINA_AD_REWARD = 30;
export const STAMINA_AD_LIMIT = 3;
export const STAMINA_POTION_VALUE = 20;
export const STAGE_STAR_CHESTS = [
    { stars: 15, rewardGold: 120 },
    { stars: 30, rewardGold: 220 },
    { stars: 60, rewardGold: 400 },
    { stars: 90, rewardGold: 800 },
    { stars: 120, rewardGold: 1200 }
] as const;

export type ChapterEnvAffix = 'blizzard' | 'scorch';

export function getStageEnvAffixes(stage: number): ChapterEnvAffix[] {
    if (stage < FROST_RIFT_START_STAGE) return [];
    if (stage <= 35) return ['blizzard'];
    if (stage <= 38) return ['scorch'];
    return ['blizzard', 'scorch'];
}
export const REWARDED_VIDEO_AD_UNIT_ID = 'replace-with-douyin-ad-unit-id';
export const SIGN_IN_REWARDS = [300, 400, 550, 700, 900, 1200, 1500] as const;
export interface SignInBonusItem {
    gold: number;
    staminaPotions?: number;
    doubleSilverTickets?: number;
    freeRerollTickets?: number;
    label: string;
}
export const SIGN_IN_ITEMS: readonly SignInBonusItem[] = [
    { gold: 300, staminaPotions: 1, label: '+300金 · 体力药×1' },
    { gold: 400, doubleSilverTickets: 1, label: '+400金 · 双倍银券×1' },
    { gold: 550, freeRerollTickets: 1, label: '+550金 · 重抽券×1' },
    { gold: 700, staminaPotions: 2, label: '+700金 · 体力药×2' },
    { gold: 900, doubleSilverTickets: 1, freeRerollTickets: 1, label: '+900金 · 银券+重抽' },
    { gold: 1200, staminaPotions: 2, doubleSilverTickets: 1, label: '+1200金 · 药×2+银券' },
    { gold: 1500, staminaPotions: 3, doubleSilverTickets: 2, freeRerollTickets: 2, label: '+1500金 · 豪华补给包' }
];

export const DAILY_TASKS = [
    { title: '击杀 50 名敌人', target: 50, reward: 80 },
    { title: '通关任意 1 关', target: 1, reward: 100 },
    { title: '在营地升级 1 次', target: 1, reward: 60 }
] as const;

export const DESIGN_SCREEN_WIDTH = 720;
export const BATTLEFIELD_WIDTH = DESIGN_SCREEN_WIDTH * 3;
export const BATTLEFIELD_LEFT = -DESIGN_SCREEN_WIDTH / 2;
export const BATTLEFIELD_RIGHT = BATTLEFIELD_LEFT + BATTLEFIELD_WIDTH;
export const ENEMY_SPAWN_X = BATTLEFIELD_RIGHT - 120;
export const ENEMY_CAVE_X = BATTLEFIELD_RIGHT - 50;

export const ENDLESS_AFFIXES: Record<EndlessAffixType, EndlessAffixConfig> = {
    frenzyEnemies: {
        id: 'frenzyEnemies',
        name: '嗜血狂潮',
        desc: '敌军移速攻速 +20%，但击杀银锭掉落 +25%',
        color: THEME.ENEMY_RED
    },
    armoredHorde: {
        id: 'armoredHorde',
        name: '铁甲重围',
        desc: '敌军获得 20% 减伤，每波结束城门回复 15 耐久',
        color: THEME.SILVER_BLUE
    },
    silverRush: {
        id: 'silverRush',
        name: '赏金号角',
        desc: '银锭自然回复 +50%，士兵召唤消耗 -2',
        color: THEME.GOLD_AMBER
    },
    arcaneSurge: {
        id: 'arcaneSurge',
        name: '魔力涌动',
        desc: '英雄技能冷却 -25%，敌军生命 +25%',
        color: new Color(156, 124, 240, 255)
    },
    volatileFoes: {
        id: 'volatileFoes',
        name: '爆裂亡灵',
        desc: '敌军阵亡时引爆周围同类，造成范围伤害',
        color: new Color(238, 128, 62, 255)
    }
};

export const DAILY_BONUS_AFFIXES: Record<DailyBonusAffixType, DailyBonusAffixConfig> = {
    eliteParade: {
        id: 'eliteParade',
        name: '精英围城',
        desc: '每波必出 1 名精英怪，击杀精英额外掉落 15 银 + 5 金',
        color: new Color(245, 166, 35, 255)
    },
    rapidBarracks: {
        id: 'rapidBarracks',
        name: '急速征召',
        desc: '士兵召唤消耗 -2 银，敌军数量 +30%',
        color: THEME.ALLY_GREEN
    },
    gateSiege: {
        id: 'gateSiege',
        name: '攻城重压',
        desc: '敌军对城门伤害 +35%，英雄技能冷却 -30%',
        color: new Color(238, 128, 62, 255)
    },
    loneWolf: {
        id: 'loneWolf',
        name: '孤胆英雄',
        desc: '士兵生命 -25%，英雄攻击 +40%',
        color: new Color(188, 132, 255, 255)
    }
};

export const ACHIEVEMENTS: readonly AchievementConfig[] = [
    { id: 'kill_100', title: '初出茅庐', desc: '累计击杀 100 名敌人', metric: 'totalKills', target: 100, rewardGold: 60, rewardHonor: 10 },
    { id: 'kill_500', title: '百战沙场', desc: '累计击杀 500 名敌人', metric: 'totalKills', target: 500, rewardGold: 120, rewardHonor: 20 },
    { id: 'kill_2000', title: '千军破阵', desc: '累计击杀 2000 名敌人', metric: 'totalKills', target: 2000, rewardGold: 250, rewardHonor: 35 },
    { id: 'perfect_1', title: '铜墙铁壁', desc: '达成 1 次无伤守城（通关时城门满血）', metric: 'perfectClears', target: 1, rewardGold: 100, rewardHonor: 15 },
    { id: 'perfect_5', title: '不动如山', desc: '达成 5 次无伤守城（通关时城门满血）', metric: 'perfectClears', target: 5, rewardGold: 220, rewardHonor: 30 },
    { id: 'unlock_all_soldiers', title: '军团统帅', desc: '解锁全部 6 种我方兵种', metric: 'unlockedSoldiers', target: 6, rewardGold: 180, rewardHonor: 25 },
    { id: 'summon_200', title: '兵海战术', desc: '累计召唤 200 名士兵', metric: 'totalSummons', target: 200, rewardGold: 100, rewardHonor: 15 },
    { id: 'endless_10', title: '无尽守望', desc: '在无尽模式坚持至第 10 波', metric: 'highestEndlessWave', target: 10, rewardGold: 150, rewardHonor: 20 },
    { id: 'endless_25', title: '传奇守城者', desc: '在无尽模式坚持至第 25 波', metric: 'highestEndlessWave', target: 25, rewardGold: 350, rewardHonor: 40 },
    { id: 'daily_1', title: '日行一胜', desc: '完成 1 次每日挑战', metric: 'dailyChallengeClears', target: 1, rewardGold: 120, rewardHonor: 20 },
    { id: 'star3_5', title: '完美首战', desc: '主线关卡达成 5 关三星评定', metric: 'threeStarStages', target: 5, rewardGold: 100, rewardHonor: 15 },
    { id: 'star3_15', title: '无懈可击', desc: '主线关卡达成 15 关三星评定', metric: 'threeStarStages', target: 15, rewardGold: 220, rewardHonor: 30 },
    { id: 'star3_30', title: '星冠满耀', desc: '主线关卡达成 30 关三星评定', metric: 'threeStarStages', target: 30, rewardGold: 450, rewardHonor: 40 },
    { id: 'star3_40', title: '霜雪征服者', desc: '主线全部 40 关达成三星评定', metric: 'threeStarStages', target: 40, rewardGold: 600, rewardHonor: 60 },
    { id: 'res_1', title: '初窥共鸣', desc: '累计触发 1 次肉鸽双词条共鸣', metric: 'totalResonances', target: 1, rewardGold: 80, rewardHonor: 10 },
    { id: 'res_5', title: '奥术谐振', desc: '累计触发 5 次肉鸽双词条共鸣', metric: 'totalResonances', target: 5, rewardGold: 160, rewardHonor: 20 },
    { id: 'res_15', title: '共鸣大师', desc: '累计触发 15 次肉鸽双词条共鸣', metric: 'totalResonances', target: 15, rewardGold: 300, rewardHonor: 35 },
    { id: 'boss_3', title: '斩将夺旗', desc: '累计击败 3 次守关 Boss', metric: 'totalBossKills', target: 3, rewardGold: 100, rewardHonor: 15 },
    { id: 'boss_15', title: '屠龙勇者', desc: '累计击败 15 次守关 Boss', metric: 'totalBossKills', target: 15, rewardGold: 220, rewardHonor: 25 },
    { id: 'boss_30', title: '暗影克星', desc: '累计击败 30 次守关 Boss', metric: 'totalBossKills', target: 30, rewardGold: 380, rewardHonor: 40 },
    { id: 'emile_5', title: '猎魔新秀', desc: '敌军图鉴里程碑累计达成 5 档', metric: 'enemyMilestonesCount', target: 5, rewardGold: 100, rewardHonor: 15 },
    { id: 'emile_15', title: '博物学者', desc: '敌军图鉴里程碑累计达成 15 档', metric: 'enemyMilestonesCount', target: 15, rewardGold: 220, rewardHonor: 25 },
    { id: 'emile_27', title: '全境通晓', desc: '敌军图鉴全部 27 档里程碑满达成', metric: 'enemyMilestonesCount', target: 27, rewardGold: 420, rewardHonor: 40 },
    { id: 'king_1', title: '初斩骸王', desc: '首次击败终极宿敌骷髅王', metric: 'skeletonKingMaxTier', target: 1, rewardGold: 150, rewardHonor: 20 },
    { id: 'king_5', title: '五阶破君', desc: '击败 5 阶及以上骷髅王', metric: 'skeletonKingMaxTier', target: 5, rewardGold: 350, rewardHonor: 40 },
    { id: 'king_10', title: '十冠登神', desc: '击败 10 阶及以上骷髅王', metric: 'skeletonKingMaxTier', target: 10, rewardGold: 600, rewardHonor: 60 }
];

export const SOLDIER_SYNERGIES: Record<SoldierSynergyId, SoldierSynergyConfig> = {
    shieldSpear: {
        id: 'shieldSpear',
        name: '盾枪阵',
        shortDesc: '前排减伤15% · 长枪穿透+15%',
        color: THEME.SILVER_BLUE
    },
    holyCrusade: {
        id: 'holyCrusade',
        name: '神圣十字军',
        shortDesc: '治疗附带+25%攻速',
        color: THEME.HIGHLIGHT_GOLD
    },
    archerNetwork: {
        id: 'archerNetwork',
        name: '远程火力网',
        shortDesc: '弓手射程+40 · 20%暴击',
        color: THEME.ALLY_GREEN
    },
    titanBastion: {
        id: 'titanBastion',
        name: '巨像壁垒',
        shortDesc: '前排减伤12% · 巨像震荡范围+25%',
        color: new Color(218, 168, 88, 255)
    },
    siegeWorkshop: {
        id: 'siegeWorkshop',
        name: '攻城工坊',
        shortDesc: '爆破溅射+25% · 远程/骑士破甲+15%',
        color: new Color(238, 128, 62, 255)
    }
};

export const ROGUELIKE_RESONANCES: readonly RoguelikeResonanceConfig[] = [
    {
        id: 'shrapnelBounce',
        name: '散射破片',
        requires: ['heroPower', 'ricochetShot'],
        requireLabel: '散弹/刀波增幅 + 弹射弹幕',
        desc: '子弹/箭矢触发弹射时，额外迸射 2 枚 40% 伤害分裂破片',
        color: THEME.HIGHLIGHT_GOLD
    },
    {
        id: 'thornsShockwave',
        name: '反震壁垒',
        requires: ['infantryThorns', 'gateThorns'],
        requireLabel: '铁盾反伤 + 荆棘城墙',
        desc: '步兵触发反伤时，额外对周围 110px 敌军造成 45% 反震伤害',
        color: THEME.SILVER_BLUE
    },
    {
        id: 'arcaneBarrage',
        name: '奥术雷罚',
        requires: ['skillEcho', 'executeCrit'],
        requireLabel: '奥术回响 + 处决暴击',
        desc: '释放任意主动技能时，额外对最高血量敌军降下奥术雷击',
        color: new Color(188, 132, 255, 255)
    }
];

/** 局内银币经济参数集中维护，便于按实机反馈继续校准。 */
export const BATTLE_ECONOMY = {
    startingSilver: 15,
    lateStageStartingSilver: 20,
    lateStageSilverPerThreeStages: 5,
    silverRegenInterval: 2,
    soldierDiscountPerStack: 2,
    gateRepairBaseCost: 30,
    gateRepairCostStep: 15,
    gateRepairCostCap: 90,
    battleInspireCost: 45
} as const;
