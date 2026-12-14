import { sys } from 'cc';
import { DAILY_AD_GOLD_LIMIT, DAILY_TASKS } from './config';
import type { SaveData, SkillType } from './types';

export const SAVE_VERSION = 4;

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
    })
};

export function nonNegativeInteger(value: unknown, fallback: number): number {
    if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
    return Math.max(0, Math.floor(value));
}

export function isSkillType(value: unknown): value is SkillType {
    return value === 'shotgunBlast' || value === 'arrowRain' || value === 'iceRing' ||
        value === 'kingHorn' || value === 'firewave' || value === 'inferno';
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
        target.equippedWeapon = parsed.equippedWeapon === 'blade' && target.bladeUnlocked ? 'blade' : 'shotgun';
        target.healthLevel = Math.min(10, nonNegativeInteger(parsed.healthLevel, 0));
        target.attackLevel = Math.min(10, nonNegativeInteger(parsed.attackLevel, 0));
        target.weaponLevel = Math.min(10, nonNegativeInteger(parsed.weaponLevel, 0));
        target.skillPowerLevel = Math.min(10, nonNegativeInteger(parsed.skillPowerLevel, 0));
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
