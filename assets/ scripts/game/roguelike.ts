import { Color, Graphics, Label, Node, SpriteFrame, UITransform } from 'cc';
import {
    ROGUELIKE_RESONANCES,
    ROGUELIKE_UPGRADE_POOL,
    THEME,
    TRANSFORMATIVE_ROGUELIKE_UPGRADES
} from './config';
import type {
    ModalType,
    RoguelikeResonanceConfig,
    RoguelikeResonanceId,
    RoguelikeUpgradeType,
    UIButtonHandle,
    WeaponType
} from './types';
import type { ModalHost } from './ui_modals';

export interface RoguelikeUpgradeModalContext {
    host: ModalHost;
    gameRoot: Node | null;
    weapon: WeaponType;
    currentStage: number;
    endlessMode: boolean;
    dailyChallengeMode: boolean;
    roguelikeRerollUsed: boolean;
    btnPrimaryGoldSprite: SpriteFrame | null;
    stacks: Record<RoguelikeUpgradeType, number>;
    isArcherUnlocked: () => boolean;
    onChooseUpgrade: (upgrade: RoguelikeUpgradeType) => void;
    onUseFreeReroll: () => void;
    onWatchAdReroll: () => void;
    pushModal: (type: ModalType, overlay: Node) => void;
}

export interface RoguelikeOverviewModalContext {
    host: ModalHost;
    gameRoot: Node | null;
    isGameOver: boolean;
    weapon: WeaponType;
    stacks: Record<RoguelikeUpgradeType, number>;
    pushModal: (type: ModalType, overlay: Node) => void;
}

const HEX_TIERS = ['I', 'II', 'III', 'IV', 'V'] as const;
const MAX_HEX_TIER = 5;

export function getRoguelikeUpgradeTitle(upgrade: RoguelikeUpgradeType, weapon: WeaponType, tier?: number): string {
    const base = (() => {
        if (upgrade === 'heroPower') {
            if (weapon === 'shotgun') return '散弹扩充';
            if (weapon === 'hammer') return '雷霆增幅';
            return '刀波增幅';
        }
        if (upgrade === 'barracksDiscount') return '兵营减费';
        if (upgrade === 'soldierFrenzy') return '全军狂热';
        if (upgrade === 'gateFortitude') return '坚固城门';
        if (upgrade === 'archerVolley') return '弓手齐射';
        if (upgrade === 'infantryThorns') return '铁盾反伤';
        if (upgrade === 'heroRapidFire') return '连射秘术';
        if (upgrade === 'ricochetShot') return '弹射弹幕';
        if (upgrade === 'gateThorns') return '荆棘城墙';
        if (upgrade === 'skillEcho') return '奥术回响';
        if (upgrade === 'executeCrit') return '暴击处决';
        return '技能精通';
    })();
    if (tier !== undefined && tier >= 1) {
        return `${base} ${HEX_TIERS[Math.min(MAX_HEX_TIER, tier) - 1]}`;
    }
    return base;
}

export function getRoguelikeUpgradeDescription(upgrade: RoguelikeUpgradeType, weapon: WeaponType, tier = 1): string {
    const t = Math.max(1, Math.min(MAX_HEX_TIER, tier));
    if (upgrade === 'heroPower') {
        const pct = t * 10;
        if (weapon === 'shotgun') {
            return `英雄普攻伤害 +${pct}%；散弹额外发射 ${Math.min(6, t + 1)} 颗弹片。`;
        }
        if (weapon === 'hammer') {
            return `英雄普攻伤害 +${pct}%；战锤震荡与落雷范围 +${pct}%。`;
        }
        return `英雄普攻伤害 +${pct}%；大刀攻击范围 +${pct}%。`;
    }
    if (upgrade === 'barracksDiscount') return `所有士兵召唤消耗 -${Math.min(6, t + 1)} 银，最低不低于 5 银。`;
    if (upgrade === 'soldierFrenzy') return `我方所有士兵攻击冷却缩短 ${Math.min(48, 10 + t * 8)}%。`;
    if (upgrade === 'gateFortitude') return `城门立即回复 ${20 + t * 10} 点耐久；英雄最大生命 +35（累计 +${t * 35}）。`;
    if (upgrade === 'archerVolley') return `弓箭兵每次射击齐射 ${Math.min(5, 2 + Math.ceil(t / 2))} 支箭，扇形覆盖！`;
    if (upgrade === 'infantryThorns') return `步兵重盾减伤 ${Math.min(45, 12 + t * 6)}%，反弹 ${25 + t * 12}% 近战伤害。`;
    if (upgrade === 'heroRapidFire') return `英雄普攻有 ${Math.min(65, 15 + t * 10)}% 概率触发极速连发。`;
    if (upgrade === 'ricochetShot') return `我方远程子弹/箭矢命中后弹射 ${t} 次（${55 + t * 5}% 伤害）。`;
    if (upgrade === 'gateThorns') return `城门受击反弹 ${35 + t * 20}% 伤害并击退；全军反伤 +${t * 10}%。`;
    if (upgrade === 'skillEcho') return `技能冷却额外 -${Math.min(35, 8 + t * 5)}%；释放回城门 ${6 + t * 4} 耐久并免费召兵。`;
    if (upgrade === 'executeCrit') return `暴击率 +${t * 8}%（${(1.4 + t * 0.1).toFixed(1)}x 伤害），斩杀生命低于 ${10 + t * 3}% 的非 Boss。`;
    return `主动技能冷却缩短 ${Math.min(45, 10 + t * 7)}%，技能伤害 +${t * 12}%。`;
}

export function hasRoguelikeResonance(
    stacks: Record<RoguelikeUpgradeType, number>,
    id: RoguelikeResonanceId
): boolean {
    const res = ROGUELIKE_RESONANCES.find((item) => item.id === id);
    if (!res) return false;
    return stacks[res.requires[0]] > 0 && stacks[res.requires[1]] > 0;
}

export function findActivableResonance(
    stacks: Record<RoguelikeUpgradeType, number>,
    upgrade: RoguelikeUpgradeType
): RoguelikeResonanceConfig | null {
    for (const res of ROGUELIKE_RESONANCES) {
        if (hasRoguelikeResonance(stacks, res.id)) continue;
        const [a, b] = res.requires;
        if (upgrade === a && (stacks[b] || 0) > 0) return res;
        if (upgrade === b && (stacks[a] || 0) > 0) return res;
    }
    return null;
}

export function getTotalRoguelikeStacks(stacks: Record<RoguelikeUpgradeType, number>): number {
    let total = 0;
    for (const key of ROGUELIKE_UPGRADE_POOL) {
        total += stacks[key] || 0;
    }
    return total;
}

export function rollRoguelikeChoices(
    currentStage: number,
    endlessMode: boolean,
    dailyChallengeMode: boolean,
    archerUnlocked: boolean,
    stacks?: Record<RoguelikeUpgradeType, number>
): RoguelikeUpgradeType[] {
    const available = ROGUELIKE_UPGRADE_POOL.filter(
        (item) => (item !== 'archerVolley' || archerUnlocked) && (!stacks || (stacks[item] || 0) < MAX_HEX_TIER)
    );
    const choices: RoguelikeUpgradeType[] = [];
    while (choices.length < 3 && available.length > 0) {
        const index = Math.floor(Math.random() * available.length);
        choices.push(available.splice(index, 1)[0]);
    }
    const hasTransformative = choices.some((item) => TRANSFORMATIVE_ROGUELIKE_UPGRADES.has(item));
    if ((currentStage <= 3 || endlessMode || dailyChallengeMode) && !hasTransformative) {
        const transformativePool = available.filter((item) => TRANSFORMATIVE_ROGUELIKE_UPGRADES.has(item));
        if (transformativePool.length > 0) {
            choices[0] = transformativePool[Math.floor(Math.random() * transformativePool.length)];
        } else {
            choices[0] = archerUnlocked ? 'archerVolley' : 'heroRapidFire';
        }
    }

    // 已持有共鸣的一半时，保证三选一中出现另一半，避免构筑被纯随机长期卡住。
    if (stacks) {
        const incomplete = ROGUELIKE_RESONANCES.find((res) => {
            const [a, b] = res.requires;
            return Boolean(stacks[a]) !== Boolean(stacks[b]);
        });
        if (incomplete) {
            const [a, b] = incomplete.requires;
            const missing = stacks[a] ? b : a;
            if (!choices.includes(missing)) {
                const replaceIndex = choices.findIndex((item) => !TRANSFORMATIVE_ROGUELIKE_UPGRADES.has(item));
                if (replaceIndex >= 0) choices[replaceIndex] = missing;
                else if (choices.length > 0) choices[choices.length - 1] = missing;
            }
        }
    }
    return choices;
}

export function openRoguelikeUpgradeModalView(ctx: RoguelikeUpgradeModalContext, isReroll = false) {
    const { host, gameRoot, stacks } = ctx;
    if (!gameRoot?.isValid) return;

    const overlay = host.createNode(gameRoot, 'RoguelikeUpgradeOverlay');
    overlay.addComponent(UITransform).setContentSize(720, 1280);
    const shade = overlay.addComponent(Graphics);
    shade.fillColor = new Color(8, 6, 5, 235);
    shade.rect(-360, -640, 720, 1280);
    shade.fill();

    const panel = host.createPanel(overlay, 'RoguelikeUpgradePanel', 0, 0, 644, 1020, true, true);
    const title = host.createLabel(panel, '战局强化（3 选 1）', 0, 442, 30, THEME.HIGHLIGHT_GOLD);
    title.node.getComponent(UITransform)!.setContentSize(580, 46);
    const pickedCount = getTotalRoguelikeStacks(stacks);
    const subtitleText = pickedCount > 0
        ? `选择一项本局强化 · 已构筑 ${pickedCount} 层`
        : '选择一项本局强化（含质变流派词条）';
    const subtitle = host.createLabel(panel, subtitleText, 0, 396, 17, THEME.TEXT_WARM_WHITE);
    subtitle.node.getComponent(UITransform)!.setContentSize(580, 32);

    const choices = rollRoguelikeChoices(
        ctx.currentStage,
        ctx.endlessMode,
        ctx.dailyChallengeMode,
        ctx.isArcherUnlocked(),
        stacks
    );

    const cardYs = [242, 48, -146];
    choices.forEach((upgrade, index) => {
        const isTransformative = TRANSFORMATIVE_ROGUELIKE_UPGRADES.has(upgrade);
        const currentStacks = stacks[upgrade];
        const activableRes = findActivableResonance(stacks, upgrade);
        const card = host.createStyledButton(
            panel,
            `RoguelikeUpgrade_${upgrade}`,
            0,
            cardYs[index],
            580,
            174,
            () => ctx.onChooseUpgrade(upgrade),
            activableRes ? activableRes.color : (isTransformative ? THEME.HIGHLIGHT_GOLD : THEME.GOLD_AMBER),
            84,
            'secondarySlate'
        );
        const hitGraphics = card.node.getComponent(Graphics) || card.node.addComponent(Graphics);
        hitGraphics.clear();
        hitGraphics.fillColor = new Color(255, 255, 255, 1);
        hitGraphics.roundRect(-290, -87, 580, 174, 10);
        hitGraphics.fill();
        if (activableRes) {
            hitGraphics.strokeColor = activableRes.color;
            hitGraphics.lineWidth = 3.5;
            hitGraphics.roundRect(-288, -85, 576, 170, 10);
            hitGraphics.stroke();
        }
        card.button.zoomScale = 0.94;

        const nextTier = Math.min(MAX_HEX_TIER, currentStacks + 1);
        const badgeText = activableRes
            ? `★ 升级激活共鸣【${activableRes.name}】`
            : currentStacks > 0
                ? `海克斯进阶 ${HEX_TIERS[Math.min(MAX_HEX_TIER, currentStacks) - 1]} → ${HEX_TIERS[nextTier - 1]}`
                : isTransformative
                    ? `质变海克斯 · ${HEX_TIERS[0]} 阶`
                    : `基础海克斯 · ${HEX_TIERS[0]} 阶`;
        const badgeLabel = host.createLabel(
            card.node,
            badgeText,
            0,
            62,
            activableRes ? 15 : 13,
            activableRes ? activableRes.color : (isTransformative ? THEME.GOLD_AMBER : THEME.TEXT_WARM_GRAY)
        );
        badgeLabel.isBold = Boolean(activableRes);
        badgeLabel.node.getComponent(UITransform)!.setContentSize(520, 24);
        badgeLabel.overflow = Label.Overflow.SHRINK;

        const cardTitle = host.createLabel(
            card.node,
            getRoguelikeUpgradeTitle(upgrade, ctx.weapon, nextTier),
            0,
            28,
            23,
            activableRes ? THEME.HIGHLIGHT_GOLD : (isTransformative ? THEME.HIGHLIGHT_GOLD : THEME.TEXT_WARM_WHITE)
        );
        cardTitle.node.getComponent(UITransform)!.setContentSize(520, 36);
        cardTitle.overflow = Label.Overflow.SHRINK;

        const descText = activableRes
            ? `${getRoguelikeUpgradeDescription(upgrade, ctx.weapon, nextTier)}\n共鸣效果：${activableRes.desc}`
            : getRoguelikeUpgradeDescription(upgrade, ctx.weapon, nextTier);
        const description = host.createLabel(
            card.node,
            descText,
            0,
            activableRes ? -34 : -30,
            activableRes ? 14 : 16,
            THEME.TEXT_WARM_WHITE
        );
        description.node.getComponent(UITransform)!.setContentSize(530, 82);
        description.enableWrapText = true;
        description.overflow = Label.Overflow.SHRINK;
    });

    const canFreeReroll = !ctx.roguelikeRerollUsed && !isReroll;
    const rerollBtn: UIButtonHandle = host.createStyledButton(
        panel,
        'RoguelikeRerollBtn',
        0,
        -384,
        340,
        84,
        () => {
            if (canFreeReroll) {
                ctx.onUseFreeReroll();
            } else {
                ctx.onWatchAdReroll();
            }
        },
        THEME.BORDER_GOLD,
        84,
        'primaryGold',
        ctx.btnPrimaryGoldSprite
    );
    host.createLabel(
        rerollBtn.node,
        canFreeReroll ? '换一批（本局免费 1 次）' : '换一批（看广告刷新）',
        0,
        0,
        17,
        THEME.TEXT_WARM_WHITE
    );

    host.setLayerRecursively(overlay);
    ctx.pushModal('roguelikeUpgrade', overlay);
}

export function openRoguelikeOverviewModalView(ctx: RoguelikeOverviewModalContext) {
    const { host, gameRoot, stacks } = ctx;
    if (!gameRoot || !gameRoot.isValid || ctx.isGameOver) return;

    const overlay = host.createNode(gameRoot, 'RoguelikeOverviewOverlay');
    overlay.addComponent(UITransform).setContentSize(720, 1280);
    const shade = overlay.addComponent(Graphics);
    shade.fillColor = new Color(8, 6, 5, 225);
    shade.rect(-360, -640, 720, 1280);
    shade.fill();
    ctx.pushModal('roguelikeOverview', overlay);

    const panel = host.createPanel(overlay, 'RoguelikeOverviewPanel', 0, 0, 644, 860, true, true);
    host.createLabel(panel, '本局词条与共鸣总览', 0, 382, 28, THEME.HIGHLIGHT_GOLD);
    const closeBtn = host.createStyledButton(panel, 'OverviewClose', 268, 382, 84, 52, () => host.closeModal(), THEME.ENEMY_RED);
    host.createLabel(closeBtn.node, '关闭', 0, 0, 16, THEME.TEXT_WARM_WHITE);

    const resHeader = host.createLabel(panel, '── 双词条流派共鸣 ──', 0, 330, 18, THEME.SILVER_BLUE);
    resHeader.isBold = true;

    ROGUELIKE_RESONANCES.forEach((res, idx) => {
        const active = hasRoguelikeResonance(stacks, res.id);
        const y = 266 - idx * 82;
        const card = host.createPanel(panel, `ResonanceCard_${res.id}`, 0, y, 588, 72, false, false);
        const title = host.createLabel(
            card,
            `${active ? '★ [已激活] ' : '○ [未激活] '}${res.name}（${res.requireLabel}）`,
            0,
            14,
            15,
            active ? res.color : THEME.TEXT_WARM_GRAY
        );
        title.node.getComponent(UITransform)!.setContentSize(560, 26);
        title.enableWrapText = false;
        title.overflow = Label.Overflow.SHRINK;
        const desc = host.createLabel(
            card,
            res.desc,
            0,
            -13,
            13,
            active ? THEME.TEXT_WARM_WHITE : THEME.DISABLED_GRAY
        );
        desc.node.getComponent(UITransform)!.setContentSize(560, 24);
        desc.enableWrapText = false;
        desc.overflow = Label.Overflow.SHRINK;
    });

    const stackHeader = host.createLabel(panel, '── 已选强化词条 ──', 0, 34, 18, THEME.GOLD_AMBER);
    stackHeader.isBold = true;

    const picked = ROGUELIKE_UPGRADE_POOL.filter((item) => stacks[item] > 0);
    if (picked.length === 0) {
        const empty = host.createLabel(
            panel,
            '本局暂未选择任何词条\n局内升级英雄时将触发 3 选 1 强化',
            0,
            -120,
            18,
            THEME.TEXT_WARM_GRAY
        );
        empty.lineHeight = 28;
    } else {
        picked.slice(0, 12).forEach((upgrade, idx) => {
            const col = idx % 2;
            const row = Math.floor(idx / 2);
            const x = col === 0 ? -148 : 148;
            const y = -18 - row * 58;
            const upgradeStacks = stacks[upgrade];
            const isTrans = TRANSFORMATIVE_ROGUELIKE_UPGRADES.has(upgrade);
            const itemCard = host.createPanel(panel, `PickedCard_${upgrade}`, x, y, 282, 52, false, false);
            const t = host.createLabel(
                itemCard,
                getRoguelikeUpgradeTitle(upgrade, ctx.weapon, upgradeStacks),
                0,
                10,
                14,
                isTrans ? THEME.HIGHLIGHT_GOLD : THEME.TEXT_WARM_WHITE
            );
            t.node.getComponent(UITransform)!.setContentSize(268, 22);
            t.enableWrapText = false;
            t.overflow = Label.Overflow.SHRINK;
            const d = host.createLabel(
                itemCard,
                getRoguelikeUpgradeDescription(upgrade, ctx.weapon, upgradeStacks),
                0,
                -10,
                11,
                THEME.TEXT_WARM_GRAY
            );
            d.node.getComponent(UITransform)!.setContentSize(268, 20);
            d.enableWrapText = false;
            d.overflow = Label.Overflow.SHRINK;
        });
    }

    const confirmBtn = host.createStyledButton(panel, 'OverviewConfirm', 0, -382, 260, 56, () => host.closeModal(), THEME.ALLY_GREEN);
    host.createLabel(confirmBtn.node, '返回战斗', 0, 0, 18, THEME.TEXT_WARM_WHITE);
    host.setLayerRecursively(overlay);
}
