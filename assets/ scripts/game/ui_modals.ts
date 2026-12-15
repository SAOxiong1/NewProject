import { Color, Graphics, Label, Node, SpriteFrame, UITransform } from 'cc';
import {
    DAILY_CHALLENGE_REWARD_GOLD,
    DAILY_CHALLENGE_UNLOCK_STAGE,
    DAILY_TASKS,
    ENDLESS_UNLOCK_STAGE,
    SIGN_IN_REWARDS,
    STAGE_STAR_CHESTS,
    THEME
} from './config';
import type { ButtonState, ModalType, SaveData, UIButtonHandle, UIButtonVariant } from './types';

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
        signedInToday ? '今日已签到，明天再来领取奖励' : `七日签到进度 ${save.signInDays}/7`,
        0,
        276,
        17,
        THEME.TEXT_WARM_WHITE
    );
    hint.node.getComponent(UITransform)!.setContentSize(420, 34);

    SIGN_IN_REWARDS.forEach((reward, index) => {
        const row = host.createPanel(panel, `SignInDay_${index + 1}`, 0, 218 - index * 60, 560, 52, true, false);
        const dayLabel = host.createLabel(row, `第 ${index + 1} 天    +${reward} 金币`, -82, 0, 18, THEME.TEXT_WARM_WHITE);
        dayLabel.node.getComponent(UITransform)!.setContentSize(350, 34);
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
