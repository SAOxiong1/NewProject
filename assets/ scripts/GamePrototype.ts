import { _decorator, Component, Node, Graphics, Color, Label, LabelOutline, Button, UIOpacity, UITransform, Widget, Vec3, EventTouch, Sprite, SpriteFrame, ImageAsset, Texture2D, Tween, tween, Layers, sys, view, AudioClip, AudioSource, assetManager, AssetManager, Mask, BlockInputEvents, game, Game } from 'cc';
import type {
    WeaponType,
    HeroId,
    HeroSkinId,
    SkillType,
    ProjectileVisual,
    SoldierType,
    SoldierSynergyId,
    EnemyType,
    SkillSlot,
    PermanentUpgrade,
    RoguelikeUpgradeType,
    RoguelikeResonanceId,
    EndlessAffixType,
    DailyBonusAffixType,
    AchievementMetric,
    SkeletonKingAffix,
    ButtonState,
    ModalType,
    AttackAnimStyle,
    WalkAnimProfile,
    UnitAnimState,
    FootDustParticle,
    BufferedBarDrawState,
    MenuButtonBounds,
    UIButtonVariant,
    UIButtonHandle,
    EnemyData,
    SoldierData,
    ProjectileData,
    SilverDropData,
    SaveData,
    DouyinRewardedVideoAd,
    DouyinSidebarApi,
    HeroData
} from './game/types';
import {
    ROGUELIKE_UPGRADE_POOL,
    TRANSFORMATIVE_ROGUELIKE_UPGRADES,
    ROGUELIKE_RESONANCES,
    SOLDIER_SYNERGIES,
    ENDLESS_AFFIX_KEYS,
    ENDLESS_AFFIXES,
    DAILY_BONUS_AFFIX_KEYS,
    DAILY_BONUS_AFFIXES,
    ENDLESS_UNLOCK_STAGE,
    FROST_RIFT_START_STAGE,
    getStageEnvAffixes,
    MAX_CAMPAIGN_STAGE,
    type ChapterEnvAffix,
    BLADE_UNLOCK_COST,
    HAMMER_UNLOCK_COST,
    DAILY_CHALLENGE_UNLOCK_STAGE,
    THRONE_RAID_UNLOCK_STAGE,
    THRONE_RAID_FREE_DAILY_LIMIT,
    THRONE_RAID_AD_DAILY_LIMIT,
    THRONE_RAID_HONOR_REWARD,
    DAILY_CHALLENGE_WAVES,
    DAILY_CHALLENGE_REWARD_GOLD,
    DAILY_CHALLENGE_HONOR_REWARD,
    DAILY_CHALLENGE_THREE_STAR_BONUS,
    DAILY_WEEK_CHESTS,
    HONOR_RANKS,
    getHeroConfig,
    getHeroSkinConfig,
    getHonorRank,
    getLocalWeekKey,
    ACHIEVEMENTS,
    THEME,
    ENEMY_TYPES,
    BOSS_KILL_MILESTONES,
    ENEMY_KILL_MILESTONES,
    SKELETON_KING_AFFIX_LABELS,
    SKELETON_KING_AFFIX_POOL,
    SKELETON_KING_MILESTONES,
    ENEMY_CONFIG,
    ENEMY_GALLERY_NAMES,
    ENEMY_GALLERY_HINTS,
    SKILL_GALLERY_EFFECTS,
    DAILY_AD_GOLD_LIMIT,
    DAILY_AD_GOLD_REWARD,
    STAGE_STAR_CHESTS,
    REWARDED_VIDEO_AD_UNIT_ID,
    SIGN_IN_REWARDS,
    SIGN_IN_ITEMS,
    STAMINA_MAX,
    STAMINA_REGEN_SECONDS,
    STAMINA_COST_STAGE,
    STAMINA_COST_DAILY,
    STAMINA_COST_ENDLESS,
    STAMINA_POTION_VALUE,
    DAILY_TASKS,
    BATTLE_ECONOMY,
    DESIGN_SCREEN_WIDTH,
    BATTLEFIELD_WIDTH,
    BATTLEFIELD_LEFT,
    BATTLEFIELD_RIGHT,
    ENEMY_SPAWN_X,
    ENEMY_CAVE_X
} from './game/config';
import { RetroSound } from './game/audio';
import {
    SAVE_VERSION,
    loadSaveIntoTarget,
    writeSaveToStorage,
    isSkillType as isValidSkillType
} from './game/save';
import {
    takePooledNode as takeNodeFromPool,
    acquirePooledNode as acquireNodeFromPool,
    acquirePooledGraphics as acquireGraphicsFromPool,
    recyclePooledNode as recycleNodeToPool,
    clearNodePools
} from './game/pool';
import {
    ensureSlicedSpriteFrame as ensureSlicedFrame,
    applyCustomSpriteToButton as applySpriteToButton,
    createPanel as buildUiPanel,
    createStyledButton as buildStyledButton,
    setButtonState as updateUiButtonState,
    applyDisabledTintRecursively as applyUiDisabledTint,
    createBox as buildUiBox,
    createLabel as buildUiLabel,
    setLabelColor as updateUiLabelColor
} from './game/ui_widgets';
import {
    soldierGlow as getSoldierGlowColor,
    skillGlow as getSkillGlowColor,
    drawCurrencyGlyph as paintCurrencyGlyph,
    drawCurrencyGlyphOnGraphics as paintCurrencyGlyphOnGraphics,
    drawRewardVideoIcon as paintRewardVideoIcon,
    drawIconFrame as paintIconFrame,
    fillIconPolygon as paintIconPolygon,
    strokeIconPath as paintIconPath,
    drawIconStar as paintIconStar,
    drawSoldierIcon as paintSoldierIcon,
    drawSkillIcon as paintSkillIcon,
    drawEmptySkillIcon as paintEmptySkillIcon,
    drawWeaponStateIcon as paintWeaponStateIcon,
    drawBufferedBar as paintBufferedBar,
    drawSiegeCartVector
} from './game/ui_icons';
import {
    type ModalHost,
    createModalOverlay,
    openSignInModalView,
    openDailyTasksModalView,
    openStageSelectModalView,
    openDailyChallengeModalView,
    openThroneRaidModalView,
    openHeroSkinsModalView
} from './game/ui_modals';
import { openGalleryModalView } from './game/ui_gallery';
import {
    type BattleVfxContext,
    playShotgunBlastVfx as runShotgunBlastVfx,
    playArrowRainVfx as runArrowRainVfx,
    playIceRingVfx as runIceRingVfx,
    playKingHornVfx as runKingHornVfx,
    syncKingHornBuffAuras as runSyncKingHornBuffAuras,
    removeKingHornAura,
    playFirewaveCastFlash as runFirewaveCastFlash,
    playInfernoVfx as runInfernoVfx,
    playCritSparkVfx as runCritSparkVfx,
    playEnemyDeathVfx as runEnemyDeathVfx
} from './game/battle_vfx';
import {
    getWavesPerStage,
    getEliteChanceForWave,
    getWaveClearSilverReward,
    isBossWave,
    getWaveSpawnTotal,
    getEnemySpawnInterval,
    computeEnemyScaledStats,
    getSkeletonKingEvolution
} from './game/wave_system';
import {
    hasRoguelikeResonance as checkRoguelikeResonance,
    getTotalRoguelikeStacks as calcTotalRoguelikeStacks,
    openRoguelikeUpgradeModalView,
    openRoguelikeOverviewModalView
} from './game/roguelike';
import {
    type CampUIHandles,
    type CampModalContext,
    createEmptyCampUIHandles,
    openCampModalView,
    refreshCampModalUI
} from './game/ui_camp';
import {
    type MainMenuUIHandles,
    type MainMenuContext,
    createEmptyMainMenuUIHandles,
    buildMainMenuScene,
    getNextMenuUnlockHint,
    refreshMainMenuUIView
} from './game/ui_menu';
import {
    createUnitAnimState,
    setUnitAnimMoving,
    resetUnitWalkAnimState,
    suppressUnitWalkPoseState,
    triggerUnitAttackAnim,
    triggerUnitHitAnim,
    spawnUnitFootDust,
    stepFootDustParticles,
    stepUnitAnim
} from './game/unit_anim';
const { ccclass, property } = _decorator;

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

    @property({ type: SpriteFrame, tooltip: '圣殿巨像贴图 (temple_giant.png)' })
    public templeGiantSprite: SpriteFrame | null = null;

    @property({ type: [SpriteFrame], tooltip: '圣殿巨像走路序列帧 (temple_giant_walk_0..3)' })
    public templeGiantWalkFrames: SpriteFrame[] = [];

    @property({ type: [SpriteFrame], tooltip: '圣殿巨像攻击序列帧 (temple_giant_attack_0..3)' })
    public templeGiantAttackFrames: SpriteFrame[] = [];

    @property({ type: SpriteFrame, tooltip: '骸骨巨像贴图 (bone_giant.png)' })
    public boneGiantSprite: SpriteFrame | null = null;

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
    private readonly HERO_HAMMER_KNOCKBACK = 28;
    private readonly SHOTGUN_CLOSE_KNOCKBACK = 8;
    private readonly SHOTGUN_MID_KNOCKBACK = 5;
    private readonly SHOTGUN_FAR_KNOCKBACK = 3;
    private readonly HERO_HIT_STOP_DURATION = 0.055;
    private readonly SCREEN_SHAKE_MAX_OFFSET = 12;
    private readonly SCREEN_SHAKE_TRAUMA_DECAY = 1.8;
    private readonly HERO_KNOCKBACK_COOLDOWN = 0.10;
    private readonly HERO_MIN_X = this.GATE_X + 60;
    private readonly HERO_MAX_X = ENEMY_SPAWN_X - 80;
    private readonly LATE_STAGE_CAMP_LIMIT_X = ENEMY_SPAWN_X - 720;
    private readonly MAX_ACTIVE_SOLDIERS = 24;
    private readonly HERO_UPGRADE_COSTS = [30, 55, 85, 120, 165, 220, 285, 360, 445];
    private readonly SAVE_KEY = 'helms-deep-progression-v1';
    private readonly STAGE_NAMES = [
        '西谷哨塔', '圣盔谷外墙', '深谷巡逻', '号角堡前哨', '圣盔谷攻城',
        '溪谷伏击', '古道关隘', '长枪阵地', '石桥争夺', '圣盔谷决战',
        '东墙烽火', '王庭回廊', '灰烬坡地', '断矛山口', '黑门突围',
        '暮色荒原', '遗忘营地', '白石峡谷', '王者大道', '深渊军团',
        '北境边墙', '骑士之誓', '烈焰前线', '最后守望', '炎魔攻城',
        '破晓高地', '王者归来', '暗影之门', '圣盔谷终局', '中土决战',
        '霜雪裂口', '冰封栈道', '凛风哨所', '冻骨墓园', '极寒关隘',
        '苍白冰桥', '暴雪祭坛', '裂谷王座', '霜渊终战', '极光凯旋'
    ];

    private getHeroMaxX(): number {
        return this.endlessMode || this.currentStage >= 15
            ? Math.min(this.HERO_MAX_X, this.LATE_STAGE_CAMP_LIMIT_X)
            : this.HERO_MAX_X;
    }
    // 统一配置：需通关第几关解锁（0 表示开局自带）
    private readonly SOLDIER_UNLOCK_STAGE: Record<SoldierType, number> = {
        infantry: 0, archer: 1, spearman: 2, heavy: 5, healer: 9, knight: 14, giant: 18, bomber: 22
    };
    private readonly SKILL_UNLOCK_STAGE: Partial<Record<SkillType, number>> = {
        shotgunBlast: 0, arrowRain: 2, randomSummon: 5, iceRing: 6, kingHorn: 12
    };
    private readonly SKILL_NAMES: Record<SkillType, string> = {
        shotgunBlast: '散弹轰击',
        arrowRain: '精准箭雨',
        iceRing: '震荡冰环',
        kingHorn: '王者号角',
        firewave: '烈焰斩空波',
        inferno: '业火焚城',
        randomSummon: '灵魂召唤'
    };
    private readonly SKILL_COOLDOWNS: Record<SkillType, number> = {
        shotgunBlast: 8,
        arrowRain: 11,
        iceRing: 13,
        kingHorn: 16,
        firewave: 10,
        inferno: 15,
        randomSummon: 20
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
        infantry: { name: '步兵', cost: 10, hp: 100, damage: 18, range: 48, speed: 68, cooldown: 0.72, color: new Color(76, 152, 108), unlockStage: 0 },
        archer: { name: '弓箭兵', cost: 10, hp: 68, damage: 20, range: 235, speed: 56, cooldown: 1.05, color: new Color(208, 173, 98), unlockStage: 1 },
        spearman: { name: '长枪兵', cost: 15, hp: 132, damage: 32, range: 82, speed: 58, cooldown: 0.92, color: new Color(96, 158, 198), unlockStage: 2 },
        heavy: { name: '重甲兵', cost: 25, hp: 285, damage: 38, range: 62, speed: 42, cooldown: 1.1, color: new Color(148, 154, 166), unlockStage: 5 },
        healer: { name: '治疗术师', cost: 35, hp: 92, damage: 0, range: 190, speed: 48, cooldown: 1.65, color: new Color(92, 186, 148), unlockStage: 9 },
        knight: { name: '圆桌骑士', cost: 50, hp: 390, damage: 66, range: 72, speed: 96, cooldown: 1.05, color: new Color(224, 178, 86), unlockStage: 14 },
        giant: { name: '圣殿巨像', cost: 75, hp: 720, damage: 95, range: 88, speed: 30, cooldown: 1.85, color: new Color(218, 168, 88), unlockStage: 18 },
        bomber: { name: '矮人爆破手', cost: 45, hp: 148, damage: 72, range: 215, speed: 52, cooldown: 1.95, color: new Color(238, 128, 62), unlockStage: 22 }
    };

    private readonly UNIT_DISPLAY_SCALES: Record<'hero' | 'heroBlade' | SoldierType, number> = {
        hero: 1.04,
        heroBlade: 1.08,
        infantry: 1.00,
        archer: 1.00,
        spearman: 1.08,
        heavy: 1.12,
        healer: 1.10,
        knight: 1.16,
        giant: 1.42,
        bomber: 1.02
    };
    private readonly WALK_PROFILES: Record<'hero' | SoldierType | EnemyType | 'boss', WalkAnimProfile> = {
        hero:     { leanAngle: 3.5 },
        infantry: { leanAngle: 3.2 },
        archer:   { leanAngle: 2.8 },
        spearman: { leanAngle: 3.3 },
        heavy:    { leanAngle: 2.5 },
        healer:   { leanAngle: 2.2 },
        knight:   { leanAngle: 3.7 },
        giant:    { leanAngle: 1.6 },
        bomber:   { leanAngle: 2.8 },
        club:     { leanAngle: 3.4 },
        spear:    { leanAngle: 3.3 },
        swordShield: { leanAngle: 2.5 },
        axe:      { leanAngle: 3.1 },
        flail:    { leanAngle: 2.8 },
        trident:  { leanAngle: 3.0 },
        imp:      { leanAngle: 4.2 },
        drum:     { leanAngle: 2.3 },
        necromancer: { leanAngle: 2.0 },
        siegeCart: { leanAngle: 0.6 },
        boneGiant: { leanAngle: 1.4 },
        skeletonKing: { leanAngle: 1.8 },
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
        hammerUnlocked: false,
        equippedWeapon: 'shotgun',
        healthLevel: 0,
        attackLevel: 0,
        weaponLevel: 0,
        skillPowerLevel: 0,
        legionLevel: 0,
        fortressLevel: 0,
        skillLoadout: ['shotgunBlast', null],
        totalKills: 0,
        totalClears: 0,
        totalSummons: 0,
        perfectClears: 0,
        dailyChallengeCleared: false,
        dailyChallengeClears: 0,
        dailyChallengeWeekCount: 0,
        dailyChallengeWeekChests: [],
        honorPoints: 0,
        totalResonances: 0,
        totalBossKills: 0,
        gameSpeedAdUnlockCount: 0,
        heroAutoMoveAdUnlockCount: 0,
        achievementClaimed: [],
        tutorialDone: false,
        stageStars: {},
        starChestsClaimed: [],
        enemyKills: {},
        enemyMilestoneClaimed: {},
        endlessRankHistory: []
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
        infantryThorns: 0,
        heroRapidFire: 0,
        ricochetShot: 0,
        gateThorns: 0,
        skillEcho: 0,
        executeCrit: 0
    };
    private roguelikeShotgunPelletBonus = 0;
    private roguelikeBladeRangeStacks = 0;
    private roguelikeRerollUsed = false;
    private endlessAffixes: EndlessAffixType[] = [];
    private dailyChallengeMode = false;
    private throneRaidMode = false;
    private throneRaidTier = 1;
    private dailyBonusAffix: DailyBonusAffixType | null = null;
    private endlessReviveAdUsed = false;
    private endlessSettledGold = 0;
    private endlessRunHistoryEntry: { wave: number; date: string; weapon: WeaponType } | null = null;
    private gateHp = 100;
    private gateBufferHp = 100;
    private get gateMaxHp(): number {
        return 100 + (this.save.fortressLevel ?? 0) * 25;
    }
    private isGameOver = false;
    private isVictoryResult = false;
    private isRewardedVideoAdShowing = false;
    private stageDoubleRewardUsed = false;
    private reviveAdUsed = false;
    private stageClearReward = 0;
    private sceneMode: 'menu' | 'battle' = 'menu';
    private wave = 0;
    private waveTimer = 2;
    private spawnTimer = 0;
    private waveRemaining = 0;
    private waveSpawnTotal = 0;
    private waveActive = false;
    private bossWave = false;
    private endlessMode = false;
    private endlessKingCount = 0;
    private kingPressureTimer = 0;
    private currentStage = 1;
    private weapon: WeaponType = 'shotgun';
    private heroAutoMove = false;
    private heroAutoMoveSessionUnlocked = false;
    private heroDeaths = 0;
    private heroUltCd = 0;
    private paladinShieldTimer = 0;
    private heroUltButton: UIButtonHandle | null = null;
    private heroUltLabel: Label | null = null;
    private customHeroFrames: Partial<Record<HeroId, SpriteFrame | null>> = {};
    private heroManualOverrideTimer = 0;
    private heroCombatStance: 'melee' | 'ranged' = 'ranged';
    private skillLoadout: [SkillType | null, SkillType | null] = ['shotgunBlast', null];
    private skillCooldowns: Record<SkillType, number> = {
        shotgunBlast: 0, arrowRain: 0, iceRing: 0, kingHorn: 0, firewave: 0, inferno: 0, randomSummon: 0
    };
    private hornTimer = 0;
    private hornAuraPhase = 0;
    private activeSkillVfxNodes: Set<Node> = new Set();
    private uiTimer = 0;
    private gameRoot: Node | null = null;
    private viewportBackdropNode: Node | null = null;
    private menuHandles: MainMenuUIHandles = createEmptyMainMenuUIHandles();
    private adToastNode: Node | null = null;
    private adToastBg: Graphics | null = null;
    private adToastLabel: Label | null = null;
    private adToastOpacity: UIOpacity | null = null;
    private menuPulseTime = 0;
    private modalNode: Node | null = null;
    private modalStack: { type: ModalType; node: Node }[] = [];
    private modalButtonStates = new Map<Button, boolean>();
    private get modalOpen(): boolean { return this.modalStack.length > 0; }
    private gameSpeed: 1 | 2 = 1;
    private gameSpeedSessionUnlocked = false;
    private speedButton: UIButtonHandle | null = null;
    private speedToggleLabel: Label | null = null;
    private heroAutoMoveButton: UIButtonHandle | null = null;
    private heroAutoMoveLabel: Label | null = null;
    private autoCastSkill = false;
    private autoCastSkillButton: UIButtonHandle | null = null;
    private autoCastSkillLabel: Label | null = null;
    private tauntActivated = false;
    private tauntButton: UIButtonHandle | null = null;
    private tauntLabel: Label | null = null;
    private autoCastCheckTimer = 0;
    private holdSummonType: SoldierType | null = null;
    private holdSummonDelay = 0;
    private holdSummonInterval = 0;
    private healthNoticeShown = false;
    private sidebarSupported = false;
    private enteredFromHomepageSidebarDate: string | null = null;
    private sidebarEntryButton: UIButtonHandle | null = null;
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
    private gfxEffectPool: Node[] = [];
    private floatingTextPool: Node[] = [];
    private currencyDropPool: Node[] = [];
    private flyingCurrencyPool: Node[] = [];
    private skillVfxPool: Node[] = [];
    private activeCooldownSet = new Set<SkillType>();
    private expiredCooldownSet = new Set<SkillType>();
    private cachedSilverTargetLocal = new Vec3();
    private cachedGoldTargetLocal = new Vec3();
    private static readonly SKILL_KEYS: SkillType[] = ['shotgunBlast', 'arrowRain', 'iceRing', 'kingHorn', 'firewave', 'inferno', 'randomSummon'];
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
    private skillLabels: Label[] = [];
    private skillButtons: UIButtonHandle[] = [];
    private skillCooldownBars: Node[] = [];
    private skillIconNodes: Node[] = [];
    private skillRangePreviewNode: Node | null = null;
    private previewSkillType: SkillType | null = null;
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
    private resultShareButton: UIButtonHandle | null = null;
    private resultShareLabel: Label | null = null;
    private soldierButtonLabels: Partial<Record<SoldierType, Label>> = {};
    private soldierCostLabels: Partial<Record<SoldierType, Label>> = {};
    private soldierButtons: Partial<Record<SoldierType, UIButtonHandle>> = {};
    private campHandles: CampUIHandles = createEmptyCampUIHandles();
    private labelBaseColors = new WeakMap<Label, Color>();
    private shakeTrauma = 0;
    private shakeTime = 0;
    private cameraX = 0;
    private shakeOffsetX = 0;
    private shakeOffsetY = 0;
    private battleLineTimer = 0;
    private gateAttackAlertTimer = 0;
    private gateRepairCount = 0;
    private battleInspireTimer = 0;
    private heroRecallBoostTimer = 0;
    private heroCrusadeBuffTimer = 0;
    private activeSynergies: Set<SoldierSynergyId> = new Set();
    private synergyHudNode: Node | null = null;
    private synergyHudLabel: Label | null = null;
    private gateRepairButton: UIButtonHandle | null = null;
    private gateRepairLabel: Label | null = null;
    private battleInspireButton: UIButtonHandle | null = null;
    private battleInspireLabel: Label | null = null;
    private roguelikeOverviewButton: UIButtonHandle | null = null;
    private roguelikeOverviewLabel: Label | null = null;
    private offscreenGateAlertNode: Node | null = null;
    private offscreenGateAlertArrow: Graphics | null = null;
    private offscreenGateAlertOpacity: UIOpacity | null = null;
    private bossHudPanel: Node | null = null;
    private bossHudNameLabel: Label | null = null;
    private bossHudHpLabel: Label | null = null;
    private bossHudBar: Node | null = null;
    private bossHudLastHp = -1;
    private bossHudLastMaxHp = -1;
    private tutorialStep: 0 | 1 | 2 | 3 = 0;
    private tutorialOverlayNode: Node | null = null;
    private tutorialBubbleBg: Graphics | null = null;
    private tutorialBubbleLabel: Label | null = null;
    private tutorialFingerNode: Node | null = null;
    private tutorialAnimTime = 0;
    private chapterEnvAffixes: ChapterEnvAffix[] = [];
    private chapterEnvTimer = 0;
    private chapterBlizzardActiveTimer = 0;
    private chapterScorchTimer = 0;
    private chapterEnvGraphics: Graphics | null = null;
    private chapterEnvAnimTime = 0;
    private frostBgSprite: SpriteFrame | null = null;
    private frostWallSprite: SpriteFrame | null = null;
    private frostCaveSprite: SpriteFrame | null = null;
    private dwarfBomberSprite: SpriteFrame | null = null;
    private frostBgmClip: AudioClip | null = null;
    private chapter4Loading = false;
    private chapter4Loaded = false;
    private chapter4Bundle: AssetManager.Bundle | null = null;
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
    /** 宿主是否处于后台（切后台/锁屏/来电等），后台期间禁止任何 BGM 恢复 */
    private appInBackground = false;
    private readonly REWARDED_AD_SHOW_TIMEOUT_MS = 10000;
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
            game.on(Game.EVENT_HIDE, this.handleAppHide, this);
            game.on(Game.EVENT_SHOW, this.handleAppShow, this);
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
            bundle.loadDir('audio', AudioClip, (err, clips) => {
                if (!this.isValid) return;
                if (err) {
                    console.warn('[GamePrototype] Failed to load audio:', err);
                    return;
                }
                for (const clip of clips) {
                    if (!clip) continue;
                    const rawName = (clip.name || '').split('/').pop() || '';
                    const baseName = rawName.replace(/\.[^.]+$/, '');
                    if (baseName === 'bgm_menu' && !this.menuBgmClip) this.menuBgmClip = clip;
                    else if (baseName === 'bgm_battle' && !this.battleBgmClip) this.battleBgmClip = clip;
                    else if (baseName === 'sfx_battle_start' && !this.battleStartClip) this.battleStartClip = clip;
                    else if (baseName === 'sfx_victory' && !this.victoryClip) this.victoryClip = clip;
                    else if (baseName === 'sfx_defeat' && !this.defeatClip) this.defeatClip = clip;
                }
                if (this.sceneMode === 'menu' && this.menuBgmClip && this.currentBgmClip !== this.menuBgmClip) {
                    this.setBgm(this.menuBgmClip);
                } else if (this.sceneMode === 'battle') {
                    const targetBgm = this.getActiveBattleBgmClip();
                    if (targetBgm && this.currentBgmClip !== targetBgm) this.setBgm(targetBgm);
                }
            });
        });
    }

    private ensureSlicedSpriteFrame(frame: SpriteFrame | null | undefined): SpriteFrame | null {
        return ensureSlicedFrame(frame);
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
        applySpriteToButton(handle, frame, this.labelBaseColors);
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
        game.off(Game.EVENT_HIDE, this.handleAppHide, this);
        game.off(Game.EVENT_SHOW, this.handleAppShow, this);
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
        if (!this.save.bgmEnabled || this.isRewardedVideoAdShowing || this.appInBackground) {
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
        if (!this.bgmSource?.isValid || !this.currentBgmClip || !this.save.bgmEnabled || this.isRewardedVideoAdShowing || this.appInBackground) return;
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
        if (!this.save.sfxEnabled || this.isRewardedVideoAdShowing || this.appInBackground) return;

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

    /** 宿主切后台：暂停 BGM/音效、挂起合成音频，战斗中自动弹出暂停面板防止后台被偷家 */
    private handleAppHide() {
        if (this.appInBackground) return;
        this.appInBackground = true;
        try {
            this.pauseBgm();
            if (this.stingerSource?.isValid) this.stingerSource.stop();
            if (this.sfxSource?.isValid) this.sfxSource.stop();
            this.sound.suspend();
            this.holdSummonType = null;
            this.hideSkillRangePreview();
            if (
                this.sceneMode === 'battle' &&
                !this.isGameOver &&
                !this.modalOpen &&
                !this.isRewardedVideoAdShowing &&
                this.gameRoot?.isValid
            ) {
                this.openPauseModal();
            }
            this.savePersistentData();
        } catch (e) {
            console.warn('切后台处理异常。', e);
        }
    }

    /** 宿主回前台：恢复合成音频与原本在播的 BGM，并重新校准视口/安全区 */
    private handleAppShow() {
        if (!this.appInBackground) return;
        this.appInBackground = false;
        try {
            this.sound.resume();
            // resumeBgm 内部已校验：BGM 开关、当前曲目、广告播放中等状态
            this.resumeBgm();
            const dailyTasksReset = this.resetDailyTasksIfNeeded();
            const dailyAdGoldReset = this.resetDailyAdGoldIfNeeded();
            if (dailyTasksReset || dailyAdGoldReset) {
                this.savePersistentData();
                this.refreshMainMenuUI();
            }
            this.applyViewportFit();
        } catch (e) {
            console.warn('回前台处理异常。', e);
        }
    }

    private handleAudioUserInteraction() {
        this.sound.unlock();
        if (this.hasAudioUserGesture) return;
        this.hasAudioUserGesture = true;
        if (!this.bgmNeedsUserGesture || !this.currentBgmClip || !this.save.bgmEnabled || this.isRewardedVideoAdShowing || this.appInBackground) return;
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
            // 读取系统安全区（刘海/灵动岛/底部 Home 条），单位与 visibleSize 一致，原点在左下角
            let safeTopInset = 0;
            let safeBottomInset = 0;
            try {
                const safe = sys.getSafeAreaRect();
                if (safe && safe.width > 0 && safe.height > 0 && vis && vis.height > 0) {
                    safeBottomInset = Math.max(0, Math.min(vis.height * 0.15, safe.y));
                    safeTopInset = Math.max(0, Math.min(vis.height * 0.2, vis.height - (safe.y + safe.height)));
                }
            } catch {
                // 不支持安全区查询的环境使用默认边距
            }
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
                            const rawTopInset = bottom * cssToVis + 18;
                            // 防止部分机型/模拟器返回物理像素或异常值导致 topHudLayout 被顶到屏幕中间
                            const maxTopInset = 240 * scale;
                            if (rawTopInset <= maxTopInset * 1.5) {
                                topInset = Math.min(rawTopInset, maxTopInset);
                            } else {
                                console.warn('胶囊按钮 bottom 返回值异常，已回退默认顶部安全边距。', { bottom, winW, cssToVis, rawTopInset });
                            }
                            break;
                        }
                    } catch (error) {
                        console.warn('读取小游戏胶囊区域失败，使用默认顶部安全边距。', error);
                    }
                }
                const extraVerticalSpace = vis && vis.height > 1280 * scale ? (vis.height - 1280 * scale) * 0.5 : 0;
                // 胶囊按钮与系统安全区取更保守者，防止灵动岛/刘海遮挡顶部 HUD
                topInset = Math.max(topInset, safeTopInset + 18);
                const adjustedTopInset = Math.max(18, topInset - extraVerticalSpace);
                topWidget.top = Math.min(220, adjustedTopInset / scale);
                topWidget.updateAlignment();
            }
            if (this.sceneMode === 'menu' && this.menuHandles.titleNode?.isValid && this.topHudLayoutNode?.isValid) {
                const topHalfH = (this.topHudLayoutNode.getComponent(UITransform)?.height ?? 76) * 0.5;
                const titleHalfH = (this.menuHandles.titleNode.getComponent(UITransform)?.height ?? 92) * 0.5;
                const topBottomY = this.topHudLayoutNode.position.y - topHalfH;
                const maxTitleCenterY = topBottomY - 24 - titleHalfH;
                if (this.menuHandles.titleNode.position.y > maxTitleCenterY) {
                    this.menuHandles.titleNode.setPosition(0, maxTitleCenterY, 0);
                }
            }
            const bottomWidget = this.bottomDockLayoutNode?.getComponent(Widget);
            if (bottomWidget) {
                const extraVerticalSpace = vis && vis.height > 1280 * scale ? (vis.height - 1280 * scale) * 0.5 : 0;
                const adjustedBottomInset = Math.max(12, Math.max(35, safeBottomInset + 12) - extraVerticalSpace);
                bottomWidget.bottom = adjustedBottomInset / scale;
                bottomWidget.updateAlignment();
            }
            if (this.sceneMode === 'menu' && this.menuHandles.startButton?.node.isValid && this.bottomDockLayoutNode?.isValid) {
                const bottomHalfH = (this.bottomDockLayoutNode.getComponent(UITransform)?.height ?? 118) * 0.5;
                const startHalfH = (this.menuHandles.startButton.node.getComponent(UITransform)?.height ?? 86) * 0.5;
                const bottomTopY = this.bottomDockLayoutNode.position.y + bottomHalfH;
                const minStartCenterY = bottomTopY + 14 + startHalfH;
                if (this.menuHandles.startButton.node.position.y < minStartCenterY) {
                    this.menuHandles.startButton.node.setPosition(0, minStartCenterY, 0);
                }
            }
            this.updateHudCurrencyTargets();
            if (this.tutorialOverlayNode?.isValid && this.tutorialOverlayNode.active) {
                this.refreshTutorialOverlay();
            }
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
        const result = loadSaveIntoTarget(
            this.SAVE_KEY,
            this.save,
            (skill) => this.isSkillUnlocked(skill)
        );
        this.preserveUnsupportedSave = result.preserveUnsupportedSave;
        this.sound.enabled = this.save.sfxEnabled;
        const dailyTasksReset = this.resetDailyTasksIfNeeded();
        const dailyAdGoldReset = this.resetDailyAdGoldIfNeeded();
        if (result.needsWriteBack || dailyTasksReset || dailyAdGoldReset) {
            this.savePersistentData();
        }
    }

    private savePersistentData() {
        this.preserveUnsupportedSave = writeSaveToStorage(
            this.SAVE_KEY,
            this.save,
            this.preserveUnsupportedSave
        );
    }

    private getDouyinSidebarApi(): DouyinSidebarApi | null {
        const tt = (globalThis as typeof globalThis & { tt?: DouyinSidebarApi }).tt;
        return tt ?? null;
    }

    private initializeSidebarIntegration() {
        const tt = this.getDouyinSidebarApi();
        if (!tt) return;

        const markSidebarEntry = (res?: { launch_from?: string; location?: string }) => {
            // 仅在确认从首页侧边栏进入时记录；普通回前台（看广告、分享返回等）不清除当日资格，
            // 避免玩家从侧边栏回来后、领奖前被一次后台切换“吞掉”奖励状态
            if (res?.launch_from === 'homepage' && res?.location === 'sidebar_card') {
                this.enteredFromHomepageSidebarDate = this.getLocalDateString();
            }
            this.refreshSidebarRewardModal();
            this.refreshMainMenuUI();
        };

        // 冷启动从侧边栏进入时部分宿主版本不会触发 onShow，需要主动读取启动参数
        if (typeof tt.getLaunchOptionsSync === 'function') {
            try {
                markSidebarEntry(tt.getLaunchOptionsSync());
            } catch (e) {
                console.warn('读取抖音启动参数失败。', e);
            }
        }

        if (typeof tt.onShow === 'function') {
            tt.onShow((res) => markSidebarEntry(res));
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
        if (this.menuHandles.sidebarButton?.node.isValid) {
            this.menuHandles.sidebarButton.node.active = this.sidebarSupported;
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
        let ad: DouyinRewardedVideoAd | null = null;
        let showTimeout: ReturnType<typeof setTimeout> | null = null;
        const clearShowTimeout = () => {
            if (showTimeout !== null) {
                clearTimeout(showTimeout);
                showTimeout = null;
            }
        };
        const handleClose = (result?: { isEnded?: boolean }) => {
            // 兼容极旧基础库：未返回 result 时视为已完整观看
            const rewarded = result === undefined || result === null ? true : result.isEnded === true;
            finish(rewarded, rewarded ? `广告奖励已发放：${rewardName}` : '未完整观看广告，未发放奖励');
        };
        const handleError = (error?: { errMsg?: string; errCode?: number }) => {
            console.error('抖音激励视频广告播放失败。', error);
            finish(false, this.describeRewardedAdError(error));
        };
        const finish = (rewarded: boolean, message: string) => {
            if (settled) return;
            settled = true;
            clearShowTimeout();
            // 抖音同一 adUnitId 的广告实例为单例，必须解绑本次监听，防止重复发奖/监听堆积
            try {
                ad?.offClose?.(handleClose);
                ad?.offError?.(handleError);
            } catch {
                // 安全忽略
            }
            this.isRewardedVideoAdShowing = false;
            if (rewarded) {
                try {
                    this.recordAdWatchedForHero();
                    onReward();
                } catch (e) {
                    console.error('发放广告奖励异常。', e);
                }
            }
            if (this.save.bgmEnabled) this.resumeBgm();
            this.refreshMainMenuUI();
            this.showRewardedAdNotice(message, rewarded ? THEME.GOLD_AMBER : THEME.TEXT_WARM_WHITE);
        };

        try {
            ad = tt.createRewardedVideoAd({ adUnitId: REWARDED_VIDEO_AD_UNIT_ID });
            const adInstance = ad;
            adInstance.onClose(handleClose);
            adInstance.onError(handleError);
            // 拉取/展示阶段超时兜底：弱网或断网时 show/load 可能长时间无回调，避免界面永久卡在“广告播放中”
            showTimeout = setTimeout(() => {
                showTimeout = null;
                console.warn('抖音激励视频拉取超时。');
                finish(false, '广告加载超时，请检查网络后重试');
            }, this.REWARDED_AD_SHOW_TIMEOUT_MS);
            const onShown = () => clearShowTimeout();
            void adInstance.show().then(onShown).catch((firstError: unknown) => {
                if (settled) return;
                // 官方建议：首次 show 失败时手动 load 后重试一次
                if (typeof adInstance.load !== 'function') {
                    console.error('抖音激励视频广告展示失败。', firstError);
                    finish(false, this.describeRewardedAdError(firstError));
                    return;
                }
                adInstance.load()
                    .then(() => (settled ? undefined : adInstance.show()))
                    .then(onShown)
                    .catch((retryError: unknown) => {
                        console.error('抖音激励视频广告重试展示失败。', retryError);
                        finish(false, this.describeRewardedAdError(retryError));
                    });
            });
        } catch (error) {
            console.error('创建抖音激励视频广告失败。', error);
            finish(false, '广告暂不可用，请稍后再试');
        }
    }

    /** 将抖音广告错误码转为玩家可理解的兜底提示 */
    private describeRewardedAdError(error: unknown): string {
        const info = (error && typeof error === 'object' ? error : {}) as { errMsg?: unknown; errCode?: unknown };
        const msg = typeof info.errMsg === 'string' ? info.errMsg.toLowerCase() : '';
        const code = typeof info.errCode === 'number' ? info.errCode : -1;
        if (msg.includes('network') || msg.includes('timeout') || msg.includes('网络')) {
            return '网络异常，广告加载失败，请稍后重试';
        }
        if (code === 1004 || msg.includes('no ad') || msg.includes('无合适') || msg.includes('无广告')) {
            return '暂无可播放的广告，请稍后再试';
        }
        if (msg.includes('frequent') || msg.includes('频繁')) {
            return '广告请求过于频繁，请稍后再试';
        }
        return '广告暂不可用，请稍后再试';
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
        return isValidSkillType(value);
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

    private getMainMenuContext(): MainMenuContext {
        return {
            host: this.getModalHost(),
            save: this.save,
            currentStage: this.currentStage,
            currentWeapon: this.weapon,
            sidebarSupported: this.sidebarSupported,
            isRewardedVideoAdShowing: this.isRewardedVideoAdShowing,
            menuBgSprite: this.menuBgSprite,
            bgSprite: this.bgSprite,
            btnPrimaryGoldSprite: this.btnPrimaryGoldSprite,
            btnSecondarySlateSprite: this.btnSecondarySlateSprite,
            stageNames: this.STAGE_NAMES,
            soldierConfig: this.SOLDIER_CONFIG,
            soldierUnlockStage: this.SOLDIER_UNLOCK_STAGE,
            skillNames: this.SKILL_NAMES,
            skillUnlockStage: this.SKILL_UNLOCK_STAGE,
            handles: this.menuHandles,
            drawRewardVideoIcon: (p, x, y, s) => this.drawRewardVideoIcon(p, x, y, s),
            createRedDot: (p, n, x, y) => this.createRedDot(p, n, x, y),
            getHeroFrame: () => this.getHeroFrame(),
            getCleanUnitFrame: (frame) => this.getCleanUnitFrame(frame),
            getUpgradeLevel: (type) => this.getUpgradeLevel(type),
            getUpgradeMaxLevel: (type) => this.getUpgradeMaxLevel(type),
            getUpgradeCost: (type) => this.getUpgradeCost(type),
            isSoldierUnlocked: (type) => this.isSoldierUnlocked(type),
            isSkillUnlocked: (skill) => this.isSkillUnlocked(skill),
            getLocalDateString: () => this.getLocalDateString(),
            hasClaimableDailyTaskReward: () => this.hasClaimableDailyTaskReward(),
            hasClaimableAchievement: () => this.hasClaimableAchievement(),
            hasClaimableStarChest: () => this.hasClaimableStarChest(),
            isDailyChallengeClearedToday: () => this.isDailyChallengeClearedToday() && !this.hasClaimableDailyWeekChest(),
            isThroneRaidUnlocked: () => this.isThroneRaidUnlocked(),
            getThroneRaidFreeRemaining: () => this.getThroneRaidRemainingInfo().freeRemaining,
            getThroneRaidTier: () => Math.max(1, this.save.skeletonKingTier ?? 1),
            resetDailyTasksIfNeeded: () => this.resetDailyTasksIfNeeded(),
            resetDailyAdGoldIfNeeded: () => this.resetDailyAdGoldIfNeeded(),
            savePersistentData: () => this.savePersistentData(),
            onClaimDailyAdGold: () => this.claimDailyAdGold(),
            onOpenSettings: () => this.openSettingsModal(),
            onOpenSignIn: () => this.openSignInModal(),
            onOpenSidebarReward: () => this.openSidebarRewardModal(),
            onOpenGallery: () => this.openGallery(),
            onOpenStageSelect: () => this.openStageSelect(),
            onChangeStage: (dir) => this.changeMenuStage(dir),
            onStartEndless: () => this.startEndless(),
            onStartDailyChallenge: () => this.startDailyChallenge(),
            onOpenThroneRaid: () => this.openThroneRaidModal(),
            onStartCampaign: (stage) => this.startCampaign(stage),
            onOpenCamp: () => this.openCamp(),
            onOpenDailyTasks: () => this.openDailyTasksModal(),
            onOpenEndlessRank: () => this.openEndlessRankModal(),
            onOpenHeroSkins: () => this.openHeroSkinsModal()
        };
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
            Math.min(MAX_CAMPAIGN_STAGE, this.save.maxCompletedStage + 1)
        ));
        this.endlessMode = false;
        this.dailyChallengeMode = false;
        this.dailyBonusAffix = null;
        this.endlessAffixes = [];
        this.activeSynergies.clear();
        this.synergyHudNode = null;
        this.synergyHudLabel = null;
        this.bossHudPanel = null;
        this.bossHudNameLabel = null;
        this.bossHudHpLabel = null;
        this.bossHudBar = null;
        this.bossHudLastHp = -1;
        this.bossHudLastMaxHp = -1;
        this.tutorialOverlayNode = null;
        this.tutorialBubbleBg = null;
        this.tutorialBubbleLabel = null;
        this.tutorialFingerNode = null;
        this.weapon = this.resolveValidEquippedWeapon();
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
        this.menuHandles = createEmptyMainMenuUIHandles();
        this.menuPulseTime = 0;

        const gameRoot = new Node('GameRoot');
        this.gameRoot = gameRoot;
        gameRoot.addComponent(UITransform).setContentSize(720, 1280);
        this.applyGameRootViewportMask(gameRoot);
        this.node.addChild(gameRoot);

        buildMainMenuScene(gameRoot, this.getMainMenuContext());
        this.topHudLayoutNode = this.menuHandles.topHudLayoutNode;
        this.bottomDockLayoutNode = this.menuHandles.bottomDockLayoutNode;
        this.refreshMainMenuUI();
        this.applyViewportFit();
    }

    private changeMenuStage(direction: -1 | 1) {
        const maxUnlockedStage = Math.min(MAX_CAMPAIGN_STAGE, this.save.maxCompletedStage + 1);
        this.currentStage = Math.max(1, Math.min(maxUnlockedStage, this.currentStage + direction));
        this.save.selectedStage = this.currentStage;
        this.savePersistentData();
        this.refreshMainMenuUI();
    }

    private refreshMainMenuUI() {
        refreshMainMenuUIView(this.getMainMenuContext());
    }

    private getNextUnlockHint(): string {
        return getNextMenuUnlockHint(this.getMainMenuContext());
    }

    private updateMainMenu(dt: number) {
        if (!this.menuHandles.startButton?.node.isValid) return;
        if (this.resetDailyAdGoldIfNeeded()) {
            this.savePersistentData();
            this.refreshMainMenuUI();
        }
        this.menuPulseTime += dt;
        const scale = 1 + Math.sin(this.menuPulseTime * 2.8) * 0.018;
        this.menuHandles.startButton.node.setScale(scale, scale, 1);
    }

    private isFrostRiftStage(): boolean {
        return !this.endlessMode && !this.dailyChallengeMode && !this.throneRaidMode && this.currentStage >= FROST_RIFT_START_STAGE;
    }

    private getActiveBattleBgmClip(): AudioClip | null {
        return this.isFrostRiftStage() && this.frostBgmClip ? this.frostBgmClip : this.battleBgmClip;
    }

    private loadChapter4Assets(onReady?: () => void) {
        if (this.chapter4Loaded) {
            onReady?.();
            return;
        }
        if (this.chapter4Loading) return;
        this.chapter4Loading = true;
        assetManager.loadBundle('chapter4', (err, bundle) => {
            if (!this.isValid) return;
            if (err || !bundle) {
                this.chapter4Loading = false;
                console.warn('[GamePrototype] Failed to load chapter4 bundle:', err);
                return;
            }
            this.chapter4Bundle = bundle;
            let pending = 5;
            const doneOne = () => {
                pending--;
                if (pending <= 0) {
                    this.chapter4Loading = false;
                    this.chapter4Loaded = true;
                    onReady?.();
                }
            };
            bundle.load('bg_frost/spriteFrame', SpriteFrame, (e, sf) => {
                if (!e && sf && this.isValid) this.frostBgSprite = sf;
                doneOne();
            });
            bundle.load('wall_frost/spriteFrame', SpriteFrame, (e, sf) => {
                if (!e && sf && this.isValid) this.frostWallSprite = sf;
                doneOne();
            });
            bundle.load('cave_frost/spriteFrame', SpriteFrame, (e, sf) => {
                if (!e && sf && this.isValid) this.frostCaveSprite = sf;
                doneOne();
            });
            bundle.load('dwarf_bomber/spriteFrame', SpriteFrame, (e, sf) => {
                if (!e && sf && this.isValid) this.dwarfBomberSprite = sf;
                doneOne();
            });
            bundle.load('bgm_frost', AudioClip, (e, clip) => {
                if (!e && clip && this.isValid) this.frostBgmClip = clip;
                doneOne();
            });
        });
    }

    private applyChapter4VisualsToActiveBattle() {
        if (!this.isValid || this.sceneMode !== 'battle' || !this.isFrostRiftStage() || !this.world?.isValid) return;
        if (this.frostBgSprite) {
            for (let i = 0; i < 3; i++) {
                const bgNode = this.world.getChildByName(`BackgroundImage${i}`);
                const sp = bgNode?.getComponent(Sprite);
                if (sp) sp.spriteFrame = this.frostBgSprite;
            }
        }
        if (this.frostWallSprite) {
            const gateNode = this.world.getChildByName('HelmsDeepGate');
            const sp = gateNode?.getComponent(Sprite);
            if (sp) sp.spriteFrame = this.getCleanUnitFrame(this.frostWallSprite);
        }
        if (this.frostCaveSprite) {
            const caveNode = this.world.getChildByName('EnemyCave');
            const sp = caveNode?.getComponent(Sprite);
            if (sp) sp.spriteFrame = this.getCleanUnitFrame(this.frostCaveSprite);
        }
        if (this.frostBgmClip && this.currentBgmClip !== this.frostBgmClip) {
            this.setBgm(this.frostBgmClip);
        }
    }

    private initGame() {
        this.sceneMode = 'battle';
        this.sfxLastPlayedAt.clear();
        this.setBgm(this.getActiveBattleBgmClip());
        if (this.isFrostRiftStage() && !this.chapter4Loaded) {
            this.loadChapter4Assets(() => this.applyChapter4VisualsToActiveBattle());
        }
        this.playStinger(this.battleStartClip, true);
        this.resetRunUpgrades();
        this.hideSkillRangePreview();
        this.unscheduleAllCallbacks();
        this.clearEffectPools();
        if (this.gameRoot?.isValid) {
            Tween.stopAllByTarget(this.gameRoot);
            this.gameRoot.destroy();
        }

        const baseSilver = this.endlessMode || this.currentStage < 8
            ? BATTLE_ECONOMY.startingSilver
            : BATTLE_ECONOMY.lateStageStartingSilver + Math.floor((this.currentStage - 8) / 3) * BATTLE_ECONOMY.lateStageSilverPerThreeStages;
        this.silver = baseSilver + getHonorRank(this.save.honorPoints).startSilverBonus;
        this.gateHp = this.gateMaxHp;
        this.gateBufferHp = this.gateMaxHp;
        this.isGameOver = false;
        this.isVictoryResult = false;
        this.gameSpeed = 1;
        this.gameSpeedSessionUnlocked = false;
        this.heroAutoMoveSessionUnlocked = false;
        this.stageDoubleRewardUsed = false;
        this.reviveAdUsed = false;
        this.endlessSettledGold = 0;
        this.endlessRunHistoryEntry = null;
        this.wave = 0;
        this.waveTimer = 1.8;
        this.spawnTimer = 0;
        this.waveRemaining = 0;
        this.waveSpawnTotal = 0;
        this.waveActive = false;
        this.bossWave = false;
        this.endlessKingCount = 0;
        this.kingPressureTimer = 0;
        this.modalStack = [];
        this.modalButtonStates.clear();
        this.modalNode = null;
        this.resultOverlay = null;
        this.activeSkillSlot = 0;
        this.weapon = this.resolveValidEquippedWeapon();
        this.heroAutoMove = false;
        this.heroDeaths = 0;
        this.heroUltCd = 0;
        this.paladinShieldTimer = 0;
        this.tauntActivated = false;
        this.heroUltButton = null;
        this.heroUltLabel = null;
        this.tauntButton = null;
        this.tauntLabel = null;
        this.heroManualOverrideTimer = 0;
        this.heroCombatStance = 'ranged';
        this.skillLoadout = [this.save.skillLoadout[0], this.save.skillLoadout[1]];
        this.skillCooldowns = { shotgunBlast: 0, arrowRain: 0, iceRing: 0, kingHorn: 0, firewave: 0, inferno: 0, randomSummon: 0 };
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
        this.gateRepairCount = 0;
        this.battleInspireTimer = 0;
        this.heroRecallBoostTimer = 0;
        this.heroCrusadeBuffTimer = 0;
        this.activeSynergies.clear();
        this.synergyHudNode = null;
        this.synergyHudLabel = null;
        this.gateRepairButton = null;
        this.gateRepairLabel = null;
        this.battleInspireButton = null;
        this.battleInspireLabel = null;
        this.roguelikeOverviewButton = null;
        this.roguelikeOverviewLabel = null;
        this.offscreenGateAlertNode = null;
        this.offscreenGateAlertArrow = null;
        this.offscreenGateAlertOpacity = null;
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
        this.speedButton = null;
        this.speedToggleLabel = null;
        this.heroAutoMoveButton = null;
        this.heroAutoMoveLabel = null;
        this.autoCastSkillButton = null;
        this.autoCastSkillLabel = null;
        this.autoCastCheckTimer = 0;
        this.holdSummonType = null;
        this.holdSummonDelay = 0;
        this.holdSummonInterval = 0;
        this.sidebarEntryButton = null;
        this.sidebarRewardActionButton = null;
        this.sidebarRewardActionLabel = null;
        this.sidebarRewardStatusLabel = null;
        this.skillButtons = [];
        this.skillCooldownBars = [];
        this.resultNextBtnHandle = null;
        this.campHandles = createEmptyCampUIHandles();
        this.skillIconNodes = [];
        this.menuHandles = createEmptyMainMenuUIHandles();
        this.adToastNode = null;
        this.adToastBg = null;
        this.adToastLabel = null;
        this.adToastOpacity = null;
        this.alertToastNode = null;
        this.alertToastBg = null;
        this.alertToastOpacity = null;
        this.topHudLayoutNode = null;
        this.bottomDockLayoutNode = null;
        this.gateHpLabel = null;
        this.bossHudPanel = null;
        this.bossHudNameLabel = null;
        this.bossHudHpLabel = null;
        this.bossHudBar = null;
        this.bossHudLastHp = -1;
        this.bossHudLastMaxHp = -1;
        this.tutorialStep = this.save.tutorialDone || this.save.maxCompletedStage > 0 ? 3 : 0;
        this.tutorialOverlayNode = null;
        this.tutorialBubbleBg = null;
        this.tutorialBubbleLabel = null;
        this.tutorialFingerNode = null;
        this.tutorialAnimTime = 0;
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
        this.initChapterEnvAtmosphere(gameRoot);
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

        const activeBgFrame = this.isFrostRiftStage() ? (this.frostBgSprite || this.bgSprite) : this.bgSprite;
        if (activeBgFrame) {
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
                sprite.spriteFrame = activeBgFrame;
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

        const activeWallFrame = this.isFrostRiftStage() ? (this.frostWallSprite || this.wallSprite) : this.wallSprite;
        const gate = this.createNode(this.world, 'HelmsDeepGate', this.GATE_X, 95);
        if (activeWallFrame) {
            gate.setPosition(BATTLEFIELD_LEFT + 145, 52);
            gate.addComponent(UITransform).setContentSize(330, 220);
            const sprite = gate.addComponent(Sprite);
            sprite.sizeMode = Sprite.SizeMode.CUSTOM;
            sprite.spriteFrame = this.getCleanUnitFrame(activeWallFrame);
            gate.setScale(1, 1, 1);
        } else {
            this.drawGateFallback(gate);
        }

        const activeCaveFrame = this.isFrostRiftStage() ? (this.frostCaveSprite || this.caveSprite) : this.caveSprite;
        const cave = this.createNode(this.world, 'EnemyCave', ENEMY_CAVE_X, -22);
        if (activeCaveFrame) {
            const cleanFrame = this.getCleanUnitFrame(activeCaveFrame);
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
        this.createNode(body, 'HeroSkinOverlay', 0, -24).addComponent(Graphics);
        const spriteNode = this.createNode(body, 'HeroSprite', 0, -24);
        const spriteTrans = spriteNode.addComponent(UITransform);
        spriteTrans.setContentSize(76, 76);
        spriteTrans.setAnchorPoint(0.5, 0);
        const sprite = spriteNode.addComponent(Sprite);
        sprite.sizeMode = Sprite.SizeMode.CUSTOM;
        this.createNode(body, 'HeroVector').addComponent(Graphics);
        const heroCfg = getHeroConfig(this.save.equippedHero);
        const baseHp = Math.round((180 + this.save.healthLevel * 22) * heroCfg.hpMult);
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

    private drawHeroImpactRing(x: number, y: number, radius: number, color: Color) {
        const { node: ring, g } = this.acquirePooledGraphics(this.gfxEffectPool, this.world, 'HeroImpactRing', x, y);
        g.strokeColor = color;
        g.lineWidth = 5;
        g.circle(0, 0, radius);
        g.stroke();
        g.fillColor = new Color(color.r, color.g, color.b, 48);
        g.circle(0, 0, radius * 0.72);
        g.fill();
        tween(ring)
            .to(0.24, { scale: new Vec3(1.25, 1.25, 1) })
            .call(() => { if (ring.isValid) this.recyclePooledNode(ring, this.gfxEffectPool); })
            .start();
    }

    private refreshHeroUltButton() {
        if (!this.heroUltButton || !this.heroUltLabel) return;
        const cfg = getHeroConfig(this.save.equippedHero);
        if (this.heroUltCd > 0) {
            this.heroUltLabel.string = `${Math.ceil(this.heroUltCd)}s`;
            this.setButtonState(this.heroUltButton, 'disabled');
        } else {
            this.heroUltLabel.string = cfg.skillName;
            this.setButtonState(this.heroUltButton, 'available');
        }
    }

    private castHeroUltimate() {
        if (this.isGameOver || this.modalOpen || !this.hero || this.hero.reviveTimer > 0) return;
        const heroId: HeroId = this.save.equippedHero ?? 'knight';
        if (heroId === 'knight' || this.heroUltCd > 0) return;
        const dir = this.hero.facingRight ? 1 : -1;
        this.heroUltCd = 16;
        this.duckBgm(0.8);
        if (heroId === 'paladin') {
            this.paladinShieldTimer = 5;
            this.gateHp = Math.min(this.gateMaxHp, this.gateHp + 12);
            this.drawGateBar();
            this.drawHeroImpactRing(this.hero.x, this.LANE_Y, 120, new Color(255, 224, 120, 240));
            this.playSfx('sfx_heal', { fallback: () => this.sound.playUpgrade() });
            this.showMessage('圣盾壁垒！减伤45% · 城门+12耐久', THEME.HIGHLIGHT_GOLD);
        } else if (heroId === 'ranger') {
            for (let i = -3; i <= 3; i++) {
                this.spawnProjectile(
                    this.hero.x + dir * 24,
                    this.LANE_Y + i * 8,
                    dir * 600,
                    i * 36,
                    this.getHeroDamage(38 + this.hero.level * 5),
                    true,
                    0,
                    12,
                    'enemy'
                );
            }
            this.hornTimer = Math.max(this.hornTimer, 5);
            this.playSfx('sfx_skill_arrow', { fallback: () => this.sound.playHeroVolley() });
            this.showMessage('箭雨疾风！7连破甲箭 · 全军提速！', THEME.ALLY_GREEN);
        } else if (heroId === 'warlord') {
            this.hornTimer = Math.max(this.hornTimer, 6);
            for (const s of this.soldiers) {
                if (s.hp > 0) {
                    s.hp = Math.min(s.maxHp, s.hp + Math.round(s.maxHp * 0.15));
                    this.drawBufferedBar(s.bar, 36, 6, s.hp, s.bufferHp, s.maxHp, THEME.ALLY_GREEN, THEME.BORDER_GOLD);
                }
            }
            this.drawHeroImpactRing(this.hero.x, this.LANE_Y, 145, new Color(255, 86, 56, 240));
            this.triggerScreenShake(0.6);
            this.playSfx('sfx_skill_horn', { fallback: () => this.sound.playHeroVolley() });
            this.showMessage('战吼督战！全军狂热 · 回血15%！', new Color(255, 128, 72));
        } else if (heroId === 'mage') {
            for (const enemy of [...this.enemies]) {
                this.damageEnemy(enemy, this.getHeroDamage(46 + this.hero.level * 6), true, true);
                if (this.enemies.includes(enemy)) enemy.slowTimer = Math.max(enemy.slowTimer, 2.5);
            }
            for (const s of this.soldiers) {
                if (s.hp > 0) {
                    s.hp = Math.min(s.maxHp, s.hp + Math.round(s.maxHp * 0.15));
                    this.drawBufferedBar(s.bar, 36, 6, s.hp, s.bufferHp, s.maxHp, THEME.ALLY_GREEN, THEME.BORDER_GOLD);
                }
            }
            this.drawHeroImpactRing(this.hero.x, this.LANE_Y, 190, new Color(188, 136, 255, 240));
            this.playSfx('sfx_skill_ice', { fallback: () => this.sound.playIceHit() });
            this.showMessage('星辉新星！全屏冻结减速 · 全军回血15%！', new Color(188, 136, 255));
        }
        this.refreshHeroUltButton();
    }

    private getHeroFrame(): SpriteFrame | null {
        const heroId: HeroId = this.save.equippedHero ?? 'knight';
        if (heroId !== 'knight') {
            if (this.customHeroFrames[heroId] === undefined) {
                this.customHeroFrames[heroId] = null;
                void this.ensureResourcesBundle().then((bundle) => {
                    bundle?.load(`heroes/${heroId}/spriteFrame`, SpriteFrame, (err, frame) => {
                        if (!err && frame) {
                            this.customHeroFrames[heroId] = frame;
                            if (this.hero?.node?.isValid) this.drawHero();
                        }
                    });
                });
            }
            if (this.customHeroFrames[heroId]) return this.customHeroFrames[heroId]!;
        }
        if (this.weapon === 'blade' || this.weapon === 'hammer') return this.heroFlameSwordSprite || this.heroSprite;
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

    private isHeroSkinUnlocked(id: HeroSkinId): boolean {
        if (id === 'classic') return true;
        if (id === 'paladin') return this.save.maxCompletedStage >= 30;
        if (id === 'shadow') return this.getAchievementProgress('threeStarStages') >= 30;
        if (id === 'inferno') return getHonorRank(this.save.honorPoints).level >= 3;
        return false;
    }

    private isHeroUnlocked(id: HeroId): boolean {
        if (id === 'knight') return true;
        const unlocked = this.save.unlockedHeroes ?? ['knight'];
        return unlocked.includes(id);
    }

    private grantHeroUnlock(id: HeroId, reason: string) {
        if (!this.save.unlockedHeroes) this.save.unlockedHeroes = ['knight'];
        if (this.save.unlockedHeroes.includes(id)) return;
        this.save.unlockedHeroes.push(id);
        this.savePersistentData();
        this.playSfx('sfx_star_clear', { fallback: () => this.sound.playUpgrade() });
        this.showMessage(`解锁新英雄【${getHeroConfig(id).name}】！（${reason}）`, THEME.HIGHLIGHT_GOLD);
    }

    private recordAdWatchedForHero() {
        const next = (this.save.totalAdsWatched ?? 0) + 1;
        this.save.totalAdsWatched = next;
        if (next >= 10 && !this.isHeroUnlocked('mage')) {
            this.grantHeroUnlock('mage', '累计观看 10 条广告');
        }
        this.savePersistentData();
    }

    private dropHeroShardIfNeeded(enemy: EnemyData) {
        if (this.isHeroUnlocked('warlord')) return;
        const eliteShardChance = this.endlessMode ? 0.08 : 0.12;
        if (!enemy.boss && !(enemy.elite && Math.random() < eliteShardChance)) return;
        const gain = enemy.boss ? 2 : 1;
        if (!this.save.heroShards) this.save.heroShards = { warlord: 0 };
        const next = (this.save.heroShards.warlord ?? 0) + gain;
        this.save.heroShards.warlord = next;
        this.savePersistentData();
        this.showMessage(`掉落赤焰督军碎片 +${gain}（${Math.min(30, next)}/30）`, THEME.GOLD_AMBER);
    }

    private unlockOrEquipHero(id: HeroId) {
        const cfg = getHeroConfig(id);
        if (!this.isHeroUnlocked(id)) {
            if (cfg.unlockType === 'gold') {
                if (this.save.gold < cfg.unlockTarget) {
                    this.showMessage(`金币不足：需 ${cfg.unlockTarget} 金币`, new Color(255, 139, 91));
                    return;
                }
                this.save.gold -= cfg.unlockTarget;
                this.grantHeroUnlock(id, `花费 ${cfg.unlockTarget} 金币`);
            } else if (cfg.unlockType === 'shards') {
                const cur = this.save.heroShards?.warlord ?? 0;
                if (cur < cfg.unlockTarget) {
                    this.showMessage(`碎片不足：当前 ${cur}/${cfg.unlockTarget}`, new Color(255, 139, 91));
                    return;
                }
                if (this.save.heroShards) this.save.heroShards.warlord = Math.max(0, cur - cfg.unlockTarget);
                this.grantHeroUnlock(id, '碎片合成');
            } else {
                this.showMessage(cfg.unlockDesc, new Color(255, 139, 91));
                return;
            }
        }
        this.save.equippedHero = id;
        this.savePersistentData();
        this.playSfx('sfx_coin_collect', { cooldown: 0.08, volume: 0.7, fallback: () => this.sound.playUpgrade() });
        this.showMessage(`已切换出战英雄：【${cfg.name}】`, THEME.HIGHLIGHT_GOLD);
        this.closeModal();
        if (this.sceneMode === 'menu') this.refreshMainMenuUI();
        this.openHeroSkinsModal('heroes');
    }

    private openHeroSkinsModal(tab: 'heroes' | 'skins' = 'heroes') {
        openHeroSkinsModalView({
            host: this.getModalHost(),
            save: this.save,
            activeTab: tab,
            isSkinUnlocked: (id) => this.isHeroSkinUnlocked(id),
            isHeroUnlocked: (id) => this.isHeroUnlocked(id),
            onUnlockOrEquipHero: (id) => this.unlockOrEquipHero(id),
            onSwitchTab: (nextTab) => {
                this.closeModal();
                this.openHeroSkinsModal(nextTab);
            },
            onSelectSkin: (id) => {
                if (!this.isHeroSkinUnlocked(id)) return;
                this.save.equippedHeroSkin = id;
                this.savePersistentData();
                this.playSfx('sfx_coin_collect', { cooldown: 0.08, volume: 0.7, fallback: () => this.sound.playUpgrade() });
                this.showMessage(`已切换皮肤：【${getHeroSkinConfig(id).name}】`, THEME.HIGHLIGHT_GOLD);
                this.closeModal();
                if (this.sceneMode === 'menu') this.refreshMainMenuUI();
                this.openHeroSkinsModal('skins');
            }
        });
    }

    private drawHero() {
        const skin = getHeroSkinConfig(this.save.equippedHeroSkin);
        const auraNode = this.hero.body.getChildByName('HeroAura');
        const auraG = auraNode?.getComponent(Graphics);
        if (auraG) {
            auraG.clear();
            const alpha = this.hero.reviveTimer > 0 ? 75 : skin.hasAura ? 235 : 200;
            auraG.strokeColor = new Color(skin.auraColor.r, skin.auraColor.g, skin.auraColor.b, alpha);
            auraG.lineWidth = skin.hasAura ? 4 : 3;
            auraG.circle(0, -9, skin.hasAura ? 27 : 25);
            auraG.stroke();
            if (skin.hasAura) {
                auraG.fillColor = new Color(skin.auraColor.r, skin.auraColor.g, skin.auraColor.b, this.hero.reviveTimer > 0 ? 18 : 42);
                auraG.circle(0, -9, 27);
                auraG.fill();
            }
            if (skin.id === 'paladin') {
                auraG.strokeColor = new Color(skin.accentColor.r, skin.accentColor.g, skin.accentColor.b, alpha);
                auraG.lineWidth = 2;
                auraG.circle(0, -9, 31);
                auraG.stroke();
            } else if (skin.id === 'shadow') {
                auraG.strokeColor = new Color(skin.accentColor.r, skin.accentColor.g, skin.accentColor.b, alpha);
                auraG.lineWidth = 2;
                auraG.arc(0, -9, 31, -1.15, 1.15, false);
                auraG.stroke();
            } else if (skin.id === 'inferno') {
                auraG.strokeColor = new Color(skin.accentColor.r, skin.accentColor.g, skin.accentColor.b, alpha);
                auraG.lineWidth = 2;
                auraG.circle(0, -9, 30);
                auraG.stroke();
            }
        }

        const overlayNode = this.hero.body.getChildByName('HeroSkinOverlay');
        const overlayG = overlayNode?.getComponent(Graphics);
        if (overlayG) {
            overlayG.clear();
            const alpha = this.hero.reviveTimer > 0 ? 90 : 255;
            overlayG.fillColor = new Color(skin.accentColor.r, skin.accentColor.g, skin.accentColor.b, alpha);
            overlayG.strokeColor = new Color(skin.auraColor.r, skin.auraColor.g, skin.auraColor.b, alpha);
            overlayG.lineWidth = 2.5;
            if (skin.id === 'paladin') {
                overlayG.moveTo(-22, 22);
                overlayG.lineTo(-34, 12);
                overlayG.lineTo(-25, 35);
                overlayG.lineTo(-17, 27);
                overlayG.close();
                overlayG.fill();
                overlayG.moveTo(22, 22);
                overlayG.lineTo(34, 12);
                overlayG.lineTo(25, 35);
                overlayG.lineTo(17, 27);
                overlayG.close();
                overlayG.fill();
                overlayG.moveTo(0, 20);
                overlayG.lineTo(0, 34);
                overlayG.moveTo(-7, 27);
                overlayG.lineTo(7, 27);
                overlayG.stroke();
            } else if (skin.id === 'shadow') {
                overlayG.moveTo(-19, 32);
                overlayG.lineTo(-35, 20);
                overlayG.lineTo(-27, 42);
                overlayG.lineTo(-15, 38);
                overlayG.close();
                overlayG.fill();
                overlayG.moveTo(19, 32);
                overlayG.lineTo(35, 20);
                overlayG.lineTo(27, 42);
                overlayG.lineTo(15, 38);
                overlayG.close();
                overlayG.fill();
                overlayG.arc(0, 31, 16, -1.1, 1.1, false);
                overlayG.stroke();
            } else if (skin.id === 'inferno') {
                overlayG.moveTo(-20, 24);
                overlayG.lineTo(-31, 5);
                overlayG.lineTo(-24, 28);
                overlayG.lineTo(-15, 16);
                overlayG.close();
                overlayG.fill();
                overlayG.moveTo(20, 24);
                overlayG.lineTo(31, 5);
                overlayG.lineTo(24, 28);
                overlayG.lineTo(15, 16);
                overlayG.close();
                overlayG.fill();
                overlayG.moveTo(-12, 45);
                overlayG.lineTo(-5, 30);
                overlayG.lineTo(0, 47);
                overlayG.lineTo(5, 30);
                overlayG.lineTo(12, 45);
                overlayG.stroke();
            }
        }

        const spriteNode = this.hero.body.getChildByName('HeroSprite');
        const vectorNode = this.hero.body.getChildByName('HeroVector');
        const frame = this.getHeroFrame();
        if (frame && spriteNode) {
            spriteNode.active = true;
            const sprite = spriteNode.getComponent(Sprite)!;
            sprite.spriteFrame = this.getCleanUnitFrame(frame);
            const displayScale = this.UNIT_DISPLAY_SCALES[this.weapon === 'blade' || this.weapon === 'hammer' ? 'heroBlade' : 'hero'];
            spriteNode.setScale(displayScale, displayScale, 1);
            if (this.weapon === 'hammer' && this.hero.reviveTimer <= 0) {
                const r = Math.max(0, Math.round(skin.tint.r * 0.88));
                const gCol = Math.min(255, Math.round(skin.tint.g * 1.04));
                const b = Math.min(255, Math.round(skin.tint.b * 1.15));
                sprite.color = new Color(r, gCol, b, 255);
            } else {
                sprite.color = new Color(skin.tint.r, skin.tint.g, skin.tint.b, this.hero.reviveTimer > 0 ? 110 : 255);
            }
            if (vectorNode) vectorNode.active = false;
        } else {
            if (spriteNode) spriteNode.active = false;
            if (vectorNode) {
                vectorNode.active = true;
                const displayScale = this.UNIT_DISPLAY_SCALES[this.weapon === 'blade' || this.weapon === 'hammer' ? 'heroBlade' : 'hero'];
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
                g.strokeColor = this.weapon === 'hammer'
                    ? new Color(102, 214, 255)
                    : this.weapon === 'blade'
                        ? new Color(255, 147, 54)
                        : new Color(232, 198, 129);
                g.lineWidth = this.weapon === 'blade' || this.weapon === 'hammer' ? 5 : 3;
                if (this.weapon === 'blade' || this.weapon === 'hammer') {
                    g.moveTo(12, 0);
                    g.lineTo(28, 23);
                } else {
                    g.arc(16, 1, 12, -1.05, 1.05, false);
                }
                g.stroke();
            }
        }
        // 局内独立武器挂件：即使使用精灵帧也清晰展示当前手持武器（散弹枪 / 烈焰大刀 / 雷霆战锤）
        let weaponBadge = this.hero.body.getChildByName('HeroWeaponBadge');
        if (!weaponBadge) {
            weaponBadge = this.createNode(this.hero.body, 'HeroWeaponBadge', 20, 4);
            weaponBadge.addComponent(Graphics);
        }
        const wg = weaponBadge.getComponent(Graphics) || weaponBadge.addComponent(Graphics);
        wg.clear();
        const wAlpha = this.hero.reviveTimer > 0 ? 90 : 255;
        const activeHeroId: HeroId = this.save.equippedHero ?? 'knight';
        if (activeHeroId === 'paladin') {
            // 圣盾重锤：金色圣盾 + 银金重锤
            wg.fillColor = new Color(255, 224, 128, wAlpha);
            wg.roundRect(2, -10, 12, 22, 4);
            wg.fill();
            wg.strokeColor = new Color(180, 225, 255, wAlpha);
            wg.lineWidth = 2;
            wg.roundRect(2, -10, 12, 22, 4);
            wg.stroke();
        } else if (activeHeroId === 'ranger') {
            // 疾风长弓：翠绿弧形风弓
            wg.strokeColor = new Color(110, 232, 160, wAlpha);
            wg.lineWidth = 3.5;
            wg.arc(2, 2, 16, -1.1, 1.1, false);
            wg.stroke();
            wg.strokeColor = new Color(240, 255, 240, wAlpha);
            wg.lineWidth = 1.5;
            wg.moveTo(8, -12);
            wg.lineTo(8, 16);
            wg.stroke();
        } else if (activeHeroId === 'warlord') {
            // 裂地巨斧：猩红宽刃巨斧
            wg.strokeColor = new Color(120, 72, 52, wAlpha);
            wg.lineWidth = 4;
            wg.moveTo(-4, -12);
            wg.lineTo(14, 18);
            wg.stroke();
            wg.fillColor = new Color(255, 92, 56, wAlpha);
            wg.moveTo(6, 6);
            wg.lineTo(22, 16);
            wg.lineTo(18, -2);
            wg.close();
            wg.fill();
        } else if (activeHeroId === 'mage') {
            // 星辉法杖：紫蓝晶体法杖
            wg.strokeColor = new Color(138, 108, 196, wAlpha);
            wg.lineWidth = 3;
            wg.moveTo(-2, -14);
            wg.lineTo(10, 18);
            wg.stroke();
            wg.fillColor = new Color(172, 228, 255, wAlpha);
            wg.circle(11, 20, 6);
            wg.fill();
            wg.strokeColor = new Color(188, 136, 255, wAlpha);
            wg.lineWidth = 2;
            wg.circle(11, 20, 9);
            wg.stroke();
        } else if (this.weapon === 'hammer') {
            // 雷霆战锤：厚重锤头 + 电蓝核心
            wg.strokeColor = new Color(110, 82, 56, wAlpha);
            wg.lineWidth = 4;
            wg.moveTo(-4, -12);
            wg.lineTo(10, 14);
            wg.stroke();
            wg.fillColor = new Color(92, 138, 178, wAlpha);
            wg.roundRect(1, 10, 18, 12, 3);
            wg.fill();
            wg.strokeColor = new Color(120, 226, 255, wAlpha);
            wg.lineWidth = 2;
            wg.roundRect(1, 10, 18, 12, 3);
            wg.stroke();
        } else if (this.weapon === 'blade') {
            // 烈焰大刀：赤金阔刃 + 橙红火锋
            wg.strokeColor = new Color(255, 118, 42, wAlpha);
            wg.lineWidth = 6;
            wg.moveTo(-4, -10);
            wg.lineTo(16, 24);
            wg.stroke();
            wg.strokeColor = new Color(255, 228, 128, wAlpha);
            wg.lineWidth = 2;
            wg.moveTo(-2, -8);
            wg.lineTo(15, 23);
            wg.stroke();
        } else {
            // 散弹枪：深铁枪管 + 暖金护木
            wg.fillColor = new Color(168, 112, 54, wAlpha);
            wg.rect(-6, -3, 12, 6);
            wg.fill();
            wg.fillColor = new Color(72, 82, 96, wAlpha);
            wg.rect(2, -2, 18, 5);
            wg.fill();
            wg.strokeColor = new Color(235, 200, 128, wAlpha);
            wg.lineWidth = 1.5;
            wg.moveTo(16, 0.5);
            wg.lineTo(22, 0.5);
            wg.stroke();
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
        return paintCurrencyGlyph((p, n, px, py) => this.createNode(p, n, px, py), parent, x, y, currency, scale);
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

        const pauseBtn = this.createStyledButton(
            topHudLayout, 'PauseButton', 156, 35, 78, 64,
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
            240,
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

        this.battleLineBar = this.createNode(topHudLayout, 'BattleLineMiniMap', -266, -30);
        this.battleLineBar.addComponent(UITransform).setContentSize(156, 48);
        this.createLabel(this.battleLineBar, '战线', 0, 14, 11, THEME.TEXT_WARM_WHITE, 2);
        const gateEndLabel = this.createLabel(this.battleLineBar, '城门', -54, -14, 10, THEME.HIGHLIGHT_GOLD, 2);
        gateEndLabel.node.getComponent(UITransform)!.setContentSize(36, 18);
        const caveEndLabel = this.createLabel(this.battleLineBar, '洞窟', 54, -14, 10, new Color(255, 146, 128), 2);
        caveEndLabel.node.getComponent(UITransform)!.setContentSize(36, 18);
        this.gateAttackAlertLabel = this.createLabel(
            topHudLayout,
            '! 城门受袭',
            -266,
            -68,
            14,
            new Color(255, 118, 96),
            2
        );
        this.gateAttackAlertLabel.node.getComponent(UITransform)!.setContentSize(156, 24);
        this.gateAttackAlertLabel.node.active = false;
        this.refreshBattleLineUI();

        this.gateRepairButton = this.createStyledButton(
            topHudLayout,
            'GateRepairButton',
            -129,
            -30,
            102,
            48,
            () => this.repairGateWithSilver(),
            THEME.ALLY_GREEN
        );
        this.gateRepairLabel = this.createLabel(this.gateRepairButton.node, '', 0, 0, 13, THEME.TEXT_WARM_WHITE);
        this.gateRepairLabel.node.getComponent(UITransform)!.setContentSize(94, 36);
        this.gateRepairLabel.enableWrapText = false;
        this.gateRepairLabel.overflow = Label.Overflow.SHRINK;

        this.battleInspireButton = this.createStyledButton(
            topHudLayout,
            'BattleInspireButton',
            -19,
            -30,
            102,
            48,
            () => this.activateBattleInspire(),
            THEME.GOLD_AMBER
        );
        this.battleInspireLabel = this.createLabel(this.battleInspireButton.node, '', 0, 0, 13, THEME.TEXT_WARM_WHITE);
        this.battleInspireLabel.node.getComponent(UITransform)!.setContentSize(94, 36);
        this.battleInspireLabel.enableWrapText = false;
        this.battleInspireLabel.overflow = Label.Overflow.SHRINK;
        this.refreshBattleDefenseButtons();

        this.roguelikeOverviewButton = this.createStyledButton(
            topHudLayout,
            'RoguelikeOverviewButton',
            88,
            -30,
            96,
            48,
            () => this.openRoguelikeOverviewModal(),
            THEME.SILVER_BLUE
        );
        this.roguelikeOverviewLabel = this.createLabel(this.roguelikeOverviewButton.node, '', 0, 0, 13, THEME.TEXT_WARM_WHITE);
        this.roguelikeOverviewLabel.node.getComponent(UITransform)!.setContentSize(88, 36);
        this.roguelikeOverviewLabel.enableWrapText = false;
        this.roguelikeOverviewLabel.overflow = Label.Overflow.SHRINK;
        this.refreshRoguelikeOverviewButton();

        this.heroAutoMoveButton = this.createStyledButton(
            topHudLayout,
            'HeroAutoMoveButton',
            192,
            -30,
            96,
            48,
            () => this.toggleHeroAutoMove(),
            THEME.ALLY_GREEN
        );
        this.heroAutoMoveLabel = this.createLabel(
            this.heroAutoMoveButton.node,
            '',
            0,
            0,
            13,
            THEME.TEXT_WARM_WHITE
        );
        this.heroAutoMoveLabel.node.getComponent(UITransform)!.setContentSize(88, 36);
        this.heroAutoMoveLabel.enableWrapText = false;
        this.heroAutoMoveLabel.overflow = Label.Overflow.SHRINK;
        this.refreshHeroAutoMoveToggle();

        // 非初始英雄专属「奥义大招」独立按钮
        const curHeroCfg = getHeroConfig(this.save.equippedHero);
        if (curHeroCfg.id !== 'knight') {
            this.heroUltButton = this.createStyledButton(
                topHudLayout,
                'HeroUltButton',
                192,
                -86,
                96,
                46,
                () => this.castHeroUltimate(),
                curHeroCfg.accentColor
            );
            this.heroUltLabel = this.createLabel(
                this.heroUltButton.node,
                curHeroCfg.skillName,
                0,
                0,
                12,
                THEME.HIGHLIGHT_GOLD
            );
            this.heroUltLabel.node.getComponent(UITransform)!.setContentSize(88, 36);
            this.heroUltLabel.enableWrapText = false;
            this.heroUltLabel.overflow = Label.Overflow.SHRINK;
            this.refreshHeroUltButton();
        }

        this.autoCastSkillButton = this.createStyledButton(
            topHudLayout,
            'AutoCastSkillButton',
            296,
            -30,
            96,
            48,
            () => this.toggleAutoCastSkill(),
            THEME.GOLD_AMBER
        );
        this.autoCastSkillLabel = this.createLabel(
            this.autoCastSkillButton.node,
            '',
            0,
            0,
            13,
            THEME.TEXT_WARM_WHITE
        );
        this.autoCastSkillLabel.node.getComponent(UITransform)!.setContentSize(88, 36);
        this.autoCastSkillLabel.enableWrapText = false;
        this.autoCastSkillLabel.overflow = Label.Overflow.SHRINK;
        this.refreshAutoCastSkillToggle();

        this.tauntButton = this.createStyledButton(
            topHudLayout,
            'EnemyTauntButton',
            296,
            -86,
            96,
            46,
            () => this.activateEnemyTaunt(),
            THEME.ENEMY_RED
        );
        this.tauntLabel = this.createLabel(
            this.tauntButton.node,
            '一键嘲讽',
            0,
            0,
            13,
            THEME.TEXT_WARM_WHITE
        );
        this.tauntLabel.node.getComponent(UITransform)!.setContentSize(88, 36);
        this.tauntLabel.enableWrapText = false;
        this.tauntLabel.overflow = Label.Overflow.SHRINK;
        this.refreshEnemyTauntButton();

        // 战斗内移除侧边栏福利按钮，释放中间战场视野（主界面保留入口）
        this.sidebarEntryButton = null;

        const offscreenAlert = this.createNode(this.gameRoot!, 'OffscreenGateAlert', -246, 56);
        offscreenAlert.addComponent(UITransform).setContentSize(204, 86);
        const offscreenBg = offscreenAlert.addComponent(Graphics);
        offscreenBg.fillColor = new Color(56, 14, 14, 228);
        offscreenBg.roundRect(-102, -43, 204, 86, 12);
        offscreenBg.fill();
        offscreenBg.strokeColor = new Color(255, 86, 72, 245);
        offscreenBg.lineWidth = 2.5;
        offscreenBg.roundRect(-102, -43, 204, 86, 12);
        offscreenBg.stroke();

        const arrowNode = this.createNode(offscreenAlert, 'OffscreenAlertArrows', -76, 16);
        const arrowG = arrowNode.addComponent(Graphics);
        arrowG.strokeColor = new Color(255, 110, 92, 255);
        arrowG.lineWidth = 3.5;
        for (const ox of [-6, 6]) {
            arrowG.moveTo(ox + 6, 8);
            arrowG.lineTo(ox - 4, 0);
            arrowG.lineTo(ox + 6, -8);
        }
        arrowG.stroke();
        this.offscreenGateAlertArrow = arrowG;

        const alertTitle = this.createLabel(offscreenAlert, '城门受袭！', 18, 17, 16, new Color(255, 134, 118), 2);
        alertTitle.isBold = true;
        alertTitle.node.getComponent(UITransform)!.setContentSize(130, 26);

        const recallBtn = this.createStyledButton(
            offscreenAlert,
            'RecallHeroButton',
            0,
            -17,
            174,
            34,
            () => this.recallHeroToGate(),
            THEME.ENEMY_RED,
            84,
            'primaryGold'
        );
        const recallLabel = this.createLabel(recallBtn.node, '一键回防', 0, 0, 14, THEME.HIGHLIGHT_GOLD, 2);
        recallLabel.isBold = true;
        recallLabel.node.getComponent(UITransform)!.setContentSize(156, 28);

        this.offscreenGateAlertOpacity = offscreenAlert.addComponent(UIOpacity);
        this.offscreenGateAlertOpacity.opacity = 255;
        offscreenAlert.active = false;
        this.offscreenGateAlertNode = offscreenAlert;

        this.bossHudPanel = this.createPanel(topHudLayout, 'BossHudPanel', 0, -90, 520, 46, true, false);
        this.bossHudNameLabel = this.createLabel(this.bossHudPanel, 'BOSS', -138, 10, 15, THEME.HIGHLIGHT_GOLD, 2);
        const bossNameTf = this.bossHudNameLabel.node.getComponent(UITransform)!;
        bossNameTf.setContentSize(210, 24);
        bossNameTf.setAnchorPoint(0.5, 0.5);
        this.bossHudNameLabel.horizontalAlign = Label.HorizontalAlign.LEFT;
        this.bossHudNameLabel.enableWrapText = false;

        this.bossHudHpLabel = this.createLabel(this.bossHudPanel, '', 146, 10, 14, THEME.TEXT_WARM_WHITE, 2);
        const bossHpTf = this.bossHudHpLabel.node.getComponent(UITransform)!;
        bossHpTf.setContentSize(190, 24);
        bossHpTf.setAnchorPoint(0.5, 0.5);
        this.bossHudHpLabel.horizontalAlign = Label.HorizontalAlign.RIGHT;
        this.bossHudHpLabel.enableWrapText = false;

        this.bossHudBar = this.createNode(this.bossHudPanel, 'BossHealthBar', 0, -10);
        this.bossHudBar.addComponent(UITransform).setContentSize(484, 14);
        this.bossHudBar.addComponent(Graphics);
        this.bossHudPanel.active = false;

        this.synergyHudNode = this.createPanel(topHudLayout, 'SynergyHudPanel', 0, -134, 680, 32, false, false);
        this.synergyHudLabel = this.createLabel(this.synergyHudNode, '', 0, 0, 13, THEME.HIGHLIGHT_GOLD, 2);
        this.synergyHudLabel.node.getComponent(UITransform)!.setContentSize(660, 26);
        this.synergyHudLabel.enableWrapText = false;
        this.synergyHudLabel.overflow = Label.Overflow.SHRINK;
        this.synergyHudNode.active = false;

        this.alertToastNode = this.createNode(topHudLayout, 'BattleAlertToast', 0, -96);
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
            0,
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
            btn.node.on(Node.EventType.TOUCH_START, () => {
                this.showSkillRangePreview(this.skillLoadout[slot]);
            });
            btn.node.on(Node.EventType.TOUCH_END, () => {
                this.hideSkillRangePreview();
            });
            btn.node.on(Node.EventType.TOUCH_CANCEL, () => {
                this.hideSkillRangePreview();
            });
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
        this.createTutorialOverlay();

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
            else if (this.currentStage >= MAX_CAMPAIGN_STAGE && this.save.maxCompletedStage >= MAX_CAMPAIGN_STAGE) this.startEndless();
            else this.startCampaign(this.currentStage + 1);
        }, THEME.SILVER_BLUE, 84, 'secondarySlate');
        this.resultNextButton = this.resultNextBtnHandle.node;
        this.resultNextLabel = this.createLabel(this.resultNextButton, '下一关', 0, 0, 18, THEME.TEXT_WARM_WHITE);
        const returnHome = this.createStyledButton(
            this.resultNode, 'ResultReturnToMenu', -140, -234, 250, 72,
            () => this.returnToMainMenu(),
            THEME.ENEMY_RED,
            84,
            'secondarySlate'
        );
        this.createLabel(returnHome.node, '返回主界面', 0, 0, 18, THEME.TEXT_WARM_WHITE);
        this.resultShareButton = this.createStyledButton(
            this.resultNode, 'ResultShareButton', 140, -234, 250, 72,
            () => this.shareBattleResult(this.isVictoryResult),
            THEME.GOLD_AMBER,
            84,
            'secondarySlate'
        );
        this.resultShareLabel = this.createLabel(this.resultShareButton.node, '战绩分享', 0, 0, 18, THEME.HIGHLIGHT_GOLD);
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
        if (this.endlessMode && !this.isGameOver) {
            this.settleEndlessRun();
        }
        this.sceneMode = 'menu';
        this.sfxLastPlayedAt.clear();
        this.resetRunUpgrades();
        this.hideSkillRangePreview();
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
            Math.min(MAX_CAMPAIGN_STAGE, this.save.maxCompletedStage + 1)
        ));
        this.weapon = this.resolveValidEquippedWeapon();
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

    private getModalHost(): ModalHost {
        return {
            gameRoot: this.gameRoot ?? null,
            createNode: (p, n, px, py) => this.createNode(p, n, px, py),
            createPanel: (p, n, px, py, w, h, primary, epic, sprite) => this.createPanel(p, n, px, py, w, h, primary, epic, sprite),
            createStyledButton: (p, n, px, py, w, h, cb, accent, minW, variant, sprite, autoKey) =>
                this.createStyledButton(p, n, px, py, w, h, cb, accent, minW, variant, sprite, autoKey),
            createLabel: (p, text, px, py, size, color, outline) => this.createLabel(p, text, px, py, size, color, outline),
            setButtonState: (handle, state) => this.setButtonState(handle, state),
            pushModal: (type, node) => this.pushModal(type, node),
            closeModal: () => this.closeModal(),
            setLayerRecursively: (node) => this.setLayerRecursively(node)
        };
    }

    private getCampModalContext(): CampModalContext {
        return {
            host: this.getModalHost(),
            save: this.save,
            currentWeapon: this.weapon,
            activeSkillSlot: this.activeSkillSlot,
            setActiveSkillSlot: (slot) => { this.activeSkillSlot = slot; },
            skillNames: this.SKILL_NAMES,
            skillCooldowns: this.SKILL_COOLDOWNS,
            handles: this.campHandles,
            drawWeaponStateIcon: (node, weapon) => this.drawWeaponStateIcon(node, weapon),
            drawSkillIcon: (node, skill, size) => this.drawSkillIcon(node, skill, size),
            drawEmptySkillIcon: (node, size) => this.drawEmptySkillIcon(node, size),
            getUpgradeLevel: (type) => this.getUpgradeLevel(type),
            getUpgradeMaxLevel: (type) => this.getUpgradeMaxLevel(type),
            getUpgradeCost: (type) => this.getUpgradeCost(type),
            isSkillUnlocked: (skill) => this.isSkillUnlocked(skill),
            skillUnlockDescription: (skill) => this.skillUnlockDescription(skill),
            onPurchaseOrEquipBlade: () => this.purchaseOrEquipBlade(),
            onSelectWeapon: (weapon) => this.selectOrPurchaseWeapon(weapon),
            onBuyPermanentUpgrade: (type) => this.buyPermanentUpgrade(type),
            onEquipSkill: (skill) => this.equipSkill(skill)
        };
    }

    private openGallery() {
        openGalleryModalView({
            host: this.getModalHost(),
            save: this.save,
            btnSecondarySlateSprite: this.btnSecondarySlateSprite,
            soldierConfig: this.SOLDIER_CONFIG,
            soldierUnlockStage: this.SOLDIER_UNLOCK_STAGE,
            skillNames: this.SKILL_NAMES,
            skillCooldowns: this.SKILL_COOLDOWNS,
            enemyFrames: {
                club: this.skeletonClubSprite,
                archer: this.skeletonArcherSprite,
                spear: this.skeletonSpearSprite,
                swordShield: this.skeletonSwordShieldSprite,
                axe: this.skeletonAxeSprite,
                flail: this.skeletonFlailSprite,
                trident: this.skeletonTridentSprite,
                imp: this.skeletonImpSprite,
                drum: this.skeletonDrumSprite,
                necromancer: this.skeletonDrumSprite,
                siegeCart: null,
                boneGiant: this.boneGiantSprite || this.animFramesMap.get('bone_giant_walk')?.[0] || null,
                skeletonKing: this.boneGiantSprite || this.animFramesMap.get('bone_giant_walk')?.[0] || null
            },
            fallbackOrcSprite: this.orcSprite,
            fallbackTrollSprite: this.trollSprite,
            isSoldierUnlocked: (type) => this.isSoldierUnlocked(type),
            isSkillUnlocked: (skill) => this.isSkillUnlocked(skill),
            skillUnlockDescription: (skill) => this.skillUnlockDescription(skill),
            getSoldierFrame: (type) => this.getSoldierFrame(type),
            getCleanUnitFrame: (frame) => this.getCleanUnitFrame(frame),
            drawSoldierIcon: (node, type) => this.drawSoldierIcon(node, type),
            drawSkillIcon: (node, skill, size) => this.drawSkillIcon(node, skill, size),
            getAchievementProgress: (metric) => this.getAchievementProgress(metric),
            onClaimAchievement: (id) => this.claimAchievement(id),
            getEnemyBonusPct: (type) => this.getEnemyMilestoneBonusPct(type),
            onClaimEnemyMilestone: (type) => this.claimEnemyMilestone(type)
        });
    }

    private isDailyChallengeClearedToday(): boolean {
        return this.save.dailyChallengeDate === this.getLocalDateString() && this.save.dailyChallengeCleared;
    }

    private ensureDailyWeekReset(): string {
        const weekKey = getLocalWeekKey();
        if (this.save.dailyChallengeWeekKey !== weekKey) {
            this.save.dailyChallengeWeekKey = weekKey;
            this.save.dailyChallengeWeekCount = 0;
            this.save.dailyChallengeWeekChests = [];
        }
        return weekKey;
    }

    private hasClaimableDailyWeekChest(): boolean {
        const weekKey = getLocalWeekKey();
        if (this.save.dailyChallengeWeekKey !== weekKey) return false;
        const count = this.save.dailyChallengeWeekCount || 0;
        const claimed = this.save.dailyChallengeWeekChests || [];
        return DAILY_WEEK_CHESTS.some((chest) => count >= chest.days && !claimed.includes(chest.days));
    }

    private addHonorPoints(amount: number): { leveledUp: boolean; rankTitle: string } {
        const safeAmount = Math.max(0, Math.floor(amount));
        const prevRank = getHonorRank(this.save.honorPoints);
        this.save.honorPoints = Math.max(0, (this.save.honorPoints || 0) + safeAmount);
        const nextRank = getHonorRank(this.save.honorPoints);
        const leveledUp = nextRank.level > prevRank.level;
        if (leveledUp) {
            this.showMessage(
                `军衔晋升！【${nextRank.title}】开局初始银币 +${nextRank.startSilverBonus}`,
                nextRank.color
            );
        }
        return { leveledUp, rankTitle: nextRank.title };
    }

    private getAchievementProgress(metric: AchievementMetric): number {
        if (metric === 'totalKills') return this.save.totalKills;
        if (metric === 'perfectClears') return this.save.perfectClears;
        if (metric === 'totalSummons') return this.save.totalSummons;
        if (metric === 'highestEndlessWave') return this.save.highestEndlessWave;
        if (metric === 'dailyChallengeClears') return this.save.dailyChallengeClears;
        if (metric === 'threeStarStages') {
            const starsMap = this.save.stageStars || {};
            let count = 0;
            for (const key of Object.keys(starsMap)) {
                if ((starsMap as Record<string, number>)[key] >= 3) count++;
            }
            return count;
        }
        if (metric === 'totalResonances') return this.save.totalResonances || 0;
        if (metric === 'totalBossKills') return this.save.totalBossKills || 0;
        if (metric === 'skeletonKingMaxTier') return this.save.skeletonKingMaxTier || 0;
        if (metric === 'enemyMilestonesCount') {
            let count = 0;
            const record = this.save.enemyMilestoneClaimed || {};
            for (const type of ENEMY_TYPES) {
                if (type === 'skeletonKing') continue;
                count += (record[type] || []).length;
            }
            return count;
        }
        const soldierTypes: SoldierType[] = ['infantry', 'archer', 'spearman', 'heavy', 'healer', 'knight', 'giant', 'bomber'];
        return soldierTypes.filter((type) => this.isSoldierUnlocked(type)).length;
    }

    private getEnemyMilestoneBonusPct(type: EnemyType): number {
        const claimed = this.save.enemyMilestoneClaimed?.[type] ?? [];
        const milestones = type === 'skeletonKing' ? BOSS_KILL_MILESTONES : ENEMY_KILL_MILESTONES;
        let bonusPct = 0;
        for (const m of milestones) {
            if (claimed.includes(m.target)) {
                bonusPct = Math.max(bonusPct, m.bonusPct);
            }
        }
        return bonusPct;
    }

    private hasClaimableEnemyMilestone(): boolean {
        return ENEMY_TYPES.some((type) => {
            const kills = this.save.enemyKills?.[type] ?? 0;
            const claimed = this.save.enemyMilestoneClaimed?.[type] ?? [];
            const milestones = type === 'skeletonKing' ? BOSS_KILL_MILESTONES : ENEMY_KILL_MILESTONES;
            return milestones.some((m) => kills >= m.target && !claimed.includes(m.target));
        });
    }

    private claimEnemyMilestone(type: EnemyType): boolean {
        const kills = this.save.enemyKills?.[type] ?? 0;
        if (!this.save.enemyMilestoneClaimed) this.save.enemyMilestoneClaimed = {};
        const claimed = this.save.enemyMilestoneClaimed[type] ?? [];
        const milestones = type === 'skeletonKing' ? BOSS_KILL_MILESTONES : ENEMY_KILL_MILESTONES;
        const targetMilestone = milestones.find((m) => kills >= m.target && !claimed.includes(m.target));
        if (!targetMilestone) return false;
        claimed.push(targetMilestone.target);
        this.save.enemyMilestoneClaimed[type] = claimed;
        this.save.gold += targetMilestone.rewardGold;
        this.savePersistentData();
        this.playSfx('sfx_coin_collect', { cooldown: 0.08, volume: 0.9, fallback: () => this.sound.playUpgrade() });
        this.showMessage(
            `图鉴里程碑【${ENEMY_GALLERY_NAMES[type]}】+${targetMilestone.rewardGold} 金币（克制 +${targetMilestone.bonusPct}%）`,
            THEME.HIGHLIGHT_GOLD
        );
        if (this.sceneMode === 'menu') this.refreshMainMenuUI();
        return true;
    }

    private hasClaimableAchievement(): boolean {
        return ACHIEVEMENTS.some(
            (ach) => !this.save.achievementClaimed.includes(ach.id) && this.getAchievementProgress(ach.metric) >= ach.target
        ) || this.hasClaimableEnemyMilestone();
    }

    private claimAchievement(id: string): boolean {
        const ach = ACHIEVEMENTS.find((item) => item.id === id);
        if (!ach || this.save.achievementClaimed.includes(id)) return false;
        if (this.getAchievementProgress(ach.metric) < ach.target) return false;
        this.save.achievementClaimed.push(id);
        this.save.gold += ach.rewardGold;
        const honorRes = this.addHonorPoints(ach.rewardHonor);
        this.savePersistentData();
        this.playSfx('sfx_coin_collect', { cooldown: 0.08, volume: 0.9, fallback: () => this.sound.playUpgrade() });
        if (!honorRes.leveledUp) {
            this.showMessage(
                `成就达成【${ach.title}】+${ach.rewardGold} 金币 · +${ach.rewardHonor} 荣誉`,
                THEME.HIGHLIGHT_GOLD
            );
        }
        if (this.sceneMode === 'menu') this.refreshMainMenuUI();
        return true;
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
        openSignInModalView({
            host: this.getModalHost(),
            save: this.save,
            getLocalDateString: () => this.getLocalDateString(),
            onClaimSignIn: () => this.claimSignInReward()
        });
    }

    private syncStamina(): number {
        const now = Date.now();
        let cur = this.save.stamina ?? STAMINA_MAX;
        let updatedAt = this.save.staminaUpdatedAt ?? now;
        if (cur >= STAMINA_MAX) {
            this.save.stamina = STAMINA_MAX;
            this.save.staminaUpdatedAt = now;
            return STAMINA_MAX;
        }
        const elapsedSec = Math.floor((now - updatedAt) / 1000);
        const gained = Math.floor(elapsedSec / STAMINA_REGEN_SECONDS);
        if (gained > 0) {
            cur = Math.min(STAMINA_MAX, cur + gained);
            updatedAt = cur >= STAMINA_MAX ? now : updatedAt + gained * STAMINA_REGEN_SECONDS * 1000;
            this.save.stamina = cur;
            this.save.staminaUpdatedAt = updatedAt;
            this.savePersistentData();
        }
        return cur;
    }

    private tryConsumeStamina(cost: number): boolean {
        const cur = this.syncStamina();
        if (cur < cost) {
            const potions = this.save.staminaPotions ?? 0;
            if (potions > 0) {
                this.save.staminaPotions = potions - 1;
                this.save.stamina = Math.min(STAMINA_MAX, cur + STAMINA_POTION_VALUE);
                this.save.staminaUpdatedAt = Date.now();
                this.showMessage(`体力不足，已自动使用 1 瓶体力药（+${STAMINA_POTION_VALUE}）`, THEME.ALLY_GREEN);
                return this.tryConsumeStamina(cost);
            }
            this.showMessage(`体力不足（需 ${cost}，当前 ${cur}/${STAMINA_MAX}），请签到领取或稍后恢复`, new Color(255, 139, 91));
            return false;
        }
        this.save.stamina = cur - cost;
        if (cur >= STAMINA_MAX) this.save.staminaUpdatedAt = Date.now();
        this.savePersistentData();
        if (this.sceneMode === 'menu') this.refreshMainMenuUI();
        return true;
    }

    private claimSignInReward() {
        const today = this.getLocalDateString();
        if (this.save.lastSignInDate === today || this.save.signInDays >= SIGN_IN_REWARDS.length) return;
        const item = SIGN_IN_ITEMS[this.save.signInDays];
        if (!item) return;
        this.save.signInDays++;
        this.save.lastSignInDate = today;
        this.save.gold += item.gold;
        if (item.staminaPotions) this.save.staminaPotions = (this.save.staminaPotions ?? 0) + item.staminaPotions;
        if (item.doubleSilverTickets) this.save.doubleSilverTickets = (this.save.doubleSilverTickets ?? 0) + item.doubleSilverTickets;
        if (item.freeRerollTickets) this.save.freeRerollTickets = (this.save.freeRerollTickets ?? 0) + item.freeRerollTickets;
        this.playSfx('sfx_coin_collect', { cooldown: 0.06, volume: 0.6 });
        this.savePersistentData();
        this.showMessage(`签到成功！${item.label}`, THEME.HIGHLIGHT_GOLD);
        if (this.save.signInDays >= 7 && !this.isHeroUnlocked('ranger')) {
            this.grantHeroUnlock('ranger', '七日签到达成');
        }
        this.refreshMainMenuUI();
        this.closeModal();
        this.openSignInModal();
    }

    private openDailyTasksModal() {
        openDailyTasksModalView({
            host: this.getModalHost(),
            save: this.save,
            getLocalDateString: () => this.getLocalDateString(),
            getDailyTaskProgress: (index) => this.getDailyTaskProgress(index),
            resetDailyTasksIfNeeded: () => this.resetDailyTasksIfNeeded(),
            savePersistentData: () => this.savePersistentData(),
            onClaimDailyTask: (index) => this.claimDailyTask(index)
        });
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

        const settingsBtn = this.createStyledButton(
            panel,
            'PauseSettings',
            0,
            -49,
            340,
            76,
            () => this.openSettingsModal(),
            THEME.BORDER_GOLD
        );
        this.createLabel(settingsBtn.node, '设置', 0, 0, 19, THEME.TEXT_WARM_WHITE);
        const home = this.createStyledButton(panel, 'PauseReturnToMenu', 0, -146, 340, 76, () => this.returnToMainMenu(), THEME.ENEMY_RED);
        this.createLabel(home.node, this.endlessMode ? '结算离开' : '返回主界面', 0, 0, 19, THEME.TEXT_WARM_WHITE);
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
        openCampModalView(this.getCampModalContext());
    }

    private refreshCampUI() {
        if (!this.modalNode || !this.modalNode.isValid) return;
        refreshCampModalUI(this.getCampModalContext());
    }

    private resolveValidEquippedWeapon(): WeaponType {
        if (this.save.equippedWeapon === 'hammer' && this.save.hammerUnlocked) return 'hammer';
        if (this.save.equippedWeapon === 'blade' && this.save.bladeUnlocked) return 'blade';
        return 'shotgun';
    }

    private getUnlockedWeapons(): WeaponType[] {
        const list: WeaponType[] = ['shotgun'];
        if (this.save.bladeUnlocked) list.push('blade');
        if (this.save.hammerUnlocked) list.push('hammer');
        return list;
    }

    private getWeaponDisplayName(weapon: WeaponType): string {
        if (weapon === 'hammer') return '雷霆战锤';
        if (weapon === 'blade') return '烈焰大刀';
        return '散弹枪';
    }

    private selectOrPurchaseWeapon(target: WeaponType) {
        const isUnlocked = target === 'shotgun'
            || (target === 'blade' && this.save.bladeUnlocked)
            || (target === 'hammer' && Boolean(this.save.hammerUnlocked));
        if (!isUnlocked) {
            const cost = target === 'hammer' ? HAMMER_UNLOCK_COST : BLADE_UNLOCK_COST;
            const name = this.getWeaponDisplayName(target);
            if (this.save.gold < cost) {
                this.showMessage(`需要 ${cost} 局外金币购买${name}`, new Color(255, 139, 91));
                return;
            }
            this.save.gold -= cost;
            if (target === 'blade') this.save.bladeUnlocked = true;
            if (target === 'hammer') this.save.hammerUnlocked = true;
            this.recordDailyTaskProgress('upgrades');
            this.showMessage(`已解锁并装备：${name}！`, THEME.HIGHLIGHT_GOLD);
        }
        this.save.equippedWeapon = target;
        this.weapon = target;
        this.playSfx('sfx_upgrade', { cooldown: 0.08, volume: 0.9, fallback: () => this.sound.playUpgrade() });
        if (this.sceneMode === 'battle') this.syncHeroAfterWeaponChange();
        this.savePersistentData();
        this.refreshCampUI();
        this.refreshCurrencyUI('gold');
    }

    private purchaseOrEquipBlade() {
        if (!this.save.bladeUnlocked) {
            this.selectOrPurchaseWeapon('blade');
            return;
        }
        if (!this.save.hammerUnlocked) {
            this.selectOrPurchaseWeapon('hammer');
            return;
        }
        const unlocked = this.getUnlockedWeapons();
        const nextIdx = (unlocked.indexOf(this.save.equippedWeapon) + 1) % unlocked.length;
        this.selectOrPurchaseWeapon(unlocked[nextIdx]);
    }

    private getUpgradeLevel(type: PermanentUpgrade): number {
        if (type === 'health') return this.save.healthLevel;
        if (type === 'attack') return this.save.attackLevel;
        if (type === 'weapon') return this.save.weaponLevel;
        if (type === 'legion') return this.save.legionLevel ?? 0;
        if (type === 'fortress') return this.save.fortressLevel ?? 0;
        return this.save.skillPowerLevel;
    }

    private getUpgradeMaxLevel(type: PermanentUpgrade): number {
        return type === 'weapon' ? 10 : 10;
    }

    private getUpgradeCost(type: PermanentUpgrade): number {
        const bases: Record<PermanentUpgrade, number> = {
            health: 100,
            attack: 130,
            weapon: 160,
            skill: 145,
            legion: 120,
            fortress: 110
        };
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
        else if (type === 'legion') this.save.legionLevel = (this.save.legionLevel ?? 0) + 1;
        else if (type === 'fortress') this.save.fortressLevel = (this.save.fortressLevel ?? 0) + 1;
        else this.save.skillPowerLevel++;
        this.playSfx('sfx_upgrade', { cooldown: 0.08, volume: 0.9, fallback: () => this.sound.playUpgrade() });
        this.recordDailyTaskProgress('upgrades');
        this.savePersistentData();
        if (type === 'health' && this.sceneMode === 'battle' && this.hero?.node?.isValid) {
            const oldMax = this.hero.maxHp;
            this.hero.maxHp += 22;
            this.hero.hp += this.hero.maxHp - oldMax;
            this.drawHeroHp();
        } else if (type === 'fortress' && this.sceneMode === 'battle') {
            this.gateHp = Math.min(this.gateMaxHp, this.gateHp + 25);
            this.gateBufferHp = Math.max(this.gateBufferHp, this.gateHp);
            this.drawGateBar();
            this.refreshBattleDefenseButtons();
        } else if (type === 'legion' && this.sceneMode === 'battle') {
            const newMult = 1 + (this.save.legionLevel ?? 0) * 0.1;
            for (const soldier of this.soldiers) {
                if (soldier.hp <= 0 || !soldier.node?.isValid) continue;
                const oldMax = soldier.maxHp;
                const nextMax = Math.round(this.SOLDIER_CONFIG[soldier.type].hp * newMult);
                const delta = Math.max(0, nextMax - oldMax);
                soldier.maxHp = nextMax;
                soldier.hp = Math.min(nextMax, soldier.hp + delta);
                soldier.bufferHp = Math.max(soldier.bufferHp, soldier.hp);
            }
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
        openStageSelectModalView({
            host: this.getModalHost(),
            save: this.save,
            stagePage: this.stagePage,
            setStagePage: (page) => { this.stagePage = page; },
            currentStage: this.currentStage,
            endlessMode: this.endlessMode,
            dailyChallengeClearedToday: this.isDailyChallengeClearedToday(),
            stageNames: this.STAGE_NAMES,
            onStartCampaign: (stage) => this.startCampaign(stage),
            onStartEndless: () => this.startEndless(),
            onStartDailyChallenge: () => this.startDailyChallenge(),
            onClaimStarChest: (starsTarget) => this.claimStarChest(starsTarget)
        });
    }

    private hasClaimableStarChest(): boolean {
        const starsMap = this.save.stageStars || {};
        let totalStars = 0;
        for (let s = 1; s <= 30; s++) {
            totalStars += starsMap[s] || 0;
        }
        const claimed = this.save.starChestsClaimed || [];
        return STAGE_STAR_CHESTS.some((chest) => totalStars >= chest.stars && claimed.indexOf(chest.stars) < 0);
    }

    private claimStarChest(starsTarget: number) {
        const chest = STAGE_STAR_CHESTS.find((c) => c.stars === starsTarget);
        if (!chest) return;
        const starsMap = this.save.stageStars || {};
        let totalStars = 0;
        for (let s = 1; s <= 30; s++) {
            totalStars += starsMap[s] || 0;
        }
        const claimed = this.save.starChestsClaimed || [];
        if (totalStars < chest.stars || claimed.indexOf(chest.stars) >= 0) return;
        claimed.push(chest.stars);
        this.save.starChestsClaimed = claimed;
        this.save.gold += chest.rewardGold;
        this.playSfx('sfx_coin_collect', { cooldown: 0.08, volume: 0.9, fallback: () => this.sound.playUpgrade() });
        this.savePersistentData();
        this.refreshCurrencyUI('gold');
        this.openStageSelect();
        this.showMessage(`领取 ${chest.stars}★ 宝箱：+${chest.rewardGold} 金币！`, THEME.HIGHLIGHT_GOLD);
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
            this.campHandles = createEmptyCampUIHandles();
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
        if (stage < 1 || stage > MAX_CAMPAIGN_STAGE || stage > this.save.maxCompletedStage + 1) return;
        if (!this.tryConsumeStamina(STAMINA_COST_STAGE)) return;
        this.sound.unlock();
        this.closeModal();
        this.currentStage = stage;
        this.endlessMode = false;
        this.dailyChallengeMode = false;
        this.throneRaidMode = false;
        this.dailyBonusAffix = null;
        this.endlessAffixes = [];
        this.save.selectedStage = stage;
        this.savePersistentData();
        this.safeInitGame();
    }

    private startEndless() {
        if (this.save.maxCompletedStage < ENDLESS_UNLOCK_STAGE) {
            this.showMessage(`通关第 ${ENDLESS_UNLOCK_STAGE} 关后解锁无尽守城`, new Color(255, 139, 91));
            return;
        }
        if (!this.tryConsumeStamina(STAMINA_COST_ENDLESS)) return;
        this.sound.unlock();
        this.closeModal();
        this.currentStage = Math.max(5, Math.min(MAX_CAMPAIGN_STAGE, this.save.maxCompletedStage));
        this.endlessMode = true;
        this.dailyChallengeMode = false;
        this.throneRaidMode = false;
        this.dailyBonusAffix = null;
        this.endlessAffixes = [];
        this.safeInitGame();
    }

    private startDailyChallenge() {
        if (this.save.maxCompletedStage < DAILY_CHALLENGE_UNLOCK_STAGE) {
            this.showMessage(`通关第 ${DAILY_CHALLENGE_UNLOCK_STAGE} 关后解锁每日挑战`, new Color(255, 139, 91));
            return;
        }
        this.openDailyChallengeModal();
    }

    private openDailyChallengeModal() {
        const dateKey = this.getLocalDateString();
        const weekKey = this.ensureDailyWeekReset();
        const { base, bonus } = this.getDailyChallengeAffixPair(dateKey);
        openDailyChallengeModalView({
            host: this.getModalHost(),
            save: this.save,
            dateKey,
            weekKey,
            baseAffix: base,
            bonusAffix: bonus,
            clearedToday: this.isDailyChallengeClearedToday(),
            equippedWeapon: this.save.equippedWeapon,
            skillLoadout: this.save.skillLoadout,
            skillNames: this.SKILL_NAMES,
            onStartChallenge: () => this.launchDailyChallengeBattle(),
            onOpenCamp: () => {
                this.closeModal();
                this.openCamp();
            },
            onClaimWeekChest: (days) => this.claimDailyWeekChest(days)
        });
    }

    private claimDailyWeekChest(days: number) {
        const weekKey = this.ensureDailyWeekReset();
        const chest = DAILY_WEEK_CHESTS.find((c) => c.days === days);
        if (!chest) return;
        if (this.save.dailyChallengeWeekCount < chest.days) return;
        if (this.save.dailyChallengeWeekChests.includes(chest.days)) return;
        this.save.dailyChallengeWeekChests.push(chest.days);
        this.save.gold += chest.rewardGold;
        if (chest.rewardHonor > 0) this.addHonorPoints(chest.rewardHonor);
        this.savePersistentData();
        this.playSfx('sfx_coin_collect', { cooldown: 0.08, volume: 0.9, fallback: () => this.sound.playUpgrade() });
        const bonusHonorText = chest.rewardHonor > 0 ? ` · +${chest.rewardHonor} 荣誉` : '';
        this.showMessage(`领取周常 ${chest.days} 天宝箱：+${chest.rewardGold} 金币${bonusHonorText}`, THEME.HIGHLIGHT_GOLD);
        this.closeModal();
        this.openDailyChallengeModal();
        if (this.sceneMode === 'menu') this.refreshMainMenuUI();
        void weekKey;
    }

    private launchDailyChallengeBattle() {
        if (this.save.maxCompletedStage < DAILY_CHALLENGE_UNLOCK_STAGE) {
            this.showMessage(`通关第 ${DAILY_CHALLENGE_UNLOCK_STAGE} 关后解锁每日挑战`, new Color(255, 139, 91));
            return;
        }
        if (!this.tryConsumeStamina(STAMINA_COST_DAILY)) return;
        this.sound.unlock();
        this.closeModal();
        const { base, bonus } = this.getDailyChallengeAffixPair();
        this.currentStage = Math.max(5, Math.min(24, this.save.maxCompletedStage + 2));
        this.endlessMode = false;
        this.dailyChallengeMode = true;
        this.throneRaidMode = false;
        this.endlessAffixes = [base];
        this.dailyBonusAffix = bonus;
        this.safeInitGame();
        this.showMessage(`今日词缀：${ENDLESS_AFFIXES[base].name} · ${DAILY_BONUS_AFFIXES[bonus].name}`, THEME.HIGHLIGHT_GOLD);
    }

    private isThroneRaidUnlocked(): boolean {
        return this.save.maxCompletedStage >= THRONE_RAID_UNLOCK_STAGE;
    }

    private resetDailyKingAttemptsIfNeeded(): boolean {
        const today = this.getLocalDateString();
        if (this.save.dailyKingDate !== today) {
            this.save.dailyKingDate = today;
            this.save.dailyKingAttempts = 0;
            return true;
        }
        return false;
    }

    private getThroneRaidRemainingInfo(): { used: number; freeRemaining: number; adRemaining: number } {
        if (this.resetDailyKingAttemptsIfNeeded()) {
            this.savePersistentData();
        }
        const used = Math.max(0, this.save.dailyKingAttempts ?? 0);
        const freeRemaining = Math.max(0, THRONE_RAID_FREE_DAILY_LIMIT - used);
        const totalLimit = THRONE_RAID_FREE_DAILY_LIMIT + THRONE_RAID_AD_DAILY_LIMIT;
        const adRemaining = used >= THRONE_RAID_FREE_DAILY_LIMIT
            ? Math.max(0, totalLimit - used)
            : THRONE_RAID_AD_DAILY_LIMIT;
        return { used, freeRemaining, adRemaining };
    }

    private openThroneRaidModal() {
        if (!this.isThroneRaidUnlocked()) {
            this.showMessage(`通关第 ${THRONE_RAID_UNLOCK_STAGE} 关后解锁王座讨伐`, new Color(255, 139, 91));
            return;
        }
        const tier = Math.max(1, this.save.skeletonKingTier ?? 1);
        const maxTier = Math.max(0, this.save.skeletonKingMaxTier ?? 0);
        const evo = getSkeletonKingEvolution(tier);
        const quota = this.getThroneRaidRemainingInfo();
        const kingPref = this.getSkeletonKingAnimPrefix(tier);
        const rawKingFrame = this.animFramesMap.get(`${kingPref}_walk`)?.[0] || this.getEnemyFrame('skeletonKing', true);
        openThroneRaidModalView({
            host: this.getModalHost(),
            save: this.save,
            tier,
            maxTier,
            evo,
            kingSprite: rawKingFrame ? this.getCleanUnitFrame(rawKingFrame) : null,
            freeRemaining: quota.freeRemaining,
            adRemaining: quota.adRemaining,
            isAdShowing: this.isRewardedVideoAdShowing,
            equippedWeapon: this.save.equippedWeapon,
            skillLoadout: this.save.skillLoadout,
            skillNames: this.SKILL_NAMES,
            onStartFreeRaid: () => this.launchThroneRaidBattle(false),
            onWatchAdRaid: () => {
                this.showRewardedVideoAd('王座讨伐追加 1 次', () => {
                    this.launchThroneRaidBattle(true);
                });
            },
            onOpenCamp: () => {
                this.closeModal();
                this.openCamp();
            }
        });
    }

    private launchThroneRaidBattle(fromAd: boolean) {
        if (!this.isThroneRaidUnlocked()) {
            this.showMessage(`通关第 ${THRONE_RAID_UNLOCK_STAGE} 关后解锁王座讨伐`, new Color(255, 139, 91));
            return;
        }
        const quota = this.getThroneRaidRemainingInfo();
        if (!fromAd && quota.freeRemaining <= 0) {
            this.showMessage('今日免费讨伐次数已用完，可看广告追加', THEME.GOLD_AMBER);
            return;
        }
        if (fromAd && quota.adRemaining <= 0) {
            this.showMessage('今日王座讨伐次数已用完', THEME.TEXT_WARM_GRAY);
            return;
        }
        this.save.dailyKingAttempts = (this.save.dailyKingAttempts ?? 0) + 1;
        this.save.dailyKingDate = this.getLocalDateString();
        this.savePersistentData();
        this.sound.unlock();
        this.closeModal();
        this.throneRaidTier = Math.max(1, this.save.skeletonKingTier ?? 1);
        this.currentStage = 30;
        this.endlessMode = false;
        this.dailyChallengeMode = false;
        this.throneRaidMode = true;
        this.endlessAffixes = [];
        this.dailyBonusAffix = null;
        this.safeInitGame();
    }

    private hasDailyBonusAffix(affix: DailyBonusAffixType): boolean {
        return this.dailyChallengeMode && this.dailyBonusAffix === affix;
    }

    private hasEndlessAffix(affix: EndlessAffixType): boolean {
        return (this.endlessMode || this.dailyChallengeMode) && this.endlessAffixes.includes(affix);
    }

    private getDailyChallengeAffixPair(dateKey = this.getLocalDateString()): {
        base: EndlessAffixType;
        bonus: DailyBonusAffixType;
    } {
        let seed = 0;
        for (let i = 0; i < dateKey.length; i++) {
            seed = (seed * 31 + dateKey.charCodeAt(i)) >>> 0;
        }
        const baseIdx = seed % ENDLESS_AFFIX_KEYS.length;
        const bonusIdx = (seed >>> 5) % DAILY_BONUS_AFFIX_KEYS.length;
        return {
            base: ENDLESS_AFFIX_KEYS[baseIdx],
            bonus: DAILY_BONUS_AFFIX_KEYS[bonusIdx]
        };
    }

    private rollNextEndlessAffix() {
        const candidates = ENDLESS_AFFIX_KEYS.filter((id) => !this.endlessAffixes.includes(id));
        const pool = candidates.length > 0 ? candidates : ENDLESS_AFFIX_KEYS;
        const picked = pool[Math.floor(Math.random() * pool.length)];
        if (this.endlessAffixes.length >= 3) {
            this.endlessAffixes.shift();
        }
        this.endlessAffixes.push(picked);
        const cfg = ENDLESS_AFFIXES[picked];
        this.showMessage(`无尽词缀【${cfg.name}】：${cfg.desc}`, cfg.color);
    }

    private createSummonButtons(parent: Node) {
        const types: SoldierType[] = ['infantry', 'archer', 'spearman', 'heavy', 'healer', 'knight', 'giant', 'bomber'];
        const colXs = [-252, -84, 84, 252];
        const ys = [-59, -153];
        types.forEach((type, index) => {
            const btnX = colXs[index % 4];
            const btnY = ys[Math.floor(index / 4)];
            const btnW = 160;
            const cfg = this.SOLDIER_CONFIG[type];
            const btn = this.createStyledButton(
                parent,
                `Summon_${type}`,
                btnX,
                btnY,
                btnW,
                84,
                () => this.summon(type),
                cfg.color,
                84,
                'default',
                undefined,
                'btn_battle_card'
            );
            this.soldierButtons[type] = btn;
            btn.node.on(Node.EventType.TOUCH_START, () => {
                this.holdSummonType = type;
                this.holdSummonDelay = 0.34;
                this.holdSummonInterval = 0;
            });
            const stopHoldSummon = () => {
                if (this.holdSummonType === type) {
                    this.holdSummonType = null;
                }
            };
            btn.node.on(Node.EventType.TOUCH_END, stopHoldSummon);
            btn.node.on(Node.EventType.TOUCH_CANCEL, stopHoldSummon);

            // 上图标、中名称、下价格标签（带银锭小图标），保持 4x2 紧凑格内三层留白互不遮挡
            const frame = this.getSoldierFrame(type);
            if (frame) {
                const iconNode = this.createNode(btn.node, 'UnitSprite', 0, 22);
                iconNode.addComponent(UITransform).setContentSize(30, 30);
                const sprite = iconNode.addComponent(Sprite);
                sprite.sizeMode = Sprite.SizeMode.CUSTOM;
                sprite.spriteFrame = this.getCleanUnitFrame(frame);
            } else {
                const badgeNode = this.createNode(btn.node, 'UnitBadge', 0, 22);
                this.drawSoldierIcon(badgeNode, type);
                badgeNode.setScale(0.60, 0.60, 1);
            }

            const nameLabel = this.createLabel(btn.node, cfg.name, 0, -5, 13, THEME.TEXT_WARM_WHITE);
            nameLabel.node.getComponent(UITransform)!.setContentSize(btnW - 12, 20);
            nameLabel.enableWrapText = false;
            nameLabel.lineHeight = 18;
            this.soldierButtonLabels[type] = nameLabel;

            this.drawCurrencyGlyph(btn.node, -30, -26, 'silver', 0.56);
            const costLabel = this.createLabel(btn.node, `${this.getSoldierSummonCost(type)}`, 12, -26, 12, THEME.SILVER_BLUE);
            costLabel.node.getComponent(UITransform)!.setContentSize(92, 20);
            costLabel.enableWrapText = false;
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
        if (type === 'giant') return this.templeGiantSprite || this.animFramesMap.get('temple_giant_walk')?.[0] || null;
        if (type === 'bomber') {
            if (!this.dwarfBomberSprite && !this.chapter4Loaded) this.loadChapter4Assets();
            return this.dwarfBomberSprite || null;
        }
        return null;
    }

    private getSoldierSummonCost(type: SoldierType): number {
        const affixDiscount = (this.hasEndlessAffix('silverRush') ? 2 : 0) +
            (this.hasDailyBonusAffix('rapidBarracks') ? 2 : 0);
        return Math.max(
            5,
            this.SOLDIER_CONFIG[type].cost - (this.roguelikeUpgradeStacks.barracksDiscount > 0 ? Math.min(6, this.roguelikeUpgradeStacks.barracksDiscount + 1) : 0) - affixDiscount
        );
    }

    private summon(type: SoldierType, free = false, silent = false) {
        if (this.isGameOver || (this.modalOpen && !free)) return;
        const cfg = this.SOLDIER_CONFIG[type];
        if (this.soldiers.length >= this.MAX_ACTIVE_SOLDIERS) {
            if (!silent) {
                this.showMessage(`兵力已达上限（${this.MAX_ACTIVE_SOLDIERS}）`, new Color(255, 139, 91));
            }
            return;
        }
        if (!free && !this.isSoldierUnlocked(type)) {
            if (!silent) {
                this.showMessage(`通关第 ${this.SOLDIER_UNLOCK_STAGE[type]} 关解锁${cfg.name}`, new Color(255, 139, 91));
            }
            return;
        }
        const cost = free ? 0 : this.getSoldierSummonCost(type);
        if (!free && this.silver < cost) {
            if (!silent) {
                this.showMessage('银锭不足', new Color(255, 125, 90));
            }
            return;
        }
        this.silver -= cost;
        this.save.totalSummons++;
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
        const legionHpMult = 1 + (this.save.legionLevel ?? 0) * 0.1;
        const loneWolfHpMult = this.hasDailyBonusAffix('loneWolf') ? 0.75 : 1;
        const scaledSoldierHp = Math.max(1, Math.round(cfg.hp * legionHpMult * loneWolfHpMult));
        this.drawBufferedBar(bar, 36, 6, scaledSoldierHp, scaledSoldierHp, scaledSoldierHp, THEME.ALLY_GREEN, THEME.BORDER_GOLD);
        const anim = this.createUnitAnim(
            body,
            type === 'giant' || type === 'knight' || type === 'heavy' ? 24 : 20,
            this.WALK_PROFILES[type],
            -22
        );
        this.soldiers.push({
            type, x, yOffset, hp: scaledSoldierHp, maxHp: scaledSoldierHp, bufferHp: scaledSoldierHp,
            attackCd: 0.25, node, body, bar, anim,
            animFrameTimer: 0, animFrameIndex: 0
        });
        this.sortUnitDepth();
        this.updateSoldierSynergies(true);
        this.playSfx('sfx_summon', { cooldown: 0.06, volume: 0.8, fallback: () => this.sound.playBuild() });
        this.refreshCurrencyUI('silver');
        if (!free && this.tutorialStep === 0) {
            this.advanceTutorial(0);
        }
    }

    private onBattlefieldTouch(event: EventTouch) {
        if (this.isGameOver || this.modalOpen || this.hero.reviveTimer > 0) return;
        this.sound.unlock();
        this.handleAudioUserInteraction();
        const pos = event.getUILocation();
        const local = this.world.getComponent(UITransform)!.convertToNodeSpaceAR(new Vec3(pos.x, pos.y, 0));
        this.hero.targetX = Math.max(this.HERO_MIN_X, Math.min(this.getHeroMaxX(), local.x));
        if (Math.abs(this.hero.targetX - this.hero.x) > 2) {
            this.hero.facingRight = this.hero.targetX > this.hero.x;
        }
        if (this.heroAutoMove) {
            this.heroManualOverrideTimer = 2.5;
        }
        this.spawnMoveMarker(this.hero.targetX);
        if (this.tutorialStep === 1) {
            this.advanceTutorial(1);
        }
    }

    private upgradeHero() {
        if (this.isGameOver || this.modalOpen || this.hero.level >= this.getHeroUpgradeMaxLevel()) return;
        const cost = this.HERO_UPGRADE_COSTS[this.hero.level - 1];
        if (this.silver < cost) {
            this.showMessage('银锭不足', new Color(255, 125, 90));
            return;
        }
        this.silver -= cost;
        this.save.totalSummons++;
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

    private getHeroUpgradeMaxLevel(): number {
        return this.endlessMode ? 10 : 5;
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

    private openRoguelikeUpgradeModal(isReroll = false) {
        openRoguelikeUpgradeModalView({
            host: this.getModalHost(),
            gameRoot: this.gameRoot,
            weapon: this.weapon,
            currentStage: this.currentStage,
            endlessMode: this.endlessMode,
            dailyChallengeMode: this.dailyChallengeMode,
            roguelikeRerollUsed: this.roguelikeRerollUsed,
            btnPrimaryGoldSprite: this.btnPrimaryGoldSprite,
            stacks: this.roguelikeUpgradeStacks,
            isArcherUnlocked: () => this.isSoldierUnlocked('archer'),
            onChooseUpgrade: (upgrade) => this.chooseRoguelikeUpgrade(upgrade),
            onUseFreeReroll: () => {
                this.roguelikeRerollUsed = true;
                this.closeModal();
                this.openRoguelikeUpgradeModal(true);
            },
            onWatchAdReroll: () => {
                this.showRewardedVideoAd('刷新战局强化词条', () => {
                    this.closeModal();
                    this.openRoguelikeUpgradeModal(true);
                });
            },
            pushModal: (type, overlay) => this.pushModal(type, overlay)
        }, isReroll);
    }

    private chooseRoguelikeUpgrade(upgrade: RoguelikeUpgradeType) {
        this.closeModal();
        const prevResonances = new Set(
            ROGUELIKE_RESONANCES.filter((r) => this.hasRoguelikeResonance(r.id)).map((r) => r.id)
        );
        this.roguelikeUpgradeStacks[upgrade]++;
        if (upgrade === 'heroPower') {
            this.roguelikeShotgunPelletBonus = Math.min(6, this.roguelikeUpgradeStacks.heroPower + 1);
            this.roguelikeBladeRangeStacks = this.roguelikeUpgradeStacks.heroPower;
        } else if (upgrade === 'barracksDiscount') {
            this.refreshCurrencyUI('silver');
        } else if (upgrade === 'soldierFrenzy') {
            const prevStacks = this.roguelikeUpgradeStacks.soldierFrenzy - 1;
            const nextStacks = this.roguelikeUpgradeStacks.soldierFrenzy;
            const previousMultiplier = prevStacks > 0 ? 1 - Math.min(48, 10 + prevStacks * 8) / 100 : 1;
            const multiplier = nextStacks > 0 ? 1 - Math.min(48, 10 + nextStacks * 8) / 100 : 1;
            for (const soldier of this.soldiers) soldier.attackCd *= multiplier / previousMultiplier;
        } else if (upgrade === 'gateFortitude') {
            const tier = this.roguelikeUpgradeStacks.gateFortitude;
            const gateHeal = 20 + tier * 10;
            this.gateHp = Math.min(this.gateMaxHp, this.gateHp + gateHeal);
            this.gateBufferHp = Math.max(this.gateBufferHp, this.gateHp);
            this.hero.maxHp += 35;
            this.drawGateBar();
            this.drawHeroHp();
        } else if (upgrade === 'skillMastery' || upgrade === 'skillEcho') {
            const stacks = this.roguelikeUpgradeStacks[upgrade];
            const prevStacks = stacks - 1;
            const calcMult = upgrade === 'skillMastery'
                ? (s: number) => (s > 0 ? 1 - Math.min(45, 10 + s * 7) / 100 : 1)
                : (s: number) => (s > 0 ? 1 - Math.min(35, 8 + s * 5) / 100 : 1);
            const factor = calcMult(stacks) / calcMult(prevStacks);
            for (const skill of Object.keys(this.skillCooldowns) as SkillType[]) {
                this.skillCooldowns[skill] *= factor;
            }
            this.refreshSkillCooldowns();
        }
        this.refreshRoguelikeOverviewButton();
        for (const res of ROGUELIKE_RESONANCES) {
            if (!prevResonances.has(res.id) && this.hasRoguelikeResonance(res.id)) {
                this.save.totalResonances = (this.save.totalResonances || 0) + 1;
                this.savePersistentData();
                this.showMessage(`流派共鸣激活：【${res.name}】`, res.color);
                this.showResonanceUnlockBanner(res.name, res.desc, res.color);
            }
        }
    }

    private showResonanceUnlockBanner(name: string, desc: string, accentColor: Color) {
        if (!this.gameRoot?.isValid) return;
        this.playSfx('sfx_upgrade', { cooldown: 0.05, volume: 1.0, fallback: () => this.sound.playVictory() });
        this.triggerScreenShake(0.32);

        const banner = this.createNode(this.gameRoot, 'ResonanceUnlockBanner', 0, 110);
        banner.addComponent(UITransform).setContentSize(580, 116);
        const bg = banner.addComponent(Graphics);
        bg.fillColor = new Color(20, 16, 26, 240);
        bg.roundRect(-290, -58, 580, 116, 14);
        bg.fill();
        bg.strokeColor = accentColor;
        bg.lineWidth = 3.5;
        bg.roundRect(-290, -58, 580, 116, 14);
        bg.stroke();
        bg.strokeColor = new Color(255, 240, 190, 130);
        bg.lineWidth = 1.2;
        bg.roundRect(-282, -50, 564, 100, 10);
        bg.stroke();

        const tag = this.createLabel(banner, '★ 双词条流派共鸣激活 ★', 0, 32, 15, accentColor, 2);
        tag.isBold = true;
        tag.node.getComponent(UITransform)!.setContentSize(540, 24);

        const title = this.createLabel(banner, `【${name}】`, 0, 2, 26, THEME.HIGHLIGHT_GOLD, 3);
        title.isBold = true;
        title.node.getComponent(UITransform)!.setContentSize(540, 36);

        const detail = this.createLabel(banner, desc, 0, -32, 14, THEME.TEXT_WARM_WHITE, 2);
        detail.node.getComponent(UITransform)!.setContentSize(540, 26);
        detail.enableWrapText = false;
        detail.overflow = Label.Overflow.SHRINK;

        const op = banner.addComponent(UIOpacity);
        op.opacity = 0;
        banner.setScale(0.75, 0.75, 1);
        this.setLayerRecursively(banner);

        tween(banner)
            .to(0.18, { scale: new Vec3(1.06, 1.06, 1) })
            .to(0.1, { scale: new Vec3(1, 1, 1) })
            .delay(1.65)
            .to(0.32, { position: new Vec3(0, 152, 0) })
            .call(() => {
                if (banner.isValid) banner.destroy();
            })
            .start();
        tween(op)
            .to(0.18, { opacity: 255 })
            .delay(1.75)
            .to(0.32, { opacity: 0 })
            .start();
    }

    private hasRoguelikeResonance(id: RoguelikeResonanceId): boolean {
        return checkRoguelikeResonance(this.roguelikeUpgradeStacks, id);
    }

    private getTotalRoguelikeStacks(): number {
        return calcTotalRoguelikeStacks(this.roguelikeUpgradeStacks);
    }

    private refreshRoguelikeOverviewButton() {
        if (!this.roguelikeOverviewLabel?.isValid) return;
        const total = this.getTotalRoguelikeStacks();
        const resCount = ROGUELIKE_RESONANCES.filter((r) => this.hasRoguelikeResonance(r.id)).length;
        this.roguelikeOverviewLabel.string = resCount > 0
            ? `词条${total}·共鸣${resCount}`
            : `词条 (${total})`;
        this.setButtonState(
            this.roguelikeOverviewButton,
            resCount > 0 ? 'selected' : total > 0 ? 'available' : 'normal'
        );
    }

    private openRoguelikeOverviewModal() {
        openRoguelikeOverviewModalView({
            host: this.getModalHost(),
            gameRoot: this.gameRoot,
            isGameOver: this.isGameOver,
            weapon: this.weapon,
            stacks: this.roguelikeUpgradeStacks,
            pushModal: (type, overlay) => this.pushModal(type, overlay)
        });
    }

    private syncHeroAfterWeaponChange() {
        if (!this.hero?.node?.isValid) return;
        // 解耦旧武器攻击状态机，确保切换后立即同步外观、序列帧与姿态
        this.hero.anim.attackTimer = 0;
        this.hero.anim.attackDuration = 0;
        this.hero.anim.attackStyle = 'none';
        this.hero.animFrameTimer = 0;
        this.hero.animFrameIndex = 0;
        this.hero.attackCd = Math.min(this.hero.attackCd, 0.12);
        const target = this.findHeroTarget();
        if (target) {
            const distance = Math.abs(target.x - this.hero.x);
            if (this.weapon === 'shotgun') {
                this.heroCombatStance = distance <= 115 ? 'melee' : 'ranged';
            } else if (this.weapon === 'hammer') {
                const rangeMultiplier = this.getBladeRangeMultiplier();
                this.heroCombatStance = distance <= 155 * rangeMultiplier ? 'melee' : 'ranged';
            } else {
                const rangeMultiplier = this.getBladeRangeMultiplier();
                this.heroCombatStance = distance <= 145 * rangeMultiplier ? 'melee' : 'ranged';
            }
        } else {
            this.heroCombatStance = 'ranged';
        }
        this.drawHero();
    }

    private showSkillRangePreview(skill: SkillType | null) {
        if (!skill || this.isGameOver || this.modalOpen || !this.world?.isValid) return;
        if (!this.hero || this.hero.hp <= 0 || this.hero.reviveTimer > 0) return;
        if (!this.isSkillUnlocked(skill) || this.skillCooldowns[skill] > 0) return;
        this.hideSkillRangePreview();
        this.previewSkillType = skill;
        const preview = this.createNode(this.world, 'SkillRangePreview', this.hero.x, this.LANE_Y - 10);
        preview.setSiblingIndex(Math.min(2, this.world.children.length - 1));
        const g = preview.addComponent(Graphics);
        const dir = this.hero.facingRight ? 1 : -1;

        if (skill === 'iceRing') {
            g.fillColor = new Color(104, 208, 255, 58);
            g.ellipse(0, 0, 235, 58);
            g.fill();
            g.strokeColor = new Color(155, 232, 255, 220);
            g.lineWidth = 3;
            g.ellipse(0, 0, 235, 58);
            g.stroke();
        } else if (skill === 'arrowRain') {
            g.fillColor = new Color(255, 224, 108, 52);
            g.ellipse(0, 0, 330, 64);
            g.fill();
            g.strokeColor = new Color(255, 232, 130, 220);
            g.lineWidth = 3;
            g.ellipse(0, 0, 330, 64);
            g.stroke();
        } else if (skill === 'shotgunBlast') {
            const reach = 380;
            g.fillColor = new Color(255, 198, 92, 64);
            g.moveTo(0, 0);
            g.lineTo(reach, 86);
            g.lineTo(reach, -86);
            g.close();
            g.fill();
            g.strokeColor = new Color(255, 220, 128, 225);
            g.lineWidth = 3;
            g.moveTo(0, 0);
            g.lineTo(reach, 86);
            g.lineTo(reach, -86);
            g.close();
            g.stroke();
            preview.setScale(dir, 1, 1);
        } else if (skill === 'firewave') {
            const reach = 460;
            g.fillColor = new Color(255, 118, 52, 68);
            g.roundRect(0, -38, reach, 76, 12);
            g.fill();
            g.strokeColor = new Color(255, 165, 86, 225);
            g.lineWidth = 3;
            g.roundRect(0, -38, reach, 76, 12);
            g.stroke();
            preview.setScale(dir, 1, 1);
        } else if (skill === 'kingHorn') {
            g.fillColor = new Color(255, 218, 96, 48);
            g.ellipse(0, 0, 420, 72);
            g.fill();
            g.strokeColor = new Color(255, 234, 136, 215);
            g.lineWidth = 3;
            g.ellipse(0, 0, 420, 72);
            g.stroke();
        } else {
            // inferno: 全战场提示带
            g.fillColor = new Color(255, 76, 44, 52);
            g.roundRect(-520, -68, 1040, 136, 16);
            g.fill();
            g.strokeColor = new Color(255, 122, 72, 215);
            g.lineWidth = 3;
            g.roundRect(-520, -68, 1040, 136, 16);
            g.stroke();
        }

        this.skillRangePreviewNode = preview;
        this.setLayerRecursively(preview);
    }

    private hideSkillRangePreview() {
        this.previewSkillType = null;
        if (this.skillRangePreviewNode?.isValid) {
            this.skillRangePreviewNode.destroy();
        }
        this.skillRangePreviewNode = null;
    }

    private castSkill(skill: SkillType | null) {
        if (this.isGameOver || this.modalOpen) return;
        if (!this.hero || this.hero.hp <= 0 || this.hero.reviveTimer > 0) return;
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
            (1 + this.roguelikeUpgradeStacks.skillMastery * 0.12);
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
            let interruptedBoss = false;
            for (const enemy of [...this.enemies]) {
                const distToHero = Math.abs(enemy.x - this.hero.x);
                const isChargingBoss = Boolean(enemy.boss && enemy.bossSmashChargeTimer && enemy.bossSmashChargeTimer > 0);
                if (distToHero < 235 || (isChargingBoss && distToHero <= 265)) {
                    enemy.slowTimer = Math.max(enemy.slowTimer, 3.8);
                    if (isChargingBoss) {
                        enemy.bossSmashChargeTimer = 0;
                        enemy.bossSmashCd = 7.0;
                        if (enemy.bossSmashWarningNode?.isValid) {
                            enemy.bossSmashWarningNode.destroy();
                        }
                        enemy.bossSmashWarningNode = null;
                        interruptedBoss = true;
                    }
                    this.damageEnemy(enemy, skillDamage(34));
                    if (this.enemies.indexOf(enemy) >= 0) affectedEnemies.push(enemy);
                }
            }
            this.playIceRingVfx(this.hero.x, affectedEnemies);
            this.playSfx('sfx_skill_ice', { fallback: () => this.sound.playIceHit() });
            this.showMessage(
                interruptedBoss ? '冰环冻结并打断了 Boss 重砸！' : '冰环冻结敌军！',
                new Color(135, 223, 255)
            );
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
        } else if (skill === 'randomSummon') {
            this.triggerUnitAttack(this.hero.anim, weaponCastStyle, 0.28, direction);
            // 高波动随机数量：0只15% / 1-2只35% / 3-4只35% / 5只15%
            const roll = Math.random();
            let summonCount = 0;
            if (roll < 0.15) summonCount = 0;
            else if (roll < 0.50) summonCount = 1 + Math.floor(Math.random() * 2);
            else if (roll < 0.85) summonCount = 3 + Math.floor(Math.random() * 2);
            else summonCount = 5;

            // 仅从 4 种常规兵种随机搭配（不含圆桌骑士与治疗术师）
            const pool: SoldierType[] = ['infantry', 'archer', 'spearman', 'heavy'];
            for (let i = 0; i < summonCount; i++) {
                const pick = pool[Math.floor(Math.random() * pool.length)];
                this.summon(pick, true, true);
            }
            this.duckBgm(0.8);
            if (summonCount === 0) {
                this.showMessage('灵魂召唤：拉完了！（召唤 0 只）', THEME.ENEMY_RED);
            } else if (summonCount <= 2) {
                this.showMessage(`灵魂召唤：一般！（召唤 ${summonCount} 只）`, THEME.SILVER_BLUE);
            } else if (summonCount <= 4) {
                this.playSfx('sfx_skill_horn', { fallback: () => this.sound.playHeroVolley() });
                this.showMessage(`灵魂召唤：夯爆了！（召唤 ${summonCount} 只）`, THEME.GOLD_AMBER);
            } else {
                this.playSfx('sfx_star_clear', { fallback: () => this.sound.playUpgrade() });
                this.triggerScreenShake(0.65);
                this.showMessage('灵魂召唤：天胡开局！（召唤 5 只！）', THEME.HIGHLIGHT_GOLD);
            }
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
        if (this.tutorialStep === 2) {
            this.advanceTutorial(2);
        }

        const echoStacks = this.roguelikeUpgradeStacks.skillEcho;
        if (echoStacks > 0) {
            this.gateHp = Math.min(this.gateMaxHp, this.gateHp + (6 + echoStacks * 4));
            this.drawGateBar();
            const freePool: SoldierType[] = this.isSoldierUnlocked('archer')
                ? ['infantry', 'archer']
                : ['infantry'];
            const pick = freePool[Math.floor(Math.random() * freePool.length)];
            this.summon(pick, true);
        }
        if (this.hasRoguelikeResonance('arcaneBarrage')) {
            let maxHpEnemy: EnemyData | null = null;
            for (const enemy of this.enemies) {
                if (enemy.hp > 0 && enemy.node?.isValid && (!maxHpEnemy || enemy.hp > maxHpEnemy.hp)) {
                    maxHpEnemy = enemy;
                }
            }
            if (maxHpEnemy) {
                const strikeX = maxHpEnemy.x;
                const strikeY = this.LANE_Y + maxHpEnemy.yOffset;
                this.damageEnemy(maxHpEnemy, skillDamage(55), true);
                if (this.world?.isValid) {
                    const { node: bolt, g: bg } = this.acquirePooledGraphics(
                        this.skillVfxPool,
                        this.world,
                        'ArcaneResonanceBolt',
                        strikeX,
                        strikeY + 40
                    );
                    this.registerSkillVfxNode(bolt);
                    bg.strokeColor = new Color(202, 144, 255, 245);
                    bg.lineWidth = 4;
                    bg.moveTo(-14, 150);
                    bg.lineTo(6, 55);
                    bg.lineTo(-8, 12);
                    bg.lineTo(0, -40);
                    bg.stroke();
                    bg.fillColor = new Color(188, 132, 255, 130);
                    bg.circle(0, -40, 26);
                    bg.fill();
                    tween(bolt).delay(0.18).call(() => { this.cleanupSkillVfxNode(bolt); }).start();
                }
            }
        }
    }

    private getBattleVfxContext(): BattleVfxContext {
        return {
            world: this.world,
            gameRoot: this.gameRoot,
            laneY: this.LANE_Y,
            cameraX: this.cameraX,
            sceneMode: this.sceneMode,
            reduceScreenShakeAndFlash: this.save.reduceScreenShakeAndFlash,
            createNode: (parent, name, x = 0, y = 0) => this.createNode(parent, name, x, y),
            acquirePooledGraphics: (parent, name, x, y) => this.acquirePooledGraphics(this.skillVfxPool, parent, name, x, y),
            registerSkillVfxNode: (node) => this.registerSkillVfxNode(node),
            cleanupSkillVfxNode: (node) => this.cleanupSkillVfxNode(node),
            getVfxDuration: (baseSeconds) => this.getVfxDuration(baseSeconds)
        };
    }

    private playShotgunBlastVfx(x: number, y: number, dir: number) {
        runShotgunBlastVfx(this.getBattleVfxContext(), x, y, dir);
    }

    private playArrowRainVfx(centerX: number, dir: number, targetXs: number[]) {
        runArrowRainVfx(this.getBattleVfxContext(), centerX, dir, targetXs);
    }

    private playIceRingVfx(centerX: number, affectedEnemies: EnemyData[]) {
        runIceRingVfx(this.getBattleVfxContext(), centerX, affectedEnemies);
    }

    private playKingHornVfx() {
        if (!this.hero) return;
        runKingHornVfx(this.getBattleVfxContext(), this.hero.x);
    }

    private syncKingHornBuffAuras(dt: number) {
        if (this.hornTimer > 0) this.hornAuraPhase += dt * 5.2;
        runSyncKingHornBuffAuras(
            this.hornTimer,
            this.hornAuraPhase,
            this.save.reduceScreenShakeAndFlash,
            this.hero,
            this.soldiers,
            (parent, name, x = 0, y = 0) => this.createNode(parent, name, x, y)
        );
    }

    private playFirewaveCastFlash(x: number, y: number, dir: number) {
        runFirewaveCastFlash(this.getBattleVfxContext(), x, y, dir);
    }

    private playInfernoVfx() {
        runInfernoVfx(this.getBattleVfxContext(), this.enemies);
    }

    private playCritSparkVfx(x: number, y: number) {
        runCritSparkVfx(this.getBattleVfxContext(), x, y);
    }

    private playEnemyDeathVfx(x: number, y: number, isBoss: boolean, isElite: boolean) {
        runEnemyDeathVfx(this.getBattleVfxContext(), x, y, isBoss, isElite);
    }

    private getSkillCooldown(skill: SkillType): number {
        const masteryStacks = this.roguelikeUpgradeStacks.skillMastery;
        const echoStacks = this.roguelikeUpgradeStacks.skillEcho;
        const masteryMult = masteryStacks > 0 ? 1 - Math.min(45, 10 + masteryStacks * 7) / 100 : 1;
        const echoMult = echoStacks > 0 ? 1 - Math.min(35, 8 + echoStacks * 5) / 100 : 1;
        const affixMult = this.hasEndlessAffix('arcaneSurge') ? 0.75 : 1;
        const dailyMult = this.hasDailyBonusAffix('gateSiege') ? 0.7 : 1;
        return this.SKILL_COOLDOWNS[skill] * masteryMult * echoMult * affixMult * dailyMult;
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
        this.updateTutorialOverlay(frameDt);
        if (this.skillRangePreviewNode?.isValid && this.skillRangePreviewNode.active && this.previewSkillType) {
            if (!this.hero || this.hero.hp <= 0 || this.hero.reviveTimer > 0) {
                this.hideSkillRangePreview();
            } else {
                this.skillRangePreviewNode.setPosition(this.hero.x, this.LANE_Y - 10);
                if (this.previewSkillType === 'shotgunBlast' || this.previewSkillType === 'firewave') {
                    this.skillRangePreviewNode.setScale(this.hero.facingRight ? 1 : -1, 1, 1);
                }
            }
        }
        if (this.isGameOver || this.modalOpen) {
            this.holdSummonType = null;
            this.hideSkillRangePreview();
            this.updateBattleCamera(frameDt);
            this.updateFootDustParticles(frameDt);
            return;
        }
        this.updateHoldSummon(frameDt);
        const safeDt = frameDt * this.gameSpeed;
        this.silverRegenTimer += safeDt * (this.hasEndlessAffix('silverRush') ? 1.5 : 1);
        if (this.silverRegenTimer >= BATTLE_ECONOMY.silverRegenInterval) {
            const silverTicks = Math.floor(this.silverRegenTimer / BATTLE_ECONOMY.silverRegenInterval);
            this.silver += silverTicks;
            this.silverRegenTimer %= BATTLE_ECONOMY.silverRegenInterval;
            this.refreshCurrencyUI('silver');
        }
        const activeCooldowns = this.activeCooldownSet;
        const expiredCooldowns = this.expiredCooldownSet;
        activeCooldowns.clear();
        expiredCooldowns.clear();
        if (this.kingPressureTimer > 0) this.kingPressureTimer = Math.max(0, this.kingPressureTimer - safeDt);
        const skillCdRate = this.kingPressureTimer > 0 ? 0.8 : 1;
        for (const skill of GamePrototype.SKILL_KEYS) {
            const cooldown = this.skillCooldowns[skill];
            if (cooldown <= 0) continue;
            const nextCooldown = Math.max(0, cooldown - safeDt * skillCdRate);
            this.skillCooldowns[skill] = nextCooldown;
            if (this.skillLoadout.includes(skill)) {
                if (nextCooldown > 0) activeCooldowns.add(skill);
                else expiredCooldowns.add(skill);
            }
        }
        if (expiredCooldowns.size > 0) this.refreshSkillCooldowns(expiredCooldowns);
        this.hornTimer = Math.max(0, this.hornTimer - safeDt);
        this.heroCrusadeBuffTimer = Math.max(0, this.heroCrusadeBuffTimer - safeDt);
        const prevInspireActive = this.battleInspireTimer > 0;
        if (this.battleInspireTimer > 0) {
            this.battleInspireTimer = Math.max(0, this.battleInspireTimer - safeDt);
            if (!prevInspireActive || Math.floor((this.battleInspireTimer + safeDt) * 5) !== Math.floor(this.battleInspireTimer * 5)) {
                this.refreshBattleDefenseButtons();
            }
        }
        this.syncKingHornBuffAuras(safeDt);
        this.updateAutoCastSkills(safeDt);
        this.updateWave(safeDt);
        this.updateChapterEnvAffixes(safeDt);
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
        if (this.throneRaidMode) return 1;
        return getWavesPerStage(this.currentStage, this.dailyChallengeMode);
    }

    private eliteChanceForWave(wave: number): number {
        return getEliteChanceForWave(this.currentStage, wave, this.endlessMode);
    }

    private waveClearSilverReward(): number {
        return getWaveClearSilverReward(this.currentStage, this.wave, this.endlessMode);
    }

    private updateWave(dt: number) {
        if (this.waveActive) {
            if (this.waveRemaining <= 0) {
                if (this.enemies.length === 0 && this.silverDrops.length === 0 && this.pendingFlyingCurrencies.length === 0) {
                    const clearReward = this.waveClearSilverReward();
                    if (clearReward > 0) this.applyCurrencyGain('silver', clearReward);
                    if (this.hasEndlessAffix('armoredHorde') && this.gateHp < this.gateMaxHp) {
                        this.gateHp = Math.min(this.gateMaxHp, this.gateHp + 15);
                        this.gateBufferHp = Math.max(this.gateBufferHp, this.gateHp);
                        this.drawGateBar();
                    }
                    this.waveActive = false;
                    this.waveTimer = 1.5;
                }
                return;
            }
            this.spawnTimer -= dt;
            if (this.spawnTimer <= 0) {
                const spawned = this.waveSpawnTotal - this.waveRemaining;
                const boss = this.bossWave && this.waveRemaining === 1;
                const forceDailyElite = this.hasDailyBonusAffix('eliteParade') && !this.bossWave && this.waveRemaining === 1;
                const eliteChance = this.eliteChanceForWave(this.wave);
                const elite = boss || forceDailyElite || Math.random() < eliteChance;
                void spawned;
                const isSkeletonKingWave = boss && (
                    this.throneRaidMode ||
                    (!this.endlessMode && !this.dailyChallengeMode && (this.currentStage === 30 || this.currentStage === 40)) ||
                    (this.endlessMode && this.wave % 10 === 0)
                );
                if (isSkeletonKingWave) {
                    const kingTier = this.throneRaidMode
                        ? this.throneRaidTier
                        : this.endlessMode
                            ? (this.endlessKingCount + 1)
                            : (this.currentStage === 40 ? 2 : 1);
                    if (this.endlessMode) this.endlessKingCount = kingTier;
                    this.createEnemy(true, true, 'skeletonKing', undefined, kingTier, false);
                } else if (this.throneRaidMode) {
                    const guardType: EnemyType = spawned % 2 === 0 ? 'swordShield' : 'archer';
                    this.createEnemy(true, false, guardType);
                } else {
                    this.createEnemy(elite, boss);
                }
                this.waveRemaining--;
                this.refreshStageProgressUI();
                this.spawnTimer = this.throneRaidMode ? 0.9 : getEnemySpawnInterval(this.currentStage, this.wave);
                if (boss) {
                    const activeTier = this.throneRaidMode ? this.throneRaidTier : (this.endlessMode ? this.endlessKingCount : 1);
                    const bossTitle = isSkeletonKingWave
                        ? `⚠ 骷髅王降临 · ${getSkeletonKingEvolution(activeTier).title}`
                        : this.endlessMode
                            ? `Boss 来袭：无尽第 ${this.wave} 波`
                            : this.dailyChallengeMode
                                ? `Boss 来袭：每日挑战第 ${this.wave} 波`
                                : `Boss 来袭：第 ${this.currentStage} 关`;
                    this.showMessage(bossTitle, isSkeletonKingWave ? new Color(216, 112, 255) : THEME.ENEMY_RED);
                    this.triggerScreenShake(isSkeletonKingWave ? 1.0 : 0.9);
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

        this.waveTimer -= dt;
        if (this.waveTimer <= 0) {
            this.wave++;
            if (this.endlessMode && (this.wave === 1 || (this.wave - 1) % 3 === 0)) {
                this.rollNextEndlessAffix();
            }
            this.bossWave = this.throneRaidMode ? true : isBossWave(this.currentStage, this.wave, this.endlessMode, this.dailyChallengeMode);
            const rawTotal = this.throneRaidMode ? 4 : getWaveSpawnTotal(this.currentStage, this.wave, this.endlessMode, this.dailyChallengeMode);
            this.waveSpawnTotal = this.hasDailyBonusAffix('rapidBarracks') ? Math.round(rawTotal * 1.3) : rawTotal;
            if (this.tauntActivated) this.waveSpawnTotal *= 2;
            this.waveRemaining = this.waveSpawnTotal;
            this.spawnTimer = 0;
            this.waveActive = true;
            this.refreshStageProgressUI();
            if (!this.endlessMode || (this.wave !== 1 && (this.wave - 1) % 3 !== 0)) {
                this.showMessage(
                    this.bossWave ? `第 ${this.wave} 波 · Boss 战！` : `第 ${this.wave} 波敌军来袭！`,
                    this.bossWave ? new Color(255, 103, 70) : new Color(255, 193, 104)
                );
            }
        }
    }

    private toggleGameSpeed() {
        if (this.isGameOver || this.modalOpen) return;
        if (!this.isBattleFeatureUnlocked('gameSpeed')) {
            this.showRewardedVideoAd('二倍速本局解锁', () => this.unlockBattleFeatureFromAd('gameSpeed'));
            return;
        }
        this.gameSpeed = this.gameSpeed === 1 ? 2 : 1;
        this.refreshSpeedToggle();
    }

    private toggleHeroAutoMove() {
        if (this.isGameOver || this.modalOpen) return;
        if (!this.isBattleFeatureUnlocked('heroAutoMove')) {
            this.showRewardedVideoAd('自动走位本局解锁', () => this.unlockBattleFeatureFromAd('heroAutoMove'));
            return;
        }
        this.heroAutoMove = !this.heroAutoMove;
        this.heroManualOverrideTimer = 0;
        this.refreshHeroAutoMoveToggle();
    }

    private isBattleFeatureUnlocked(feature: 'gameSpeed' | 'heroAutoMove'): boolean {
        if (feature === 'gameSpeed') {
            return this.gameSpeedSessionUnlocked || (this.save.gameSpeedAdUnlockCount ?? 0) >= 10;
        }
        return this.heroAutoMoveSessionUnlocked || (this.save.heroAutoMoveAdUnlockCount ?? 0) >= 10;
    }

    private unlockBattleFeatureFromAd(feature: 'gameSpeed' | 'heroAutoMove') {
        const isGameSpeed = feature === 'gameSpeed';
        const currentCount = isGameSpeed
            ? (this.save.gameSpeedAdUnlockCount ?? 0)
            : (this.save.heroAutoMoveAdUnlockCount ?? 0);
        const nextCount = currentCount + 1;
        if (isGameSpeed) {
            this.save.gameSpeedAdUnlockCount = nextCount;
            this.gameSpeedSessionUnlocked = true;
            this.gameSpeed = 2;
        } else {
            this.save.heroAutoMoveAdUnlockCount = nextCount;
            this.heroAutoMoveSessionUnlocked = true;
            this.heroAutoMove = true;
            this.heroManualOverrideTimer = 0;
        }
        this.savePersistentData();
        this.refreshSpeedToggle();
        this.refreshHeroAutoMoveToggle();
        const featureName = isGameSpeed ? '二倍速' : '自动走位';
        this.showMessage(
            nextCount >= 10
                ? `${featureName}已永久解锁`
                : `${featureName}已解锁本局（累计广告 ${nextCount}/10）`,
            THEME.HIGHLIGHT_GOLD
        );
    }

    private refreshHeroAutoMoveToggle() {
        if (this.heroAutoMoveLabel) {
            const unlocked = this.isBattleFeatureUnlocked('heroAutoMove');
            this.heroAutoMoveLabel.string = unlocked
                ? (this.heroAutoMove ? '自动走位' : '手动走位')
                : '看广告';
            this.heroAutoMoveLabel.color = unlocked && this.heroAutoMove
                ? THEME.HIGHLIGHT_GOLD
                : THEME.TEXT_WARM_WHITE;
        }
        this.setButtonState(
            this.heroAutoMoveButton,
            this.isBattleFeatureUnlocked('heroAutoMove') && this.heroAutoMove ? 'selected' : 'normal'
        );
    }

    private toggleAutoCastSkill() {
        if (this.isGameOver || this.modalOpen) return;
        this.autoCastSkill = !this.autoCastSkill;
        this.autoCastCheckTimer = 0;
        this.refreshAutoCastSkillToggle();
        this.showMessage(
            this.autoCastSkill ? '已开启智能自动施法' : '已切换为手动施法',
            this.autoCastSkill ? THEME.HIGHLIGHT_GOLD : THEME.TEXT_WARM_GRAY
        );
    }

    private refreshAutoCastSkillToggle() {
        if (this.autoCastSkillLabel) {
            this.autoCastSkillLabel.string = this.autoCastSkill ? '自动施法' : '手动施法';
            this.autoCastSkillLabel.color = this.autoCastSkill ? THEME.HIGHLIGHT_GOLD : THEME.TEXT_WARM_WHITE;
        }
        this.setButtonState(this.autoCastSkillButton, this.autoCastSkill ? 'selected' : 'normal');
    }

    private updateHoldSummon(frameDt: number) {
        if (!this.holdSummonType) return;
        if (this.holdSummonDelay > 0) {
            this.holdSummonDelay -= frameDt;
            return;
        }
        this.holdSummonInterval -= frameDt;
        if (this.holdSummonInterval <= 0) {
            this.holdSummonInterval = 0.14;
            this.summon(this.holdSummonType, false, true);
        }
    }

    private updateAutoCastSkills(dt: number) {
        if (!this.autoCastSkill || !this.hero || this.hero.hp <= 0 || this.hero.reviveTimer > 0) return;
        if (this.enemies.length === 0) return;
        this.autoCastCheckTimer -= dt;
        if (this.autoCastCheckTimer > 0) return;
        this.autoCastCheckTimer = 0.25;

        for (const skill of this.skillLoadout) {
            if (!skill || (this.skillCooldowns[skill] ?? 0) > 0) continue;
            let shouldCast = false;
            if (skill === 'iceRing') {
                shouldCast = this.enemies.some(
                    (e) =>
                        e.hp > 0 &&
                        (Math.abs(e.x - this.hero.x) <= 225 ||
                            (e.boss && (e.bossSmashChargeTimer ?? 0) > 0 && Math.abs(e.x - this.hero.x) <= 255))
                );
            } else if (skill === 'shotgunBlast' || skill === 'firewave') {
                shouldCast = this.enemies.some((e) => e.hp > 0 && Math.abs(e.x - this.hero.x) <= 320);
            } else if (skill === 'arrowRain' || skill === 'inferno') {
                shouldCast =
                    this.enemies.length >= 2 ||
                    this.enemies.some((e) => e.hp > 0 && (e.boss || e.elite || Math.abs(e.x - this.hero.x) <= 520));
            } else if (skill === 'kingHorn') {
                shouldCast =
                    this.soldiers.length >= 2 &&
                    this.enemies.some((e) => e.hp > 0 && (e.boss || Math.abs(e.x - this.hero.x) <= 460));
            }
            if (shouldCast) {
                this.castSkill(skill);
                return;
            }
        }
    }

    private refreshSpeedToggle() {
        const unlocked = this.isBattleFeatureUnlocked('gameSpeed');
        if (this.speedToggleLabel) this.speedToggleLabel.string = unlocked ? `${this.gameSpeed}x` : '看广告';
        this.setButtonState(this.speedButton, unlocked && this.gameSpeed === 2 ? 'selected' : 'normal');
    }

    private completeStage() {
        if (this.isGameOver) return;
        this.flushPendingCurrencies();
        this.isGameOver = true;
        this.isVictoryResult = true;
        const isPerfect = this.gateHp >= this.gateMaxHp && this.heroDeaths === 0;
        if (isPerfect) this.save.perfectClears++;
        this.save.totalClears++;

        if (this.throneRaidMode) {
            const tier = this.throneRaidTier;
            const evo = getSkeletonKingEvolution(tier);
            const reward = Math.round((80 * 3 + 30 * 2) * evo.rewardMult);
            this.stageClearReward = reward;
            this.save.gold += reward;
            const isNewRecord = tier >= (this.save.skeletonKingMaxTier ?? 0);
            if (isNewRecord) this.addHonorPoints(THRONE_RAID_HONOR_REWARD);
            this.recordDailyTaskProgress('clears');
            this.savePersistentData();
            this.resultTitle.string = isPerfect ? `王座讨伐 · 无伤斩破 Lv.${tier}！` : `王座讨伐 · 斩破 Lv.${tier}！`;
            this.setLabelColor(this.resultTitle, new Color(232, 168, 255, 255));
            const honorNote = isNewRecord ? ` · 荣誉 +${THRONE_RAID_HONOR_REWARD}` : '';
            this.resultDetail.string =
                `讨伐悬赏金币 +${reward}${honorNote}\n` +
                `当前最高阶数：${this.save.skeletonKingMaxTier ?? tier} 阶 · 下次挑战：Lv.${this.save.skeletonKingTier ?? tier + 1}`;
            if (this.resultDoubleRewardLabel) this.resultDoubleRewardLabel.string = `看广告双倍领取 +${reward}`;
            if (this.resultDoubleRewardButton) {
                const showDouble = !this.stageDoubleRewardUsed;
                this.resultDoubleRewardButton.node.active = showDouble;
                this.updateDoubleRewardButtonPulse(showDouble);
            }
            if (this.resultReviveButton) this.resultReviveButton.node.active = false;
            if (this.resultShareLabel) this.resultShareLabel.string = '炫耀战绩';
            this.resultNextButton.active = false;
            this.setResultOverlayVisible(true);
            this.refreshCurrencyUI();
            this.refreshStageProgressUI();
            this.setBgm(null);
            if (this.victoryClip) this.playStinger(this.victoryClip);
            else this.sound.playVictory();
            return;
        }

        if (this.dailyChallengeMode) {
            const today = this.getLocalDateString();
            this.ensureDailyWeekReset();
            const isFirstToday = this.save.dailyChallengeDate !== today || !this.save.dailyChallengeCleared;
            const gatePct = Math.max(0, Math.min(100, Math.round((this.gateHp / Math.max(1, this.gateMaxHp)) * 100)));
            const isThreeStar = gatePct >= 90;
            const prevBestToday = this.save.dailyChallengeBestDate === today ? (this.save.dailyChallengeBestGatePct ?? -1) : -1;
            const firstThreeStarToday = isThreeStar && prevBestToday < 90;
            const stageBonusGold = Math.max(0, (this.save.maxCompletedStage - 5) * 8);
            const baseReward = isFirstToday ? DAILY_CHALLENGE_REWARD_GOLD + stageBonusGold : 50 + Math.round(stageBonusGold * 0.4);
            const threeStarBonus = firstThreeStarToday ? DAILY_CHALLENGE_THREE_STAR_BONUS : 0;
            const reward = baseReward + threeStarBonus;
            this.stageClearReward = reward;
            this.save.gold += reward;
            if (isFirstToday) {
                this.save.dailyChallengeDate = today;
                this.save.dailyChallengeCleared = true;
                this.save.dailyChallengeClears++;
                this.save.dailyChallengeWeekCount = Math.min(7, (this.save.dailyChallengeWeekCount || 0) + 1);
                this.addHonorPoints(DAILY_CHALLENGE_HONOR_REWARD);
            }
            if (gatePct > prevBestToday) {
                this.save.dailyChallengeBestDate = today;
                this.save.dailyChallengeBestGatePct = gatePct;
            }
            this.recordDailyTaskProgress('clears');
            this.savePersistentData();
            this.resultTitle.string = isPerfect ? '每日挑战 · 无伤凯旋！' : isThreeStar ? '每日挑战 · 三星通关！' : '每日挑战胜利！';
            this.setLabelColor(this.resultTitle, THEME.HIGHLIGHT_GOLD);
            const honorLine = isFirstToday ? ` · 荣誉 +${DAILY_CHALLENGE_HONOR_REWARD}` : '';
            const bonusLine = firstThreeStarToday ? `\n城门 ${gatePct}% 三星额外 +${DAILY_CHALLENGE_THREE_STAR_BONUS} 金币！` : `\n城门剩余 ${gatePct}%`;
            this.resultDetail.string =
                `${isFirstToday ? '每日首通金币' : '重复挑战金币'} +${baseReward}${honorLine}${bonusLine}\n` +
                `本周挑战 ${this.save.dailyChallengeWeekCount}/7 天 · 累计 ${this.save.dailyChallengeClears} 次`;
            if (this.resultDoubleRewardLabel) this.resultDoubleRewardLabel.string = `看广告双倍领取 +${reward}`;
            if (this.resultDoubleRewardButton) {
                const showDouble = !this.stageDoubleRewardUsed;
                this.resultDoubleRewardButton.node.active = showDouble;
                this.updateDoubleRewardButtonPulse(showDouble);
            }
            if (this.resultReviveButton) this.resultReviveButton.node.active = false;
            if (this.resultShareLabel) this.resultShareLabel.string = '炫耀战绩';
            this.resultNextButton.active = false;
            this.setResultOverlayVisible(true);
            this.refreshCurrencyUI();
            this.refreshStageProgressUI();
            this.setBgm(null);
            if (this.victoryClip) this.playStinger(this.victoryClip);
            else this.sound.playVictory();
            return;
        }

        const reward = 150 + this.currentStage * 35;
        const hpRatio = this.gateHp / Math.max(1, this.gateMaxHp);
        const rawStars = hpRatio >= 0.9 ? 3 : hpRatio >= 0.55 ? 2 : 1;
        const stageStars = Math.max(1, rawStars - Math.min(2, this.heroDeaths));
        if (!this.save.stageStars) this.save.stageStars = {};
        const prevStars = this.save.stageStars[this.currentStage] || 0;
        this.save.stageStars[this.currentStage] = Math.max(prevStars, stageStars);
        const starText = `${'★'.repeat(stageStars)}${'☆'.repeat(3 - stageStars)}`;
        this.stageClearReward = reward;
        this.save.gold += reward;
        this.save.maxCompletedStage = Math.max(this.save.maxCompletedStage, this.currentStage);
        this.save.selectedStage = Math.min(MAX_CAMPAIGN_STAGE, this.currentStage + 1);
        // 若第 2 技能槽仍为空，且本次通关新解锁了可用技能，优先装入灵魂召唤
        if (!this.save.skillLoadout[1]) {
            const candidateSkills: SkillType[] = ['randomSummon', 'arrowRain', 'iceRing', 'kingHorn'];
            const newlyAvailable = candidateSkills.find(
                (s) => s !== this.save.skillLoadout[0] && this.isSkillUnlocked(s)
            );
            if (newlyAvailable) {
                this.save.skillLoadout[1] = newlyAvailable;
                this.skillLoadout = [this.save.skillLoadout[0], this.save.skillLoadout[1]];
            }
        }
        if (!this.save.tutorialDone) {
            this.save.tutorialDone = true;
            this.tutorialStep = 3;
            if (this.tutorialOverlayNode?.isValid) this.tutorialOverlayNode.active = false;
        }
        this.recordDailyTaskProgress('clears');
        this.savePersistentData();
        this.resultTitle.string = isPerfect
            ? `第 ${this.currentStage} 关 · ★★★ 无伤胜利！`
            : `第 ${this.currentStage} 关胜利 · ${starText}`;
        if (stageStars === 3) {
            this.playSfx('sfx_star_clear', { key: 'three_star_clear', cooldown: 0.5, volume: 0.92, fallback: () => this.sound.playUpgrade() });
        }
        this.setLabelColor(this.resultTitle, THEME.HIGHLIGHT_GOLD);
        const unlocked = this.getUnlockSummary(this.currentStage);
        const deathPenaltyNote = this.heroDeaths > 0 ? `（阵亡${this.heroDeaths}次 -${Math.min(2, this.heroDeaths)}★）` : '';
        this.resultDetail.string = `战役金币 +${reward} · 当前金币 ${this.save.gold}\n${unlocked || `通关进度 ${this.save.maxCompletedStage}/${MAX_CAMPAIGN_STAGE} · 本关评价 ${stageStars}★${deathPenaltyNote}`}`;
        if (this.resultDoubleRewardLabel) this.resultDoubleRewardLabel.string = `看广告双倍领取 +${reward}`;
        if (this.resultDoubleRewardButton) {
            const showDouble = !this.stageDoubleRewardUsed;
            this.resultDoubleRewardButton.node.active = showDouble;
            this.updateDoubleRewardButtonPulse(showDouble);
        }
        if (this.resultReviveButton) this.resultReviveButton.node.active = false;
        this.resultNextLabel.string = this.currentStage >= MAX_CAMPAIGN_STAGE ? '进入无尽' : '下一关';
        this.resultNextButton.active = true;
        if (this.resultShareLabel) this.resultShareLabel.string = '炫耀战绩';
        this.setResultOverlayVisible(true);
        this.refreshCurrencyUI();
        this.refreshStageProgressUI();
        this.setBgm(null);
        if (this.victoryClip) this.playStinger(this.victoryClip);
        else this.sound.playVictory();
    }

    private syncEndlessWaveToDouyinCloud(highestWave: number) {
        if (highestWave <= 0) return;
        const tt = this.getDouyinSidebarApi();
        if (tt && typeof tt.setUserCloudStorage === 'function') {
            tt.setUserCloudStorage({
                KVDataList: [{ key: 'endless_wave', value: String(highestWave) }],
                fail: (err) => {
                    console.warn('同步无尽波次到抖音云端失败:', err?.errMsg || '');
                }
            });
        }
    }

    private shareBattleResult(isVictory: boolean, customWave?: number) {
        const shareWave = customWave ?? (this.endlessMode ? this.wave : this.save.highestEndlessWave);
        const rankTitle = getHonorRank(this.save.honorPoints).title;
        const baseTitle = this.endlessMode || customWave !== undefined
            ? `我在《我的圆桌军团》无尽守城坚持了 ${shareWave} 波，敢来挑战吗？`
            : this.dailyChallengeMode
                ? isVictory
                    ? `我已完成今日《我的圆桌军团》每日挑战，快来一较高下！`
                    : `今日每日挑战第 ${this.wave} 波告急，求好友支援守城！`
                : isVictory
                    ? `我已率领圆桌军团攻克第 ${this.currentStage} 关，快来一起守卫圣盔谷！`
                    : `圣盔谷第 ${this.currentStage} 关告急，求好友支援守城！`;
        const title = `【${rankTitle}】${baseTitle}`;
        const desc = '排兵布阵、肉鸽强化，单手也能爽快守城！';
        const tt = this.getDouyinSidebarApi();
        if (tt && typeof tt.shareAppMessage === 'function') {
            tt.shareAppMessage({
                title,
                desc,
                success: () => {
                    this.showMessage('分享成功，感谢支持圆桌军团！', THEME.HIGHLIGHT_GOLD);
                },
                fail: (err) => {
                    const errMsg = err?.errMsg || '';
                    console.warn('抖音分享取消或失败:', errMsg);
                    if (!/cancel|取消/i.test(errMsg)) {
                        this.showMessage('分享未完成，请检查网络后重试', THEME.TEXT_WARM_GRAY);
                    }
                }
            });
            return;
        }
        this.showMessage(`分享卡片预览：${title}`, THEME.SILVER_BLUE);
    }

    private openEndlessRankModal() {
        const overlay = createModalOverlay(this.getModalHost(), 'EndlessRankOverlay', 'endlessRank', 230);
        if (!overlay) return;

        const panel = this.createPanel(overlay, 'EndlessRankPanel', 0, 0, 620, 960, true, true);
        this.createLabel(panel, '无尽守城排行榜', 0, 426, 28, THEME.HIGHLIGHT_GOLD);
        const close = this.createStyledButton(panel, 'RankClose', 260, 426, 84, 84, () => this.closeModal(), THEME.ENEMY_RED);
        this.createLabel(close.node, '关闭', 0, 0, 15, THEME.TEXT_WARM_WHITE);

        const tt = this.getDouyinSidebarApi();
        const hasOpenData = Boolean(tt && typeof tt.getOpenDataContext === 'function');
        if (hasOpenData) {
            tt!.getOpenDataContext!().postMessage?.({
                type: 'showEndlessRank',
                highestWave: this.save.highestEndlessWave
            });
        }

        const statusText = hasOpenData
            ? `个人最高纪录：第 ${this.save.highestEndlessWave} 波 · 已连接抖音好友云榜`
            : `个人最高纪录：第 ${this.save.highestEndlessWave} 波 · 本地骑士团榜（抖音环境自动同步好友）`;
        const statusLabel = this.createLabel(panel, statusText, 0, 366, 15, THEME.TEXT_WARM_GRAY);
        statusLabel.node.getComponent(UITransform)!.setContentSize(560, 36);

        const presetNPCs = [
            { name: '亚瑟王·圆桌统帅', wave: 30, tag: '传说守卫', isSelf: false },
            { name: '兰斯洛特·湖上骑士', wave: 24, tag: '精锐长枪', isSelf: false },
            { name: '高文·圣盔守望者', wave: 18, tag: '重甲铁壁', isSelf: false },
            { name: '加拉哈德·圣杯骑士', wave: 12, tag: '神圣十字', isSelf: false },
            { name: '帕西瓦尔·新晋骑士', wave: 6, tag: '先锋步兵', isSelf: false }
        ];
        const rows: { name: string; wave: number; tag: string; isSelf: boolean }[] = [...presetNPCs];
        rows.push({
            name: '我（当前最高纪录）',
            wave: this.save.highestEndlessWave,
            tag: this.save.equippedWeapon === 'hammer' ? '战锤' : (this.save.equippedWeapon === 'blade' ? '圣剑' : '霰弹'),
            isSelf: true
        });
        const history = (this.save.endlessRankHistory ?? [])
            .filter((h) => h.wave !== this.save.highestEndlessWave)
            .slice(0, 3);
        for (const h of history) {
            rows.push({
                name: `我的历史战绩 (${h.date})`,
                wave: h.wave,
                tag: h.weapon === 'hammer' ? '战锤' : (h.weapon === 'blade' ? '圣剑' : '霰弹'),
                isSelf: true
            });
        }
        rows.sort((a, b) => b.wave - a.wave);

        const topRows = rows.slice(0, 8);
        topRows.forEach((row, index) => {
            const y = 278 - index * 78;
            const card = this.createPanel(panel, `RankRow_${index}`, 0, y, 560, 68, false, row.isSelf);
            const rankColor = index === 0 ? THEME.HIGHLIGHT_GOLD : index === 1 ? THEME.SILVER_BLUE : index === 2 ? THEME.GOLD_AMBER : THEME.TEXT_WARM_GRAY;
            this.createLabel(card, `#${index + 1}`, -240, 0, 20, rankColor);
            const nameLbl = this.createLabel(card, row.name, -18, 8, 17, row.isSelf ? THEME.HIGHLIGHT_GOLD : THEME.TEXT_WARM_WHITE);
            nameLbl.node.getComponent(UITransform)!.setContentSize(310, 26);
            nameLbl.node.getComponent(UITransform)!.setAnchorPoint(0, 0.5);
            nameLbl.horizontalAlign = Label.HorizontalAlign.LEFT;
            nameLbl.node.setPosition(-196, 8);
            const tagLbl = this.createLabel(card, row.tag, -196, -16, 13, THEME.TEXT_WARM_GRAY);
            tagLbl.node.getComponent(UITransform)!.setContentSize(220, 20);
            tagLbl.node.getComponent(UITransform)!.setAnchorPoint(0, 0.5);
            tagLbl.horizontalAlign = Label.HorizontalAlign.LEFT;
            this.createLabel(card, `${row.wave} 波`, 214, 0, 20, row.isSelf ? THEME.HIGHLIGHT_GOLD : THEME.TEXT_WARM_WHITE);
        });

        const shareBtn = this.createStyledButton(
            panel, 'RankShareBtn', -138, -404, 248, 76,
            () => this.shareBattleResult(true, this.save.highestEndlessWave),
            THEME.GOLD_AMBER,
            84,
            'secondarySlate'
        );
        this.createLabel(shareBtn.node, '分享无尽战绩', 0, 0, 17, THEME.HIGHLIGHT_GOLD);

        const endlessUnlocked = this.save.maxCompletedStage >= ENDLESS_UNLOCK_STAGE;
        const challengeBtn = this.createStyledButton(
            panel, 'RankChallengeBtn', 138, -404, 248, 76,
            () => {
                if (endlessUnlocked) {
                    this.closeModal();
                    this.startEndless();
                } else {
                    this.showMessage(`通关第 ${ENDLESS_UNLOCK_STAGE} 关解锁无尽守城！`, THEME.HIGHLIGHT_GOLD);
                }
            },
            endlessUnlocked ? THEME.ALLY_GREEN : THEME.DISABLED_GRAY,
            84,
            'primaryGold'
        );
        this.setButtonState(challengeBtn, endlessUnlocked ? 'available' : 'disabled');
        this.createLabel(
            challengeBtn.node,
            endlessUnlocked ? '挑战无尽守城' : `第${ENDLESS_UNLOCK_STAGE}关解锁`,
            0, 0, 17, THEME.TEXT_WARM_WHITE
        );

        this.setLayerRecursively(overlay);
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
                `${unlocked || `通关进度 ${this.save.maxCompletedStage}/${MAX_CAMPAIGN_STAGE}`}`;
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
        if (stage === DAILY_CHALLENGE_UNLOCK_STAGE) unlocked.push('每日挑战已解锁');
        if (stage === ENDLESS_UNLOCK_STAGE) unlocked.push('无尽守城已解锁');
        return unlocked.join(' · ');
    }

    private resetRunUpgrades() {
        this.silverRegenTimer = 0;
        this.roguelikeRerollUsed = false;
        this.endlessReviveAdUsed = false;
        this.roguelikeUpgradeStacks = {
            heroPower: 0,
            barracksDiscount: 0,
            soldierFrenzy: 0,
            gateFortitude: 0,
            skillMastery: 0,
            archerVolley: 0,
            infantryThorns: 0,
            heroRapidFire: 0,
            ricochetShot: 0,
            gateThorns: 0,
            skillEcho: 0,
            executeCrit: 0
        };
        this.roguelikeShotgunPelletBonus = 0;
        this.roguelikeBladeRangeStacks = 0;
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
                this.heroManualOverrideTimer = 0;
                this.heroRecallBoostTimer = 0;
            }
            this.drawHero();
            return;
        }

        if (this.heroAutoMove && this.heroManualOverrideTimer > 0 && hero.hp > 0) {
            if (Math.abs(hero.targetX - hero.x) <= 2) {
                this.heroManualOverrideTimer = Math.max(0, this.heroManualOverrideTimer - dt);
                if (this.heroManualOverrideTimer === 0) {
                    this.showMessage('已恢复自动走位', THEME.ALLY_GREEN);
                }
            }
        }

        if (this.heroAutoMove && this.heroManualOverrideTimer <= 0 && hero.hp > 0) {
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
                    ? Math.max(this.HERO_MIN_X, Math.min(this.getHeroMaxX(), nearestHealer.x - 30))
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
                        Math.min(this.getHeroMaxX(), targetEnemy.x - preferredDistance)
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
        this.heroRecallBoostTimer = Math.max(0, this.heroRecallBoostTimer - dt);
        const heroCfg = getHeroConfig(this.save.equippedHero);
        const heroMoveSpeed = 205 * heroCfg.speedMult * (this.heroRecallBoostTimer > 0 ? 1.65 : 1);
        this.heroUltCd = Math.max(0, this.heroUltCd - dt);
        this.paladinShieldTimer = Math.max(0, this.paladinShieldTimer - dt);
        this.refreshHeroUltButton();
        if (Math.abs(dx) > 1.5) {
            const moveDir = dx > 0 ? 1 : -1;
            hero.x += moveDir * Math.min(Math.abs(dx), heroMoveSpeed * dt);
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
            const activeHeroId: HeroId = this.save.equippedHero ?? 'knight';
            if (activeHeroId !== 'knight') {
                if (hero.attackCd <= 0) {
                    if (activeHeroId === 'paladin' && distance <= 155) {
                        this.triggerUnitAttack(hero.anim, 'hammer', 0.28, atkDir);
                        this.playSfx('sfx_hammer_hit', { fallback: () => this.sound.playHit() });
                        for (const enemy of [...this.enemies]) {
                            if (Math.abs(enemy.x - hero.x) <= 155) {
                                this.damageEnemy(enemy, this.getHeroDamage(30 + hero.level * 5));
                                this.applyHeroKnockback(enemy, 32);
                            }
                        }
                        if (this.gateHp < this.gateMaxHp) {
                            this.gateHp = Math.min(this.gateMaxHp, this.gateHp + 1);
                            this.drawGateBar();
                        }
                        this.drawHeroImpactRing(hero.x + atkDir * 42, this.LANE_Y, 68, new Color(255, 224, 120, 235));
                        hero.attackCd = 0.72 * this.getHeroRapidFireCdFactor();
                    } else if (activeHeroId === 'ranger' && distance <= 460) {
                        this.triggerUnitAttack(hero.anim, 'bowShot', 0.2, atkDir);
                        this.playSfx('sfx_archer_shot', { fallback: () => this.sound.playHeroVolley() });
                        for (let i = 0; i < 2; i++) {
                            this.spawnProjectile(
                                hero.x + atkDir * 22,
                                this.LANE_Y + (i === 0 ? 5 : -5),
                                atkDir * 560,
                                i === 0 ? 18 : -18,
                                this.getHeroDamage(22 + hero.level * 4),
                                true,
                                0,
                                6,
                                'enemy'
                            );
                        }
                        hero.attackCd = 0.58 * this.getHeroRapidFireCdFactor();
                    } else if (activeHeroId === 'warlord' && distance <= 165) {
                        this.triggerUnitAttack(hero.anim, 'blade', 0.26, atkDir);
                        this.playSfx('sfx_blade_slash', { fallback: () => this.sound.playHit() });
                        for (const enemy of [...this.enemies]) {
                            if (Math.abs(enemy.x - hero.x) <= 165) {
                                this.damageEnemy(enemy, this.getHeroDamage(36 + hero.level * 6), true, true);
                                if (this.enemies.includes(enemy)) {
                                    enemy.burnTimer = Math.max(enemy.burnTimer, 3);
                                    enemy.burnTick = 0.35;
                                }
                            }
                        }
                        this.drawHeroImpactRing(hero.x + atkDir * 48, this.LANE_Y, 76, new Color(255, 92, 56, 235));
                        hero.attackCd = 0.62 * this.getHeroRapidFireCdFactor();
                    } else if (activeHeroId === 'mage' && distance <= 420) {
                        this.triggerUnitAttack(hero.anim, 'healerCast', 0.24, atkDir);
                        this.playSfx('sfx_skill_ice', { fallback: () => this.sound.playIceHit() });
                        this.spawnProjectile(
                            hero.x + atkDir * 22,
                            this.LANE_Y + 4,
                            atkDir * 430,
                            0,
                            this.getHeroDamage(28 + hero.level * 5),
                            true,
                            0,
                            0,
                            'enemy'
                        );
                        target.slowTimer = Math.max(target.slowTimer, 2.0);
                        this.drawHeroImpactRing(target.x, this.LANE_Y, 36, new Color(172, 136, 255, 220));
                        hero.attackCd = 0.68 * this.getHeroRapidFireCdFactor();
                    }
                }
            } else if (this.weapon === 'shotgun') {
                this.heroCombatStance = distance <= 115 ? 'melee' : 'ranged';
                if (hero.attackCd <= 0) {
                    if (distance <= 115) {
                        hero.combo = (hero.combo + 1) % 3;
                        this.triggerUnitAttack(hero.anim, 'punch', 0.20, atkDir);
                        this.playSfx('sfx_punch', { key: 'hero_punch', cooldown: 0.08, volume: 0.85, worldX: this.hero.x });
                        this.damageEnemy(target, this.getHeroDamage(25 + hero.level * 6));
                        this.applyHeroKnockback(target, this.HERO_PUNCH_KNOCKBACK);
                        hero.attackCd = Math.max(0.14, 0.36 * this.getHeroRapidFireCdFactor());
                        this.drawPunchEffect(target);
                    } else if (distance <= 340) {
                        this.triggerUnitAttack(hero.anim, 'shotgun', 0.24, atkDir);
                        this.fireShotgun(target.x, distance);
                        this.drawMuzzleFlash(hero.x + atkDir * 24, this.LANE_Y + 2, atkDir, THEME.HIGHLIGHT_GOLD);
                        hero.attackCd = Math.max(0.14, 0.85 * this.getHeroRapidFireCdFactor());
                    }
                }
            } else if (this.weapon === 'hammer') {
                const rangeMultiplier = this.getBladeRangeMultiplier();
                this.heroCombatStance = distance <= 155 * rangeMultiplier ? 'melee' : 'ranged';
                if (hero.attackCd <= 0) {
                    if (distance <= 155 * rangeMultiplier) {
                        this.triggerUnitAttack(hero.anim, 'hammer', 0.42, atkDir);
                        this.fireHammerSlam(target);
                    } else if (distance <= 340 * rangeMultiplier) {
                        this.triggerUnitAttack(hero.anim, 'hammer', 0.34, atkDir);
                        this.fireThunderBolt(target);
                        hero.attackCd = 0.88 * this.getHeroRapidFireCdFactor();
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
                        hero.attackCd = 0.78 * this.getHeroRapidFireCdFactor();
                    }
                }
            }
        }
        this.drawHeroHp();
    }

    private findHeroTarget(): EnemyData | null {
        let closest: EnemyData | null = null;
        let nearest = Infinity;
        const maxRange = 340 * (this.weapon === 'blade' || this.weapon === 'hammer' ? this.getBladeRangeMultiplier() : 1);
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
            2.2,
            0,
            'enemy',
            'firewave',
            2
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
        hero.attackCd = Math.max(0.14, (hero.combo === 2 ? 0.58 : 0.4) * this.getHeroRapidFireCdFactor());
    }

    private fireHammerSlam(target: EnemyData) {
        const hero = this.hero;
        hero.combo = (hero.combo + 1) % 3;
        const isHeavy = hero.combo === 2;
        this.playSfx('sfx_blade_slash', { key: 'hero_hammer', cooldown: 0.08, volume: 0.95, worldX: this.hero.x });
        const direction = target.x >= hero.x ? 1 : -1;
        const damages = [36, 48, 72];
        const rangeMultiplier = this.getBladeRangeMultiplier();
        const reaches = [128, 145, 178].map((reach) => reach * rangeMultiplier);
        const stunChance = isHeavy ? 0.55 : 0.28;
        for (const enemy of [...this.enemies]) {
            const offset = (enemy.x - hero.x) * direction;
            if (offset >= -32 && offset <= reaches[hero.combo]) {
                // 雷霆战锤破甲伤害（无视盾兵/重甲减伤）
                this.damageEnemy(enemy, this.getHeroDamage(damages[hero.combo] + hero.level * 7), true, isHeavy);
                if (this.enemies.includes(enemy)) {
                    this.applyHeroKnockback(enemy, isHeavy ? this.HERO_HAMMER_KNOCKBACK + 10 : this.HERO_HAMMER_KNOCKBACK);
                    if (Math.random() < stunChance) {
                        this.applyEnemyStun(enemy, enemy.boss ? 0.45 : (isHeavy ? 1.25 : 0.9));
                    }
                    this.drawEnemyBar(enemy);
                }
            }
        }
        this.drawHammerShockwave(direction, reaches[hero.combo], hero.combo);
        if (isHeavy) this.triggerScreenShake(0.48);
        hero.attackCd = Math.max(0.14, (isHeavy ? 0.68 : 0.52) * this.getHeroRapidFireCdFactor());
    }

    private fireThunderBolt(target: EnemyData) {
        const primaryDmg = this.getHeroDamage(40 + this.hero.level * 6);
        const tx = target.x;
        const ty = this.LANE_Y + target.yOffset;
        this.drawChainLightning(tx, ty + 230, tx, ty + 10, true);
        this.damageEnemy(target, primaryDmg, true, true);
        if (this.enemies.includes(target) && Math.random() < 0.22) {
            this.applyEnemyStun(target, target.boss ? 0.35 : 0.75);
        }
        // 连锁跳向最多 2 名附近敌人（65% 伤害）
        const hit: EnemyData[] = [target];
        let lastX = tx;
        let lastY = ty + 18;
        const chainRadius = 155 * this.getBladeRangeMultiplier();
        for (let jump = 0; jump < 2; jump++) {
            let next: EnemyData | null = null;
            let bestDist = chainRadius;
            for (const cand of this.enemies) {
                if (hit.includes(cand) || cand.hp <= 0) continue;
                const d = Math.hypot(cand.x - lastX, (this.LANE_Y + cand.yOffset) - lastY);
                if (d < bestDist) {
                    bestDist = d;
                    next = cand;
                }
            }
            if (!next) break;
            const nx = next.x;
            const ny = this.LANE_Y + next.yOffset + 18;
            this.drawChainLightning(lastX, lastY, nx, ny, false);
            this.damageEnemy(next, primaryDmg * 0.65, true, false);
            hit.push(next);
            lastX = nx;
            lastY = ny;
        }
        this.playSfx('sfx_skill_fire', { key: 'hero_thunder', cooldown: 0.08, volume: 0.85, worldX: this.hero.x, fallback: () => this.sound.playHeroVolley() });
    }

    private applyEnemyStun(enemy: EnemyData, duration: number) {
        if (!enemy.node?.isValid) return;
        enemy.stunTimer = Math.max(enemy.stunTimer ?? 0, duration);
        if (!enemy.stunNode || !enemy.stunNode.isValid) {
            const node = this.createNode(enemy.node, 'StunHalo', 0, enemy.boss ? 76 : 52);
            const g = node.addComponent(Graphics);
            g.strokeColor = new Color(118, 224, 255, 240);
            g.lineWidth = 2.6;
            g.ellipse(0, 0, enemy.boss ? 26 : 16, enemy.boss ? 9 : 6);
            g.stroke();
            g.fillColor = new Color(255, 244, 150, 255);
            g.circle(-12, 0, 3);
            g.circle(12, 0, 3);
            g.fill();
            enemy.stunNode = node;
        }
        enemy.stunNode.active = true;
    }

    private drawHammerShockwave(direction: number, reach: number, combo: number) {
        const impactX = this.hero.x + direction * Math.min(reach * 0.62, 74);
        const { node: effect, g } = this.acquirePooledGraphics(
            this.gfxEffectPool,
            this.world,
            'HammerShockwave',
            impactX,
            this.LANE_Y - 6
        );
        const ringRadius = Math.max(54, reach * (combo === 2 ? 0.56 : 0.44));
        g.strokeColor = new Color(102, 218, 255, 235);
        g.lineWidth = combo === 2 ? 6 : 4;
        g.ellipse(0, 0, ringRadius, ringRadius * 0.34);
        g.stroke();
        g.fillColor = new Color(150, 236, 255, combo === 2 ? 78 : 52);
        g.ellipse(0, 0, ringRadius * 0.85, ringRadius * 0.28);
        g.fill();
        g.strokeColor = new Color(255, 246, 178, 220);
        g.lineWidth = 2.5;
        for (let i = 0; i < 4; i++) {
            const ang = (i * Math.PI) / 2 + 0.4;
            g.moveTo(0, 4);
            g.lineTo(Math.cos(ang) * ringRadius * 0.45, Math.sin(ang) * ringRadius * 0.22 + 12);
            g.lineTo(Math.cos(ang) * ringRadius * 0.85, Math.sin(ang) * ringRadius * 0.26);
        }
        g.stroke();
        effect.setScale(0.35, 0.35, 1);
        tween(effect)
            .to(combo === 2 ? 0.26 : 0.2, { scale: new Vec3(1.18, 1.18, 1) }, { easing: 'quadOut' })
            .call(() => {
                if (effect.isValid) this.recyclePooledNode(effect, this.gfxEffectPool);
            })
            .start();
    }

    private drawChainLightning(fromX: number, fromY: number, toX: number, toY: number, skyStrike: boolean) {
        const { node: effect, g } = this.acquirePooledGraphics(
            this.gfxEffectPool,
            this.world,
            'ChainLightning',
            0,
            0
        );
        const segments = skyStrike ? 7 : 4;
        const jitter = skyStrike ? 18 : 14;
        const points: [number, number][] = [[fromX, fromY]];
        for (let i = 1; i < segments; i++) {
            const t = i / segments;
            const x = fromX + (toX - fromX) * t + (Math.random() - 0.5) * jitter * 2;
            const y = fromY + (toY - fromY) * t + (skyStrike ? 0 : (Math.random() - 0.5) * jitter);
            points.push([x, y]);
        }
        points.push([toX, toY]);

        g.strokeColor = new Color(80, 198, 255, 220);
        g.lineWidth = skyStrike ? 7 : 5;
        g.moveTo(points[0][0], points[0][1]);
        for (let i = 1; i < points.length; i++) g.lineTo(points[i][0], points[i][1]);
        g.stroke();

        g.strokeColor = new Color(240, 250, 255, 255);
        g.lineWidth = skyStrike ? 2.6 : 2;
        g.moveTo(points[0][0], points[0][1]);
        for (let i = 1; i < points.length; i++) g.lineTo(points[i][0], points[i][1]);
        g.stroke();

        if (skyStrike) {
            g.fillColor = new Color(180, 240, 255, 190);
            g.ellipse(toX, toY - 6, 36, 12);
            g.fill();
        }
        tween(effect)
            .delay(skyStrike ? 0.16 : 0.12)
            .call(() => {
                if (effect.isValid) this.recyclePooledNode(effect, this.gfxEffectPool);
            })
            .start();
    }

    private getHeroRapidFireCdFactor(): number {
        const inspireFactor = this.battleInspireTimer > 0 ? 1 / 1.35 : 1;
        const crusadeFactor = this.heroCrusadeBuffTimer > 0 ? 1 / 1.25 : 1;
        const stacks = this.roguelikeUpgradeStacks.heroRapidFire;
        if (stacks <= 0) return inspireFactor * crusadeFactor;
        const chance = Math.min(0.65, (15 + stacks * 10) / 100);
        return Math.max(0.28, (Math.random() < chance ? 0.4 : 1) * inspireFactor * crusadeFactor);
    }

    private getHeroDamage(baseDamage: number): number {
        const loneWolfDmgMult = this.hasDailyBonusAffix('loneWolf') ? 1.4 : 1;
        const heroCfg = getHeroConfig(this.save.equippedHero);
        // 温和下调英雄基础伤害，让小兵重新成为战局主角
        return baseDamage * 0.78 * heroCfg.atkMult *
            (1 + this.save.attackLevel * 0.08 + this.save.weaponLevel * 0.06) *
            (1 + this.roguelikeUpgradeStacks.heroPower * 0.1) *
            loneWolfDmgMult;
    }

    private getBladeRangeMultiplier(): number {
        return 1 + this.roguelikeBladeRangeStacks * 0.2;
    }

    private drawPunchEffect(target: EnemyData) {
        const { node: effect, g } = this.acquirePooledGraphics(
            this.gfxEffectPool,
            this.world,
            'PunchImpact',
            this.hero.x + (target.x >= this.hero.x ? 31 : -31),
            this.LANE_Y
        );
        g.strokeColor = new Color(255, 231, 176, 230);
        g.lineWidth = 5;
        g.circle(0, 0, 19);
        g.stroke();
        tween(effect)
            .to(0.12, { scale: new Vec3(1.7, 1.7, 1) })
            .call(() => { if (effect.isValid) this.recyclePooledNode(effect, this.gfxEffectPool); })
            .start();
    }

    private drawBladeArc(direction: number, reach: number, combo: number) {
        const { node: arc, g } = this.acquirePooledGraphics(
            this.gfxEffectPool,
            this.world,
            'FlameBladeArc',
            this.hero.x + direction * 38,
            this.LANE_Y
        );
        arc.setScale(direction, 1, 1);
        g.strokeColor = combo === 2 ? new Color(255, 227, 108, 250) : new Color(255, 115, 43, 240);
        g.lineWidth = combo === 2 ? 13 : 9;
        g.arc(0, 0, Math.min(66, reach * 0.52), -1.0, 0.9, false);
        g.stroke();
        g.strokeColor = new Color(255, 195, 72, 190);
        g.lineWidth = 4;
        g.arc(0, 0, Math.min(50, reach * 0.4), -0.85, 0.75, false);
        g.stroke();
        tween(arc)
            .to(0.17, { scale: new Vec3(direction * 1.35, 1.35, 1) })
            .call(() => { if (arc.isValid) this.recyclePooledNode(arc, this.gfxEffectPool); })
            .start();
    }

    private drawMuzzleFlash(x: number, y: number, dir: number, color: Color) {
        const { node: flash, g } = this.acquirePooledGraphics(this.gfxEffectPool, this.world, 'MuzzleFlash', x, y);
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
        tween(flash)
            .to(0.09, { scale: new Vec3(1.5, 1.5, 1) })
            .call(() => { if (flash.isValid) this.recyclePooledNode(flash, this.gfxEffectPool); })
            .start();
    }

    private drawEnemyStrikeEffect(enemy: EnemyData) {
        const reach = Math.min(40, Math.max(20, enemy.attackRange * 0.4));
        const { node: arc, g } = this.acquirePooledGraphics(
            this.gfxEffectPool,
            this.world,
            'EnemyStrikeArc',
            enemy.x - reach * 0.85,
            this.LANE_Y + enemy.yOffset
        );
        g.strokeColor = enemy.boss ? THEME.HIGHLIGHT_GOLD : THEME.ENEMY_RED;
        g.lineWidth = enemy.boss ? 7 : 4.5;
        g.arc(0, 0, reach, Math.PI * 0.58, Math.PI * 1.42, false);
        g.stroke();
        tween(arc)
            .to(0.14, { scale: new Vec3(1.3, 1.3, 1) })
            .call(() => { if (arc.isValid) this.recyclePooledNode(arc, this.gfxEffectPool); })
            .start();
    }

    private drawBowFlash(soldier: SoldierData) {
        const { node: mark, g } = this.acquirePooledGraphics(
            this.gfxEffectPool,
            this.world,
            'BowFlash',
            soldier.x + 16,
            this.LANE_Y + soldier.yOffset + 2
        );
        g.strokeColor = THEME.ALLY_GREEN;
        g.lineWidth = 2.5;
        g.arc(0, 0, 11, -0.8, 0.8, false);
        g.stroke();
        tween(mark)
            .to(0.11, { scale: new Vec3(1.4, 1.4, 1) })
            .call(() => { if (mark.isValid) this.recyclePooledNode(mark, this.gfxEffectPool); })
            .start();
    }

    private drawHealerCastAura(soldier: SoldierData) {
        const { node: aura, g } = this.acquirePooledGraphics(
            this.gfxEffectPool,
            this.world,
            'HealerCastAura',
            soldier.x,
            this.LANE_Y + soldier.yOffset + 6
        );
        g.fillColor = new Color(56, 161, 105, 65);
        g.circle(0, 0, 22);
        g.fill();
        g.strokeColor = THEME.HIGHLIGHT_GOLD;
        g.lineWidth = 2.5;
        g.circle(0, 0, 18);
        g.stroke();
        tween(aura)
            .to(0.28, { scale: new Vec3(1.65, 1.65, 1) })
            .call(() => { if (aura.isValid) this.recyclePooledNode(aura, this.gfxEffectPool); })
            .start();
    }

    private updateSoldiers(dt: number) {
        for (let sIdx = this.soldiers.length - 1; sIdx >= 0; sIdx--) {
            const soldier = this.soldiers[sIdx];
            if (soldier.hp <= 0 || !soldier.node?.isValid) continue;
            const cfg = this.SOLDIER_CONFIG[soldier.type];
            soldier.attackCd = Math.max(0, soldier.attackCd - dt);
            if (soldier.crusadeBuffTimer && soldier.crusadeBuffTimer > 0) {
                soldier.crusadeBuffTimer = Math.max(0, soldier.crusadeBuffTimer - dt);
            }
            const frenzyStacks = this.roguelikeUpgradeStacks.soldierFrenzy;
            const cooldownMultiplier = frenzyStacks > 0 ? 1 - Math.min(48, 10 + frenzyStacks * 8) / 100 : 1;
            const y = this.LANE_Y + soldier.yOffset;
            if (soldier.type === 'healer') {
                let healed = false;
                if (soldier.attackCd <= 0) {
                    healed = this.healGroup(soldier.x, 215);
                    if (healed) {
                        this.triggerUnitAttack(soldier.anim, 'healerCast', 0.38, 1);
                        this.drawHealerCastAura(soldier);
                        this.playSfx('sfx_heal', { key: 'soldier_heal', cooldown: 0.25, volume: 0.42, worldX: soldier.x });
                    }
                    soldier.attackCd = cfg.cooldown * cooldownMultiplier;
                }
                if (healed) {
                    this.setUnitMoving(soldier.anim, false, 1, 1);
                    continue;
                }
                const prevX = soldier.x;
                soldier.x = Math.min(this.getHeroMaxX(), soldier.x + cfg.speed * dt);
                soldier.node.setPosition(soldier.x, y);
                this.setUnitMoving(soldier.anim, soldier.x - prevX > 0.01, 1, 1);
                continue;
            }

            const archerRangeBonus = soldier.type === 'archer' && this.activeSynergies.has('archerNetwork') ? 40 : 0;
            const target = this.findSoldierTarget(soldier);
            if (!target || target.x - soldier.x > cfg.range + archerRangeBonus) {
                const prevX = soldier.x;
                soldier.x = Math.min(this.getHeroMaxX(), soldier.x + cfg.speed * dt);
                soldier.node.setPosition(soldier.x, y);
                this.setUnitMoving(soldier.anim, soldier.x - prevX > 0.01, 1, 1);
                continue;
            }
            this.setUnitMoving(soldier.anim, false, 1, 1);
            if (soldier.attackCd > 0) continue;

            const hornBonus = this.hornTimer > 0 ? 1.5 + this.save.skillPowerLevel * 0.03 : 1;
            const inspireBonus = this.battleInspireTimer > 0 ? 1.35 : 1;
            const crusadeBonus = soldier.crusadeBuffTimer && soldier.crusadeBuffTimer > 0 ? 1.25 : 1;
            const legionAtkMult = 1 + (this.save.legionLevel ?? 0) * 0.1;
            const soldierDamage = cfg.damage * legionAtkMult;
            soldier.attackCd = cfg.cooldown * cooldownMultiplier / (hornBonus * inspireBonus * crusadeBonus);
            if (soldier.type === 'archer') {
                this.triggerUnitAttack(soldier.anim, 'bowShot', 0.30, 1);
                this.drawBowFlash(soldier);
                const critMult = this.activeSynergies.has('archerNetwork') && Math.random() < 0.2 ? 1.6 : 1;
                const volleyStacks = this.roguelikeUpgradeStacks.archerVolley;
                if (volleyStacks > 0) {
                    const arrowCount = Math.min(5, 2 + Math.ceil(volleyStacks / 2));
                    const arrowDamage = Math.round(soldierDamage * 0.72 * critMult);
                    const center = (arrowCount - 1) / 2;
                    for (let i = 0; i < arrowCount; i++) {
                        const vy = (i - center) * 44;
                        this.spawnProjectile(soldier.x + 16, y, 520, vy, arrowDamage, false, 0);
                    }
                } else {
                    this.spawnProjectile(soldier.x + 16, y, 520, 0, Math.round(soldierDamage * critMult), false, 0);
                }
                this.playSfx('sfx_skill_arrow', { key: 'soldier_arrow', cooldown: 0.14, volume: 0.35, worldX: soldier.x });
            } else if (soldier.type === 'spearman') {
                this.triggerUnitAttack(soldier.anim, 'spearThrust', 0.26, 1);
                this.playSfx('sfx_punch', { key: 'soldier_melee', cooldown: 0.12, volume: 0.4, worldX: soldier.x });
                const hasShieldSpear = this.activeSynergies.has('shieldSpear');
                const pierceReach = hasShieldSpear ? 76 : 42;
                const spearMult = hasShieldSpear ? 1.15 : 1;
                for (let j = this.enemies.length - 1; j >= 0; j--) {
                    const enemy = this.enemies[j];
                    if (enemy.x >= target.x - 20 && enemy.x <= target.x + pierceReach) {
                        this.damageEnemy(enemy, soldierDamage * spearMult * (enemy.elite ? 1.2 : 1), true);
                    }
                }
                this.drawSoldierStrike(soldier, new Color(155, 225, 242));
            } else if (soldier.type === 'heavy') {
                this.triggerUnitAttack(soldier.anim, 'heavySmash', 0.34, 1);
                this.playSfx('sfx_punch', { key: 'soldier_melee', cooldown: 0.12, volume: 0.4, worldX: soldier.x });
                for (let j = this.enemies.length - 1; j >= 0; j--) {
                    const enemy = this.enemies[j];
                    if (Math.abs(enemy.x - target.x) <= 78) this.damageEnemy(enemy, soldierDamage * 0.72);
                }
                this.drawSoldierStrike(soldier, new Color(210, 220, 225));
            } else if (soldier.type === 'knight') {
                this.triggerUnitAttack(soldier.anim, 'knightCharge', 0.32, 1);
                this.playSfx('sfx_punch', { key: 'soldier_melee', cooldown: 0.12, volume: 0.4, worldX: soldier.x });
                soldier.x = Math.max(soldier.x, target.x - 56);
                soldier.node.setPosition(soldier.x, y);
                this.damageEnemy(target, soldierDamage * 1.7, true, true);
                if (this.enemies.includes(target) && target.type !== 'siegeCart' && target.type !== 'boneGiant') {
                    target.x = Math.min(ENEMY_SPAWN_X, target.x + 48);
                    target.node.setPosition(target.x, this.LANE_Y + target.yOffset);
                }
                this.drawSoldierStrike(soldier, new Color(255, 209, 90));
            } else if (soldier.type === 'giant') {
                // 圣殿巨像：符文震荡（主目标 100% 破甲伤害 + 范围 60% 震荡伤害与小幅击退）
                this.triggerUnitAttack(soldier.anim, 'heavySmash', 0.42, 1);
                this.playSfx('sfx_punch', { key: 'soldier_melee', cooldown: 0.14, volume: 0.55, worldX: soldier.x });
                const splashRadius = this.activeSynergies.has('titanBastion') ? 138 : 110;
                const impactX = target.x;
                this.damageEnemy(target, soldierDamage, true, true);
                if (this.enemies.includes(target) && target.type !== 'siegeCart' && target.type !== 'boneGiant' && !target.boss) {
                    target.x = Math.min(ENEMY_SPAWN_X, target.x + 18);
                    target.node.setPosition(target.x, this.LANE_Y + target.yOffset);
                }
                for (let j = this.enemies.length - 1; j >= 0; j--) {
                    const enemy = this.enemies[j];
                    if (enemy === target || enemy.hp <= 0) continue;
                    if (Math.abs(enemy.x - impactX) <= splashRadius) {
                        this.damageEnemy(enemy, soldierDamage * 0.6);
                        if (this.enemies.includes(enemy) && enemy.type !== 'siegeCart' && enemy.type !== 'boneGiant' && !enemy.boss) {
                            enemy.x = Math.min(ENEMY_SPAWN_X, enemy.x + 18);
                            enemy.node.setPosition(enemy.x, this.LANE_Y + enemy.yOffset);
                        }
                    }
                }
                this.drawSoldierStrike(soldier, new Color(245, 208, 118));
                this.triggerScreenShake(0.12);
            } else if (soldier.type === 'bomber') {
                // 矮人爆破手：远程黑火药爆破弹（主目标破甲 100% + 范围溅射 65%）
                this.triggerUnitAttack(soldier.anim, 'bowShot', 0.36, 1);
                this.playSfx('sfx_skill_fire', { key: 'soldier_bomb', cooldown: 0.22, volume: 0.48, worldX: soldier.x });
                const hasWorkshop = this.activeSynergies.has('siegeWorkshop');
                const splashRadius = hasWorkshop ? 108 : 86;
                const impactX = target.x;
                const impactY = this.LANE_Y + target.yOffset;
                const bombDmg = hasWorkshop ? soldierDamage * 1.15 : soldierDamage;
                this.damageEnemy(target, bombDmg, true, true);
                for (let j = this.enemies.length - 1; j >= 0; j--) {
                    const enemy = this.enemies[j];
                    if (enemy === target || enemy.hp <= 0) continue;
                    if (Math.abs(enemy.x - impactX) <= splashRadius) {
                        this.damageEnemy(enemy, bombDmg * 0.65, hasWorkshop, false);
                    }
                }
                const blast = this.acquirePooledNode(this.gfxEffectPool, this.world, 'BomberBlast', impactX, impactY);
                blast.setScale(0.65, 0.65, 1);
                const bg = blast.getComponent(Graphics) || blast.addComponent(Graphics);
                bg.clear();
                bg.fillColor = new Color(255, 146, 52, 165);
                bg.circle(0, 0, splashRadius * 0.55);
                bg.fill();
                bg.strokeColor = new Color(255, 224, 112, 220);
                bg.lineWidth = 3;
                bg.circle(0, 0, splashRadius * 0.62);
                bg.stroke();
                tween(blast)
                    .to(0.24, { scale: new Vec3(1.25, 1.25, 1) })
                    .call(() => { if (blast.isValid) this.recyclePooledNode(blast, this.gfxEffectPool); })
                    .start();
                this.triggerScreenShake(0.08);
            } else {
                this.triggerUnitAttack(soldier.anim, 'infantrySlash', 0.24, 1);
                this.playSfx('sfx_punch', { key: 'soldier_melee', cooldown: 0.12, volume: 0.4, worldX: soldier.x });
                this.damageEnemy(target, soldierDamage);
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
        const hasCrusade = this.activeSynergies.has('holyCrusade');
        const legionHealMult = 1 + (this.save.legionLevel ?? 0) * 0.1;
        const soldierHeal = Math.round(26 * legionHealMult);
        const heroHeal = Math.round(28 * legionHealMult);
        for (const soldier of this.soldiers) {
            if (soldier.hp < soldier.maxHp && Math.abs(soldier.x - x) <= range) {
                soldier.hp = Math.min(soldier.maxHp, soldier.hp + soldierHeal);
                if (hasCrusade) soldier.crusadeBuffTimer = 4.0;
                healed = true;
                this.drawHealEffect(soldier.x, this.LANE_Y + soldier.yOffset);
            }
        }
        if (this.hero.reviveTimer <= 0 && this.hero.hp < this.hero.maxHp && Math.abs(this.hero.x - x) <= range) {
            this.hero.hp = Math.min(this.hero.maxHp, this.hero.hp + heroHeal);
            if (hasCrusade) this.heroCrusadeBuffTimer = 4.0;
            healed = true;
            this.drawHealEffect(this.hero.x, this.LANE_Y);
        }
        if (healed) this.drawHeroHp();
        return healed;
    }

    private updateSoldierSynergies(announce: boolean) {
        const counts: Record<SoldierType, number> = {
            infantry: 0, archer: 0, spearman: 0, heavy: 0, healer: 0, knight: 0, giant: 0, bomber: 0
        };
        for (const s of this.soldiers) {
            if (s.hp > 0 && s.node?.isValid) counts[s.type]++;
        }
        const next = new Set<SoldierSynergyId>();
        if (counts.infantry >= 2 && counts.spearman >= 2) next.add('shieldSpear');
        if ((counts.heavy >= 1 || counts.knight >= 1) && counts.healer >= 1) next.add('holyCrusade');
        if (counts.archer >= 3) next.add('archerNetwork');
        if (counts.giant >= 1 && (counts.heavy >= 1 || counts.healer >= 1)) next.add('titanBastion');
        if (counts.bomber >= 1 && (counts.archer >= 2 || counts.knight >= 1)) next.add('siegeWorkshop');

        if (announce) {
            for (const id of next) {
                if (!this.activeSynergies.has(id)) {
                    const cfg = SOLDIER_SYNERGIES[id];
                    this.playSfx('sfx_skill_horn', { key: 'synergy_activate', cooldown: 0.35, volume: 0.72 });
                    this.showMessage(`羁绊激活：${cfg.name}（${cfg.shortDesc}）`, cfg.color);
                }
            }
        }
        this.activeSynergies = next;

        if (this.synergyHudNode?.isValid && this.synergyHudLabel?.isValid) {
            if (next.size === 0) {
                this.synergyHudNode.active = false;
            } else {
                this.synergyHudNode.active = true;
                const tags: string[] = [];
                for (const id of next) {
                    const cfg = SOLDIER_SYNERGIES[id];
                    tags.push(`【${cfg.name}】${cfg.shortDesc}`);
                }
                this.synergyHudLabel.string = tags.join('  |  ');
            }
        }
    }

    private drawSoldierStrike(soldier: SoldierData, color: Color) {
        const { node: mark, g } = this.acquirePooledGraphics(
            this.gfxEffectPool,
            this.world,
            'SoldierStrike',
            soldier.x + 25,
            this.LANE_Y + soldier.yOffset
        );
        g.strokeColor = color;
        g.lineWidth = 5;
        g.arc(0, 0, 23, -0.9, 0.9, false);
        g.stroke();
        tween(mark)
            .to(0.12, { scale: new Vec3(1.5, 1.5, 1) })
            .call(() => { if (mark.isValid) this.recyclePooledNode(mark, this.gfxEffectPool); })
            .start();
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
            drum: this.skeletonDrumSprite,
            necromancer: this.skeletonDrumSprite,
            siegeCart: null,
            boneGiant: this.boneGiantSprite || this.animFramesMap.get('bone_giant_walk')?.[0] || null,
            skeletonKing: this.animFramesMap.get('skeleton_king_walk')?.[0] || this.boneGiantSprite || this.animFramesMap.get('bone_giant_walk')?.[0] || null
        };
        if (type === 'siegeCart') return null;
        return frames[type] || (elite ? this.trollSprite : this.orcSprite) || this.orcSprite || this.trollSprite;
    }

    private getSkeletonKingAnimPrefix(tier: number): string {
        if (tier >= 5 && this.animFramesMap.has('skeleton_king_t5_walk')) return 'skeleton_king_t5';
        if (tier === 4 && this.animFramesMap.has('skeleton_king_t4_walk')) return 'skeleton_king_t4';
        if (tier === 3 && this.animFramesMap.has('skeleton_king_t3_walk')) return 'skeleton_king_t3';
        if (tier === 2 && this.animFramesMap.has('skeleton_king_t2_walk')) return 'skeleton_king_t2';
        if (this.animFramesMap.has('skeleton_king_walk')) return 'skeleton_king';
        return 'bone_giant';
    }

    private getEnemyAnimPrefix(type: EnemyType, kingTier = 1): string {
        if (type === 'necromancer') return 'skeleton_drum';
        if (type === 'skeletonKing') return this.getSkeletonKingAnimPrefix(kingTier);
        if (type === 'boneGiant') return 'bone_giant';
        return type === 'swordShield' ? 'skeleton_sword_shield' : `skeleton_${type}`;
    }

    private getBossDisplayName(type: EnemyType): string {
        const names: Record<EnemyType, string> = {
            club: '狂暴兽人统领',
            archer: '暗影神射手',
            spear: '破阵长矛督军',
            swordShield: '铁壁骷髅战将',
            axe: '裂地狂斧领主',
            flail: '碎颅链锤魔王',
            trident: '深渊三叉戟霸主',
            imp: '炼狱魔鬼首领',
            drum: '战争咆哮祭司',
            necromancer: '亡魂大死灵师',
            siegeCart: '骸骨破城巨车',
            boneGiant: '远古骸骨巨像',
            skeletonKing: '骷髅王'
        };
        return names[type] ?? '暗黑魔君';
    }

    private getSkeletonKingTierColor(tier: number): Color {
        if (tier <= 1) return new Color(92, 196, 132, 255);   // 1阶：幽绿 #5CC484
        if (tier === 2) return new Color(168, 64, 212, 255);  // 2阶：暗紫 #A840D4
        if (tier === 3) return new Color(217, 56, 56, 255);   // 3阶：猩红 #D93838
        if (tier === 4) return new Color(230, 184, 76, 255);  // 4阶：黑金 #E6B84C
        return new Color(255, 82, 168, 255);                  // 5阶+：烈焰紫金 #FF52A8
    }

    private rollSkeletonKingAffixes(count: number): SkeletonKingAffix[] {
        if (count <= 0) return [];
        const pool = [...SKELETON_KING_AFFIX_POOL];
        const result: SkeletonKingAffix[] = [];
        for (let i = 0; i < count; i++) {
            result.push(pool[Math.floor(Math.random() * pool.length)]);
        }
        return result;
    }

    private createEnemy(
        elite: boolean,
        boss = false,
        overrideType?: EnemyType,
        overrideX?: number,
        kingTierOverride?: number,
        isKingClone = false
    ) {
        const x = overrideX ?? ENEMY_SPAWN_X;
        const yOffset = boss ? 0 : (Math.random() - 0.5) * 36;
        const availableTypes = ENEMY_TYPES.filter(type =>
            type !== 'skeletonKing' && (this.endlessMode || ENEMY_CONFIG[type].unlockStage <= this.currentStage)
        );
        const type = overrideType ?? (boss
            ? availableTypes[availableTypes.length - 1]
            : availableTypes[Math.floor(Math.random() * availableTypes.length)]);
        const config = ENEMY_CONFIG[type];
        const isSkeletonKing = type === 'skeletonKing';
        const kingTier = isSkeletonKing ? Math.max(1, kingTierOverride ?? 1) : 1;
        const kingEvo = isSkeletonKing ? getSkeletonKingEvolution(kingTier) : null;
        const kingTint = isSkeletonKing ? this.getSkeletonKingTierColor(kingTier) : null;
        const node = this.createNode(this.world, boss ? 'BossEnemy' : elite ? 'EliteEnemy' : `Enemy_${type}`, x, this.LANE_Y + yOffset);
        const body = this.createNode(node, 'Body');
        const kingPref = isSkeletonKing ? this.getSkeletonKingAnimPrefix(kingTier) : '';
        const kingOwnArtFrame = isSkeletonKing ? (this.animFramesMap.get(`${kingPref}_walk`)?.[0] || null) : null;
        const hasDedicatedKingArt = isSkeletonKing && kingPref !== 'bone_giant' && !!kingOwnArtFrame;
        const frame = hasDedicatedKingArt ? kingOwnArtFrame : this.getEnemyFrame(type, elite);
        const displayScale = isSkeletonKing && kingEvo
            ? Math.min(2.1, config.displayScale + kingEvo.scaleBonus) * (isKingClone ? 0.85 : 1)
            : config.displayScale * (boss ? 1.45 : elite ? 1.08 : 1);
        let kingAuraNode: Node | null = null;
        if (type === 'siegeCart') {
            drawSiegeCartVector(body, 1.0, false);
            body.setScale(displayScale, displayScale, 1);
        } else if (frame) {
            body.addComponent(UITransform).setContentSize(72, 72);
            const sprite = body.addComponent(Sprite);
            sprite.sizeMode = Sprite.SizeMode.CUSTOM;
            sprite.spriteFrame = this.getCleanUnitFrame(frame);
            if (isSkeletonKing && kingTint) {
                // 拥有专属独立原画时保持 Color.WHITE 还原原画质感，仅分身半透明处理，色相由脚底光环表达
                const tintRgb = hasDedicatedKingArt ? new Color(255, 255, 255, 255) : kingTint;
                sprite.color = isKingClone
                    ? new Color(tintRgb.r, tintRgb.g, tintRgb.b, 175)
                    : tintRgb.clone();
                kingAuraNode = this.createNode(node, 'KingAura', 0, -34);
                const ag = kingAuraNode.addComponent(Graphics);
                ag.strokeColor = new Color(kingTint.r, kingTint.g, kingTint.b, isKingClone ? 130 : 225);
                ag.lineWidth = kingTier >= 5 ? 4 : 3;
                ag.ellipse(0, 0, 44 * displayScale * 0.65, 13);
                ag.stroke();
                if (kingTier >= 4) {
                    ag.strokeColor = new Color(255, 224, 130, 195);
                    ag.lineWidth = 2;
                    ag.ellipse(0, 0, 56 * displayScale * 0.65, 17);
                    ag.stroke();
                }
            } else if (type === 'necromancer') {
                sprite.color = new Color(138, 255, 178, 255);
                const aura = this.createNode(node, 'NecroAura', 0, -24);
                const ag = aura.addComponent(Graphics);
                ag.strokeColor = new Color(92, 232, 148, 200);
                ag.lineWidth = 2.5;
                ag.ellipse(0, 0, 26, 8);
                ag.stroke();
            }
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
        const scaled = computeEnemyScaledStats({
            type,
            elite,
            boss,
            skeletonKingTier: isSkeletonKing ? kingTier : undefined,
            currentStage: this.currentStage,
            wave: this.wave,
            endlessMode: this.endlessMode,
            dailyChallengeMode: this.dailyChallengeMode,
            hasAffix: (affix) => this.hasEndlessAffix(affix),
            earlyStageSilverBonus: this.EARLY_STAGE_SILVER_BONUS,
            earlyStageEliteSilverBonus: this.EARLY_STAGE_ELITE_SILVER_BONUS
        });
        const maxHp = isKingClone ? Math.max(1, Math.round(scaled.hp * 0.35)) : scaled.hp;
        const anim = this.createUnitAnim(
            body,
            boss ? 38 : elite ? 32 : 25,
            boss ? this.WALK_PROFILES.boss : this.WALK_PROFILES[type],
            boss ? -55 : elite ? -38 : -29
        );
        if (isSkeletonKing && kingTint) {
            const tintRgb = hasDedicatedKingArt ? new Color(255, 255, 255, 255) : kingTint;
            anim.baseTint = isKingClone
                ? new Color(tintRgb.r, tintRgb.g, tintRgb.b, 175)
                : tintRgb.clone();
        } else if (type === 'necromancer') {
            anim.baseTint = new Color(138, 255, 178, 255);
        }
        const kingAffixes = isSkeletonKing && kingEvo && !isKingClone
            ? this.rollSkeletonKingAffixes(kingEvo.extraAffixesCount)
            : [];
        const enemy: EnemyData = {
            type,
            x,
            yOffset,
            hp: maxHp,
            maxHp,
            bufferHp: maxHp,
            speed: scaled.speed,
            reward: isKingClone ? 0 : scaled.reward,
            goldReward: isKingClone ? 0 : scaled.goldReward,
            gateDamage: this.hasDailyBonusAffix('gateSiege')
                ? Math.round(scaled.gateDamage * 1.35)
                : scaled.gateDamage,
            attackDamage: scaled.attackDamage,
            attackRange: config.attackRange,
            attackCooldown: scaled.attackCooldown,
            damageReduction: scaled.damageReduction,
            hitStopTimer: 0,
            heroKnockbackCooldown: 0,
            elite,
            boss,
            bossName: boss
                ? (isSkeletonKing && kingEvo
                    ? (isKingClone ? `幻影·Lv.${kingTier} 骷髅王` : `Lv.${kingTier} · ${kingEvo.title}`)
                    : this.getBossDisplayName(type))
                : undefined,
            bossHornTriggered: isKingClone,
            bossSmashCd: boss ? (isSkeletonKing ? 6.5 : 5.5) : 0,
            bossSmashChargeTimer: 0,
            bossSmashWarningNode: null,
            kingTier: isSkeletonKing ? kingTier : undefined,
            kingTitle: isSkeletonKing && kingEvo ? kingEvo.title : undefined,
            kingPhase: isSkeletonKing ? 1 : undefined,
            kingAttackCount: isSkeletonKing ? 0 : undefined,
            kingBoneShield: 0,
            kingMaxBoneShield: 0,
            kingSummonCd: isSkeletonKing ? (kingTier >= 3 ? 9.5 : 11.0) : 0,
            kingSpearCd: isSkeletonKing ? 14.0 : 0,
            kingPressureCd: isSkeletonKing ? 13.0 : 0,
            kingBlinkCd: isSkeletonKing ? 15.0 : 0,
            kingRageTriggered: isKingClone,
            kingReviveUsed: isKingClone,
            kingReviveTimer: 0,
            kingReapStacks: 0,
            kingReapHealCd: 0,
            kingCloneTriggered: isKingClone,
            kingIsClone: isKingClone,
            kingAffixes,
            kingThornsCd: 0,
            kingAuraNode,
            kingReviveNode: null,
            slowTimer: 0, burnTimer: 0, burnTick: 0, buffTimer: 0, supportCd: 2.2,
            displayScale, attackCd: 0, node, body, bar,
            anim,
            animFrameTimer: 0,
            animFrameIndex: 0
        };
        if (this.tauntActivated) {
            enemy.speed *= 1.5;
            enemy.attackCooldown /= 1.5;
        }
        if (this.tauntActivated) this.createEnemyFrenzyAura(enemy);
        if (boss) {
            this.createLabel(node, isSkeletonKing ? `Lv.${kingTier} 王` : 'BOSS', 0, 76 * displayScale, 15, THEME.HIGHLIGHT_GOLD);
        }
        this.enemies.push(enemy);
        this.sortUnitDepth();
        this.drawEnemyBar(enemy);
        if (boss) this.refreshBossHud();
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
        visual: ProjectileVisual = 'default',
        pierceLeft = 0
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
            visual, age: 0,
            ricochetLeft: targetFaction === 'enemy' ? this.roguelikeUpgradeStacks.ricochetShot : 0,
            pierceLeft,
            hitEnemies: [],
            node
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
                    !(shot.hitEnemies && shot.hitEnemies.includes(enemy)) &&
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
                    if ((shot.pierceLeft ?? 0) > 0) {
                        if (!shot.hitEnemies) shot.hitEnemies = [];
                        shot.hitEnemies.push(target);
                        shot.pierceLeft!--;
                        shot.damage *= 0.85;
                        continue;
                    }
                    if ((shot.ricochetLeft ?? 0) > 0) {
                        if (!shot.hitEnemies) shot.hitEnemies = [];
                        shot.hitEnemies.push(target);
                        const nextTarget = this.findRicochetTarget(shot.x, shot.y, shot.hitEnemies);
                        if (nextTarget) {
                            if (this.hasRoguelikeResonance('shrapnelBounce') && !shot.isShrapnel) {
                                const shrapnelDmg = Math.max(4, Math.round(shot.damage * 0.4));
                                for (const sy of [-120, 120]) {
                                    const sx = shot.vx >= 0 ? 440 : -440;
                                    this.spawnProjectile(shot.x, shot.y, sx, sy, shrapnelDmg, shot.armorPierce, 0, 0, 'enemy', 'default');
                                    const spawned = this.projectiles[this.projectiles.length - 1];
                                    if (spawned) {
                                        spawned.ricochetLeft = 0;
                                        spawned.isShrapnel = true;
                                        spawned.hitEnemies = [target];
                                    }
                                }
                            }
                            shot.ricochetLeft!--;
                            shot.damage *= (55 + this.roguelikeUpgradeStacks.ricochetShot * 5) / 100;
                            const speed = Math.max(460, Math.hypot(shot.vx, shot.vy));
                            const dx = nextTarget.x - shot.x;
                            const dy = (this.LANE_Y + nextTarget.yOffset) - shot.y;
                            const dist = Math.max(1, Math.hypot(dx, dy));
                            shot.vx = (dx / dist) * speed;
                            shot.vy = (dy / dist) * speed;
                            continue;
                        }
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
        const isFrontline = soldier.type === 'infantry' || soldier.type === 'spearman' || soldier.type === 'heavy' || soldier.type === 'knight' || soldier.type === 'giant';
        if (soldier.type === 'giant') {
            // 磐石之躯：常驻 25% 物理减伤
            finalAmount = Math.max(1, Math.round(finalAmount * 0.75));
        }
        if (this.activeSynergies.has('shieldSpear') && isFrontline) {
            finalAmount = Math.max(1, Math.round(finalAmount * 0.85));
        }
        if (this.activeSynergies.has('titanBastion') && isFrontline) {
            finalAmount = Math.max(1, Math.round(finalAmount * 0.88));
        }
        const thornsStacks = this.roguelikeUpgradeStacks.infantryThorns;
        const gateThornsStacks = this.roguelikeUpgradeStacks.gateThorns;
        if (soldier.type === 'infantry' && thornsStacks > 0) {
            const reduction = Math.min(0.45, (12 + thornsStacks * 6) / 100);
            finalAmount = Math.max(1, Math.round(finalAmount * (1 - reduction)));
        }
        const totalReflectRatio = Math.min(
            1.2,
            (soldier.type === 'infantry' && thornsStacks > 0 ? (25 + thornsStacks * 12) / 100 : 0) +
            gateThornsStacks * 0.1
        );
        if (totalReflectRatio > 0 && meleeAttacker && meleeAttacker.hp > 0 && this.enemies.includes(meleeAttacker)) {
            const reflectDamage = Math.max(2, Math.round(amount * totalReflectRatio));
            this.damageEnemy(meleeAttacker, reflectDamage, true);
            this.drawSoldierStrike(soldier, THEME.HIGHLIGHT_GOLD);
            if (soldier.type === 'infantry' && this.hasRoguelikeResonance('thornsShockwave')) {
                const waveDmg = Math.max(2, Math.round(reflectDamage * 0.45));
                for (const enemy of [...this.enemies]) {
                    if (enemy !== meleeAttacker && enemy.hp > 0 && Math.abs(enemy.x - soldier.x) <= 110) {
                        this.damageEnemy(enemy, waveDmg, true);
                    }
                }
            }
        }
        // 骷髅王词条【反伤骨甲】：反弹 15% 近战伤害（0.25s 节流且保留至少 1 点血避免秒杀）
        if (
            meleeAttacker?.type === 'skeletonKing' &&
            meleeAttacker.kingAffixes?.includes('thorns') &&
            (meleeAttacker.kingThornsCd ?? 0) <= 0
        ) {
            meleeAttacker.kingThornsCd = 0.25;
            const thornsDmg = Math.max(1, Math.round(amount * 0.15));
            soldier.hp = Math.max(1, soldier.hp - thornsDmg);
        }
        soldier.hp = Math.max(0, soldier.hp - finalAmount);
        if (soldier.hp <= 0) {
            const deadX = soldier.x;
            const idx = this.soldiers.indexOf(soldier);
            if (idx >= 0) this.soldiers.splice(idx, 1);
            if (soldier.node?.isValid) soldier.node.destroy();
            this.updateSoldierSynergies(false);
            // 骷髅王 2 阶+ 死灵收割：阶段二及以上，360px 内每阵亡 1 名我方士兵，回复 1.5% 生命（0.6s CD）并叠 +3% 攻击（上限 12 层）
            for (const enemy of this.enemies) {
                if (
                    enemy.type === 'skeletonKing' &&
                    !enemy.kingIsClone &&
                    (enemy.kingTier ?? 1) >= 2 &&
                    (enemy.kingPhase ?? 1) >= 2 &&
                    enemy.hp > 0 &&
                    Math.abs(enemy.x - deadX) <= 360
                ) {
                    const stacks = enemy.kingReapStacks ?? 0;
                    if (stacks < 12) enemy.kingReapStacks = stacks + 1;
                    if ((enemy.kingReapHealCd ?? 0) <= 0) {
                        enemy.kingReapHealCd = 0.6;
                        const heal = Math.max(1, Math.round(enemy.maxHp * 0.015));
                        enemy.hp = Math.min(enemy.maxHp, enemy.hp + heal);
                        this.refreshBossHud();
                    }
                }
            }
            return;
        }
        this.drawBufferedBar(soldier.bar, 36, 6, soldier.hp, soldier.bufferHp, soldier.maxHp, THEME.ALLY_GREEN, THEME.BORDER_GOLD);
        this.triggerUnitHit(soldier.anim, -1, finalAmount >= 25);
    }

    private damageHero(amount: number) {
        const hero = this.hero;
        if (!hero || hero.reviveTimer > 0 || hero.hp <= 0 || hero.hurtCd > 0) return;
        const mitigated = this.paladinShieldTimer > 0 ? Math.max(1, Math.round(amount * 0.55)) : amount;
        hero.hurtCd = 0.55;
        hero.hp = Math.max(0, hero.hp - mitigated);
        this.triggerUnitHit(hero.anim, -1, mitigated >= 25);
        this.drawHeroHp();
        if (hero.hp <= 0) {
            this.heroDeaths++;
            hero.reviveTimer = 5;
            hero.hp = 0;
            this.resetUnitWalkAnim(hero.anim);
            this.showMessage(`英雄倒地，正在复活！（本关阵亡 ${this.heroDeaths} 次）`, THEME.ENEMY_RED);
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
        const { node: wave, g } = this.acquirePooledGraphics(
            this.gfxEffectPool,
            this.world,
            'DrumSoundWave',
            enemy.x,
            this.LANE_Y + enemy.yOffset
        );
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
            .call(() => { if (wave.isValid) this.recyclePooledNode(wave, this.gfxEffectPool); })
            .start();
    }

    private triggerBossHorn(boss: EnemyData) {
        boss.bossHornTriggered = true;
        this.drawDrumPulse(boss);
        this.triggerUnitAttack(boss.anim, 'bossSmash', 0.4, -1);
        this.playSfx('sfx_skill_horn', { cooldown: 0.4, volume: 0.95, fallback: () => this.sound.playHeroVolley() });
        this.showMessage(`${boss.bossName ?? 'Boss'} 吹响半血号角，召唤援军！`, new Color(255, 130, 88));
        const minionOffsets = this.currentStage >= 5 ? [55, 95, 135] : [60, 105];
        minionOffsets.forEach((offset, idx) => {
            const minionType: EnemyType = this.currentStage >= 5 && idx % 2 === 0 ? 'imp' : 'club';
            const spawnX = Math.min(ENEMY_SPAWN_X, boss.x + offset);
            this.createEnemy(false, false, minionType, spawnX);
        });
    }

    private drawBossSmashWarning(boss: EnemyData) {
        if (!boss.bossSmashWarningNode || !boss.bossSmashWarningNode.isValid) {
            const warnNode = this.createNode(this.world, 'BossSmashWarning', boss.x - 105, this.LANE_Y - 12);
            warnNode.addComponent(UITransform).setContentSize(220, 28);
            warnNode.addComponent(Graphics);
            boss.bossSmashWarningNode = warnNode;
        }
        const warnNode = boss.bossSmashWarningNode;
        warnNode.setPosition(boss.x - 105, this.LANE_Y - 12);
        const g = warnNode.getComponent(Graphics)!;
        const progress = Math.max(0, Math.min(1, 1 - (boss.bossSmashChargeTimer ?? 0) / 1.2));
        g.clear();
        g.fillColor = new Color(180, 28, 28, 78);
        g.roundRect(-110, -14, 220, 28, 6);
        g.fill();
        g.fillColor = new Color(255, 62, 52, 165);
        g.roundRect(-110, -14, Math.max(8, 220 * progress), 28, 6);
        g.fill();
        g.strokeColor = new Color(255, 180, 130, 220);
        g.lineWidth = 2;
        g.roundRect(-110, -14, 220, 28, 6);
        g.stroke();
    }

    private executeBossSmash(boss: EnemyData) {
        if (boss.bossSmashWarningNode?.isValid) {
            boss.bossSmashWarningNode.destroy();
        }
        boss.bossSmashWarningNode = null;
        this.triggerUnitAttack(boss.anim, 'bossSmash', 0.52, -1);
        this.drawEnemyStrikeEffect(boss);
        this.triggerScreenShake(0.65);
        this.playSfx('sfx_gate_hit', { cooldown: 0.15, volume: 0.95, fallback: () => this.sound.playWallHit() });

        const impactX = boss.x - 105;
        const { node: shockNode, g: sg } = this.acquirePooledGraphics(
            this.gfxEffectPool,
            this.world,
            'BossSmashShock',
            impactX,
            this.LANE_Y - 4
        );
        sg.strokeColor = new Color(255, 115, 76, 220);
        sg.lineWidth = 5;
        sg.ellipse(0, 0, 105, 24);
        sg.stroke();
        tween(shockNode)
            .delay(0.28)
            .call(() => { if (shockNode.isValid) this.recyclePooledNode(shockNode, this.gfxEffectPool); })
            .start();

        const smashDamage = Math.round(boss.attackDamage * 1.55);
        const minX = boss.x - 215;
        const maxX = boss.x + 15;
        for (const soldier of [...this.soldiers]) {
            if (soldier.hp <= 0 || !soldier.node?.isValid) continue;
            if (soldier.x >= minX && soldier.x <= maxX) {
                soldier.x = Math.max(this.GATE_X + 60, soldier.x - 90);
                soldier.node.setPosition(soldier.x, this.LANE_Y + soldier.yOffset);
                this.damageSoldier(soldier, smashDamage, boss);
            }
        }
        if (this.hero.hp > 0 && this.hero.reviveTimer <= 0 && this.hero.x >= minX && this.hero.x <= maxX) {
            this.hero.x = Math.max(this.HERO_MIN_X, this.hero.x - 95);
            this.hero.targetX = Math.max(this.HERO_MIN_X, this.hero.targetX - 95);
            this.hero.node.setPosition(this.hero.x, this.LANE_Y);
            this.damageHero(smashDamage);
        }
    }

    private triggerSkeletonKingRage(boss: EnemyData) {
        boss.kingRageTriggered = true;
        boss.kingPhase = 3;
        const tier = boss.kingTier ?? 1;
        const evo = getSkeletonKingEvolution(tier);
        const shieldPct = 0.2 + evo.extraShieldPct;
        const shieldAmt = Math.max(1, Math.round(boss.maxHp * shieldPct));
        boss.kingBoneShield = shieldAmt;
        boss.kingMaxBoneShield = Math.max(boss.kingMaxBoneShield ?? 0, shieldAmt);
        boss.speed *= 1.2;
        boss.attackCooldown = Math.max(0.45, boss.attackCooldown * 0.8);
        this.drawDrumPulse(boss);
        this.triggerScreenShake(0.6);
        this.playSfx('sfx_skill_horn', { cooldown: 0.4, volume: 0.95, fallback: () => this.sound.playHeroVolley() });
        this.showMessage(`${boss.bossName ?? '骷髅王'} 狂怒觉醒！展开白骨护盾！`, new Color(255, 112, 168));
        for (const s of [...this.soldiers]) {
            if (s.hp > 0 && Math.abs(s.x - boss.x) <= 140) {
                s.x = Math.max(this.GATE_X + 56, s.x - 65);
                s.node.setPosition(s.x, this.LANE_Y + s.yOffset);
            }
        }
        this.refreshBossHud();
    }

    private startSkeletonKingRevive(boss: EnemyData) {
        boss.kingReviveUsed = true;
        boss.kingReviveTimer = 2.0;
        boss.hp = 1;
        boss.bossSmashChargeTimer = 0;
        if (boss.bossSmashWarningNode?.isValid) {
            boss.bossSmashWarningNode.destroy();
            boss.bossSmashWarningNode = null;
        }
        if (this.world?.isValid) {
            const pillar = this.createNode(this.world, 'KingRevivePillar', boss.x, this.LANE_Y + 40);
            const pg = pillar.addComponent(Graphics);
            pg.fillColor = new Color(216, 128, 255, 120);
            pg.rect(-36, -120, 72, 260);
            pg.fill();
            pg.strokeColor = new Color(255, 224, 130, 230);
            pg.lineWidth = 3;
            pg.rect(-36, -120, 72, 260);
            pg.stroke();
            boss.kingReviveNode = pillar;
        }
        this.playSfx('sfx_king_revive', {
            cooldown: 0.5,
            volume: 1.0,
            fallback: () => this.sound.playKingRevive()
        });
        this.triggerScreenShake(0.75);
        this.showMessage(`${boss.bossName ?? '骷髅王'} 不朽复生中！（2秒无敌）`, new Color(230, 184, 76));
        this.refreshBossHud();
    }

    private finishSkeletonKingRevive(boss: EnemyData) {
        if (boss.kingReviveNode?.isValid) {
            boss.kingReviveNode.destroy();
        }
        boss.kingReviveNode = null;
        boss.hp = Math.max(1, Math.round(boss.maxHp * 0.35));
        boss.bufferHp = boss.hp;
        const shieldAmt = Math.max(1, Math.round(boss.maxHp * 0.25));
        boss.kingBoneShield = shieldAmt;
        boss.kingMaxBoneShield = Math.max(boss.kingMaxBoneShield ?? 0, shieldAmt);
        this.drawDrumPulse(boss);
        this.triggerScreenShake(0.7);
        this.playSfx('sfx_skill_horn', { cooldown: 0.3, volume: 1.0, fallback: () => this.sound.playHeroVolley() });
        for (const s of [...this.soldiers]) {
            if (s.hp > 0 && Math.abs(s.x - boss.x) <= 220) {
                s.x = Math.max(this.GATE_X + 56, s.x - 85);
                s.node.setPosition(s.x, this.LANE_Y + s.yOffset);
            }
        }
        this.showMessage(`${boss.bossName ?? '骷髅王'} 二命降临！`, new Color(255, 82, 168));
        this.refreshBossHud();
    }

    private executeSkeletonKingSummon(boss: EnemyData) {
        const heal = Math.max(1, Math.round(boss.maxHp * 0.04));
        boss.hp = Math.min(boss.maxHp, boss.hp + heal);
        const tier = boss.kingTier ?? 1;
        this.drawDrumPulse(boss);
        this.playSfx('sfx_summon', { cooldown: 0.3, volume: 0.85, fallback: () => this.sound.playBuild() });
        if (this.enemies.length >= 22) {
            this.showMessage(`${boss.bossName ?? '骷髅王'} 汲取亡魂回复生命！`, new Color(180, 128, 255));
            this.refreshBossHud();
            return;
        }
        const pack: EnemyType[] = tier >= 3
            ? ['necromancer', 'siegeCart', 'archer']
            : ['swordShield', 'swordShield', 'archer', 'archer'];
        pack.forEach((mType, idx) => {
            if (this.enemies.length >= 22) return;
            const spawnX = Math.max(this.GATE_X + 80, Math.min(ENEMY_SPAWN_X, boss.x + (idx - 1) * 42));
            this.createEnemy(false, false, mType, spawnX);
        });
        this.showMessage(
            tier >= 3 ? `${boss.bossName ?? '骷髅王'} 禁卫降临！` : `${boss.bossName ?? '骷髅王'} 征召亡灵卫队！`,
            new Color(204, 132, 255)
        );
        this.refreshBossHud();
    }

    private executeSkeletonKingBoneSpears(boss: EnemyData) {
        const targets: number[] = [];
        const backline = [...this.soldiers].filter(s => s.hp > 0).sort((a, b) => a.x - b.x);
        for (const s of backline) {
            if (targets.length < 2) targets.push(s.x);
        }
        if (this.hero.hp > 0 && this.hero.reviveTimer <= 0) targets.push(this.hero.x);
        while (targets.length < 3) {
            targets.push(Math.max(this.GATE_X + 80, boss.x - 160 - targets.length * 70));
        }
        const atkMult = 1 + (boss.kingReapStacks ?? 0) * 0.03;
        const spearDmg = Math.round(boss.attackDamage * 1.15 * atkMult);
        this.showMessage(`${boss.bossName ?? '骷髅王'} 降下骸骨天灾！`, new Color(255, 96, 128));
        this.playSfx('sfx_boss_warn', { cooldown: 0.4, volume: 0.9 });
        for (const tx of targets.slice(0, 3)) {
            const warn = this.createNode(this.world, 'BoneSpearWarn', tx, this.LANE_Y - 6);
            const wg = warn.addComponent(Graphics);
            wg.fillColor = new Color(200, 48, 96, 85);
            wg.ellipse(0, 0, 44, 16);
            wg.fill();
            wg.strokeColor = new Color(255, 132, 168, 220);
            wg.lineWidth = 2.5;
            wg.ellipse(0, 0, 44, 16);
            wg.stroke();
            tween(warn)
                .delay(0.95)
                .call(() => {
                    if (!warn.isValid) return;
                    warn.destroy();
                    if (!this.world?.isValid || this.isGameOver) return;
                    const fx = this.createNode(this.world, 'BoneSpearHit', tx, this.LANE_Y + 30);
                    const fg = fx.addComponent(Graphics);
                    fg.fillColor = new Color(235, 198, 255, 220);
                    fg.rect(-8, -36, 16, 120);
                    fg.fill();
                    tween(fx).delay(0.28).call(() => { if (fx.isValid) fx.destroy(); }).start();
                    this.playSfx('sfx_gate_hit', { cooldown: 0.12, volume: 0.85, fallback: () => this.sound.playWallHit() });
                    for (const s of [...this.soldiers]) {
                        if (s.hp > 0 && Math.abs(s.x - tx) <= 52) {
                            this.damageSoldier(s, spearDmg, boss);
                        }
                    }
                    if (this.hero.hp > 0 && this.hero.reviveTimer <= 0 && Math.abs(this.hero.x - tx) <= 52) {
                        this.damageHero(spearDmg);
                    }
                })
                .start();
        }
    }

    private executeSkeletonKingSoulSlash(boss: EnemyData) {
        const atkMult = 1 + (boss.kingReapStacks ?? 0) * 0.03;
        const slashDmg = Math.round(boss.attackDamage * 1.6 * atkMult);
        const reach = (boss.kingTier ?? 1) >= 2 ? 260 : 155;
        this.triggerUnitAttack(boss.anim, 'bossSmash', 0.48, -1);
        this.triggerScreenShake(0.45);
        this.playSfx('sfx_gate_hit', { cooldown: 0.15, volume: 0.95, fallback: () => this.sound.playWallHit() });
        if (this.world?.isValid) {
            const wave = this.createNode(this.world, 'SoulSlashWave', boss.x - 40, this.LANE_Y + 12);
            const wg = wave.addComponent(Graphics);
            wg.fillColor = new Color(188, 68, 255, 195);
            wg.roundRect(-24, -44, 48, 88, 12);
            wg.fill();
            wg.strokeColor = new Color(255, 192, 255, 235);
            wg.lineWidth = 3;
            wg.roundRect(-24, -44, 48, 88, 12);
            wg.stroke();
            tween(wave)
                .to(0.42, { position: new Vec3(boss.x - reach, this.LANE_Y + 12, 0) })
                .call(() => { if (wave.isValid) wave.destroy(); })
                .start();
        }
        for (const s of [...this.soldiers]) {
            if (s.hp > 0 && s.x >= boss.x - reach && s.x <= boss.x + 20) {
                this.damageSoldier(s, slashDmg, boss);
                if (this.soldiers.includes(s) && s.type !== 'giant') {
                    s.x = Math.max(this.GATE_X + 56, s.x - 36);
                    s.node.setPosition(s.x, this.LANE_Y + s.yOffset);
                }
            }
        }
        if (this.hero.hp > 0 && this.hero.reviveTimer <= 0 && this.hero.x >= boss.x - reach && this.hero.x <= boss.x + 20) {
            this.damageHero(slashDmg);
        }
    }

    private spawnSkeletonKingClone(boss: EnemyData) {
        boss.kingCloneTriggered = true;
        const spawnX = Math.max(this.GATE_X + 90, Math.min(ENEMY_SPAWN_X, boss.x + 70));
        this.createEnemy(true, true, 'skeletonKing', spawnX, boss.kingTier ?? 1, true);
        this.showMessage(`${boss.bossName ?? '骷髅王'} 分裂出王座幻影！`, new Color(216, 112, 255));
        this.playSfx('sfx_summon', { cooldown: 0.3, volume: 0.9, fallback: () => this.sound.playBuild() });
    }

    private updateEnemies(dt: number) {
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const enemy = this.enemies[i];
            this.updateEnemyFrenzyAura(enemy, dt);
            if (enemy.slowTimer > 0) enemy.slowTimer = Math.max(0, enemy.slowTimer - dt);
            if (enemy.buffTimer > 0) enemy.buffTimer = Math.max(0, enemy.buffTimer - dt);
            enemy.supportCd = Math.max(0, enemy.supportCd - dt);
            enemy.attackCd = Math.max(0, enemy.attackCd - dt * (enemy.buffTimer > 0 ? 1.35 : 1));
            enemy.heroKnockbackCooldown = Math.max(0, enemy.heroKnockbackCooldown - dt);
            if (enemy.hitStopTimer > 0) {
                enemy.hitStopTimer = Math.max(0, enemy.hitStopTimer - dt);
                continue;
            }
            if (enemy.stunTimer && enemy.stunTimer > 0) {
                enemy.stunTimer = Math.max(0, enemy.stunTimer - dt);
                this.setUnitMoving(enemy.anim, false, -1, 1);
                if (enemy.stunNode?.isValid) {
                    enemy.stunNode.active = true;
                    enemy.stunNode.angle = (enemy.stunNode.angle + dt * 220) % 360;
                }
                if (enemy.stunTimer <= 0 && enemy.stunNode?.isValid) {
                    enemy.stunNode.active = false;
                }
                if (enemy.burnTimer > 0) {
                    enemy.burnTimer = Math.max(0, enemy.burnTimer - dt);
                    enemy.burnTick -= dt;
                    if (enemy.burnTick <= 0) {
                        enemy.burnTick = 0.55;
                        this.damageEnemy(enemy, 8, true);
                    }
                }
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

            if (enemy.type === 'skeletonKing') {
                if ((enemy.kingReapHealCd ?? 0) > 0) enemy.kingReapHealCd = Math.max(0, (enemy.kingReapHealCd ?? 0) - dt);
                if ((enemy.kingThornsCd ?? 0) > 0) enemy.kingThornsCd = Math.max(0, (enemy.kingThornsCd ?? 0) - dt);
                if ((enemy.kingReviveTimer ?? 0) > 0) {
                    enemy.kingReviveTimer = Math.max(0, (enemy.kingReviveTimer ?? 0) - dt);
                    this.setUnitMoving(enemy.anim, false, -1, 1);
                    if (enemy.kingReviveTimer === 0) {
                        this.finishSkeletonKingRevive(enemy);
                    }
                    continue;
                }
                const hpRatio = enemy.hp / Math.max(1, enemy.maxHp);
                if (hpRatio <= 0.6 && (enemy.kingPhase ?? 1) < 2) enemy.kingPhase = 2;
                if (!enemy.kingRageTriggered && hpRatio <= 0.35 && enemy.hp > 0) {
                    this.triggerSkeletonKingRage(enemy);
                }
                if (
                    !enemy.kingIsClone &&
                    !enemy.kingCloneTriggered &&
                    enemy.kingAffixes?.includes('mirrorClone') &&
                    hpRatio <= 0.5 &&
                    enemy.hp > 0
                ) {
                    this.spawnSkeletonKingClone(enemy);
                }
                if (!enemy.kingIsClone) {
                    const tier = enemy.kingTier ?? 1;
                    enemy.kingSummonCd = Math.max(0, (enemy.kingSummonCd ?? 0) - dt);
                    if (enemy.kingSummonCd <= 0) {
                        enemy.kingSummonCd = tier >= 3 ? 9.5 : 11.0;
                        this.executeSkeletonKingSummon(enemy);
                    }
                    if ((enemy.kingPhase ?? 1) >= 2 && tier >= 3) {
                        enemy.kingSpearCd = Math.max(0, (enemy.kingSpearCd ?? 0) - dt);
                        if (enemy.kingSpearCd <= 0) {
                            enemy.kingSpearCd = 14.0;
                            this.executeSkeletonKingBoneSpears(enemy);
                        }
                    }
                    if ((enemy.kingPhase ?? 1) >= 2 && tier >= 5) {
                        enemy.kingPressureCd = Math.max(0, (enemy.kingPressureCd ?? 0) - dt);
                        if (enemy.kingPressureCd <= 0) {
                            enemy.kingPressureCd = 13.0;
                            this.kingPressureTimer = 4.5;
                            this.showMessage('王座威压！技能冷却与银锭回复减缓！', new Color(188, 112, 255));
                        }
                    }
                    if (enemy.kingAffixes?.includes('blinkStrike')) {
                        enemy.kingBlinkCd = Math.max(0, (enemy.kingBlinkCd ?? 0) - dt);
                        if (enemy.kingBlinkCd <= 0 && enemy.x > this.GATE_X + 140) {
                            enemy.kingBlinkCd = 15.0;
                            enemy.x = Math.max(this.GATE_X + 65, enemy.x - 110);
                            enemy.node.setPosition(enemy.x, this.LANE_Y + enemy.yOffset);
                            this.executeSkeletonKingSoulSlash(enemy);
                        }
                    }
                }
                // 蓄力魂斩（复用 bossSmashChargeTimer 以便冰环直接打断）
                if (enemy.bossSmashChargeTimer && enemy.bossSmashChargeTimer > 0) {
                    enemy.bossSmashChargeTimer = Math.max(0, enemy.bossSmashChargeTimer - dt);
                    this.setUnitMoving(enemy.anim, false, -1, 1);
                    if (enemy.bossSmashChargeTimer === 0) {
                        if (enemy.bossSmashWarningNode?.isValid) enemy.bossSmashWarningNode.destroy();
                        enemy.bossSmashWarningNode = null;
                        this.executeSkeletonKingSoulSlash(enemy);
                    } else {
                        this.drawBossSmashWarning(enemy);
                    }
                    continue;
                }
            } else if (enemy.boss) {
                if (!enemy.bossHornTriggered && enemy.hp > 0 && enemy.hp <= enemy.maxHp * 0.5) {
                    this.triggerBossHorn(enemy);
                }
                if (enemy.bossSmashChargeTimer && enemy.bossSmashChargeTimer > 0) {
                    enemy.bossSmashChargeTimer = Math.max(0, enemy.bossSmashChargeTimer - dt);
                    this.setUnitMoving(enemy.anim, false, -1, 1);
                    if (enemy.bossSmashChargeTimer === 0) {
                        this.executeBossSmash(enemy);
                    } else {
                        this.drawBossSmashWarning(enemy);
                    }
                    continue;
                }
                enemy.bossSmashCd = Math.max(0, (enemy.bossSmashCd ?? 0) - dt);
                if (enemy.bossSmashCd <= 0) {
                    const hasSmashTarget =
                        (this.hero.hp > 0 && this.hero.reviveTimer <= 0 && this.hero.x >= enemy.x - 210 && this.hero.x <= enemy.x + 10) ||
                        this.soldiers.some(s => s.hp > 0 && s.node?.isValid && s.x >= enemy.x - 210 && s.x <= enemy.x + 10);
                    if (hasSmashTarget) {
                        enemy.bossSmashChargeTimer = 1.2;
                        enemy.bossSmashCd = 9.5;
                        this.drawBossSmashWarning(enemy);
                        this.playSfx('sfx_boss_warn', { key: 'boss_smash_warn', cooldown: 1.0, volume: 0.9 });
                        const hasIceRingEquipped = this.skillLoadout.includes('iceRing');
                        this.showMessage(
                            hasIceRingEquipped
                                ? `${enemy.bossName ?? 'Boss'} 蓄力重砸！走位躲避或冰环打断！`
                                : `${enemy.bossName ?? 'Boss'} 蓄力重砸！点击后方走位躲避！`,
                            new Color(255, 96, 84)
                        );
                        continue;
                    }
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
            } else if (enemy.type === 'necromancer' && !enemy.boss) {
                const config = ENEMY_CONFIG[enemy.type];
                const target = this.findEnemyRangedTarget(enemy, config.supportRange + 60);
                if (target) {
                    const distance = enemy.x - target.x;
                    shouldMove =
                        distance > config.supportRange + 30 ||
                        distance < config.supportRange - 30;
                    if (distance < config.supportRange - 30) moveDirection = 1;
                    if (enemy.supportCd <= 0) {
                        enemy.supportCd = 5.5;
                        this.triggerUnitAttack(enemy.anim, 'enemySlash', 0.5, -1);
                        // 1. 治疗周围 160px 友军 12% 最大生命
                        for (const ally of this.enemies) {
                            if (ally.hp > 0 && Math.abs(ally.x - enemy.x) <= 160) {
                                ally.hp = Math.min(ally.maxHp, ally.hp + Math.round(ally.maxHp * 0.12));
                                this.drawEnemyBar(ally);
                            }
                        }
                        // 2. 召唤 1 名骷髅杂兵（控制同屏数量上限）
                        if (this.enemies.length < 24) {
                            const spawnX = Math.max(this.GATE_X + 70, enemy.x - 44);
                            const minionType: EnemyType = Math.random() < 0.5 ? 'imp' : 'club';
                            this.createEnemy(false, false, minionType, spawnX);
                        }
                        // 3. 翠绿死灵扩散光环特效
                        if (this.world?.isValid) {
                            const ring = this.createNode(this.world, 'NecroHealRing', enemy.x, this.LANE_Y + enemy.yOffset);
                            const rg = ring.addComponent(Graphics);
                            rg.strokeColor = new Color(98, 240, 156, 220);
                            rg.lineWidth = 4;
                            rg.circle(0, 0, 22);
                            rg.stroke();
                            tween(ring)
                                .to(0.42, { scale: new Vec3(4.2, 4.2, 1) })
                                .call(() => { if (ring.isValid) ring.destroy(); })
                                .start();
                        }
                    }
                }
            }

            const isSupportingDrum = (enemy.type === 'drum' || enemy.type === 'necromancer') && !enemy.boss;
            const blocker = isRangedStopped || isSupportingDrum ? null : this.findEnemyBlocker(enemy);
            if (blocker) {
                shouldMove = false;
                if (enemy.attackCd <= 0) {
                    enemy.attackCd = enemy.attackCooldown;
                    if (enemy.type === 'skeletonKing') {
                        enemy.kingAttackCount = (enemy.kingAttackCount ?? 0) + 1;
                        const slashEvery = (enemy.kingTier ?? 1) >= 5 ? 2 : 3;
                        if (enemy.kingAttackCount % slashEvery === 0) {
                            enemy.bossSmashChargeTimer = 0.85;
                            this.drawBossSmashWarning(enemy);
                            this.playSfx('sfx_boss_warn', { key: 'king_slash_warn', cooldown: 0.6, volume: 0.9 });
                            this.showMessage(`${enemy.bossName ?? '骷髅王'} 蓄力魂斩！冰环可打断！`, new Color(255, 112, 168));
                        } else {
                            const atkMult = 1 + (enemy.kingReapStacks ?? 0) * 0.03;
                            const hitDmg = Math.round(enemy.attackDamage * atkMult);
                            this.triggerUnitAttack(enemy.anim, 'bossSmash', 0.42, -1);
                            this.drawEnemyStrikeEffect(enemy);
                            if (blocker.kind === 'soldier') {
                                this.damageSoldier(blocker.target, hitDmg, enemy);
                            } else {
                                this.damageHero(hitDmg);
                            }
                            if (enemy.kingAffixes?.includes('lifesteal')) {
                                const healCap = Math.max(1, Math.round(enemy.maxHp * 0.015));
                                const heal = Math.min(healCap, Math.max(1, Math.round(hitDmg * 0.12)));
                                enemy.hp = Math.min(enemy.maxHp, enemy.hp + heal);
                                this.refreshBossHud();
                            }
                        }
                    } else if (enemy.type === 'boneGiant') {
                        enemy.giantAttackCount = (enemy.giantAttackCount ?? 0) + 1;
                        const isChargedSlam = enemy.giantAttackCount % 3 === 0;
                        this.triggerUnitAttack(
                            enemy.anim,
                            isChargedSlam || enemy.boss ? 'bossSmash' : 'enemySlash',
                            isChargedSlam ? 0.46 : 0.38,
                            -1
                        );
                        this.drawEnemyStrikeEffect(enemy);
                        if (isChargedSlam) {
                            // 骸骨重砸：每 3 击蓄力重砸，1.6x 范围伤害 + 击退非巨像单位
                            const slamDamage = Math.round(enemy.attackDamage * 1.6);
                            for (const s of [...this.soldiers]) {
                                if (s.hp > 0 && Math.abs(s.x - enemy.x) <= 115) {
                                    this.damageSoldier(s, slamDamage, enemy);
                                    if (this.soldiers.includes(s) && s.type !== 'giant') {
                                        s.x = Math.max(this.GATE_X + 56, s.x - 24);
                                        s.node.setPosition(s.x, this.LANE_Y + s.yOffset);
                                    }
                                }
                            }
                            if (this.hero.reviveTimer <= 0 && Math.abs(this.hero.x - enemy.x) <= 115) {
                                this.damageHero(slamDamage);
                            }
                            this.triggerScreenShake(0.22);
                        } else if (blocker.kind === 'soldier') {
                            this.damageSoldier(blocker.target, enemy.attackDamage, enemy);
                        } else {
                            this.damageHero(enemy.attackDamage);
                        }
                    } else {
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
            }

            if (shouldMove) {
                const slowScale = enemy.slowTimer > 0 ? 0.48 : 1;
                const blizzardScale = this.chapterBlizzardActiveTimer > 0 ? 0.88 : 1;
                const buffScale = enemy.buffTimer > 0 ? 1.25 : 1;
                this.setUnitMoving(enemy.anim, true, moveDirection, enemy.slowTimer > 0 ? 0.55 : 1);
                enemy.x += moveDirection * enemy.speed * slowScale * blizzardScale * buffScale * dt;
                enemy.x = Math.min(ENEMY_SPAWN_X, enemy.x);
                enemy.node.setPosition(enemy.x, this.LANE_Y + enemy.yOffset);
            } else {
                this.setUnitMoving(enemy.anim, false, -1, 1);
            }
            if (shouldMove && moveDirection < 0 && enemy.x <= this.GATE_X + 180) {
                this.signalOffscreenGateAttack();
            }
            if (shouldMove && moveDirection < 0 && enemy.x <= this.GATE_X + 52) {
                this.gateHp = Math.max(0, this.gateHp - enemy.gateDamage);
                this.drawGateBar();
                this.refreshBattleDefenseButtons();
                this.signalOffscreenGateAttack();
                this.triggerScreenShake(0.4);
                this.playSfx('sfx_gate_hit', { cooldown: 0.16, volume: 1.0, fallback: () => this.sound.playWallHit() });
                const gateThorns = this.roguelikeUpgradeStacks.gateThorns;
                if (gateThorns > 0 && !enemy.boss) {
                    const reflectDmg = Math.max(8, Math.round(enemy.gateDamage * ((35 + gateThorns * 20) / 100)));
                    enemy.x = Math.min(ENEMY_SPAWN_X, enemy.x + 56);
                    enemy.node.setPosition(enemy.x, this.LANE_Y + enemy.yOffset);
                    this.damageEnemy(enemy, reflectDmg, true, true);
                } else {
                    if (enemy.bossSmashWarningNode?.isValid) enemy.bossSmashWarningNode.destroy();
                    enemy.bossSmashWarningNode = null;
                    if (enemy.stunNode?.isValid) enemy.stunNode.destroy();
                    enemy.stunNode = null;
                    enemy.node.destroy();
                    this.enemies.splice(i, 1);
                    if (enemy.boss) this.refreshBossHud();
                }
                if (this.gateHp <= 0) {
                    this.endGame();
                    return;
                }
            }
        }
    }

    private findRicochetTarget(x: number, y: number, exclude: EnemyData[]): EnemyData | null {
        let best: EnemyData | null = null;
        let bestDist = 190;
        for (const enemy of this.enemies) {
            if (exclude.includes(enemy) || enemy.hp <= 0) continue;
            const d = Math.hypot(enemy.x - x, (this.LANE_Y + enemy.yOffset) - y);
            if (d < bestDist) {
                bestDist = d;
                best = enemy;
            }
        }
        return best;
    }

    private damageEnemy(enemy: EnemyData, damage: number, armorPierce = false, isCritOrFlame = false) {
        if (!this.enemies.includes(enemy)) return;
        if (enemy.kingReviveTimer && enemy.kingReviveTimer > 0) return;
        const executeStacks = Math.min(5, this.roguelikeUpgradeStacks.executeCrit);
        const critChance = Math.min(0.55, 0.08 + executeStacks * 0.08);
        const critRoll = !isCritOrFlame && Math.random() < critChance;
        const crit = isCritOrFlame || critRoll;
        const critMultiplier = executeStacks > 0 ? (1.4 + executeStacks * 0.1) : 1.3;
        const galleryBonusMult = 1 + this.getEnemyMilestoneBonusPct(enemy.type) / 100;
        const rawDamage = (critRoll ? damage * critMultiplier : damage) * galleryBonusMult;
        // 白骨护盾先于本体减伤结算，且破甲攻击也必须先击破护盾
        if ((enemy.kingBoneShield ?? 0) > 0) {
            const absorbed = Math.min(enemy.kingBoneShield ?? 0, Math.max(1, Math.round(rawDamage)));
            enemy.kingBoneShield = Math.max(0, (enemy.kingBoneShield ?? 0) - absorbed);
            this.spawnDamageText(enemy.x, this.LANE_Y + enemy.yOffset + 76, absorbed, false);
            if (enemy.kingBoneShield === 0) {
                this.showMessage('白骨护盾已击破！', THEME.SILVER_BLUE);
                this.playSfx('sfx_crit_kill', { key: 'shield_break', cooldown: 0.2, volume: 0.9 });
            }
            this.refreshBossHud();
            return;
        }
        const damageReduction = armorPierce
            ? 0
            : Math.max(enemy.damageReduction, enemy.elite ? 0.32 : 0);
        let finalDamage = Math.max(1, Math.round(rawDamage * (1 - damageReduction)));
        const canRevive =
            enemy.type === 'skeletonKing' &&
            !enemy.kingIsClone &&
            (enemy.kingTier ?? 1) >= 4 &&
            !enemy.kingReviveUsed;
        let executed = false;
        if (!canRevive && executeStacks > 0 && !enemy.boss && enemy.hp > 0 && (enemy.hp - finalDamage) / enemy.maxHp <= (0.1 + executeStacks * 0.03)) {
            finalDamage = Math.max(finalDamage, enemy.hp);
            executed = true;
        }
        enemy.hp -= finalDamage;
        this.spawnDamageText(enemy.x, this.LANE_Y + enemy.yOffset + (enemy.boss ? 68 : 44), finalDamage, crit || executed);
        if (crit) {
            this.playCritSparkVfx(enemy.x, this.LANE_Y + enemy.yOffset + (enemy.boss ? 34 : 20));
        }
        if (enemy.hp <= 0 && canRevive) {
            this.startSkeletonKingRevive(enemy);
            return;
        }
        if (enemy.hp <= 0) {
            const extraExecuteSilver = executed ? 1 : 0;
            const extraEliteSilver = enemy.elite && this.hasDailyBonusAffix('eliteParade') ? 15 : 0;
            if (enemy.reward > 0) {
                this.spawnFlyingCurrency(enemy.x, this.LANE_Y + enemy.yOffset + 26, enemy.reward + extraExecuteSilver + extraEliteSilver, 'silver');
            }
            const deathX = enemy.x;
            const deathY = this.LANE_Y + enemy.yOffset;
            this.playEnemyDeathVfx(deathX, deathY, Boolean(enemy.boss), Boolean(enemy.elite));
            this.dropHeroShardIfNeeded(enemy);
            if (enemy.bossSmashWarningNode?.isValid) enemy.bossSmashWarningNode.destroy();
            enemy.bossSmashWarningNode = null;
            if (enemy.kingReviveNode?.isValid) enemy.kingReviveNode.destroy();
            enemy.kingReviveNode = null;
            if (enemy.stunNode?.isValid) enemy.stunNode.destroy();
            enemy.stunNode = null;
            enemy.node.destroy();
            this.enemies.splice(this.enemies.indexOf(enemy), 1);
            if (enemy.type === 'skeletonKing' && !enemy.kingIsClone) {
                // 清理场上残余幻影
                for (let ci = this.enemies.length - 1; ci >= 0; ci--) {
                    const c = this.enemies[ci];
                    if (c.kingIsClone) {
                        if (c.bossSmashWarningNode?.isValid) c.bossSmashWarningNode.destroy();
                        if (c.node?.isValid) c.node.destroy();
                        this.enemies.splice(ci, 1);
                    }
                }
                const defeatedTier = enemy.kingTier ?? 1;
                const prevMax = this.save.skeletonKingMaxTier ?? 0;
                if (defeatedTier > prevMax) {
                    this.save.skeletonKingMaxTier = defeatedTier;
                    this.save.skeletonKingTier = Math.max(this.save.skeletonKingTier ?? 1, defeatedTier + 1);
                    if (!this.save.skeletonKingMilestonesClaimed) this.save.skeletonKingMilestonesClaimed = [];
                    for (const ms of SKELETON_KING_MILESTONES) {
                        if (defeatedTier >= ms.tier && !this.save.skeletonKingMilestonesClaimed.includes(ms.tier)) {
                            this.save.skeletonKingMilestonesClaimed.push(ms.tier);
                            this.save.gold += ms.rewardGold;
                            this.showMessage(`宿命里程碑【${ms.tier}阶】：${ms.label}`, THEME.HIGHLIGHT_GOLD);
                        }
                    }
                }
                if (!this.save.heroShards) this.save.heroShards = {};
                const shardGain = 2 + Math.floor(Math.random() * 3) + (defeatedTier >= 5 ? 1 : 0);
                this.save.heroShards.warlord = (this.save.heroShards.warlord ?? 0) + shardGain;
                this.showMessage(`斩破 ${defeatedTier} 阶骷髅王！赤焰督军碎片 +${shardGain}`, THEME.HIGHLIGHT_GOLD);
                this.savePersistentData();
            }
            if (enemy.boss && !enemy.kingIsClone) {
                this.save.totalBossKills = (this.save.totalBossKills || 0) + 1;
                this.refreshBossHud();
            }
            this.save.totalKills++;
            if (!this.save.enemyKills) this.save.enemyKills = {};
            this.save.enemyKills[enemy.type] = (this.save.enemyKills[enemy.type] ?? 0) + 1;
            if (enemy.type === 'boneGiant') {
                // 碎骨亡语：阵亡时裂解出 2 只半血骷髅小鬼
                for (const offset of [-18, 18]) {
                    const spawnX = Math.max(this.GATE_X + 70, Math.min(ENEMY_SPAWN_X, deathX + offset));
                    this.createEnemy(false, false, 'imp', spawnX);
                    const spawned = this.enemies[this.enemies.length - 1];
                    if (spawned && spawned.type === 'imp') {
                        spawned.maxHp = Math.max(1, Math.round(spawned.maxHp * 0.5));
                        spawned.hp = spawned.maxHp;
                        spawned.bufferHp = spawned.maxHp;
                        this.drawEnemyBar(spawned);
                    }
                }
            }
            if (this.hasEndlessAffix('volatileFoes')) {
                for (const other of [...this.enemies]) {
                    if (Math.hypot(other.x - deathX, (this.LANE_Y + other.yOffset) - deathY) <= 105) {
                        this.damageEnemy(other, 16, true, true);
                    }
                }
            }
            if (this.recordDailyTaskProgress('kills')) this.savePersistentData();
            this.playSfx('sfx_crit_kill', { key: 'enemy_kill', cooldown: 0.08, volume: 0.72, worldX: deathX, fallback: () => this.sound.playArrowHit() });
        } else {
            this.drawEnemyBar(enemy);
            if (enemy.boss) this.refreshBossHud();
            this.triggerUnitHit(enemy.anim, 1, crit);
            enemy.hitStopTimer = Math.max(enemy.hitStopTimer, crit ? 0.065 : 0.028);
            if (crit) this.triggerScreenShake(0.16);
            const lastKillAt = this.sfxLastPlayedAt.get('enemy_kill');
            if (lastKillAt === undefined || Date.now() / 1000 - lastKillAt >= 0.06) {
                if (crit) {
                    this.playSfx('sfx_crit_kill', { key: 'enemy_crit', cooldown: 0.09, volume: 0.55, worldX: enemy.x });
                } else {
                    this.playSfx('sfx_hit_flesh', { key: 'enemy_hit', cooldown: 0.1, volume: 0.45, worldX: enemy.x });
                }
            }
        }
    }

    private applyHeroKnockback(enemy: EnemyData, distance: number) {
        if (
            !this.enemies.includes(enemy) ||
            enemy.type === 'siegeCart' ||
            enemy.type === 'boneGiant' ||
            enemy.type === 'skeletonKing' ||
            enemy.boss ||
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
                if (pooledNode.parent !== this.world) pooledNode.setParent(this.world);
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
        this.labelBaseColors.set(label, color);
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
        const { node, g } = this.acquirePooledGraphics(
            this.flyingCurrencyPool,
            this.world,
            currency === 'silver' ? 'FlyingSilver' : 'FlyingGold',
            worldX,
            worldY
        );
        g.fillColor = new Color(THEME.HIGHLIGHT_GOLD.r, THEME.HIGHLIGHT_GOLD.g, THEME.HIGHLIGHT_GOLD.b, 85);
        g.circle(0, 0, 16);
        g.fill();
        paintCurrencyGlyphOnGraphics(g, currency);

        const item = { currency, amount, node, age: 0, startX: worldX, startY: worldY };
        this.pendingFlyingCurrencies.push(item);
    }

    private updateFlyingCurrencies(dt: number) {
        if (this.pendingFlyingCurrencies.length === 0) return;
        const worldTransform = this.world?.getComponent(UITransform);
        const rootTransform = this.gameRoot?.getComponent(UITransform);
        if (!worldTransform || !rootTransform) return;

        let silverTargetComputed = false;
        let goldTargetComputed = false;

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

            let targetLocal: Vec3;
            if (item.currency === 'silver') {
                if (!silverTargetComputed) {
                    const targetWorld = rootTransform.convertToWorldSpaceAR(this.silverTargetPos);
                    worldTransform.convertToNodeSpaceAR(targetWorld, this.cachedSilverTargetLocal);
                    silverTargetComputed = true;
                }
                targetLocal = this.cachedSilverTargetLocal;
            } else {
                if (!goldTargetComputed) {
                    const targetWorld = rootTransform.convertToWorldSpaceAR(this.goldTargetPos);
                    worldTransform.convertToNodeSpaceAR(targetWorld, this.cachedGoldTargetLocal);
                    goldTargetComputed = true;
                }
                targetLocal = this.cachedGoldTargetLocal;
            }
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
            this.recyclePooledNode(item.node, this.flyingCurrencyPool);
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
        return createUnitAnimState(
            (p, n, px, py) => this.createNode(p, n, px, py),
            body,
            flashRadius,
            walkProfile,
            dustOffsetY
        );
    }

    private setUnitMoving(anim: UnitAnimState, moving: boolean, moveDir: number, speedFactor = 1) {
        setUnitAnimMoving(anim, moving, moveDir, speedFactor);
    }

    private resetUnitWalkAnim(anim: UnitAnimState) {
        resetUnitWalkAnimState(anim);
    }

    private suppressUnitWalkPose(anim: UnitAnimState, duration: number) {
        suppressUnitWalkPoseState(anim, duration);
    }

    private triggerUnitAttack(anim: UnitAnimState, style: AttackAnimStyle, duration: number, dir: number) {
        triggerUnitAttackAnim(anim, style, duration, dir);
    }

    private triggerUnitHit(anim: UnitAnimState, knockbackDir: number, heavy = false) {
        triggerUnitHitAnim(anim, knockbackDir, heavy);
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

        const heroId: HeroId = this.save.equippedHero ?? 'knight';
        let targetFrame: SpriteFrame | null = null;
        if (hero.reviveTimer > 0) {
            hero.animFrameTimer = 0;
            hero.animFrameIndex = 0;
            targetFrame = this.getHeroFrame();
        } else if (hero.anim.attackTimer > 0) {
            hero.animFrameTimer = 0;
            hero.animFrameIndex = 0;
            let frames: SpriteFrame[] = [];
            if (heroId !== 'knight') {
                frames = this.resolveAnimFrames(undefined, `hero_${heroId}_attack`);
            }
            if (frames.length === 0) {
                if (hero.anim.attackStyle === 'punch') {
                    frames = this.resolveAnimFrames(this.heroPunchFrames, 'hero_punch');
                } else if (hero.anim.attackStyle === 'shotgun') {
                    frames = this.resolveAnimFrames(this.heroShootFrames, 'hero_shoot');
                } else if (hero.anim.attackStyle === 'blade') {
                    frames = hero.bladeSlashHorizontal
                        ? this.resolveAnimFrames(this.heroBladeSlashHFrames, 'hero_blade_slash_h')
                        : this.resolveAnimFrames(this.heroBladeSlashVFrames, 'hero_blade_slash_v');
                } else if (hero.anim.attackStyle === 'hammer') {
                    frames = this.resolveAnimFrames(this.heroBladeSlashVFrames, 'hero_blade_slash_v');
                } else if (hero.anim.attackStyle === 'bladeWave') {
                    const hFrames = this.resolveAnimFrames(this.heroBladeSlashHFrames, 'hero_blade_slash_h');
                    frames = hFrames.length > 0
                        ? hFrames
                        : this.resolveAnimFrames(this.heroBladeSlashVFrames, 'hero_blade_slash_v');
                }
            }
            if (frames.length > 0) {
                const progress = 1 - hero.anim.attackTimer / Math.max(0.001, hero.anim.attackDuration);
                const idx = Math.max(0, Math.min(frames.length - 1, Math.floor(progress * frames.length)));
                targetFrame = frames[idx];
            } else {
                targetFrame = this.getHeroFrame();
            }
        } else if (hero.anim.isMoving) {
            let frames: SpriteFrame[] = [];
            if (heroId !== 'knight') {
                frames = this.resolveAnimFrames(undefined, `hero_${heroId}_walk`);
            }
            if (frames.length === 0) {
                frames = this.weapon === 'blade' || this.weapon === 'hammer'
                    ? this.resolveAnimFrames(this.heroBladeWalkFrames, 'hero_blade_walk')
                    : this.resolveAnimFrames(this.heroWalkFrames, 'hero_walk');
            }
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
            let idleFrames: SpriteFrame[] = [];
            if (heroId !== 'knight') {
                idleFrames = this.resolveAnimFrames(undefined, `hero_${heroId}_walk`);
            } else {
                idleFrames = this.weapon === 'blade' || this.weapon === 'hammer'
                    ? this.resolveAnimFrames(this.heroBladeWalkFrames, 'hero_blade_walk')
                    : this.resolveAnimFrames(this.heroWalkFrames, 'hero_walk');
            }
            // 优先定格在同源动画首帧，规避部分内置浏览器跨包切回静态 heroSprite 时贴图偶发隐身
            targetFrame = idleFrames.length > 0 ? idleFrames[0] : this.getHeroFrame();
        }

        if (targetFrame) {
            const cleanFrame = this.getCleanUnitFrame(targetFrame);
            if (sprite.spriteFrame !== cleanFrame) {
                sprite.spriteFrame = cleanFrame;
            }
        }
        const displayScale = this.UNIT_DISPLAY_SCALES[this.weapon === 'blade' || this.weapon === 'hammer' ? 'heroBlade' : 'hero'];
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
                case 'giant':
                    frames = this.resolveAnimFrames(this.templeGiantAttackFrames, 'temple_giant_attack');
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
                case 'giant':
                    frames = this.resolveAnimFrames(this.templeGiantWalkFrames, 'temple_giant_walk');
                    break;
            }
            if (frames.length > 0) {
                soldier.animFrameTimer += dt;
                const frameStep = soldier.type === 'giant' ? 0.18 : soldier.type === 'heavy' ? 0.16 : 0.14;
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

        const prefix = this.getEnemyAnimPrefix(enemy.type, enemy.kingTier ?? 1);
        let targetFrame: SpriteFrame | null = null;
        const fallbackFrame = enemy.type === 'skeletonKing'
            ? (this.animFramesMap.get(`${prefix}_walk`)?.[0] || this.getEnemyFrame(enemy.type, enemy.elite))
            : this.getEnemyFrame(enemy.type, enemy.elite);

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
                targetFrame = fallbackFrame;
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
                targetFrame = fallbackFrame;
            }
        } else {
            enemy.animFrameTimer = 0;
            enemy.animFrameIndex = 0;
            targetFrame = fallbackFrame;
        }

        if (targetFrame) {
            const cleanFrame = this.getCleanUnitFrame(targetFrame);
            if (sprite.spriteFrame !== cleanFrame) {
                sprite.spriteFrame = cleanFrame;
            }
        }
    }

    private updateFootDust(unitNode: Node, anim: UnitAnimState, dt: number, inAction: boolean) {
        spawnUnitFootDust(
            {
                world: this.world,
                footDustPool: this.footDustPool,
                footDustParticles: this.footDustParticles,
                footDustInterval: this.FOOT_DUST_INTERVAL,
                maxFootDustParticles: this.MAX_FOOT_DUST_PARTICLES,
                acquirePooledNode: (pool, parent, name, x, y) => this.acquirePooledNode(pool, parent, name, x, y)
            },
            unitNode,
            anim,
            dt,
            inAction
        );
    }

    private updateFootDustParticles(dt: number) {
        stepFootDustParticles(
            this.footDustParticles,
            this.footDustPool,
            (node, pool) => this.recyclePooledNode(node, pool),
            dt
        );
    }

    private updateUnitAnim(body: Node, anim: UnitAnimState, dt: number, baseScaleX: number, baseScaleY: number) {
        stepUnitAnim(body, anim, dt, baseScaleX, baseScaleY, {
            reduceScreenShakeAndFlash: this.save.reduceScreenShakeAndFlash,
            onUpdateFootDust: (unitNode, unitAnim, stepDt, inAction) => this.updateFootDust(unitNode, unitAnim, stepDt, inAction)
        });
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
        graphics.roundRect(-78, -24, 156, 48, 8);
        graphics.fill();
        graphics.strokeColor = new Color(200, 157, 84, 170);
        graphics.lineWidth = 1.2;
        graphics.roundRect(-78, -24, 156, 48, 8);
        graphics.stroke();

        graphics.fillColor = THEME.OUTLINE_DARK;
        graphics.roundRect(-58, -4, 116, 8, 4);
        graphics.fill();
        graphics.fillColor = new Color(90, 75, 58, 255);
        graphics.roundRect(-55, -2, 110, 4, 2);
        graphics.fill();
        graphics.strokeColor = THEME.BORDER_GOLD;
        graphics.lineWidth = 1;
        graphics.roundRect(-58, -4, 116, 8, 4);
        graphics.stroke();

        graphics.fillColor = THEME.HIGHLIGHT_GOLD;
        graphics.circle(-55, 0, 4);
        graphics.fill();
        graphics.fillColor = THEME.ENEMY_RED;
        graphics.circle(55, 0, 4);
        graphics.fill();

        const heroProgress = Math.max(
            0,
            Math.min(1, (this.hero.x - BATTLEFIELD_LEFT) / BATTLEFIELD_WIDTH)
        );
        const heroMarkerX = -55 + heroProgress * 110;
        graphics.fillColor = THEME.HIGHLIGHT_GOLD;
        graphics.moveTo(heroMarkerX, 8);
        graphics.lineTo(heroMarkerX - 4, 2);
        graphics.lineTo(heroMarkerX + 4, 2);
        graphics.close();
        graphics.fill();

        if (this.enemies.length > 0) {
            let frontlineX = this.enemies[0].x;
            for (let i = 1; i < this.enemies.length; i++) {
                if (this.enemies[i].x < frontlineX) frontlineX = this.enemies[i].x;
            }
            const frontlineProgress = Math.max(
                0,
                Math.min(1, (frontlineX - BATTLEFIELD_LEFT) / BATTLEFIELD_WIDTH)
            );
            const markerX = -55 + frontlineProgress * 110;
            graphics.fillColor = THEME.ENEMY_RED;
            graphics.roundRect(markerX - 2, -8, 4, 16, 2);
            graphics.fill();
        }
    }

    private updateGateAttackAlert(dt: number) {
        const paused = this.modalOpen || this.isGameOver;
        if (!paused) {
            const hasGateThreat = this.enemies.some((e) => e.hp > 0 && e.x <= this.GATE_X + 260);
            if (!hasGateThreat && this.gateAttackAlertTimer > 0.35) {
                this.gateAttackAlertTimer = 0.35;
            }
            this.gateAttackAlertTimer = Math.max(0, this.gateAttackAlertTimer - dt);
        }
        if (this.gateAttackAlertLabel?.isValid) {
            this.gateAttackAlertLabel.node.active =
                !paused && this.gateAttackAlertTimer > 0 && Math.floor(this.gateAttackAlertTimer * 8) % 2 === 0;
        }
        if (this.offscreenGateAlertNode?.isValid) {
            const gateOffscreen = this.GATE_X + this.cameraX + 50 < -DESIGN_SCREEN_WIDTH / 2;
            const showAlert = this.sceneMode === 'battle' && !paused && this.gateAttackAlertTimer > 0 && gateOffscreen;
            this.offscreenGateAlertNode.active = showAlert;
            if (showAlert && this.offscreenGateAlertOpacity) {
                const pulse = 0.5 + 0.5 * Math.sin(this.gateAttackAlertTimer * 12);
                this.offscreenGateAlertOpacity.opacity = Math.round(170 + pulse * 85);
            }
        }
    }

    private signalOffscreenGateAttack() {
        const gateRightOnScreen = this.GATE_X + this.cameraX + 50;
        if (gateRightOnScreen < -DESIGN_SCREEN_WIDTH / 2) {
            this.gateAttackAlertTimer = 3.0;
        }
    }

    private getGateRepairCost(): number {
        return Math.min(
            BATTLE_ECONOMY.gateRepairCostCap,
            BATTLE_ECONOMY.gateRepairBaseCost + this.gateRepairCount * BATTLE_ECONOMY.gateRepairCostStep
        );
    }

    private repairGateWithSilver() {
        if (this.isGameOver || this.modalOpen || this.sceneMode !== 'battle') return;
        if (this.gateHp >= this.gateMaxHp) {
            this.showMessage('城门耐久已满', THEME.ALLY_GREEN);
            return;
        }
        const cost = this.getGateRepairCost();
        if (this.silver < cost) {
            this.showMessage('银锭不足', THEME.ENEMY_RED);
            return;
        }
        this.silver -= cost;
        this.gateRepairCount++;
        const heal = Math.min(20 + Math.round(this.gateMaxHp * 0.12), this.gateMaxHp - this.gateHp);
        this.gateHp += heal;
        this.gateBufferHp = Math.max(this.gateBufferHp, this.gateHp);
        this.playSfx('sfx_upgrade', { cooldown: 0.08, volume: 0.85, fallback: () => this.sound.playUpgrade() });
        this.drawGateBar();
        this.refreshCurrencyUI('silver');
        this.showMessage(`紧急修缮成功！城门 +${heal} 耐久`, THEME.ALLY_GREEN);
    }

    private activateBattleInspire() {
        if (this.isGameOver || this.modalOpen || this.sceneMode !== 'battle') return;
        if (this.battleInspireTimer > 0) {
            this.showMessage('战地鼓舞仍在生效中', THEME.HIGHLIGHT_GOLD);
            return;
        }
        const cost = BATTLE_ECONOMY.battleInspireCost;
        if (this.silver < cost) {
            this.showMessage('银锭不足', THEME.ENEMY_RED);
            return;
        }
        this.silver -= cost;
        this.battleInspireTimer = 10;
        this.playSfx('sfx_skill_horn', { cooldown: 0.1, volume: 0.85, fallback: () => this.sound.playHeroVolley() });
        this.refreshCurrencyUI('silver');
        this.showMessage('战地鼓舞！全军攻速 +35%（10秒）', THEME.HIGHLIGHT_GOLD);
    }

    private activateEnemyTaunt() {
        if (this.isGameOver || this.modalOpen || this.sceneMode !== 'battle' || this.tauntActivated) return;
        this.tauntActivated = true;

        if (this.waveActive) {
            const remainingCount = this.waveRemaining + this.enemies.length;
            if (remainingCount > 0) {
                this.waveRemaining += remainingCount;
                this.waveSpawnTotal += remainingCount;
                this.refreshStageProgressUI();
            }
        }

        for (const enemy of this.enemies) {
            enemy.speed *= 1.5;
            enemy.attackCooldown /= 1.5;
            if (enemy.attackCd > 0) enemy.attackCd /= 1.5;
            this.createEnemyFrenzyAura(enemy);
        }

        this.suppressUnitWalkPose(this.hero.anim, 0.62);
        this.triggerUnitAttack(this.hero.anim, 'taunt', 0.62, this.hero.facingRight ? 1 : -1);
        this.duckBgm(0.7);
        this.playSfx('sfx_skill_horn', {
            key: 'enemy_taunt',
            cooldown: 0.2,
            volume: 1.0,
            fallback: () => this.sound.playHeroVolley()
        });
        this.refreshEnemyTauntButton();
        this.showMessage('一键嘲讽！本局剩余敌军狂暴：移速/攻速 +50%，数量翻倍', THEME.ENEMY_RED);
    }

    private createEnemyFrenzyAura(enemy: EnemyData) {
        if (!enemy.node?.isValid) return;
        const existing = enemy.node.getChildByName('FrenzyAura');
        if (existing?.isValid) return;

        const aura = this.createNode(enemy.node, 'FrenzyAura', 0, 0);
        aura.setSiblingIndex(0);
        const graphics = aura.addComponent(Graphics);
        const radius = enemy.boss ? 58 : enemy.elite ? 44 : 36;
        const ringY = radius * 0.68;

        graphics.strokeColor = new Color(255, 62, 24, 220);
        graphics.lineWidth = 3.2;
        graphics.ellipse(0, 0, radius, ringY);
        graphics.stroke();

        for (let i = 0; i < 10; i++) {
            const angle = i * Math.PI * 2 / 10;
            const cos = Math.cos(angle);
            const sin = Math.sin(angle);
            const baseX = cos * radius;
            const baseY = sin * ringY;
            const tipX = cos * (radius + 16);
            const tipY = sin * (ringY + 10);
            const tangentX = -sin * 5;
            const tangentY = cos * 4;
            graphics.fillColor = i % 2 === 0
                ? new Color(255, 116, 30, 230)
                : new Color(255, 190, 48, 210);
            graphics.moveTo(baseX - tangentX, baseY - tangentY);
            graphics.lineTo(tipX, tipY);
            graphics.lineTo(baseX + tangentX, baseY + tangentY);
            graphics.close();
            graphics.fill();
        }

        graphics.strokeColor = new Color(255, 212, 76, 190);
        graphics.lineWidth = 1.8;
        graphics.ellipse(0, 0, radius * 0.82, ringY * 0.82);
        graphics.stroke();
    }

    private updateEnemyFrenzyAura(enemy: EnemyData, dt: number) {
        if (!this.tauntActivated || !enemy.node?.isValid) return;
        const aura = enemy.node.getChildByName('FrenzyAura');
        if (!aura?.isValid) return;
        aura.angle = (aura.angle + dt * 82) % 360;
        const pulse = 1 + Math.sin(aura.angle * Math.PI / 90) * 0.07;
        aura.setScale(pulse, pulse, 1);
    }

    private refreshEnemyTauntButton() {
        if (this.tauntLabel?.isValid) {
            this.tauntLabel.string = this.tauntActivated ? '已嘲讽' : '一键嘲讽';
            this.tauntLabel.color = this.tauntActivated ? THEME.TEXT_WARM_GRAY : THEME.TEXT_WARM_WHITE;
        }
        this.setButtonState(this.tauntButton, this.tauntActivated ? 'disabled' : 'available');
    }

    private refreshBattleDefenseButtons() {
        if (this.gateRepairLabel?.isValid) {
            const cost = this.getGateRepairCost();
            const isFull = this.gateHp >= this.gateMaxHp;
            this.gateRepairLabel.string = isFull ? '城门满血' : `修城 ${cost}银`;
            this.setButtonState(
                this.gateRepairButton,
                !isFull && this.silver >= cost ? 'available' : 'disabled'
            );
        }
        if (this.battleInspireLabel?.isValid) {
            const cost = BATTLE_ECONOMY.battleInspireCost;
            if (this.battleInspireTimer > 0) {
                this.battleInspireLabel.string = `鼓舞 ${this.battleInspireTimer.toFixed(1)}s`;
                this.setButtonState(this.battleInspireButton, 'selected');
            } else {
                this.battleInspireLabel.string = `鼓舞 ${cost}银`;
                this.setButtonState(
                    this.battleInspireButton,
                    this.silver >= cost ? 'available' : 'disabled'
                );
            }
        }
    }

    private recallHeroToGate() {
        if (this.isGameOver || this.modalOpen || this.sceneMode !== 'battle' || !this.hero) return;
        if (this.hero.reviveTimer > 0) {
            this.showMessage('英雄复活中，稍后回防', THEME.ENEMY_RED);
            return;
        }
        const defendX = this.HERO_MIN_X + 36;
        this.hero.targetX = defendX;
        this.hero.facingRight = defendX >= this.hero.x;
        if (this.heroAutoMove) {
            this.heroManualOverrideTimer = 3.2;
        }
        this.heroRecallBoostTimer = 2.5;
        this.gateAttackAlertTimer = 0;
        if (this.offscreenGateAlertNode?.isValid) this.offscreenGateAlertNode.active = false;
        this.playSfx('sfx_ui_click', { cooldown: 0.05, volume: 0.8 });
        this.showMessage('英雄疾跑回防城门！', THEME.HIGHLIGHT_GOLD);
    }

    private updateBufferBars(dt: number) {
        const decay = 48 * dt;
        if (this.hero) {
            const previousBufferHp = this.hero.bufferHp;
            if (this.hero.bufferHp > this.hero.hp + 0.5) {
                this.hero.bufferHp = Math.max(this.hero.hp, this.hero.bufferHp - decay);
            } else {
                this.hero.bufferHp = this.hero.hp;
            }
            if (this.hero.bufferHp !== previousBufferHp) this.drawHeroHp();
        }
        const previousGateBufferHp = this.gateBufferHp;
        if (this.gateBufferHp > this.gateHp + 0.5) {
            this.gateBufferHp = Math.max(this.gateHp, this.gateBufferHp - decay * 0.8);
        } else {
            this.gateBufferHp = this.gateHp;
        }
        if (this.gateBufferHp !== previousGateBufferHp) this.drawGateBar();
        for (const enemy of this.enemies) {
            const previousBufferHp = enemy.bufferHp;
            if (enemy.bufferHp > enemy.hp + 0.5) {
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
            if (soldier.bufferHp > soldier.hp + 0.5) {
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
        const { node, g } = this.acquirePooledGraphics(
            this.currencyDropPool,
            this.world,
            currency === 'silver' ? 'SilverDrop' : 'GoldDrop',
            x,
            this.LANE_Y + 32
        );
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
                this.recyclePooledNode(drop.node, this.currencyDropPool);
                this.silverDrops.splice(i, 1);
                continue;
            }
            if (drop.age > 1.4) {
                drop.x += Math.sign(this.hero.x - drop.x) * Math.min(Math.abs(this.hero.x - drop.x), 65 * dt);
            }
        }
    }

    private spawnFloatingText(x: number, y: number, text: string, color: Color) {
        const pooledNode = this.takePooledNode(this.floatingTextPool);
        let label: Label;
        if (pooledNode) {
            const pooledLabel = pooledNode.getComponent(Label);
            if (pooledLabel) {
                label = pooledLabel;
                if (pooledNode.parent !== this.world) pooledNode.setParent(this.world);
                pooledNode.active = true;
                pooledNode.setPosition(x, y, 0);
                pooledNode.setScale(1, 1, 1);
                label.string = text;
                label.color = color.clone();
            } else {
                pooledNode.destroy();
                label = this.createLabel(this.world, text, x, y, 17, color);
            }
        } else {
            label = this.createLabel(this.world, text, x, y, 17, color);
        }
        tween(label.node)
            .to(0.55, { position: new Vec3(x, y + 34, 0) })
            .call(() => { if (label.node.isValid) this.recyclePooledNode(label.node, this.floatingTextPool); })
            .start();
    }

    private drawHealEffect(x: number, y: number) {
        const { node: effect, g } = this.acquirePooledGraphics(this.gfxEffectPool, this.world, 'HealEffect', x, y);
        g.strokeColor = new Color(125, 255, 190, 230);
        g.lineWidth = 3;
        g.circle(0, 0, 20);
        g.stroke();
        tween(effect)
            .to(0.26, { scale: new Vec3(1.7, 1.7, 1) })
            .call(() => { if (effect.isValid) this.recyclePooledNode(effect, this.gfxEffectPool); })
            .start();
    }

    private spawnMoveMarker(x: number) {
        const { node: marker, g } = this.acquirePooledGraphics(
            this.gfxEffectPool,
            this.world,
            'MoveMarker',
            x,
            this.LANE_Y - 36
        );
        g.strokeColor = new Color(255, 226, 112, 220);
        g.lineWidth = 3;
        g.circle(0, 0, 14);
        g.stroke();
        tween(marker)
            .to(0.24, { scale: new Vec3(1.7, 1.7, 1) })
            .call(() => { if (marker.isValid) this.recyclePooledNode(marker, this.gfxEffectPool); })
            .start();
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

    private shouldShowTutorial(): boolean {
        return (
            !this.save.tutorialDone &&
            this.save.maxCompletedStage === 0 &&
            !this.endlessMode &&
            !this.dailyChallengeMode &&
            this.currentStage === 1 &&
            !this.isGameOver &&
            this.sceneMode === 'battle' &&
            this.tutorialStep < 3
        );
    }

    private createTutorialOverlay() {
        if (!this.gameRoot?.isValid) return;
        const overlay = this.createNode(this.gameRoot, 'TutorialOverlay');
        overlay.addComponent(UITransform).setContentSize(720, 1280);
        this.tutorialOverlayNode = overlay;

        const bubbleNode = this.createNode(overlay, 'TutorialBubble', 0, 0);
        bubbleNode.addComponent(UITransform).setContentSize(340, 56);
        this.tutorialBubbleBg = bubbleNode.addComponent(Graphics);
        this.tutorialBubbleLabel = this.createLabel(bubbleNode, '', 0, 0, 16, THEME.HIGHLIGHT_GOLD, 2);
        const labelTf = this.tutorialBubbleLabel.node.getComponent(UITransform)!;
        labelTf.setContentSize(316, 40);
        this.tutorialBubbleLabel.enableWrapText = false;

        const fingerNode = this.createNode(overlay, 'TutorialFinger', 0, 0);
        fingerNode.addComponent(UITransform).setContentSize(64, 64);
        const fg = fingerNode.addComponent(Graphics);
        // 呼吸光环 + 简洁手指指针
        fg.strokeColor = new Color(255, 224, 120, 220);
        fg.lineWidth = 3;
        fg.circle(0, 14, 18);
        fg.stroke();
        fg.fillColor = new Color(255, 248, 232, 245);
        fg.strokeColor = new Color(74, 48, 24, 240);
        fg.lineWidth = 2.5;
        fg.roundRect(-7, -14, 14, 30, 7);
        fg.roundRect(-16, -24, 32, 18, 8);
        fg.fill();
        fg.stroke();
        this.tutorialFingerNode = fingerNode;

        overlay.active = this.shouldShowTutorial() && !this.modalOpen;
        if (overlay.active) {
            this.refreshTutorialOverlay();
        }
    }

    private refreshTutorialOverlay() {
        if (!this.tutorialOverlayNode?.isValid || !this.tutorialBubbleBg || !this.tutorialBubbleLabel || !this.tutorialFingerNode) {
            return;
        }
        const bubbleNode = this.tutorialBubbleBg.node;
        let fingerX = 0;
        let fingerY = 0;
        let bubbleX = 0;
        let bubbleY = 0;
        let text = '';

        const resolveDockPos = (targetNode: Node | undefined | null, fallbackX: number, fallbackY: number): { x: number; y: number } => {
            if (targetNode?.isValid && this.gameRoot?.isValid) {
                const rootTf = this.gameRoot.getComponent(UITransform);
                if (rootTf) {
                    const local = rootTf.convertToNodeSpaceAR(targetNode.worldPosition);
                    return { x: local.x, y: local.y };
                }
            }
            return { x: fallbackX, y: fallbackY };
        };

        const dockTopAnchor = resolveDockPos(this.upgradeButton?.node, 0, -245);
        const dockBubbleY = dockTopAnchor.y + 66;

        if (this.tutorialStep === 0) {
            const anchor = resolveDockPos(this.soldierButtons['infantry']?.node, -228, -436);
            fingerX = anchor.x;
            fingerY = anchor.y;
            bubbleX = Math.max(-170, Math.min(170, anchor.x + 118));
            bubbleY = dockBubbleY;
            text = '第1步：点击招募步兵守卫前线';
        } else if (this.tutorialStep === 1) {
            fingerX = 80;
            fingerY = -28;
            bubbleX = 40;
            bubbleY = 48;
            text = '第2步：点击战场地面可微操英雄走位';
        } else {
            const anchor = resolveDockPos(this.skillButtons[0]?.node, -171, -350);
            fingerX = anchor.x;
            fingerY = anchor.y;
            bubbleX = Math.max(-170, Math.min(170, anchor.x + 81));
            bubbleY = dockBubbleY;
            text = '第3步：点击释放主动技能清怪！';
        }

        this.tutorialFingerNode.setPosition(fingerX, fingerY);
        bubbleNode.setPosition(bubbleX, bubbleY);
        this.tutorialBubbleLabel.string = text;

        const w = 336;
        const h = 48;
        this.tutorialBubbleBg.clear();
        this.tutorialBubbleBg.fillColor = new Color(22, 18, 28, 224);
        this.tutorialBubbleBg.roundRect(-w / 2, -h / 2, w, h, 10);
        this.tutorialBubbleBg.fill();
        this.tutorialBubbleBg.strokeColor = THEME.HIGHLIGHT_GOLD;
        this.tutorialBubbleBg.lineWidth = 2;
        this.tutorialBubbleBg.roundRect(-w / 2, -h / 2, w, h, 10);
        this.tutorialBubbleBg.stroke();
    }

    private advanceTutorial(expectedStep: 0 | 1 | 2) {
        if (!this.shouldShowTutorial() || this.tutorialStep !== expectedStep) return;
        this.tutorialStep = (expectedStep + 1) as 1 | 2 | 3;
        if (this.tutorialStep >= 3) {
            this.save.tutorialDone = true;
            this.savePersistentData();
            if (this.tutorialOverlayNode?.isValid) {
                this.tutorialOverlayNode.active = false;
            }
            this.showMessage('新手引导完成，祝您守城顺利！', THEME.ALLY_GREEN);
        } else {
            if (this.tutorialStep === 2) {
                const slotSkill = this.skillLoadout[0];
                if (slotSkill && (this.skillCooldowns[slotSkill] ?? 0) > 0) {
                    this.skillCooldowns[slotSkill] = 0;
                    this.refreshSkillCooldowns(new Set([slotSkill]));
                }
            }
            this.refreshTutorialOverlay();
        }
    }

    private updateTutorialOverlay(dt: number) {
        if (!this.tutorialOverlayNode?.isValid) return;
        const active = this.shouldShowTutorial() && !this.modalOpen;
        if (this.tutorialOverlayNode.active !== active) {
            this.tutorialOverlayNode.active = active;
            if (active) this.refreshTutorialOverlay();
        }
        if (!active || !this.tutorialFingerNode?.isValid) return;
        this.tutorialAnimTime += dt;
        const pulse = 1 + 0.14 * Math.sin(this.tutorialAnimTime * 5.2);
        this.tutorialFingerNode.setScale(pulse, pulse, 1);
    }

    private refreshBossHud() {
        if (!this.bossHudPanel || !this.bossHudPanel.isValid || !this.bossHudBar) return;
        const activeBoss = this.enemies.find(e => e.boss && !e.kingIsClone && e.hp > 0 && e.node?.isValid)
            ?? this.enemies.find(e => e.boss && e.hp > 0 && e.node?.isValid)
            ?? null;
        if (!activeBoss) {
            if (this.bossHudPanel.active) this.bossHudPanel.active = false;
            this.bossHudLastHp = -1;
            this.bossHudLastMaxHp = -1;
            return;
        }
        if (!this.bossHudPanel.active) this.bossHudPanel.active = true;
        const hpInt = Math.max(0, Math.ceil(activeBoss.hp));
        const shieldInt = Math.max(0, Math.ceil(activeBoss.kingBoneShield ?? 0));
        const maxHpInt = Math.max(1, Math.ceil(activeBoss.maxHp));
        if (this.bossHudLastHp === hpInt + shieldInt * 100000 && this.bossHudLastMaxHp === maxHpInt) return;
        this.bossHudLastHp = hpInt + shieldInt * 100000;
        this.bossHudLastMaxHp = maxHpInt;

        if (this.bossHudNameLabel?.isValid) {
            if (activeBoss.type === 'skeletonKing' && activeBoss.kingAffixes && activeBoss.kingAffixes.length > 0) {
                const tags = activeBoss.kingAffixes.map(a => SKELETON_KING_AFFIX_LABELS[a].name).join('·');
                this.bossHudNameLabel.string = `${activeBoss.bossName ?? '骷髅王'} [${tags}]`;
            } else {
                this.bossHudNameLabel.string = `BOSS · ${activeBoss.bossName ?? '暗黑魔君'}`;
            }
        }
        if (this.bossHudHpLabel?.isValid) {
            this.bossHudHpLabel.string = shieldInt > 0
                ? `${hpInt} (+${shieldInt}) / ${maxHpInt}`
                : `${hpInt} / ${maxHpInt}`;
        }
        const g = this.bossHudBar.getComponent(Graphics);
        if (!g) return;
        const width = 484;
        const height = 14;
        const ratio = Math.max(0, Math.min(1, activeBoss.hp / Math.max(1, activeBoss.maxHp)));
        g.clear();
        g.fillColor = new Color(28, 16, 18, 235);
        g.roundRect(-width / 2, -height / 2, width, height, 5);
        g.fill();
        if (ratio > 0) {
            g.fillColor = activeBoss.type === 'skeletonKing'
                ? (ratio <= 0.35 ? new Color(255, 82, 168, 255) : new Color(168, 64, 212, 255))
                : (ratio <= 0.5 ? new Color(235, 72, 54, 255) : new Color(214, 48, 48, 255));
            g.roundRect(-width / 2 + 2, -height / 2 + 2, Math.max(4, (width - 4) * ratio), height - 4, 4);
            g.fill();
        }
        if (shieldInt > 0) {
            const shieldRatio = Math.max(0, Math.min(1, shieldInt / Math.max(1, activeBoss.maxHp)));
            g.fillColor = new Color(99, 179, 237, 210);
            g.roundRect(-width / 2 + 2, -height / 2 + 2, Math.max(4, (width - 4) * shieldRatio), height - 4, 4);
            g.fill();
        }
        // 阶段刻度线（骷髅王：35% 狂暴 / 60% 阶段二；常规 Boss：25% / 50% / 75%）
        const marks = activeBoss.type === 'skeletonKing' ? [0.35, 0.6] : [0.25, 0.5, 0.75];
        g.strokeColor = new Color(255, 224, 152, 220);
        g.lineWidth = 2;
        for (const mark of marks) {
            const mx = -width / 2 + width * mark;
            const halfH = (mark === 0.5 || mark === 0.35) ? height / 2 + 2 : height / 2 - 2;
            g.moveTo(mx, -halfH);
            g.lineTo(mx, halfH);
        }
        g.stroke();
        g.strokeColor = THEME.BORDER_GOLD;
        g.lineWidth = 1.6;
        g.roundRect(-width / 2, -height / 2, width, height, 5);
        g.stroke();
    }

    private refreshUI() {
        if (!this.gameRoot || !this.hero) return;
        this.refreshCurrencyUI();
        this.refreshStageProgressUI();
        this.drawGateBar();
        this.refreshSkillCooldowns();
        this.refreshBossHud();
    }

    private refreshCurrencyUI(currency?: 'silver' | 'gold') {
        if (!currency || currency === 'silver') {
            if (this.silverValueLabel?.isValid) this.silverValueLabel.string = `银锭: ${this.silver}`;
            this.refreshHeroUpgradeUI();
            this.refreshSoldierButtons();
            this.refreshBattleDefenseButtons();
        }
        if (!currency || currency === 'gold') {
            if (this.goldValueLabel?.isValid) this.goldValueLabel.string = `金币: ${this.save.gold}`;
            this.refreshMainMenuUI();
        }
    }

    private refreshHeroUpgradeUI() {
        if (!this.upgradeLabel || !this.hero) return;
        if (this.hero.level < this.getHeroUpgradeMaxLevel()) {
            const cost = this.HERO_UPGRADE_COSTS[this.hero.level - 1];
            this.upgradeLabel.string = `英雄升级 Lv.${this.hero.level} → ${this.hero.level + 1} (${cost}银)`;
            this.setButtonState(this.upgradeButton, this.silver >= cost ? 'available' : 'disabled');
        } else {
            this.upgradeLabel.string = '英雄已满级';
            this.setButtonState(this.upgradeButton, 'selected');
        }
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
                label.string = config.name;
                this.setLabelColor(label, THEME.TEXT_WARM_GRAY);
                if (costLabel) {
                    costLabel.string = `通${this.SOLDIER_UNLOCK_STAGE[type]}关解锁`;
                    this.setLabelColor(costLabel, THEME.TEXT_WARM_GRAY);
                }
                this.setButtonState(btn, 'disabled');
            }
        }
    }

    private initChapterEnvAtmosphere(gameRoot: Node) {
        this.chapterEnvAffixes = (!this.endlessMode && !this.dailyChallengeMode && !this.throneRaidMode)
            ? getStageEnvAffixes(this.currentStage)
            : [];
        this.chapterEnvTimer = 10;
        this.chapterBlizzardActiveTimer = 0;
        this.chapterScorchTimer = 12;
        this.chapterEnvAnimTime = 0;
        this.chapterEnvGraphics = null;
        if (this.chapterEnvAffixes.length === 0) return;

        const envNode = this.createNode(gameRoot, 'ChapterEnvOverlay', 0, 0);
        envNode.addComponent(UITransform).setContentSize(720, 1280);
        const g = envNode.addComponent(Graphics);
        this.chapterEnvGraphics = g;
        this.renderChapterEnvOverlay();
        this.setLayerRecursively(envNode);
    }

    private updateChapterEnvAffixes(dt: number) {
        if (this.chapterEnvAffixes.length === 0) return;
        this.chapterEnvAnimTime += dt;
        const hasBlizzard = this.chapterEnvAffixes.includes('blizzard');
        const hasScorch = this.chapterEnvAffixes.includes('scorch');

        if (hasBlizzard) {
            if (this.chapterBlizzardActiveTimer > 0) {
                this.chapterBlizzardActiveTimer = Math.max(0, this.chapterBlizzardActiveTimer - dt);
            } else {
                this.chapterEnvTimer -= dt;
                if (this.chapterEnvTimer <= 0) {
                    this.chapterEnvTimer = 14;
                    this.chapterBlizzardActiveTimer = 4;
                    this.showMessage('❄ 凛冬暴风雪来袭：敌军移速短暂降低', THEME.SILVER_BLUE);
                }
            }
        }

        if (hasScorch) {
            this.chapterScorchTimer -= dt;
            if (this.chapterScorchTimer <= 0) {
                this.chapterScorchTimer = 13;
                this.triggerChapterScorchPulse();
            }
        }

        this.renderChapterEnvOverlay();
    }

    private triggerChapterScorchPulse() {
        let hitCount = 0;
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const enemy = this.enemies[i];
            if (!enemy || enemy.hp <= 0) continue;
            // 仅灼烧前线进入交战区域的敌军
            if (enemy.x <= ENEMY_SPAWN_X - 80) {
                const burnDmg = Math.max(12, Math.round(enemy.maxHp * 0.04));
                this.damageEnemy(enemy, burnDmg, true);
                hitCount++;
            }
        }
        if (hitCount > 0) {
            this.showMessage('🔥 霜火裂谷喷发：前线敌军遭受灼烧！', new Color(255, 136, 72));
            if (!this.save.reduceScreenShakeAndFlash) this.triggerScreenShake(0.25);
        }
    }

    private renderChapterEnvOverlay() {
        const g = this.chapterEnvGraphics;
        if (!g?.isValid) return;
        g.clear();
        const hasBlizzard = this.chapterEnvAffixes.includes('blizzard');
        const hasScorch = this.chapterEnvAffixes.includes('scorch');
        const t = this.chapterEnvAnimTime;

        if (hasBlizzard) {
            const gustActive = this.chapterBlizzardActiveTimer > 0;
            g.fillColor = new Color(110, 175, 235, gustActive ? 42 : 20);
            g.rect(-360, -640, 720, 1280);
            g.fill();
            // 轻量化矢量雪线（0 图片资源增量）
            const flakeCount = gustActive ? 22 : 12;
            g.strokeColor = new Color(220, 240, 255, gustActive ? 165 : 105);
            g.lineWidth = gustActive ? 2.5 : 1.5;
            for (let i = 0; i < flakeCount; i++) {
                const speed = gustActive ? 220 : 120;
                const fx = ((i * 97 - t * speed * (0.8 + (i % 3) * 0.15)) % 820 + 820) % 820 - 410;
                const fy = ((i * 173 - t * (speed * 0.55)) % 1360 + 1360) % 1360 - 680;
                g.moveTo(fx, fy);
                g.lineTo(fx - (gustActive ? 18 : 8), fy - (gustActive ? 10 : 5));
            }
            g.stroke();
        }

        if (hasScorch) {
            const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
            const alpha = Math.round(14 + pulse * 18);
            g.fillColor = new Color(255, 110, 48, alpha);
            g.rect(-360, -240, 720, 240);
            g.fill();
        }
    }

    private refreshStageProgressUI() {
        if (!this.infoLabel?.isValid || !this.progressBar?.isValid) return;
        const affixNames = this.endlessAffixes.map((id) => ENDLESS_AFFIXES[id].name).join('·');
        const envNames = this.chapterEnvAffixes.map((id) => (id === 'blizzard' ? '暴雪' : '灼烧')).join('·');
        const stageTitle = this.throneRaidMode
            ? `王座讨伐 · Lv.${this.throneRaidTier} 骷髅王`
            : this.endlessMode
                ? `无尽守城 · 第 ${this.wave} 波${affixNames ? ` [${affixNames}]` : ''}`
                : this.dailyChallengeMode
                    ? `每日挑战 · 波 ${this.wave}/${DAILY_CHALLENGE_WAVES}${affixNames ? ` [${affixNames}]` : ''}`
                    : `第 ${this.currentStage} 关 ${this.STAGE_NAMES[this.currentStage - 1]}${envNames ? ` [${envNames}]` : ''} · 波 ${this.wave}/${this.wavesPerStage()}`;
        this.infoLabel.string = stageTitle;

        const progressGraphics = this.progressBar.getComponent(Graphics) || this.progressBar.addComponent(Graphics);
        progressGraphics.clear();
        progressGraphics.fillColor = THEME.OUTLINE_DARK;
        progressGraphics.roundRect(-178, -6, 356, 12, 4);
        progressGraphics.fill();
        let progress = 0;
        if (this.endlessMode) {
            progress = this.wave > 0 ? (((this.wave - 1) % 5) + 1) / 5 : 0;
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
        if (!this.alertLabel?.isValid || !this.alertToastNode?.isValid || !this.alertToastBg || !this.alertToastOpacity || this.modalOpen) {
            this.showRewardedAdNotice(text, color);
            return;
        }
        const toastY = this.bossHudPanel?.isValid && this.bossHudPanel.active ? -152 : -96;
        this.alertToastNode.setPosition(0, toastY, 0);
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

    private settleEndlessRun(): { deltaReward: number; isNewRecord: boolean } {
        this.flushPendingCurrencies();
        const totalReward = 100 + this.wave * 35;
        const deltaReward = Math.max(0, totalReward - this.endlessSettledGold);
        const isNewRecord = this.wave > this.save.highestEndlessWave;
        this.save.gold += deltaReward;
        this.endlessSettledGold += deltaReward;
        this.save.highestEndlessWave = Math.max(this.save.highestEndlessWave, this.wave);
        if (this.wave > 0) {
            if (!this.save.endlessRankHistory) this.save.endlessRankHistory = [];
            if (this.endlessRunHistoryEntry) {
                this.endlessRunHistoryEntry.wave = Math.max(this.endlessRunHistoryEntry.wave, this.wave);
                this.endlessRunHistoryEntry.weapon = this.weapon;
            } else {
                const entry = {
                    wave: this.wave,
                    date: this.getLocalDateString(),
                    weapon: this.weapon
                };
                this.endlessRunHistoryEntry = entry;
                this.save.endlessRankHistory.push(entry);
            }
            this.save.endlessRankHistory.sort((a, b) => b.wave - a.wave);
            this.save.endlessRankHistory = this.save.endlessRankHistory.slice(0, 10);
        }
        this.savePersistentData();
        this.syncEndlessWaveToDouyinCloud(this.save.highestEndlessWave);
        return { deltaReward, isNewRecord };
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
            const { deltaReward, isNewRecord } = this.settleEndlessRun();
            rewardText = `\n无尽结算金币 +${deltaReward} · 最高纪录 ${this.save.highestEndlessWave} 波${isNewRecord ? '（新纪录！）' : ''}`;
        } else {
            this.savePersistentData();
        }
        const modeDesc = this.endlessMode
            ? `无尽守城 第 ${this.wave} 波`
            : this.dailyChallengeMode
                ? `每日挑战 第 ${this.wave} 波`
                : `第 ${this.currentStage} 关 · 第 ${this.wave} 波`;
        this.resultDetail.string = `城门耐久归零 · ${modeDesc}\n局内银锭：${this.silver} · 局外金币：${this.save.gold}${rewardText}`;
        this.resultNextButton.active = this.endlessMode;
        this.resultNextLabel.string = '再次挑战';
        if (this.resultDoubleRewardButton) {
            this.resultDoubleRewardButton.node.active = false;
            this.updateDoubleRewardButtonPulse(false);
        }
        if (this.resultReviveButton) this.resultReviveButton.node.active = !this.reviveAdUsed;
        if (this.resultShareLabel) this.resultShareLabel.string = this.endlessMode ? '分享无尽战绩' : '分享求助';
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
            this.setBgm(this.getActiveBattleBgmClip());
            this.showRewardedAdNotice('城门已修复，继续当前波次！', THEME.ALLY_GREEN);
        });
    }

    private soldierGlow(type: SoldierType): Color {
        return getSoldierGlowColor(type);
    }

    private skillGlow(skill: SkillType): Color {
        return getSkillGlowColor(skill);
    }

    private drawIconFrame(node: Node, glow: Color) {
        paintIconFrame(node, glow);
    }

    private fillIconPolygon(g: Graphics, color: Color, points: [number, number][]) {
        paintIconPolygon(g, color, points);
    }

    private strokeIconPath(g: Graphics, color: Color, width: number, points: [number, number][]) {
        paintIconPath(g, color, width, points);
    }

    private drawIconStar(g: Graphics, x: number, y: number, radius: number, innerRadius: number, color: Color) {
        paintIconStar(g, x, y, radius, innerRadius, color);
    }

    private drawSoldierIcon(node: Node, type: SoldierType) {
        paintSoldierIcon(node, type);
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
        paintSkillIcon((p, n, px, py) => this.createNode(p, n, px, py), node, skill, this.getSkillFrame(skill), size);
    }

    private drawEmptySkillIcon(node: Node, size = 44, locked = false) {
        paintEmptySkillIcon(node, size, locked);
    }

    private drawWeaponStateIcon(node: Node, weapon: WeaponType) {
        paintWeaponStateIcon(node, weapon);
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
        return buildUiPanel(
            (p, n, px, py) => this.createNode(p, n, px, py),
            parent,
            name,
            x,
            y,
            width,
            height,
            primary,
            epicBorder,
            customSprite
        );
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
        return buildStyledButton(
            {
                createNode: (p, n, px, py) => this.createNode(p, n, px, py),
                labelBaseColors: this.labelBaseColors,
                btnPrimaryGoldSprite: this.btnPrimaryGoldSprite,
                btnSecondarySlateSprite: this.btnSecondarySlateSprite,
                resolveUiFrame: (key) => this.resolveUiFrame(key),
                onAutoSpriteHandleCreated: (handle) => {
                    if (this.styledButtonHandles.length > 64) {
                        this.styledButtonHandles = this.styledButtonHandles.filter(
                            (entry) => entry.node && entry.node.isValid && entry.autoSpriteKey && !entry.spriteFrame
                        );
                    }
                    this.styledButtonHandles.push(handle);
                },
                onButtonTriggerAudio: () => {
                    this.sound.unlock();
                    this.handleAudioUserInteraction();
                    this.playSfx('sfx_ui_click', { cooldown: 0.05, volume: 0.65 });
                }
            },
            parent,
            name,
            x,
            y,
            width,
            height,
            onClick,
            accentColor,
            minWidth,
            variant,
            customSprite,
            autoSpriteKey
        );
    }

    private setButtonState(handle: UIButtonHandle | null | undefined, state: ButtonState) {
        updateUiButtonState(handle, state, this.labelBaseColors);
    }

    private applyDisabledTintRecursively(root: Node, disabled: boolean) {
        applyUiDisabledTint(root, disabled, this.labelBaseColors);
    }

    private createBox(parent: Node, name: string, x: number, y: number, width: number, height: number, color: Color): Node {
        return buildUiBox((p, n, px, py) => this.createNode(p, n, px, py), parent, name, x, y, width, height, color);
    }

    /**
     * 绘制激励视频播放图标徽章（圆角框 + 播放三角形）。
     */
    private drawRewardVideoIcon(parent: Node, x: number, y: number, scale = 1): Node {
        return paintRewardVideoIcon((p, n, px, py) => this.createNode(p, n, px, py), parent, x, y, scale);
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
        return buildUiLabel(
            (p, n, px, py) => this.createNode(p, n, px, py),
            this.labelBaseColors,
            parent,
            text,
            x,
            y,
            fontSize,
            color,
            outlineWidth
        );
    }

    private setLabelColor(label: Label | null | undefined, color: Color) {
        updateUiLabelColor(label, color, this.labelBaseColors);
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
        paintBufferedBar(this.bufferedBarDrawStates, node, width, height, hp, bufferHp, maxHp, fillColor, borderColor);
    }

    private takePooledNode(pool: Node[]): Node | null {
        return takeNodeFromPool(pool);
    }

    private acquirePooledNode(pool: Node[], parent: Node, name: string, x: number, y: number): Node {
        return acquireNodeFromPool(pool, parent, name, x, y, (p, n, px, py) => this.createNode(p, n, px, py));
    }

    private acquirePooledGraphics(pool: Node[], parent: Node, name: string, x: number, y: number): { node: Node; g: Graphics } {
        return acquireGraphicsFromPool(pool, parent, name, x, y, (p, n, px, py) => this.createNode(p, n, px, py));
    }

    private recyclePooledNode(node: Node, pool: Node[]) {
        recycleNodeToPool(node, pool);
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
        this.recyclePooledNode(node, this.skillVfxPool);
    }

    private clearSkillVfxNodes() {
        for (const node of [...this.activeSkillVfxNodes]) {
            this.cleanupSkillVfxNode(node);
        }
        this.activeSkillVfxNodes.clear();
        if (this.hero?.node?.isValid) removeKingHornAura(this.hero.node);
        for (const soldier of this.soldiers) {
            if (soldier.node?.isValid) removeKingHornAura(soldier.node);
        }
    }

    private clearEffectPools() {
        this.clearSkillVfxNodes();
        clearNodePools([
            this.projectilePool,
            this.damageTextPool,
            this.footDustPool,
            this.gfxEffectPool,
            this.floatingTextPool,
            this.currencyDropPool,
            this.flyingCurrencyPool,
            this.skillVfxPool
        ]);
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
