import { DAILY_CHALLENGE_WAVES, ENEMY_CONFIG } from './config';
import type { EndlessAffixType, EnemyType, SkeletonKingEvolution } from './types';

export function getSkeletonKingEvolution(tier: number): SkeletonKingEvolution {
    const n = Math.max(1, Math.floor(tier));
    const k = n - 1;
    const rawDr = 0.35 + 0.04 * k;
    const overflowLayers = Math.max(0, Math.round((rawDr - 0.65) / 0.04));
    const titles = [
        '初醒·骸骨之主',
        '二阶·冥界督军',
        '三阶·灭城暴君',
        '四阶·不朽君王',
        '五阶·深渊终焉'
    ];
    return {
        tier: n,
        title: n <= 5 ? titles[n - 1] : `∞阶·无限加冕 Lv.${n}`,
        hpMult: 1 + 0.42 * k + 0.08 * k * k,
        atkMult: 1 + 0.20 * k,
        drBonus: Math.min(0.30, 0.04 * k),
        extraShieldPct: overflowLayers * 0.05,
        cdMult: Math.max(0.55, Math.pow(0.93, k)),
        speedBonus: Math.min(24, 2.0 * k),
        scaleBonus: Math.min(0.45, 0.05 * k),
        rewardMult: 1 + 0.35 * k,
        skillPhase: Math.min(5, n),
        extraAffixesCount: Math.max(0, n - 5)
    };
}

export interface WaveScaleParams {
    currentStage: number;
    wave: number;
    endlessMode: boolean;
    dailyChallengeMode: boolean;
}

export interface EnemyScaleInput extends WaveScaleParams {
    type: EnemyType;
    elite: boolean;
    boss: boolean;
    skeletonKingTier?: number;
    hasAffix: (affix: EndlessAffixType) => boolean;
    earlyStageSilverBonus: number;
    earlyStageEliteSilverBonus: number;
}

export interface EnemyScaledStats {
    hp: number;
    speed: number;
    reward: number;
    goldReward: number;
    gateDamage: number;
    attackDamage: number;
    attackCooldown: number;
    damageReduction: number;
}

export function getWavesPerStage(currentStage: number, dailyChallengeMode: boolean): number {
    if (dailyChallengeMode) return DAILY_CHALLENGE_WAVES;
    return 3 + Math.floor((currentStage - 1) / 5);
}

export function getEliteChanceForWave(currentStage: number, wave: number, endlessMode: boolean): number {
    // 从第 6 关起平滑递增波次精英加成，避免第 8 关出现阶梯突增
    const stageWaveBonusRate = Math.min(0.05, Math.max(0, currentStage - 5) * 0.008);
    const waveBonus = endlessMode
        ? wave * 0.004
        : Math.max(0, wave - 2) * stageWaveBonusRate;
    return Math.min(0.62, 0.1 + currentStage * 0.012 + waveBonus);
}

export function getWaveClearSilverReward(currentStage: number, wave: number, endlessMode: boolean): number {
    if (endlessMode || currentStage < 8) return 0;
    return Math.min(
        7,
        2 + Math.floor((currentStage - 8) / 8) + Math.max(0, wave - 3)
    );
}

export function isBossWave(
    currentStage: number,
    wave: number,
    endlessMode: boolean,
    dailyChallengeMode: boolean
): boolean {
    if (endlessMode) return wave % 5 === 0;
    if (dailyChallengeMode) return wave === DAILY_CHALLENGE_WAVES;
    const isFinalWave = wave === getWavesPerStage(currentStage, false);
    if (!isFinalWave) return false;
    // 第 3 关加入教学型先锋首领 Boss，前移前 3 分钟高潮战体验；之后每 5 关出现守关大 Boss
    return currentStage === 3 || currentStage % 5 === 0;
}

export function getWaveSpawnTotal(
    currentStage: number,
    wave: number,
    endlessMode: boolean,
    dailyChallengeMode: boolean
): number {
    if (endlessMode) {
        return 4 + Math.floor(wave * 0.75) + Math.floor(currentStage / 5);
    }
    if (dailyChallengeMode) {
        return 5 + Math.floor(currentStage / 4) + wave;
    }
    return 4 + Math.floor(currentStage / 4) + wave;
}

export function getEnemySpawnInterval(currentStage: number, wave: number): number {
    return Math.max(0.26, 1.05 - currentStage * 0.012 - wave * 0.008);
}

export function computeEnemyScaledStats(input: EnemyScaleInput): EnemyScaledStats {
    const config = ENEMY_CONFIG[input.type];
    // 统一平滑增长曲线，移除第 8 关突变阶梯，中后期依然保留渐进挑战压力
    const stageHpGrowth = 0.062;
    const stageScale = 1 + Math.max(0, input.currentStage - 1) * stageHpGrowth;
    const campaignWaveStep = 0.045 + Math.min(0.08, Math.max(0, input.currentStage - 5) * 0.008);
    const waveScale = 1 + Math.max(0, input.wave - 1) * (input.endlessMode ? 0.075 : campaignWaveStep);
    const difficultyScale = 1 + (input.currentStage - 1) * 0.025 + (input.endlessMode ? input.wave * 0.01 : 0);

    const isIntroBoss = input.boss && !input.endlessMode && !input.dailyChallengeMode && input.currentStage === 3;
    const isSkeletonKing = input.type === 'skeletonKing';
    const kingEvo = isSkeletonKing ? getSkeletonKingEvolution(input.skeletonKingTier ?? 1) : null;
    const hpAffixMult = input.hasAffix('arcaneSurge') ? 1.25 : 1;
    // The stage 3 tutorial boss should be beatable with the starter roster;
    // later bosses stay durable without turning into a long damage check.
    const bossHpMult = isIntroBoss ? 2.0 : 2.9;
    // 前 4 关保持平滑入门体验；第 5 关起陡增压力，鼓励玩家刷关攒金币养成或靠第 5 关解锁的「灵魂随机召唤」破关
    const postIntroWallMult = !input.endlessMode && !input.dailyChallengeMode && input.currentStage >= 5 ? 1.45 : 1;
    const postIntroAtkMult = !input.endlessMode && !input.dailyChallengeMode && input.currentStage >= 5 ? 1.3 : 1;
    const hp = config.hp * stageScale * waveScale * postIntroWallMult * (input.boss ? bossHpMult : input.elite ? 2.8 : 1) * hpAffixMult * (kingEvo ? kingEvo.hpMult : 1);

    const frenzy = input.hasAffix('frenzyEnemies');
    const speedAffixMult = frenzy ? 1.2 : 1;
    const silverAffixMult = frenzy ? 1.25 : 1;

    const isEarlyStage = !input.endlessMode && !input.dailyChallengeMode && input.currentStage <= 3;
    const baseReward = input.boss
        ? config.silverReward * 2
        : input.elite
            ? Math.ceil(config.silverReward * 1.6) + (isEarlyStage ? input.earlyStageEliteSilverBonus : 0)
            : config.silverReward + (isEarlyStage ? input.earlyStageSilverBonus : 0);

    const speed = Math.min(
        115,
        (config.speed + (kingEvo ? kingEvo.speedBonus : 0))
            * (1 + (input.currentStage - 1) * 0.008 + (input.endlessMode ? input.wave * 0.006 : 0))
            * (input.boss ? 0.9 : input.elite ? 0.82 : 1)
            * speedAffixMult
    );

    const goldReward = Math.round(
        (input.boss
            ? config.goldReward * 3 + input.currentStage * 2
            : input.elite
                ? config.goldReward * 2
                : config.goldReward)
        * (kingEvo ? kingEvo.rewardMult : 1)
    );

    const bossGateDmgMult = isIntroBoss ? 1.4 : 1.9;
    const bossAtkDmgMult = isIntroBoss ? 1.35 : 1.8;
    const gateDamage = Math.ceil(config.gateDamage * (input.boss ? bossGateDmgMult : input.elite ? 1.35 : 1) * difficultyScale * postIntroAtkMult * (kingEvo ? kingEvo.atkMult : 1));
    const attackDamage = Math.ceil(config.attackDamage * (input.boss ? bossAtkDmgMult : input.elite ? 1.35 : 1) * difficultyScale * postIntroAtkMult * (kingEvo ? kingEvo.atkMult : 1));
    const attackCooldown = config.attackCooldown
        * (input.boss ? 0.78 : input.elite ? 0.9 : 1)
        * (frenzy ? 0.83 : 1)
        * (kingEvo ? kingEvo.cdMult : 1);
    const maxDr = isSkeletonKing ? 0.65 : 0.75;
    const damageReduction = Math.min(
        maxDr,
        config.damageReduction + (kingEvo ? kingEvo.drBonus : 0) + (input.hasAffix('armoredHorde') ? 0.2 : 0)
    );

    return {
        hp,
        speed,
        reward: Math.ceil(baseReward * silverAffixMult * 0.5),
        goldReward,
        gateDamage,
        attackDamage,
        attackCooldown,
        damageReduction
    };
}
