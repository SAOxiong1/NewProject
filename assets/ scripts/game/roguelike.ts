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

export function getRoguelikeUpgradeTitle(upgrade: RoguelikeUpgradeType, weapon: WeaponType): string {
    if (upgrade === 'heroPower') {
        if (weapon === 'shotgun') return '散弹扩充';
        if (weapon === 'hammer') return '雷霆增幅';
        return '刀波增幅';
    }
    if (upgrade === 'barracksDiscount') return '兵营减费';
    if (upgrade === 'soldierFrenzy') return '全军狂热';
    if (upgrade === 'gateFortitude') return '坚固城门';
    if (upgrade === 'archerVolley') return '弓手齐射（质变）';
    if (upgrade === 'infantryThorns') return '铁盾反伤（质变）';
    if (upgrade === 'heroRapidFire') return '连射秘术（质变）';
    if (upgrade === 'ricochetShot') return '弹射弹幕（质变）';
    if (upgrade === 'gateThorns') return '荆棘城墙（质变）';
    if (upgrade === 'skillEcho') return '奥术回响（质变）';
    if (upgrade === 'executeCrit') return '处决暴击（质变）';
    return '技能精通';
}

export function getRoguelikeUpgradeDescription(upgrade: RoguelikeUpgradeType, weapon: WeaponType): string {
    if (upgrade === 'heroPower') {
        if (weapon === 'shotgun') {
            return '英雄普攻伤害 +20%；散弹额外发射 2 颗弹片。';
        }
        if (weapon === 'hammer') {
            return '英雄普攻伤害 +20%；战锤震荡与落雷范围 +20%。';
        }
        return '英雄普攻伤害 +20%；大刀攻击范围 +20%。';
    }
    if (upgrade === 'barracksDiscount') return '所有士兵召唤消耗 -2 银，最低不低于 5 银。';
    if (upgrade === 'soldierFrenzy') return '我方所有士兵攻击冷却缩短 18%。';
    if (upgrade === 'gateFortitude') return '城门立即回复 25 点耐久；英雄最大生命 +40。';
    if (upgrade === 'archerVolley') return '弓箭兵每次射击改为齐射 3 支箭，形成扇形火力覆盖！';
    if (upgrade === 'infantryThorns') return '步兵获得重盾减伤 20%，并反弹 45% 近战伤害！';
    if (upgrade === 'heroRapidFire') return '英雄普攻有 35%（每层+20%）概率触发极速连发！';
    if (upgrade === 'ricochetShot') return '我方远程子弹/箭矢命中后弹射附近敌人（每层+1次，72%伤害）。';
    if (upgrade === 'gateThorns') return '城门受击反弹 60%（每层+40%）伤害并击退；全军反伤 +25%。';
    if (upgrade === 'skillEcho') return '技能冷却额外 -15%；释放技能回城门 8 耐久并免费召 1 名基础兵。';
    if (upgrade === 'executeCrit') return '全军暴击率 +20%（1.8倍伤害），斩杀生命低于 30% 的非 Boss 敌人！';
    return '所有主动技能冷却缩短 18%，技能伤害 +20%。';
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
        (item) => item !== 'archerVolley' || archerUnlocked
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

        const badgeText = activableRes
            ? `★ 选此立刻激活共鸣【${activableRes.name}】`
            : isTransformative
                ? (currentStacks > 0 ? `质变流派 · 已选x${currentStacks}` : '质变流派')
                : (currentStacks > 0 ? `基础强化 · 已选x${currentStacks}` : '基础强化');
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
            getRoguelikeUpgradeTitle(upgrade, ctx.weapon),
            0,
            28,
            23,
            activableRes ? THEME.HIGHLIGHT_GOLD : (isTransformative ? THEME.HIGHLIGHT_GOLD : THEME.TEXT_WARM_WHITE)
        );
        cardTitle.node.getComponent(UITransform)!.setContentSize(520, 36);
        cardTitle.overflow = Label.Overflow.SHRINK;

        const descText = activableRes
            ? `${getRoguelikeUpgradeDescription(upgrade, ctx.weapon)}\n共鸣效果：${activableRes.desc}`
            : getRoguelikeUpgradeDescription(upgrade, ctx.weapon);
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
                `${getRoguelikeUpgradeTitle(upgrade, ctx.weapon)} ×${upgradeStacks}`,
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
                getRoguelikeUpgradeDescription(upgrade, ctx.weapon),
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
