import { sys } from 'cc';
import { DAILY_AD_GOLD_LIMIT, DAILY_TASKS, ENEMY_TYPES, STAMINA_AD_LIMIT, STAMINA_MAX } from './config';
import type { EnemyType, HeroId, HeroSkinId, SaveData, SkillType } from './types';

export const SAVE_VERSION = 12;

export const SAVE_MIGRATIONS: Partial<Record<number, (data: Partial<SaveData>) => Partial<SaveData>>> = {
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
    }),
    4: (data) => ({
        ...data,
        totalKills: data.totalKills ?? 0,
        totalClears: data.totalClears ?? 0,
        totalSummons: data.totalSummons ?? 0,
        perfectClears: data.perfectClears ?? 0,
        dailyChallengeCleared: data.dailyChallengeCleared ?? false,
        dailyChallengeClears: data.dailyChallengeClears ?? 0,
        achievementClaimed: Array.isArray(data.achievementClaimed) ? data.achievementClaimed : []
    }),
    // v5 → v6：星级评定、星级宝箱、敌军图鉴击杀计数/里程碑、新手引导标记、无尽战绩历史
    5: (data) => {
        const maxStage = nonNegativeInteger(data.maxCompletedStage, 0);
        return {
            ...data,
            // 已有通关进度的老玩家视为已完成引导，避免升级后重复弹出
            tutorialDone: data.tutorialDone === true || maxStage > 0,
            stageStars:
                data.stageStars && typeof data.stageStars === 'object' && !Array.isArray(data.stageStars)
                    ? data.stageStars
                    : {},
            starChestsClaimed: Array.isArray(data.starChestsClaimed) ? data.starChestsClaimed : [],
            enemyKills:
                data.enemyKills && typeof data.enemyKills === 'object' && !Array.isArray(data.enemyKills)
                    ? data.enemyKills
                    : {},
            enemyMilestoneClaimed:
                data.enemyMilestoneClaimed &&
                typeof data.enemyMilestoneClaimed === 'object' &&
                !Array.isArray(data.enemyMilestoneClaimed)
                    ? data.enemyMilestoneClaimed
                    : {},
            endlessRankHistory: Array.isArray(data.endlessRankHistory) ? data.endlessRankHistory : []
        };
    },
    // v6 → v7：每日挑战 2.0（周累计打卡与宝箱、最佳城门血量）、成就 2.0 与军团荣誉体系
    6: (data) => ({
        ...data,
        dailyChallengeWeekKey:
            typeof data.dailyChallengeWeekKey === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data.dailyChallengeWeekKey)
                ? data.dailyChallengeWeekKey
                : undefined,
        dailyChallengeWeekCount: nonNegativeInteger(data.dailyChallengeWeekCount, 0),
        dailyChallengeWeekChests: Array.isArray(data.dailyChallengeWeekChests)
            ? data.dailyChallengeWeekChests
            : [],
        dailyChallengeBestGatePct:
            typeof data.dailyChallengeBestGatePct === 'number' && Number.isFinite(data.dailyChallengeBestGatePct)
                ? Math.max(0, Math.min(100, Math.round(data.dailyChallengeBestGatePct)))
                : undefined,
        dailyChallengeBestDate:
            typeof data.dailyChallengeBestDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data.dailyChallengeBestDate)
                ? data.dailyChallengeBestDate
                : undefined,
        honorPoints: nonNegativeInteger(data.honorPoints, 0),
        totalResonances: nonNegativeInteger(data.totalResonances, 0),
        totalBossKills: nonNegativeInteger(data.totalBossKills, 0)
    }),
    // v7 → v8：V1.1 第 3 把武器（雷霆战锤）解锁状态
    7: (data) => ({
        ...data,
        hammerUnlocked: data.hammerUnlocked === true
    }),
    // v8 → v9：体力系统与签到增益券库存
    8: (data) => ({
        ...data,
        stamina: STAMINA_MAX,
        staminaUpdatedAt: Date.now(),
        dailyAdStaminaCount: 0,
        staminaPotions: 1,
        doubleSilverTickets: 1,
        freeRerollTickets: 1
    }),
    // v9 → v10：多英雄系统（装备英雄、解锁列表、碎片与累计广告计数）
    9: (data) => ({
        ...data,
        equippedHero: 'knight',
        unlockedHeroes: ['knight'],
        heroShards: { warlord: 0 },
        totalAdsWatched: 0
    }),
    // v10 → v11：二倍速与自动走位的广告解锁次数
    10: (data) => ({
        ...data,
        gameSpeedAdUnlockCount: Math.min(10, nonNegativeInteger(data.gameSpeedAdUnlockCount, 0)),
        heroAutoMoveAdUnlockCount: Math.min(10, nonNegativeInteger(data.heroAutoMoveAdUnlockCount, 0))
    }),
    // v11 → v12：骷髅王（宿命加冕系统）跨局阶数与讨伐里程碑
    11: (data) => ({
        ...data,
        skeletonKingTier: Math.max(1, nonNegativeInteger(data.skeletonKingTier, 1)),
        skeletonKingMaxTier: nonNegativeInteger(data.skeletonKingMaxTier, 0),
        skeletonKingMilestonesClaimed: Array.isArray(data.skeletonKingMilestonesClaimed)
            ? data.skeletonKingMilestonesClaimed
            : [],
        dailyKingAttempts: nonNegativeInteger(data.dailyKingAttempts, 0),
        dailyKingDate:
            typeof data.dailyKingDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data.dailyKingDate)
                ? data.dailyKingDate
                : undefined
    })
};

export function nonNegativeInteger(value: unknown, fallback: number): number {
    if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
    return Math.max(0, Math.floor(value));
}

export function isSkillType(value: unknown): value is SkillType {
    return value === 'shotgunBlast' || value === 'arrowRain' || value === 'iceRing' ||
        value === 'kingHorn' || value === 'firewave' || value === 'inferno' || value === 'randomSummon';
}

export function parseSaveData(raw: string): Partial<SaveData> {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('存档内容不是有效对象。');
    }
    return parsed as Partial<SaveData>;
}

export function getPersistentSaveVersion(raw: string): number | null {
    try {
        const parsed = parseSaveData(raw);
        const version = parsed.version === undefined ? 1 : parsed.version;
        return typeof version === 'number' && Number.isInteger(version) && version >= 1 ? version : null;
    } catch {
        return null;
    }
}

export function loadSaveIntoTarget(
    saveKey: string,
    target: SaveData,
    isSkillUnlocked: (skill: SkillType) => boolean
): { preserveUnsupportedSave: boolean; needsWriteBack: boolean } {
    try {
        const raw = sys.localStorage.getItem(saveKey);
        let parsed: Partial<SaveData> | null = null;
        let recoveredFromBackup = false;

        if (raw) {
            try {
                parsed = parseSaveData(raw);
            } catch (e) {
                console.error('主存档解析失败，尝试读取备份。', e);
            }
        }

        if (!parsed) {
            const backupRaw = sys.localStorage.getItem(`${saveKey}-bak`);
            if (!backupRaw) return { preserveUnsupportedSave: false, needsWriteBack: false };
            try {
                parsed = parseSaveData(backupRaw);
                recoveredFromBackup = true;
            } catch (e) {
                console.error('读取营地存档备份失败，使用默认存档。', e);
                return { preserveUnsupportedSave: false, needsWriteBack: false };
            }
        }

        let version = parsed.version === undefined ? 1 : parsed.version;
        if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) {
            console.error('营地存档版本无效，使用默认存档。');
            return { preserveUnsupportedSave: false, needsWriteBack: false };
        }

        const needsMigration = parsed.version === undefined || version < SAVE_VERSION;
        if (version > SAVE_VERSION) {
            console.warn(`营地存档版本 ${version} 高于当前版本 ${SAVE_VERSION}，已拒绝加载和覆盖。`);
            return { preserveUnsupportedSave: true, needsWriteBack: false };
        }

        while (version < SAVE_VERSION) {
            const migrate = SAVE_MIGRATIONS[version];
            if (!migrate) {
                console.error(`缺少营地存档版本 ${version} 的迁移逻辑，使用默认存档。`);
                return { preserveUnsupportedSave: false, needsWriteBack: false };
            }
            parsed = migrate(parsed);
            version++;
            parsed.version = version;
        }
        parsed.version = version;

        if (recoveredFromBackup) {
            try {
                sys.localStorage.setItem(saveKey, JSON.stringify(parsed));
                console.warn('主存档不可用，已从备份恢复。');
            } catch (e) {
                console.error('恢复营地存档备份失败。', e);
            }
        }

        target.version = version;
        target.gold = nonNegativeInteger(parsed.gold, 0);
        target.dailyAdGoldCount = Math.min(
            DAILY_AD_GOLD_LIMIT,
            nonNegativeInteger(parsed.dailyAdGoldCount, 0)
        );
        target.dailyAdGoldDate =
            typeof parsed.dailyAdGoldDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.dailyAdGoldDate)
                ? parsed.dailyAdGoldDate
                : undefined;
        target.maxCompletedStage = Math.min(30, nonNegativeInteger(parsed.maxCompletedStage, 0));
        target.selectedStage = Math.max(1, Math.min(30, nonNegativeInteger(parsed.selectedStage, 1)));
        target.highestEndlessWave = nonNegativeInteger(parsed.highestEndlessWave, 0);
        const legacySound = parsed.soundEnabled !== false;
        target.bgmEnabled = parsed.bgmEnabled !== undefined ? parsed.bgmEnabled !== false : legacySound;
        target.sfxEnabled = parsed.sfxEnabled !== undefined ? parsed.sfxEnabled !== false : legacySound;
        target.soundEnabled = target.bgmEnabled || target.sfxEnabled;
        target.reduceScreenShakeAndFlash = parsed.reduceScreenShakeAndFlash === true;
        target.signInDays = Math.min(7, nonNegativeInteger(parsed.signInDays, 0));
        target.lastSignInDate =
            typeof parsed.lastSignInDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.lastSignInDate)
                ? parsed.lastSignInDate
                : undefined;
        target.dailyTaskDate =
            typeof parsed.dailyTaskDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.dailyTaskDate)
                ? parsed.dailyTaskDate
                : undefined;
        target.dailyKills = Math.min(DAILY_TASKS[0].target, nonNegativeInteger(parsed.dailyKills, 0));
        target.dailyClears = Math.min(DAILY_TASKS[1].target, nonNegativeInteger(parsed.dailyClears, 0));
        target.dailyUpgrades = Math.min(DAILY_TASKS[2].target, nonNegativeInteger(parsed.dailyUpgrades, 0));
        const claimedTasks = Array.isArray(parsed.dailyClaimed) ? parsed.dailyClaimed : [];
        target.dailyClaimed = DAILY_TASKS.map((_, index) => claimedTasks[index] === true);
        target.bladeUnlocked = parsed.bladeUnlocked === true;
        target.hammerUnlocked = parsed.hammerUnlocked === true;
        target.equippedWeapon =
            parsed.equippedWeapon === 'hammer' && target.hammerUnlocked
                ? 'hammer'
                : parsed.equippedWeapon === 'blade' && target.bladeUnlocked
                    ? 'blade'
                    : 'shotgun';
        const heroId = parsed.equippedHero;
        const validHeroes: HeroId[] = ['knight', 'paladin', 'ranger', 'warlord', 'mage'];
        const rawUnlocked = Array.isArray(parsed.unlockedHeroes) ? parsed.unlockedHeroes : [];
        const unlockedSet = new Set<HeroId>(['knight']);
        for (const h of rawUnlocked) {
            if (validHeroes.includes(h as HeroId)) unlockedSet.add(h as HeroId);
        }
        target.unlockedHeroes = Array.from(unlockedSet);
        target.equippedHero = validHeroes.includes(heroId as HeroId) && unlockedSet.has(heroId as HeroId)
            ? (heroId as HeroId)
            : 'knight';
        const rawShards = parsed.heroShards && typeof parsed.heroShards === 'object' && !Array.isArray(parsed.heroShards)
            ? parsed.heroShards as Record<string, unknown>
            : {};
        target.heroShards = {
            warlord: nonNegativeInteger(rawShards.warlord, 0)
        };
        target.totalAdsWatched = nonNegativeInteger(parsed.totalAdsWatched, 0);
        target.gameSpeedAdUnlockCount = Math.min(10, nonNegativeInteger(parsed.gameSpeedAdUnlockCount, 0));
        target.heroAutoMoveAdUnlockCount = Math.min(10, nonNegativeInteger(parsed.heroAutoMoveAdUnlockCount, 0));
        const skin = parsed.equippedHeroSkin;
        target.equippedHeroSkin = (skin === 'paladin' || skin === 'shadow' || skin === 'inferno') ? skin : 'classic';
        target.healthLevel = Math.min(10, nonNegativeInteger(parsed.healthLevel, 0));
        target.attackLevel = Math.min(10, nonNegativeInteger(parsed.attackLevel, 0));
        target.weaponLevel = Math.min(10, nonNegativeInteger(parsed.weaponLevel, 0));
        target.skillPowerLevel = Math.min(10, nonNegativeInteger(parsed.skillPowerLevel, 0));
        target.legionLevel = Math.min(10, nonNegativeInteger(parsed.legionLevel, 0));
        target.fortressLevel = Math.min(10, nonNegativeInteger(parsed.fortressLevel, 0));
        target.lastSidebarRewardDate =
            typeof parsed.lastSidebarRewardDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.lastSidebarRewardDate)
                ? parsed.lastSidebarRewardDate
                : undefined;
        const slots = Array.isArray(parsed.skillLoadout) ? parsed.skillLoadout : [];
        const firstSkill = slots[0];
        const secondSkill = slots[1];
        target.skillLoadout = [
            isSkillType(firstSkill) && isSkillUnlocked(firstSkill) ? firstSkill : 'shotgunBlast',
            isSkillType(secondSkill) && isSkillUnlocked(secondSkill) && secondSkill !== firstSkill ? secondSkill : null
        ];
        target.totalKills = nonNegativeInteger(parsed.totalKills, 0);
        target.totalClears = nonNegativeInteger(parsed.totalClears, 0);
        target.totalSummons = nonNegativeInteger(parsed.totalSummons, 0);
        target.perfectClears = nonNegativeInteger(parsed.perfectClears, 0);
        target.dailyChallengeDate =
            typeof parsed.dailyChallengeDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.dailyChallengeDate)
                ? parsed.dailyChallengeDate
                : undefined;
        target.dailyChallengeCleared = parsed.dailyChallengeCleared === true;
        target.dailyChallengeClears = nonNegativeInteger(parsed.dailyChallengeClears, 0);
        target.dailyChallengeWeekKey =
            typeof parsed.dailyChallengeWeekKey === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.dailyChallengeWeekKey)
                ? parsed.dailyChallengeWeekKey
                : undefined;
        target.dailyChallengeWeekCount = Math.min(7, nonNegativeInteger(parsed.dailyChallengeWeekCount, 0));
        target.dailyChallengeWeekChests = Array.isArray(parsed.dailyChallengeWeekChests)
            ? Array.from(new Set(
                parsed.dailyChallengeWeekChests.filter(
                    (item): item is number => typeof item === 'number' && Number.isInteger(item) && item > 0
                )
            ))
            : [];
        target.dailyChallengeBestGatePct =
            typeof parsed.dailyChallengeBestGatePct === 'number' && Number.isFinite(parsed.dailyChallengeBestGatePct)
                ? Math.max(0, Math.min(100, Math.round(parsed.dailyChallengeBestGatePct)))
                : undefined;
        target.dailyChallengeBestDate =
            typeof parsed.dailyChallengeBestDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.dailyChallengeBestDate)
                ? parsed.dailyChallengeBestDate
                : undefined;
        target.honorPoints = nonNegativeInteger(parsed.honorPoints, 0);
        target.totalResonances = nonNegativeInteger(parsed.totalResonances, 0);
        target.totalBossKills = nonNegativeInteger(parsed.totalBossKills, 0);
        target.stamina = Math.min(STAMINA_MAX, nonNegativeInteger(parsed.stamina, STAMINA_MAX));
        target.staminaUpdatedAt =
            typeof parsed.staminaUpdatedAt === 'number' && Number.isFinite(parsed.staminaUpdatedAt) && parsed.staminaUpdatedAt > 0
                ? Math.floor(parsed.staminaUpdatedAt)
                : Date.now();
        target.dailyAdStaminaDate =
            typeof parsed.dailyAdStaminaDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.dailyAdStaminaDate)
                ? parsed.dailyAdStaminaDate
                : undefined;
        target.dailyAdStaminaCount = Math.min(STAMINA_AD_LIMIT, nonNegativeInteger(parsed.dailyAdStaminaCount, 0));
        target.staminaPotions = nonNegativeInteger(parsed.staminaPotions, 1);
        target.doubleSilverTickets = nonNegativeInteger(parsed.doubleSilverTickets, 1);
        target.freeRerollTickets = nonNegativeInteger(parsed.freeRerollTickets, 1);
        target.achievementClaimed = Array.isArray(parsed.achievementClaimed)
            ? parsed.achievementClaimed.filter((item): item is string => typeof item === 'string')
            : [];
        target.tutorialDone = parsed.tutorialDone === true || target.maxCompletedStage > 0;
        const starsRecord: Record<number, number> = {};
        if (parsed.stageStars && typeof parsed.stageStars === 'object' && !Array.isArray(parsed.stageStars)) {
            const rawStars = parsed.stageStars as Record<string, unknown>;
            for (const key of Object.keys(rawStars)) {
                const val = rawStars[key];
                const stageNum = Number(key);
                if (Number.isInteger(stageNum) && stageNum >= 1 && stageNum <= 30 && typeof val === 'number') {
                    starsRecord[stageNum] = Math.max(1, Math.min(3, Math.floor(val)));
                }
            }
        }
        // 老存档或缺失条目：已通关关卡至少保底 1 星，保证星级宝箱进度不倒退
        for (let s = 1; s <= target.maxCompletedStage; s++) {
            if (starsRecord[s] === undefined) starsRecord[s] = 1;
        }
        target.stageStars = starsRecord;
        target.starChestsClaimed = Array.isArray(parsed.starChestsClaimed)
            ? Array.from(new Set(
                parsed.starChestsClaimed.filter((item): item is number => typeof item === 'number' && Number.isInteger(item))
            ))
            : [];
        const enemyKillsRecord: Partial<Record<EnemyType, number>> = {};
        if (parsed.enemyKills && typeof parsed.enemyKills === 'object' && !Array.isArray(parsed.enemyKills)) {
            for (const type of ENEMY_TYPES) {
                enemyKillsRecord[type] = nonNegativeInteger((parsed.enemyKills as Record<string, unknown>)[type], 0);
            }
        }
        target.enemyKills = enemyKillsRecord;
        const enemyMilestoneRecord: Partial<Record<EnemyType, number[]>> = {};
        if (
            parsed.enemyMilestoneClaimed &&
            typeof parsed.enemyMilestoneClaimed === 'object' &&
            !Array.isArray(parsed.enemyMilestoneClaimed)
        ) {
            for (const type of ENEMY_TYPES) {
                const rawArr = (parsed.enemyMilestoneClaimed as Record<string, unknown>)[type];
                if (Array.isArray(rawArr)) {
                    enemyMilestoneRecord[type] = rawArr.filter(
                        (item): item is number => typeof item === 'number' && Number.isInteger(item) && item > 0
                    );
                }
            }
        }
        target.enemyMilestoneClaimed = enemyMilestoneRecord;
        const endlessHistory: { wave: number; date: string; weapon: 'shotgun' | 'blade' | 'hammer' }[] = [];
        if (Array.isArray(parsed.endlessRankHistory)) {
            for (const entry of parsed.endlessRankHistory) {
                if (
                    entry &&
                    typeof entry === 'object' &&
                    typeof entry.wave === 'number' &&
                    Number.isInteger(entry.wave) &&
                    entry.wave > 0 &&
                    typeof entry.date === 'string'
                ) {
                    endlessHistory.push({
                        wave: entry.wave,
                        date: entry.date.slice(0, 16),
                        weapon: entry.weapon === 'hammer' ? 'hammer' : (entry.weapon === 'blade' ? 'blade' : 'shotgun')
                    });
                }
            }
        }
        target.endlessRankHistory = endlessHistory.slice(0, 10);
        target.skeletonKingTier = Math.max(1, nonNegativeInteger(parsed.skeletonKingTier, 1));
        target.skeletonKingMaxTier = nonNegativeInteger(parsed.skeletonKingMaxTier, 0);
        target.skeletonKingMilestonesClaimed = Array.isArray(parsed.skeletonKingMilestonesClaimed)
            ? Array.from(new Set(
                parsed.skeletonKingMilestonesClaimed.filter(
                    (item): item is number => typeof item === 'number' && Number.isInteger(item) && item > 0
                )
            ))
            : [];
        target.dailyKingAttempts = nonNegativeInteger(parsed.dailyKingAttempts, 0);
        target.dailyKingDate =
            typeof parsed.dailyKingDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.dailyKingDate)
                ? parsed.dailyKingDate
                : undefined;

        return { preserveUnsupportedSave: false, needsWriteBack: needsMigration };
    } catch (e) {
        console.error('读取营地存档失败，使用默认存档。', e);
        return { preserveUnsupportedSave: false, needsWriteBack: false };
    }
}

export function writeSaveToStorage(
    saveKey: string,
    save: SaveData,
    preserveUnsupportedSave: boolean
): boolean {
    try {
        if (preserveUnsupportedSave) return preserveUnsupportedSave;

        const currentRaw = sys.localStorage.getItem(saveKey);
        if (currentRaw) {
            const currentVersion = getPersistentSaveVersion(currentRaw);
            if (currentVersion !== null && currentVersion > SAVE_VERSION) {
                console.warn(`营地存档版本 ${currentVersion} 高于当前版本 ${SAVE_VERSION}，已拒绝覆盖。`);
                return true;
            }
            if (currentVersion !== null) {
                sys.localStorage.setItem(`${saveKey}-bak`, currentRaw);
            }
        }

        save.version = SAVE_VERSION;
        sys.localStorage.setItem(saveKey, JSON.stringify(save));
        return false;
    } catch (e) {
        console.error('保存营地进度失败。', e);
        return preserveUnsupportedSave;
    }
}
