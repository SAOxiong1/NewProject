import { Color, Graphics, Label, Node, SpriteFrame, UITransform } from 'cc';
import {
    DAILY_BONUS_AFFIXES,
    DAILY_CHALLENGE_HONOR_REWARD,
    DAILY_CHALLENGE_REWARD_GOLD,
    DAILY_CHALLENGE_THREE_STAR_BONUS,
    DAILY_CHALLENGE_UNLOCK_STAGE,
    DAILY_TASKS,
    DAILY_WEEK_CHESTS,
    ENDLESS_AFFIXES,
    ENDLESS_UNLOCK_STAGE,
    HERO_ROSTER,
    HERO_SKINS,
    SIGN_IN_ITEMS,
    SIGN_IN_REWARDS,
    STAGE_STAR_CHESTS,
    THEME
} from './config';
import type {
    ButtonState,
    DailyBonusAffixType,
    EndlessAffixType,
    HeroConfig,
    HeroId,
    HeroSkinId,
    ModalType,
    SaveData,
    SkillType,
    UIButtonHandle,
    UIButtonVariant,
    WeaponType
} from './types';

export interface ModalHost {
    gameRoot: Node | null;
    createNode: (parent: Node, name: string, x?: number, y?: number) => Node;
    createPanel: (
        parent: Node,
        name: string,
        x: number,
        y: number,
        width: number,
        height: number,
        primary?: boolean,
        epicBorder?: boolean,
        customSprite?: SpriteFrame | null
    ) => Node;
    createStyledButton: (
        parent: Node,
        name: string,
        x: number,
        y: number,
        width: number,
        height: number,
        onClick: () => void,
        accentColor?: Color,
        minWidth?: number,
        variant?: UIButtonVariant,
        customSprite?: SpriteFrame | null,
        autoSpriteKey?: 'btn_battle_card' | 'btn_square_icon'
    ) => UIButtonHandle;
    createLabel: (
        parent: Node,
        text: string,
        x: number,
        y: number,
        fontSize: number,
        color?: Color,
        outlineWidth?: number
    ) => Label;
    setButtonState: (handle: UIButtonHandle | null | undefined, state: ButtonState) => void;
    pushModal: (type: ModalType, node: Node) => void;
    closeModal: () => void;
    setLayerRecursively: (node: Node) => void;
}

export interface SignInModalContext {
    host: ModalHost;
    save: SaveData;
    getLocalDateString: () => string;
    onClaimSignIn: () => void;
}

export interface DailyTasksModalContext {
    host: ModalHost;
    save: SaveData;
    getLocalDateString: () => string;
    getDailyTaskProgress: (index: number) => number;
    resetDailyTasksIfNeeded: () => boolean;
    savePersistentData: () => void;
    onClaimDailyTask: (index: number) => void;
}

export interface StageSelectModalContext {
    host: ModalHost;
    save: SaveData;
    stagePage: number;
    setStagePage: (page: number) => void;
    currentStage: number;
    endlessMode: boolean;
    dailyChallengeClearedToday: boolean;
    stageNames: readonly string[];
    onStartCampaign: (stage: number) => void;
    onStartEndless: () => void;
    onStartDailyChallenge: () => void;
    onClaimStarChest: (starsTarget: number) => void;
}

export interface DailyChallengeModalContext {
    host: ModalHost;
    save: SaveData;
    dateKey: string;
    weekKey: string;
    baseAffix: EndlessAffixType;
    bonusAffix: DailyBonusAffixType;
    clearedToday: boolean;
    equippedWeapon: WeaponType;
    skillLoadout: [SkillType | null, SkillType | null];
    skillNames: Record<SkillType, string>;
    onStartChallenge: () => void;
    onOpenCamp: () => void;
    onClaimWeekChest: (days: number) => void;
}

export interface HeroSkinsModalContext {
    host: ModalHost;
    save: SaveData;
    activeTab?: 'heroes' | 'skins';
    isSkinUnlocked: (id: HeroSkinId) => boolean;
    onSelectSkin: (id: HeroSkinId) => void;
    isHeroUnlocked?: (id: HeroId) => boolean;
    onUnlockOrEquipHero?: (id: HeroId) => void;
    onSwitchTab?: (tab: 'heroes' | 'skins') => void;
}

export function createModalOverlay(host: ModalHost, name: string, modalType: ModalType, alpha = 230): Node | null {
    if (!host.gameRoot?.isValid) return null;
    const overlay = host.createNode(host.gameRoot, name);
    overlay.addComponent(UITransform).setContentSize(720, 1280);
    const shade = overlay.addComponent(Graphics);
    shade.fillColor = new Color(8, 6, 5, alpha);
    shade.rect(-360, -640, 720, 1280);
    shade.fill();
    host.pushModal(modalType, overlay);
    return overlay;
}

export function openSignInModalView(ctx: SignInModalContext) {
    const { host, save } = ctx;
    const overlay = createModalOverlay(host, 'SignInOverlay', 'signIn', 230);
    if (!overlay) return;

    const panel = host.createPanel(overlay, 'SignInPanel', 0, 0, 640, 800, true, true);
    host.createLabel(panel, '七日签到', 0, 328, 30, THEME.HIGHLIGHT_GOLD);
    const close = host.createStyledButton(panel, 'SignInClose', 270, 332, 76, 68, () => host.closeModal(), THEME.ENEMY_RED);
    host.createLabel(close.node, '关闭', 0, 0, 15, THEME.TEXT_WARM_WHITE);
    const today = ctx.getLocalDateString();
    const signedInToday = save.lastSignInDate === today;
    const hint = host.createLabel(
        panel,
        signedInToday
            ? `今日已签到 · 当前体力 ${save.stamina ?? 100}/100 · 体力药×${save.staminaPotions ?? 0}`
            : `七日签到进度 ${save.signInDays}/7 · 银券×${save.doubleSilverTickets ?? 0} 重抽券×${save.freeRerollTickets ?? 0}`,
        0,
        276,
        15,
        THEME.TEXT_WARM_WHITE
    );
    hint.node.getComponent(UITransform)!.setContentSize(540, 34);

    SIGN_IN_ITEMS.forEach((item, index) => {
        const row = host.createPanel(panel, `SignInDay_${index + 1}`, 0, 218 - index * 60, 560, 52, true, false);
        const dayLabel = host.createLabel(row, `第 ${index + 1} 天    ${item.label}`, -68, 0, 16, THEME.TEXT_WARM_WHITE);
        dayLabel.node.getComponent(UITransform)!.setContentSize(390, 34);
        dayLabel.enableWrapText = false;
        dayLabel.overflow = Label.Overflow.SHRINK;
        const status = index < save.signInDays
            ? '已领取'
            : index === save.signInDays && !signedInToday && save.signInDays < SIGN_IN_REWARDS.length
                ? '今日可领'
                : index === save.signInDays && signedInToday ? '明日继续' : '待签到';
        const statusLabel = host.createLabel(
            row,
            status,
            207,
            0,
            16,
            status === '今日可领' ? THEME.HIGHLIGHT_GOLD : THEME.TEXT_WARM_GRAY
        );
        statusLabel.node.getComponent(UITransform)!.setContentSize(110, 30);
    });

    const claim = host.createStyledButton(
        panel,
        'SignInClaim',
        0,
        -278,
        360,
        72,
        () => ctx.onClaimSignIn(),
        THEME.ALLY_GREEN
    );
    host.createLabel(claim.node, save.signInDays >= SIGN_IN_REWARDS.length ? '七日奖励已领完' : '领取今日签到奖励', 0, 0, 19, THEME.TEXT_WARM_WHITE);
    const canClaim = !signedInToday && save.signInDays < SIGN_IN_REWARDS.length;
    host.setButtonState(claim, canClaim ? 'available' : 'disabled');
    host.setLayerRecursively(overlay);
}

export function openDailyTasksModalView(ctx: DailyTasksModalContext) {
    const { host, save } = ctx;
    if (!host.gameRoot?.isValid) return;
    if (ctx.resetDailyTasksIfNeeded()) ctx.savePersistentData();
    const overlay = createModalOverlay(host, 'DailyTasksOverlay', 'dailyTasks', 230);
    if (!overlay) return;

    const panel = host.createPanel(overlay, 'DailyTasksPanel', 0, 0, 640, 760, true, true);
    host.createLabel(panel, '每日任务', 0, 310, 30, THEME.HIGHLIGHT_GOLD);
    const close = host.createStyledButton(panel, 'DailyTasksClose', 270, 312, 76, 68, () => host.closeModal(), THEME.ENEMY_RED);
    host.createLabel(close.node, '关闭', 0, 0, 15, THEME.TEXT_WARM_WHITE);
    const dateLabel = host.createLabel(panel, `每日 0 点重置 · ${ctx.getLocalDateString()}`, 0, 252, 17, THEME.TEXT_WARM_WHITE);
    dateLabel.node.getComponent(UITransform)!.setContentSize(420, 34);

    DAILY_TASKS.forEach((task, index) => {
        const row = host.createPanel(panel, `DailyTask_${index}`, 0, 150 - index * 132, 580, 116, true, false);
        const title = host.createLabel(row, task.title, -76, 26, 18, THEME.TEXT_WARM_WHITE);
        title.node.getComponent(UITransform)!.setContentSize(360, 32);
        const progress = Math.min(task.target, ctx.getDailyTaskProgress(index));
        const progressLabel = host.createLabel(
            row,
            `进度 ${progress}/${task.target}    奖励 +${task.reward} 金币`,
            -76,
            -20,
            15,
            THEME.TEXT_WARM_GRAY
        );
        progressLabel.node.getComponent(UITransform)!.setContentSize(360, 30);
        const claimed = save.dailyClaimed[index] === true;
        const canClaim = !claimed && progress >= task.target;
        const claim = host.createStyledButton(
            row,
            `DailyTaskClaim_${index}`,
            210,
            0,
            128,
            60,
            () => ctx.onClaimDailyTask(index),
            canClaim ? THEME.ALLY_GREEN : THEME.BORDER_GOLD
        );
        host.createLabel(claim.node, claimed ? '已领取' : canClaim ? '领取' : '未完成', 0, 0, 16, THEME.TEXT_WARM_WHITE);
        host.setButtonState(claim, canClaim ? 'available' : 'disabled');
    });

    host.setLayerRecursively(overlay);
}

export function openStageSelectModalView(ctx: StageSelectModalContext) {
    const { host, save } = ctx;
    const overlay = createModalOverlay(host, 'StageSelectOverlay', 'stageSelect', 225);
    if (!overlay) return;

    const panel = host.createPanel(overlay, 'StageSelectPanel', 0, -10, 684, 1080, true, true);
    const title = host.createLabel(panel, '', 0, 474, 28, THEME.HIGHLIGHT_GOLD);
    const close = host.createStyledButton(panel, 'StageSelectClose', 280, 474, 84, 72, () => host.closeModal(), THEME.ENEMY_RED);
    host.createLabel(close.node, '关闭', 0, 0, 16, THEME.TEXT_WARM_WHITE);

    const starsMap = save.stageStars || {};
    let totalStars = 0;
    for (let s = 1; s <= 30; s++) {
        totalStars += starsMap[s] || 0;
    }

    for (let index = 0; index < 10; index++) {
        const stage = ctx.stagePage * 10 + index + 1;
        const column = index % 2;
        const row = Math.floor(index / 2);
        const x = column === 0 ? -164 : 164;
        const y = 376 - row * 90;
        const unlocked = stage <= Math.min(30, save.maxCompletedStage + 1);
        const isCurrent = stage === ctx.currentStage && !ctx.endlessMode;
        const stars = starsMap[stage] || 0;
        const starText = stars > 0 ? `${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}` : '☆☆☆';
        const btn = host.createStyledButton(
            panel,
            `Stage_${stage}`,
            x,
            y,
            312,
            78,
            () => {
                if (!unlocked) return;
                ctx.onStartCampaign(stage);
            },
            THEME.ALLY_GREEN
        );
        const name = host.createLabel(btn.node, '', 0, 0, 14, THEME.TEXT_WARM_WHITE);
        name.string = unlocked
            ? `${stage}. ${ctx.stageNames[stage - 1]}\n${stars > 0 ? starText : '未通关'}`
            : `锁定 ${stage}. ${ctx.stageNames[stage - 1]}\n通关第 ${stage - 1} 关解锁`;
        name.lineHeight = 20;
        host.setButtonState(btn, !unlocked ? 'disabled' : (isCurrent ? 'selected' : 'normal'));
    }

    const previous = host.createStyledButton(panel, 'PreviousPage', -200, -104, 150, 68, () => {
        ctx.setStagePage(Math.max(0, ctx.stagePage - 1));
        openStageSelectModalView({ ...ctx, stagePage: Math.max(0, ctx.stagePage - 1) });
    }, THEME.SILVER_BLUE);
    host.createLabel(previous.node, '上一页', 0, 0, 16, THEME.TEXT_WARM_WHITE);
    host.setButtonState(previous, ctx.stagePage > 0 ? 'normal' : 'disabled');

    const pageLabel = host.createLabel(panel, '', 0, -104, 16, THEME.TEXT_WARM_WHITE);
    const next = host.createStyledButton(panel, 'NextPage', 200, -104, 150, 68, () => {
        ctx.setStagePage(Math.min(2, ctx.stagePage + 1));
        openStageSelectModalView({ ...ctx, stagePage: Math.min(2, ctx.stagePage + 1) });
    }, THEME.SILVER_BLUE);
    host.createLabel(next.node, '下一页', 0, 0, 16, THEME.TEXT_WARM_WHITE);
    host.setButtonState(next, ctx.stagePage < 2 ? 'normal' : 'disabled');

    const endlessUnlocked = save.maxCompletedStage >= ENDLESS_UNLOCK_STAGE;
    const endless = host.createStyledButton(panel, 'EndlessEntry', -154, -200, 292, 76, () => ctx.onStartEndless(), THEME.GOLD_AMBER);
    host.createLabel(
        endless.node,
        endlessUnlocked ? `无尽守城 · 最高${save.highestEndlessWave}波` : `第${ENDLESS_UNLOCK_STAGE}关解锁无尽`,
        0,
        0,
        16,
        THEME.TEXT_WARM_WHITE
    );
    host.setButtonState(endless, endlessUnlocked ? 'available' : 'disabled');

    const dailyUnlocked = save.maxCompletedStage >= DAILY_CHALLENGE_UNLOCK_STAGE;
    const dailyBtn = host.createStyledButton(panel, 'DailyChallengeEntry', 154, -200, 292, 76, () => ctx.onStartDailyChallenge(), THEME.ALLY_GREEN);
    host.createLabel(
        dailyBtn.node,
        !dailyUnlocked
            ? `第${DAILY_CHALLENGE_UNLOCK_STAGE}关解锁每日挑战`
            : ctx.dailyChallengeClearedToday
                ? '每日挑战 · 今日已通关'
                : `每日挑战 · +${DAILY_CHALLENGE_REWARD_GOLD}金`,
        0,
        0,
        16,
        THEME.TEXT_WARM_WHITE
    );
    host.setButtonState(dailyBtn, dailyUnlocked ? (ctx.dailyChallengeClearedToday ? 'selected' : 'available') : 'disabled');

    const starBarPanel = host.createPanel(panel, 'StarProgressPanel', 0, -288, 620, 56, false, false);
    const starTitle = host.createLabel(starBarPanel, `★ 战役总星级：${totalStars} / 90`, -178, 12, 15, THEME.HIGHLIGHT_GOLD);
    starTitle.node.getComponent(UITransform)!.setContentSize(250, 24);
    const starHint = host.createLabel(starBarPanel, '满血3★ · ≥60%血2★ · 通关1★', 132, 12, 13, THEME.TEXT_WARM_GRAY);
    starHint.node.getComponent(UITransform)!.setContentSize(310, 24);
    const barNode = host.createNode(starBarPanel, 'StarBarTrack', 0, -13);
    const bg = barNode.addComponent(Graphics);
    bg.fillColor = new Color(18, 22, 30, 230);
    bg.roundRect(-292, -6, 584, 12, 6);
    bg.fill();
    const fillW = Math.round(584 * Math.min(1, totalStars / 90));
    if (fillW > 0) {
        bg.fillColor = THEME.GOLD_AMBER;
        bg.roundRect(-292, -6, Math.max(8, fillW), 12, 6);
        bg.fill();
    }

    const claimedChests = new Set(save.starChestsClaimed || []);
    STAGE_STAR_CHESTS.forEach((chest, idx) => {
        const cx = -234 + idx * 156;
        const claimed = claimedChests.has(chest.stars);
        const canClaim = !claimed && totalStars >= chest.stars;
        const chestBtn = host.createStyledButton(
            panel,
            `StarChest_${chest.stars}`,
            cx,
            -380,
            144,
            92,
            () => {
                if (!canClaim) return;
                ctx.onClaimStarChest(chest.stars);
            },
            canClaim ? THEME.ALLY_GREEN : THEME.GOLD_AMBER
        );
        const statusStr = claimed ? '已领取' : canClaim ? '点击领取' : '未达成';
        const chestLbl = host.createLabel(
            chestBtn.node,
            `${chest.stars}★ 宝箱\n+${chest.rewardGold}金\n${statusStr}`,
            0,
            0,
            13,
            canClaim ? THEME.HIGHLIGHT_GOLD : THEME.TEXT_WARM_WHITE
        );
        chestLbl.lineHeight = 22;
        host.setButtonState(chestBtn, claimed ? 'selected' : canClaim ? 'available' : 'disabled');
    });

    title.string = `战役选关  ${ctx.stagePage + 1}/3`;
    pageLabel.string = `最高通关：${save.maxCompletedStage}/30`;
    host.setLayerRecursively(overlay);
}

export function openDailyChallengeModalView(ctx: DailyChallengeModalContext) {
    const { host, save } = ctx;
    const overlay = createModalOverlay(host, 'DailyChallengeOverlay', 'dailyChallenge', 230);
    if (!overlay) return;

    const panel = host.createPanel(overlay, 'DailyChallengePanel', 0, 0, 648, 940, true, true);
    host.createLabel(panel, '每日挑战 · 词缀试炼', 0, 412, 28, THEME.HIGHLIGHT_GOLD);
    const close = host.createStyledButton(panel, 'DailyChallengeClose', 274, 414, 78, 68, () => host.closeModal(), THEME.ENEMY_RED);
    host.createLabel(close.node, '关闭', 0, 0, 15, THEME.TEXT_WARM_WHITE);

    const bestPctToday = save.dailyChallengeBestDate === ctx.dateKey && typeof save.dailyChallengeBestGatePct === 'number'
        ? save.dailyChallengeBestGatePct
        : null;
    const statusText = ctx.clearedToday
        ? `日期 ${ctx.dateKey} · 今日已通关${bestPctToday !== null ? `（城门 ${bestPctToday}%` + (bestPctToday >= 90 ? ' · ★★★）' : '）') : ''}`
        : `日期 ${ctx.dateKey} · 5 波守城 · 首通 +${DAILY_CHALLENGE_REWARD_GOLD}金 +${DAILY_CHALLENGE_HONOR_REWARD}荣誉`;
    const statusLabel = host.createLabel(
        panel,
        statusText,
        0,
        356,
        15,
        ctx.clearedToday ? THEME.ALLY_GREEN : THEME.TEXT_WARM_WHITE
    );
    statusLabel.node.getComponent(UITransform)!.setContentSize(580, 28);

    // 今日词缀区：1 个基础词缀 + 1 个每日专属词缀
    const baseCfg = ENDLESS_AFFIXES[ctx.baseAffix];
    const bonusCfg = DAILY_BONUS_AFFIXES[ctx.bonusAffix];
    const affixDefs = [
        { tag: '环境词缀', name: baseCfg.name, desc: baseCfg.desc, color: baseCfg.color, y: 256 },
        { tag: '每日专属', name: bonusCfg.name, desc: bonusCfg.desc, color: bonusCfg.color, y: 126 }
    ];
    affixDefs.forEach((item, idx) => {
        const card = host.createPanel(panel, `DailyAffixCard_${idx}`, 0, item.y, 588, 112, false, false);
        const strip = host.createNode(card, 'AccentStrip', -286, 0);
        const sg = strip.addComponent(Graphics);
        sg.fillColor = item.color;
        sg.roundRect(-5, -42, 10, 84, 4);
        sg.fill();

        const tagLbl = host.createLabel(card, `[${item.tag}]`, -262, 26, 15, item.color);
        tagLbl.node.getComponent(UITransform)!.setAnchorPoint(0, 0.5);
        tagLbl.node.getComponent(UITransform)!.setContentSize(96, 26);
        tagLbl.horizontalAlign = Label.HorizontalAlign.LEFT;

        const nameLbl = host.createLabel(card, item.name, -172, 26, 21, THEME.HIGHLIGHT_GOLD);
        nameLbl.node.getComponent(UITransform)!.setAnchorPoint(0, 0.5);
        nameLbl.node.getComponent(UITransform)!.setContentSize(380, 30);
        nameLbl.horizontalAlign = Label.HorizontalAlign.LEFT;

        const descLbl = host.createLabel(card, item.desc, -262, -16, 16, THEME.TEXT_WARM_WHITE);
        descLbl.node.getComponent(UITransform)!.setAnchorPoint(0, 0.5);
        descLbl.node.getComponent(UITransform)!.setContentSize(520, 44);
        descLbl.horizontalAlign = Label.HorizontalAlign.LEFT;
        descLbl.overflow = Label.Overflow.SHRINK;
    });

    // 战前配装提示条
    const loadoutPanel = host.createPanel(panel, 'DailyLoadoutPanel', 0, -4, 588, 92, false, false);
    const weaponName = ctx.equippedWeapon === 'hammer'
        ? '雷霆战锤'
        : ctx.equippedWeapon === 'blade'
            ? '烈焰大刀'
            : '散弹枪';
    const skillsText = ctx.skillLoadout
        .filter((s): s is SkillType => s !== null)
        .map((s) => ctx.skillNames[s])
        .join(' / ') || '未装备';
    const loadoutTitle = host.createLabel(loadoutPanel, `当前配装：${weaponName}`, -264, 18, 16, THEME.HIGHLIGHT_GOLD);
    loadoutTitle.node.getComponent(UITransform)!.setAnchorPoint(0, 0.5);
    loadoutTitle.node.getComponent(UITransform)!.setContentSize(380, 26);
    loadoutTitle.horizontalAlign = Label.HorizontalAlign.LEFT;

    const loadoutSub = host.createLabel(loadoutPanel, `主动技能：${skillsText}`, -264, -18, 14, THEME.TEXT_WARM_GRAY);
    loadoutSub.node.getComponent(UITransform)!.setAnchorPoint(0, 0.5);
    loadoutSub.node.getComponent(UITransform)!.setContentSize(380, 26);
    loadoutSub.horizontalAlign = Label.HorizontalAlign.LEFT;

    const campBtn = host.createStyledButton(
        loadoutPanel,
        'DailyGoCampBtn',
        208,
        0,
        138,
        62,
        () => ctx.onOpenCamp(),
        THEME.SILVER_BLUE
    );
    host.createLabel(campBtn.node, '调整配装', 0, 0, 15, THEME.TEXT_WARM_WHITE);

    // 本周打卡进度与宝箱
    const weekCount = save.dailyChallengeWeekKey === ctx.weekKey ? save.dailyChallengeWeekCount : 0;
    const claimedList = save.dailyChallengeWeekKey === ctx.weekKey ? save.dailyChallengeWeekChests : [];
    const weekPanel = host.createPanel(panel, 'DailyWeekPanel', 0, -170, 588, 200, false, false);
    const weekTitle = host.createLabel(weekPanel, `本周挑战进度：${weekCount} / 7 天`, -150, 72, 16, THEME.HIGHLIGHT_GOLD);
    weekTitle.node.getComponent(UITransform)!.setContentSize(260, 26);
    const weekHint = host.createLabel(weekPanel, `城门≥90%满星额外 +${DAILY_CHALLENGE_THREE_STAR_BONUS}金`, 140, 72, 14, THEME.TEXT_WARM_GRAY);
    weekHint.node.getComponent(UITransform)!.setContentSize(280, 26);

    const track = host.createNode(weekPanel, 'DailyWeekBar', 0, 38);
    const tg = track.addComponent(Graphics);
    tg.fillColor = THEME.OUTLINE_DARK;
    tg.roundRect(-260, -7, 520, 14, 6);
    tg.fill();
    const fillW = Math.round(520 * Math.min(1, weekCount / 7));
    if (fillW > 0) {
        tg.fillColor = THEME.GOLD_AMBER;
        tg.roundRect(-258, -5, Math.max(8, fillW - 4), 10, 5);
        tg.fill();
    }
    tg.strokeColor = THEME.BORDER_GOLD;
    tg.lineWidth = 1.2;
    tg.roundRect(-260, -7, 520, 14, 6);
    tg.stroke();

    DAILY_WEEK_CHESTS.forEach((chest, idx) => {
        const cx = -182 + idx * 182;
        const claimed = claimedList.includes(chest.days);
        const canClaim = !claimed && weekCount >= chest.days;
        const btn = host.createStyledButton(
            weekPanel,
            `DailyWeekChest_${chest.days}`,
            cx,
            -32,
            162,
            96,
            () => {
                if (!canClaim) return;
                ctx.onClaimWeekChest(chest.days);
            },
            canClaim ? THEME.ALLY_GREEN : THEME.GOLD_AMBER
        );
        const rewardStr = chest.rewardHonor > 0
            ? `+${chest.rewardGold}金 +${chest.rewardHonor}荣誉`
            : `+${chest.rewardGold}金`;
        const statusStr = claimed ? '已领取' : canClaim ? '点击领取' : '未达成';
        const lbl = host.createLabel(
            btn.node,
            `累计 ${chest.days} 天\n${rewardStr}\n${statusStr}`,
            0,
            0,
            14,
            canClaim ? THEME.HIGHLIGHT_GOLD : THEME.TEXT_WARM_WHITE
        );
        lbl.lineHeight = 24;
        host.setButtonState(btn, claimed ? 'selected' : canClaim ? 'available' : 'disabled');
    });

    // 开始挑战主按钮
    const startBtn = host.createStyledButton(
        panel,
        'DailyChallengeStartBtn',
        0,
        -358,
        420,
        88,
        () => ctx.onStartChallenge(),
        THEME.ALLY_GREEN,
        180,
        'primaryGold'
    );
    host.createLabel(
        startBtn.node,
        ctx.clearedToday ? '再次挑战（+50金）' : `开始挑战（首通 +${DAILY_CHALLENGE_REWARD_GOLD}金）`,
        0,
        0,
        22,
        THEME.TEXT_WARM_WHITE,
        2
    );

    const footer = host.createLabel(
        panel,
        `累计通关 ${save.dailyChallengeClears} 次 · 每周一 0:00 重置周宝箱`,
        0,
        -424,
        15,
        THEME.TEXT_WARM_GRAY
    );
    footer.node.getComponent(UITransform)!.setContentSize(520, 24);

    host.setLayerRecursively(overlay);
}

export function openHeroSkinsModalView(ctx: HeroSkinsModalContext) {
    const { host, save } = ctx;
    const activeTab = ctx.activeTab ?? 'heroes';
    const overlay = createModalOverlay(host, 'HeroSkinsOverlay', 'heroSkins', 230);
    if (!overlay) return;

    const panel = host.createPanel(overlay, 'HeroSkinsPanel', 0, 0, 650, 960, true, true);
    host.createLabel(panel, '英雄殿堂 · 外观', 0, 424, 28, THEME.HIGHLIGHT_GOLD);
    const close = host.createStyledButton(panel, 'HeroSkinsClose', 268, 426, 78, 64, () => host.closeModal(), THEME.ENEMY_RED);
    host.createLabel(close.node, '关闭', 0, 0, 15, THEME.TEXT_WARM_WHITE);

    // 顶部页签：英雄 / 皮肤
    const heroTabBtn = host.createStyledButton(
        panel,
        'HeroTabHeroes',
        -128,
        366,
        220,
        50,
        () => ctx.onSwitchTab?.('heroes'),
        activeTab === 'heroes' ? THEME.GOLD_AMBER : THEME.SILVER_BLUE
    );
    host.setButtonState(heroTabBtn, activeTab === 'heroes' ? 'selected' : 'normal');
    host.createLabel(heroTabBtn.node, '英雄角色 (5)', 0, 0, 16, activeTab === 'heroes' ? THEME.HIGHLIGHT_GOLD : THEME.TEXT_WARM_WHITE);

    const skinTabBtn = host.createStyledButton(
        panel,
        'HeroTabSkins',
        128,
        366,
        220,
        50,
        () => ctx.onSwitchTab?.('skins'),
        activeTab === 'skins' ? THEME.GOLD_AMBER : THEME.SILVER_BLUE
    );
    host.setButtonState(skinTabBtn, activeTab === 'skins' ? 'selected' : 'normal');
    host.createLabel(skinTabBtn.node, '皮肤衣柜 (4)', 0, 0, 16, activeTab === 'skins' ? THEME.HIGHLIGHT_GOLD : THEME.TEXT_WARM_WHITE);

    if (activeTab === 'heroes') {
        const equippedHero: HeroId = save.equippedHero ?? 'knight';
        const shardsWarlord = save.heroShards?.warlord ?? 0;
        const adsWatched = save.totalAdsWatched ?? 0;
        const hint = host.createLabel(
            panel,
            `金币 ${save.gold} · 签到 ${save.signInDays}/7 · 督军碎片 ${shardsWarlord}/30 · 广告 ${adsWatched}/10`,
            0,
            320,
            13,
            THEME.TEXT_WARM_GRAY
        );
        hint.node.getComponent(UITransform)!.setContentSize(590, 24);

        HERO_ROSTER.forEach((hero: HeroConfig, idx: number) => {
            const y = 236 - idx * 140;
            const unlocked = ctx.isHeroUnlocked ? ctx.isHeroUnlocked(hero.id) : hero.id === 'knight';
            const equipped = equippedHero === hero.id;
            const card = host.createPanel(panel, `HeroCard_${hero.id}`, 0, y, 596, 128, false, equipped);

            // 英雄轮廓与专属色彩徽章
            const badge = host.createNode(card, 'HeroBadge', -232, 0);
            const bg = badge.addComponent(Graphics);
            bg.fillColor = new Color(hero.color.r, hero.color.g, hero.color.b, 55);
            bg.circle(0, 0, 40);
            bg.fill();
            bg.strokeColor = hero.accentColor;
            bg.lineWidth = equipped ? 3.5 : 2;
            bg.circle(0, 0, 38);
            bg.stroke();
            bg.fillColor = hero.color;
            bg.roundRect(-10, -10, 20, 22, 5);
            bg.fill();
            bg.circle(0, 16, 10);
            bg.fill();
            bg.fillColor = THEME.OUTLINE_DARK;
            bg.rect(-6, 14, 12, 3);
            bg.fill();
            bg.strokeColor = hero.accentColor;
            bg.lineWidth = 3;
            bg.moveTo(14, -12);
            bg.lineTo(22, 18);
            bg.stroke();

            const nameLbl = host.createLabel(
                card,
                `${hero.name} · ${hero.role}`,
                -172,
                36,
                18,
                unlocked ? THEME.HIGHLIGHT_GOLD : THEME.TEXT_WARM_GRAY
            );
            nameLbl.node.getComponent(UITransform)!.setAnchorPoint(0, 0.5);
            nameLbl.node.getComponent(UITransform)!.setContentSize(310, 26);
            nameLbl.horizontalAlign = Label.HorizontalAlign.LEFT;

            const wpLbl = host.createLabel(
                card,
                `武器：${hero.weaponName} ｜ 技能：${hero.skillName}`,
                -172,
                8,
                13,
                THEME.TEXT_WARM_WHITE
            );
            wpLbl.node.getComponent(UITransform)!.setAnchorPoint(0, 0.5);
            wpLbl.node.getComponent(UITransform)!.setContentSize(320, 22);
            wpLbl.horizontalAlign = Label.HorizontalAlign.LEFT;

            const statLbl = host.createLabel(
                card,
                `生命${Math.round(hero.hpMult * 100)}% · 攻击${Math.round(hero.atkMult * 100)}% · 移速${Math.round(hero.speedMult * 100)}%`,
                -172,
                -16,
                12,
                THEME.SILVER_BLUE
            );
            statLbl.node.getComponent(UITransform)!.setAnchorPoint(0, 0.5);
            statLbl.node.getComponent(UITransform)!.setContentSize(320, 20);
            statLbl.horizontalAlign = Label.HorizontalAlign.LEFT;

            let statusText = hero.unlockDesc;
            let btnText = '未解锁';
            let canAction = false;
            if (equipped) {
                statusText = '出战中';
                btnText = '使用中';
            } else if (unlocked) {
                statusText = '已解锁';
                btnText = '出战';
                canAction = true;
            } else if (hero.unlockType === 'gold') {
                canAction = save.gold >= hero.unlockTarget;
                btnText = `${hero.unlockTarget}金`;
            } else if (hero.unlockType === 'shards') {
                canAction = shardsWarlord >= hero.unlockTarget;
                statusText = `碎片 ${shardsWarlord}/${hero.unlockTarget}（精英/Boss掉落）`;
                btnText = canAction ? '合成' : `${shardsWarlord}/${hero.unlockTarget}`;
            } else if (hero.unlockType === 'signIn') {
                statusText = `签到 ${save.signInDays}/${hero.unlockTarget} 天解锁`;
                btnText = `${save.signInDays}/${hero.unlockTarget}天`;
            } else if (hero.unlockType === 'ads') {
                statusText = `广告 ${adsWatched}/${hero.unlockTarget} 条解锁`;
                btnText = `${adsWatched}/${hero.unlockTarget}条`;
            }

            const unlockLbl = host.createLabel(
                card,
                statusText,
                -172,
                -38,
                12,
                unlocked ? THEME.ALLY_GREEN : canAction ? THEME.HIGHLIGHT_GOLD : THEME.GOLD_AMBER
            );
            unlockLbl.node.getComponent(UITransform)!.setAnchorPoint(0, 0.5);
            unlockLbl.node.getComponent(UITransform)!.setContentSize(320, 20);
            unlockLbl.horizontalAlign = Label.HorizontalAlign.LEFT;

            const actionBtn = host.createStyledButton(
                card,
                `HeroAction_${hero.id}`,
                218,
                0,
                128,
                68,
                () => {
                    if (equipped || !canAction) return;
                    ctx.onUnlockOrEquipHero?.(hero.id);
                },
                equipped ? THEME.GOLD_AMBER : canAction ? THEME.ALLY_GREEN : THEME.DISABLED_GRAY
            );
            host.setButtonState(actionBtn, equipped ? 'selected' : canAction ? 'available' : 'disabled');
            host.createLabel(actionBtn.node, btnText, 0, 0, 15, equipped ? THEME.HIGHLIGHT_GOLD : THEME.TEXT_WARM_WHITE);
        });

        host.setLayerRecursively(overlay);
        return;
    }

    const hint = host.createLabel(panel, '纯染色与光效变体 · 切换后主界面与战斗内同步生效', 0, 318, 14, THEME.TEXT_WARM_GRAY);
    hint.node.getComponent(UITransform)!.setContentSize(540, 26);

    const equippedId: HeroSkinId = save.equippedHeroSkin || 'classic';
    HERO_SKINS.forEach((skin, idx) => {
        const y = 200 - idx * 150;
        const unlocked = ctx.isSkinUnlocked(skin.id);
        const equipped = equippedId === skin.id;
        const card = host.createPanel(panel, `HeroSkinCard_${skin.id}`, 0, y, 560, 132, false, equipped);

        // 皮肤外观角色剪影与光环预览徽章（不再只是纯色圆点）
        const swatch = host.createNode(card, 'SkinSwatch', -216, 0);
        const sg = swatch.addComponent(Graphics);
        if (skin.hasAura) {
            sg.fillColor = new Color(skin.auraColor.r, skin.auraColor.g, skin.auraColor.b, 70);
            sg.circle(0, 0, 44);
            sg.fill();
            sg.strokeColor = skin.auraColor;
            sg.lineWidth = 3;
            sg.circle(0, 0, 40);
            sg.stroke();
        } else {
            sg.fillColor = new Color(40, 46, 58, 220);
            sg.circle(0, 0, 38);
            sg.fill();
            sg.strokeColor = THEME.BORDER_GOLD;
            sg.lineWidth = 2;
            sg.circle(0, 0, 38);
            sg.stroke();
        }
        // 骑士披风/躯干
        sg.fillColor = new Color(Math.max(20, Math.round(skin.tint.r * 0.65)), Math.max(20, Math.round(skin.tint.g * 0.55)), Math.max(20, Math.round(skin.tint.b * 0.6)), 255);
        sg.moveTo(-14, -22);
        sg.lineTo(-10, 6);
        sg.lineTo(10, 6);
        sg.lineTo(14, -22);
        sg.close();
        sg.fill();
        // 胸甲
        sg.fillColor = skin.tint;
        sg.roundRect(-10, -8, 20, 20, 5);
        sg.fill();
        // 头盔
        sg.fillColor = skin.tint;
        sg.circle(0, 17, 10);
        sg.fill();
        // 护目面罩
        sg.fillColor = THEME.OUTLINE_DARK;
        sg.rect(-6, 15, 12, 3);
        sg.fill();
        // 手持剑刃高光
        sg.strokeColor = skin.hasAura ? skin.auraColor : THEME.TEXT_WARM_WHITE;
        sg.lineWidth = 3;
        sg.moveTo(14, -10);
        sg.lineTo(22, 18);
        sg.stroke();

        const nameLbl = host.createLabel(card, skin.name, -154, 28, 21, unlocked ? THEME.HIGHLIGHT_GOLD : THEME.TEXT_WARM_GRAY);
        nameLbl.node.getComponent(UITransform)!.setAnchorPoint(0, 0.5);
        nameLbl.node.getComponent(UITransform)!.setContentSize(260, 30);
        nameLbl.horizontalAlign = Label.HorizontalAlign.LEFT;

        const descLbl = host.createLabel(card, skin.desc, -154, -2, 14, THEME.TEXT_WARM_WHITE);
        descLbl.node.getComponent(UITransform)!.setAnchorPoint(0, 0.5);
        descLbl.node.getComponent(UITransform)!.setContentSize(270, 24);
        descLbl.horizontalAlign = Label.HorizontalAlign.LEFT;

        const unlockLbl = host.createLabel(
            card,
            unlocked ? '已解锁' : `解锁：${skin.unlockDesc}`,
            -154,
            -30,
            13,
            unlocked ? THEME.ALLY_GREEN : THEME.GOLD_AMBER
        );
        unlockLbl.node.getComponent(UITransform)!.setAnchorPoint(0, 0.5);
        unlockLbl.node.getComponent(UITransform)!.setContentSize(280, 24);
        unlockLbl.horizontalAlign = Label.HorizontalAlign.LEFT;

        const actionBtn = host.createStyledButton(
            card,
            `HeroSkinSelect_${skin.id}`,
            196,
            0,
            130,
            72,
            () => {
                if (!unlocked || equipped) return;
                ctx.onSelectSkin(skin.id);
            },
            equipped ? THEME.GOLD_AMBER : unlocked ? THEME.ALLY_GREEN : THEME.DISABLED_GRAY
        );
        host.setButtonState(actionBtn, equipped ? 'selected' : unlocked ? 'available' : 'disabled');
        host.createLabel(
            actionBtn.node,
            equipped ? '使用中' : unlocked ? '装备' : '未解锁',
            0,
            0,
            16,
            equipped ? THEME.HIGHLIGHT_GOLD : THEME.TEXT_WARM_WHITE
        );
    });

    host.setLayerRecursively(overlay);
}
