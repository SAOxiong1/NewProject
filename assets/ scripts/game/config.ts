import { Color } from 'cc';
import type { EnemyConfig, EnemyType, RoguelikeUpgradeType, SkillType } from './types';

export const ROGUELIKE_UPGRADE_POOL: RoguelikeUpgradeType[] = [
    'heroPower', 'barracksDiscount', 'soldierFrenzy', 'gateFortitude', 'skillMastery', 'archerVolley', 'infantryThorns'
];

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

export const ENEMY_TYPES: EnemyType[] = [
    'club', 'archer', 'spear', 'swordShield', 'axe', 'flail', 'trident', 'imp', 'drum'
];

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
    drum: '骷髅战鼓手'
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
    drum: '战鼓支援，鼓舞附近敌军'
};

export const SKILL_GALLERY_EFFECTS: Record<SkillType, string> = {
    shotgunBlast: '近距离扇形爆发',
    arrowRain: '范围箭雨打击敌军',
    iceRing: '范围伤害并减速',
    kingHorn: '鼓舞全军，强化战斗',
    firewave: '发射烈焰斩空波',
    inferno: '范围爆发并施加灼烧'
};

export const DAILY_AD_GOLD_LIMIT = 5;
export const DAILY_AD_GOLD_REWARD = 100;
export const REWARDED_VIDEO_AD_UNIT_ID = 'replace-with-douyin-ad-unit-id';
export const SIGN_IN_REWARDS = [60, 80, 100, 120, 150, 180, 300] as const;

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
