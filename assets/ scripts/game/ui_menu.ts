import { Color, Graphics, Label, Node, Sprite, SpriteFrame, Tween, tween, UIOpacity, UITransform, Vec3, Widget } from 'cc';
import {
    DAILY_AD_GOLD_LIMIT,
    DAILY_CHALLENGE_REWARD_GOLD,
    DAILY_CHALLENGE_UNLOCK_STAGE,
    ENDLESS_UNLOCK_STAGE,
    getHeroSkinConfig,
    getHonorRank,
    SIGN_IN_REWARDS,
    THEME,
    THRONE_RAID_UNLOCK_STAGE
} from './config';
import type { PermanentUpgrade, SaveData, SkillType, SoldierType, UIButtonHandle, WeaponType } from './types';
import type { ModalHost } from './ui_modals';

export interface MainMenuUIHandles {
    topHudLayoutNode: Node | null;
    bottomDockLayoutNode: Node | null;
    powerLabel: Label | null;
    goldLabel: Label | null;
    adNoticeLabel: Label | null;
    adGoldButton: UIButtonHandle | null;
    adGoldRemainingLabel: Label | null;
    titleNode: Node | null;
    stageLabel: Label | null;
    stageHintLabel: Label | null;
    nextUnlockLabel: Label | null;
    heroSprite: Sprite | null;
    heroAuraNode: Node | null;
    weaponLabel: Label | null;
    campRedDot: Node | null;
    signInRedDot: Node | null;
    dailyTaskRedDot: Node | null;
    galleryRedDot: Node | null;
    dailyChallengeRedDot: Node | null;
    throneRaidRedDot: Node | null;
    stageSelectRedDot: Node | null;
    sidebarButton: UIButtonHandle | null;
    startButton: UIButtonHandle | null;
    endlessButton: UIButtonHandle | null;
    dailyChallengeButton: UIButtonHandle | null;
    throneRaidButton: UIButtonHandle | null;
}

export interface MainMenuContext {
    host: ModalHost;
    save: SaveData;
    currentStage: number;
    currentWeapon: WeaponType;
    sidebarSupported: boolean;
    isRewardedVideoAdShowing: boolean;
    menuBgSprite: SpriteFrame | null;
    bgSprite: SpriteFrame | null;
    btnPrimaryGoldSprite: SpriteFrame | null;
    btnSecondarySlateSprite: SpriteFrame | null;
    stageNames: readonly string[];
    soldierConfig: Record<SoldierType, { name: string }>;
    soldierUnlockStage: Record<SoldierType, number>;
    skillNames: Record<SkillType, string>;
    skillUnlockStage: Partial<Record<SkillType, number>>;
    handles: MainMenuUIHandles;
    drawRewardVideoIcon: (parent: Node, x: number, y: number, scale?: number) => Node;
    createRedDot: (parent: Node, name: string, x: number, y: number) => Node;
    getHeroFrame: () => SpriteFrame | null;
    getCleanUnitFrame: (frame: SpriteFrame) => SpriteFrame;
    getUpgradeLevel: (type: PermanentUpgrade) => number;
    getUpgradeMaxLevel: (type: PermanentUpgrade) => number;
    getUpgradeCost: (type: PermanentUpgrade) => number;
    isSoldierUnlocked: (type: SoldierType) => boolean;
    isSkillUnlocked: (skill: SkillType) => boolean;
    getLocalDateString: () => string;
    hasClaimableDailyTaskReward: () => boolean;
    hasClaimableAchievement: () => boolean;
    hasClaimableStarChest: () => boolean;
    isDailyChallengeClearedToday: () => boolean;
    isThroneRaidUnlocked: () => boolean;
    getThroneRaidFreeRemaining: () => number;
    getThroneRaidTier: () => number;
    resetDailyTasksIfNeeded: () => boolean;
    resetDailyAdGoldIfNeeded: () => boolean;
    savePersistentData: () => void;
    onClaimDailyAdGold: () => void;
    onOpenSettings: () => void;
    onOpenSignIn: () => void;
    onOpenSidebarReward: () => void;
    onOpenGallery: () => void;
    onOpenStageSelect: () => void;
    onChangeStage: (direction: -1 | 1) => void;
    onStartEndless: () => void;
    onStartDailyChallenge: () => void;
    onOpenThroneRaid: () => void;
    onStartCampaign: (stage: number) => void;
    onOpenCamp: () => void;
    onOpenDailyTasks: () => void;
    onOpenEndlessRank: () => void;
    onOpenHeroSkins: () => void;
}

export function createEmptyMainMenuUIHandles(): MainMenuUIHandles {
    return {
        topHudLayoutNode: null,
        bottomDockLayoutNode: null,
        powerLabel: null,
        goldLabel: null,
        adNoticeLabel: null,
        adGoldButton: null,
        adGoldRemainingLabel: null,
        titleNode: null,
        stageLabel: null,
        stageHintLabel: null,
        nextUnlockLabel: null,
        heroSprite: null,
        heroAuraNode: null,
        weaponLabel: null,
        campRedDot: null,
        signInRedDot: null,
        dailyTaskRedDot: null,
        galleryRedDot: null,
        dailyChallengeRedDot: null,
        throneRaidRedDot: null,
        stageSelectRedDot: null,
        sidebarButton: null,
        startButton: null,
        endlessButton: null,
        dailyChallengeButton: null,
        throneRaidButton: null
    };
}

export function buildMainMenuScene(gameRoot: Node, ctx: MainMenuContext) {
    const { host, save, handles } = ctx;

    // 1. 全屏背景与深色暗角遮罩
    const background = host.createNode(gameRoot, 'MainMenuBackground');
    background.addComponent(UITransform).setContentSize(720, 1280);
    const bgFallback = background.addComponent(Graphics);
    bgFallback.fillColor = new Color(16, 14, 13, 255);
    bgFallback.rect(-360, -640, 720, 1280);
    bgFallback.fill();

    const bgFrame = ctx.menuBgSprite || ctx.bgSprite;
    if (bgFrame) {
        const imageNode = host.createNode(background, 'BackgroundImage');
        imageNode.addComponent(UITransform).setContentSize(720, 1280);
        const sprite = imageNode.addComponent(Sprite);
        sprite.sizeMode = Sprite.SizeMode.CUSTOM;
        sprite.spriteFrame = bgFrame;
        sprite.color = new Color(246, 206, 168, 255);
    }

    const vignette = host.createNode(background, 'MenuVignetteOverlay');
    vignette.addComponent(UITransform).setContentSize(720, 1280);
    const vg = vignette.addComponent(Graphics);
    vg.fillColor = new Color(255, 166, 72, 26);
    vg.circle(0, 120, 290);
    vg.fill();
    vg.fillColor = new Color(245, 132, 48, 34);
    vg.circle(0, 110, 190);
    vg.fill();
    vg.fillColor = new Color(235, 148, 68, 22);
    vg.rect(-360, -140, 720, 420);
    vg.fill();
    vg.fillColor = new Color(18, 12, 10, 165);
    vg.rect(-360, 390, 720, 250);
    vg.fill();
    vg.fillColor = new Color(18, 12, 10, 88);
    vg.rect(-360, 290, 720, 100);
    vg.fill();
    vg.fillColor = new Color(16, 11, 9, 188);
    vg.rect(-360, -640, 720, 420);
    vg.fill();
    vg.fillColor = new Color(16, 11, 9, 92);
    vg.rect(-360, -220, 720, 140);
    vg.fill();
    vg.fillColor = new Color(14, 10, 8, 82);
    vg.rect(-360, -640, 64, 1280);
    vg.rect(296, -640, 64, 1280);
    vg.fill();
    vg.fillColor = new Color(10, 7, 5, 160);
    vg.ellipse(0, -18, 132, 24);
    vg.fill();

    const emberSpecs = [
        { x: -210, y: -40, r: 3.5, dy: 240, dur: 4.2, delay: 0.0 },
        { x: -115, y: 20, r: 2.5, dy: 210, dur: 3.8, delay: 0.9 },
        { x: 135, y: -20, r: 3.0, dy: 230, dur: 4.5, delay: 0.4 },
        { x: 225, y: 30, r: 2.5, dy: 190, dur: 3.6, delay: 1.5 },
        { x: -45, y: 60, r: 2.2, dy: 180, dur: 3.4, delay: 2.1 },
        { x: 65, y: -60, r: 3.2, dy: 250, dur: 4.8, delay: 1.1 }
    ];
    for (let i = 0; i < emberSpecs.length; i++) {
        const spec = emberSpecs[i];
        const ember = host.createNode(background, `MenuEmber${i}`, spec.x, spec.y);
        const eg = ember.addComponent(Graphics);
        eg.fillColor = i % 2 === 0 ? new Color(255, 196, 98, 210) : new Color(255, 138, 64, 190);
        eg.circle(0, 0, spec.r);
        eg.fill();
        const op = ember.addComponent(UIOpacity);
        op.opacity = 0;
        const driftX = (i % 2 === 0 ? 1 : -1) * 18;
        tween(ember)
            .delay(spec.delay)
            .repeatForever(
                tween()
                    .call(() => ember.setPosition(spec.x, spec.y))
                    .to(spec.dur, { position: new Vec3(spec.x + driftX, spec.y + spec.dy, 0) })
            )
            .start();
        tween(op)
            .delay(spec.delay)
            .repeatForever(
                tween()
                    .call(() => { op.opacity = 185; })
                    .to(spec.dur, { opacity: 0 })
            )
            .start();
    }

    // 2. 顶部栏（避让 95px 抖音胶囊区：top = 100）
    const topLayout = host.createNode(gameRoot, 'MenuTopBarLayout');
    topLayout.addComponent(UITransform).setContentSize(720, 76);
    const topWidget = topLayout.addComponent(Widget);
    topWidget.isAlignTop = true;
    topWidget.top = 100;
    topWidget.isAlignHorizontalCenter = true;
    handles.topHudLayoutNode = topLayout;
    handles.adNoticeLabel = host.createLabel(gameRoot, '', 0, 445, 15, THEME.GOLD_AMBER);
    handles.adNoticeLabel.node.getComponent(UITransform)!.setContentSize(620, 28);
    handles.adNoticeLabel.enableWrapText = false;

    const powerPanel = host.createPanel(
        topLayout, 'MenuPowerPanel', -194, 0, 284, 76, false, false, null
    );
    handles.powerLabel = host.createLabel(powerPanel, '', 0, 15, 17, THEME.HIGHLIGHT_GOLD);
    handles.powerLabel.node.getComponent(UITransform)!.setContentSize(256, 28);
    handles.powerLabel.enableWrapText = false;
    handles.powerLabel.overflow = Label.Overflow.SHRINK;
    handles.goldLabel = host.createLabel(powerPanel, '', 0, -15, 16, THEME.GOLD_AMBER);
    handles.goldLabel.node.getComponent(UITransform)!.setContentSize(256, 26);
    handles.goldLabel.enableWrapText = false;
    handles.goldLabel.overflow = Label.Overflow.SHRINK;
    handles.adGoldButton = host.createStyledButton(
        topLayout, 'MenuAdGoldButton', 42, 0, 156, 76,
        () => ctx.onClaimDailyAdGold(), THEME.GOLD_AMBER, 84, 'primaryGold'
    );
    ctx.drawRewardVideoIcon(handles.adGoldButton.node, -44, 0, 0.86);
    const adGoldTitle = host.createLabel(handles.adGoldButton.node, '+100金币', 18, 12, 16, THEME.HIGHLIGHT_GOLD, 2);
    adGoldTitle.isBold = true;
    adGoldTitle.node.getComponent(UITransform)!.setContentSize(96, 24);
    adGoldTitle.enableWrapText = false;
    handles.adGoldRemainingLabel = host.createLabel(
        handles.adGoldButton.node,
        `看广告 ${DAILY_AD_GOLD_LIMIT - save.dailyAdGoldCount}/5`,
        18,
        -14,
        13,
        THEME.TEXT_WARM_WHITE,
        2
    );
    handles.adGoldRemainingLabel.node.getComponent(UITransform)!.setContentSize(96, 20);
    handles.adGoldRemainingLabel.enableWrapText = false;

    const settings = host.createStyledButton(
        topLayout, 'MenuSettings', 274, 0, 120, 76,
        () => ctx.onOpenSettings(),
        THEME.BORDER_GOLD,
        84,
        'secondarySlate',
        ctx.btnSecondarySlateSprite
    );
    host.createLabel(settings.node, '设置', 0, 0, 18, THEME.TEXT_WARM_WHITE);

    // 3. 独立安全区主标题与副标题
    const titleArea = host.createNode(gameRoot, 'MenuTitleArea', 0, 384);
    titleArea.addComponent(UITransform).setContentSize(640, 92);
    handles.titleNode = titleArea;

    const title = host.createLabel(titleArea, '我的圆桌军团', 0, 20, 44, THEME.HIGHLIGHT_GOLD, 3);
    title.isBold = true;
    title.node.getComponent(UITransform)!.setContentSize(620, 58);

    const titleDivider = host.createNode(titleArea, 'MenuTitleDivider', 0, -12);
    titleDivider.addComponent(UITransform).setContentSize(300, 4);
    const divG = titleDivider.addComponent(Graphics);
    divG.strokeColor = new Color(245, 208, 118, 170);
    divG.lineWidth = 2;
    divG.moveTo(-140, 0);
    divG.lineTo(140, 0);
    divG.stroke();
    divG.fillColor = THEME.HIGHLIGHT_GOLD;
    divG.circle(0, 0, 3);
    divG.fill();

    const subtitle = host.createLabel(titleArea, '集结圆桌骑士，守卫圣盔谷', 0, -32, 18, THEME.TEXT_WARM_WHITE, 2);
    subtitle.node.getComponent(UITransform)!.setContentSize(560, 30);

    // 4. 中央英雄立绘 + 两侧辅助入口 + 脚下武器徽章
    const heroAura = host.createNode(gameRoot, 'MenuHeroAura', 0, 128);
    heroAura.addComponent(UITransform).setContentSize(300, 300);
    heroAura.addComponent(Graphics);
    handles.heroAuraNode = heroAura;

    const heroNode = host.createNode(gameRoot, 'MenuHero', 0, 132);
    heroNode.addComponent(UITransform).setContentSize(270, 310);
    const heroFrame = ctx.getHeroFrame();
    if (heroFrame) {
        handles.heroSprite = heroNode.addComponent(Sprite);
        handles.heroSprite.sizeMode = Sprite.SizeMode.CUSTOM;
        handles.heroSprite.spriteFrame = ctx.getCleanUnitFrame(heroFrame);
    } else {
        const heroGraphics = heroNode.addComponent(Graphics);
        heroGraphics.fillColor = new Color(55, 148, 88);
        heroGraphics.circle(0, 10, 52);
        heroGraphics.fill();
        heroGraphics.fillColor = new Color(226, 190, 146);
        heroGraphics.circle(0, 68, 28);
        heroGraphics.fill();
        heroGraphics.strokeColor = THEME.GOLD_AMBER;
        heroGraphics.lineWidth = 8;
        heroGraphics.moveTo(48, 4);
        heroGraphics.lineTo(106, 82);
        heroGraphics.stroke();
    }

    const daily = host.createStyledButton(
        gameRoot, 'MenuDailyBenefits', -274, 158, 116, 92,
        () => ctx.onOpenSignIn(),
        THEME.GOLD_AMBER,
        84,
        'secondarySlate',
        ctx.btnSecondarySlateSprite
    );
    host.createLabel(daily.node, '七日签到', 0, 0, 16, THEME.TEXT_WARM_WHITE);
    handles.signInRedDot = ctx.createRedDot(daily.node, 'SignInAvailableDot', 44, 32);

    handles.sidebarButton = host.createStyledButton(
        gameRoot, 'MenuSidebarReward', -274, 48, 124, 92,
        () => ctx.onOpenSidebarReward(),
        THEME.GOLD_AMBER,
        84,
        'secondarySlate',
        ctx.btnSecondarySlateSprite
    );
    host.createLabel(handles.sidebarButton.node, '侧边栏好礼', 0, 0, 15, THEME.TEXT_WARM_WHITE);
    handles.sidebarButton.node.active = ctx.sidebarSupported;

    const gallery = host.createStyledButton(
        gameRoot, 'MenuGallery', 274, 158, 124, 92,
        () => ctx.onOpenGallery(),
        THEME.SILVER_BLUE,
        84,
        'secondarySlate',
        ctx.btnSecondarySlateSprite
    );
    host.createLabel(gallery.node, '图鉴 / 成就', 0, 0, 15, THEME.TEXT_WARM_WHITE);
    handles.galleryRedDot = ctx.createRedDot(gallery.node, 'GalleryAchievementDot', 46, 30);

    const endlessRank = host.createStyledButton(
        gameRoot, 'MenuEndlessRank', 274, 48, 124, 92,
        () => ctx.onOpenEndlessRank(),
        THEME.GOLD_AMBER,
        84,
        'secondarySlate',
        ctx.btnSecondarySlateSprite
    );
    host.createLabel(endlessRank.node, '无尽排行', 0, 0, 15, THEME.TEXT_WARM_WHITE);

    const weaponBadge = host.createNode(gameRoot, 'MenuWeaponBadge', 0, -42);
    weaponBadge.addComponent(UITransform).setContentSize(252, 42);
    const wbg = weaponBadge.addComponent(Graphics);
    wbg.fillColor = new Color(20, 16, 14, 228);
    wbg.roundRect(-126, -21, 252, 42, 18);
    wbg.fill();
    wbg.strokeColor = THEME.BORDER_GOLD;
    wbg.lineWidth = 2;
    wbg.roundRect(-126, -21, 252, 42, 18);
    wbg.stroke();
    handles.weaponLabel = host.createLabel(
        weaponBadge,
        ctx.currentWeapon === 'hammer'
            ? '雷霆战锤 · 已装备'
            : ctx.currentWeapon === 'blade'
                ? '烈焰大刀 · 已装备'
                : '散弹枪 · 已装备',
        0,
        0,
        16,
        THEME.GOLD_AMBER,
        2
    );
    handles.weaponLabel.node.getComponent(UITransform)!.setContentSize(230, 32);

    const skinBtn = host.createStyledButton(
        gameRoot,
        'MenuHeroSkinButton',
        204,
        -42,
        118,
        42,
        () => ctx.onOpenHeroSkins(),
        THEME.GOLD_AMBER,
        84,
        'default',
        null
    );
    host.createLabel(skinBtn.node, '外观皮肤', 0, 0, 15, THEME.HIGHLIGHT_GOLD, 1);

    // 5. 关卡选择区
    const stageCard = host.createStyledButton(
        gameRoot, 'MenuStageCard', 0, -166, 468, 172,
        () => ctx.onOpenStageSelect(),
        THEME.BORDER_GOLD,
        84,
        'secondarySlate',
        ctx.btnSecondarySlateSprite
    );
    handles.stageLabel = host.createLabel(stageCard.node, '', 0, 26, 24, THEME.HIGHLIGHT_GOLD, 2);
    handles.stageLabel.node.getComponent(UITransform)!.setContentSize(390, 34);
    handles.stageHintLabel = host.createLabel(stageCard.node, '点击查看全部已解锁关卡', 0, -4, 15, THEME.TEXT_WARM_GRAY, 2);
    handles.stageHintLabel.node.getComponent(UITransform)!.setContentSize(390, 24);
    handles.nextUnlockLabel = host.createLabel(stageCard.node, '', 0, -30, 14, THEME.GOLD_AMBER, 2);
    handles.nextUnlockLabel.node.getComponent(UITransform)!.setContentSize(390, 24);
    handles.stageSelectRedDot = ctx.createRedDot(stageCard.node, 'StageSelectRedDot', 214, 68);

    const previousStage = host.createStyledButton(
        gameRoot, 'MenuPreviousStage', -292, -166, 84, 84,
        () => ctx.onChangeStage(-1),
        THEME.SILVER_BLUE,
        84,
        'secondarySlate',
        undefined,
        'btn_square_icon'
    );
    host.createLabel(previousStage.node, '‹', 0, 2, 40, THEME.HIGHLIGHT_GOLD, 2);

    const nextStage = host.createStyledButton(
        gameRoot, 'MenuNextStage', 292, -166, 84, 84,
        () => ctx.onChangeStage(1),
        THEME.SILVER_BLUE,
        84,
        'secondarySlate',
        undefined,
        'btn_square_icon'
    );
    host.createLabel(nextStage.node, '›', 0, 2, 40, THEME.HIGHLIGHT_GOLD, 2);

    // 6. 主次行动按钮区（快捷模式栏：每日挑战 / 无尽守城 / 王座讨伐）
    const endlessUnlocked = save.maxCompletedStage >= ENDLESS_UNLOCK_STAGE;
    const dailyUnlocked = save.maxCompletedStage >= DAILY_CHALLENGE_UNLOCK_STAGE;
    const throneUnlocked = ctx.isThroneRaidUnlocked();
    const shortcutSlots: Array<'daily' | 'endless' | 'throne'> = [];
    if (dailyUnlocked) shortcutSlots.push('daily');
    if (endlessUnlocked) shortcutSlots.push('endless');
    shortcutSlots.push('throne'); // 始终展示王座讨伐入口（未解锁时显示 15关解锁 提示）

    const hasShortcutRow = shortcutSlots.length > 0;
    const slotCount = shortcutSlots.length;
    const slotGap = 16;
    const slotW = slotCount === 3 ? 212 : slotCount === 2 ? 288 : 360;
    const rowTotalW = slotCount * slotW + (slotCount - 1) * slotGap;

    shortcutSlots.forEach((slotKey, idx) => {
        const slotX = Math.round(-rowTotalW / 2 + slotW / 2 + idx * (slotW + slotGap));
        if (slotKey === 'daily') {
            handles.dailyChallengeButton = host.createStyledButton(
                gameRoot, 'MenuDailyChallengeShortcut', slotX, -304, slotW, 84,
                () => ctx.onStartDailyChallenge(),
                THEME.ALLY_GREEN,
                84,
                'secondarySlate',
                ctx.btnSecondarySlateSprite
            );
            const clearedToday = ctx.isDailyChallengeClearedToday();
            const dText = slotCount === 3
                ? (clearedToday ? '每日挑战\n今日已通关' : `每日挑战\n+${DAILY_CHALLENGE_REWARD_GOLD}金`)
                : (clearedToday ? '每日挑战 · 今日已通关' : `每日挑战 · +${DAILY_CHALLENGE_REWARD_GOLD}金`);
            const dLbl = host.createLabel(handles.dailyChallengeButton.node, dText, 0, 0, slotCount === 3 ? 15 : 16, THEME.TEXT_WARM_WHITE, 2);
            dLbl.lineHeight = 20;
            handles.dailyChallengeRedDot = ctx.createRedDot(handles.dailyChallengeButton.node, 'DailyChallengeDot', slotW / 2 - 18, 28);
            handles.dailyChallengeRedDot.active = !clearedToday;
        } else if (slotKey === 'endless') {
            handles.endlessButton = host.createStyledButton(
                gameRoot, 'MenuEndlessShortcut', slotX, -304, slotW, 84,
                () => ctx.onStartEndless(),
                THEME.GOLD_AMBER,
                84,
                'secondarySlate',
                ctx.btnSecondarySlateSprite
            );
            const eText = slotCount === 3
                ? `无尽守城\n最高${save.highestEndlessWave}波`
                : `无尽守城 · 最高${save.highestEndlessWave}波`;
            const eLbl = host.createLabel(handles.endlessButton.node, eText, 0, 0, slotCount === 3 ? 15 : 16, THEME.HIGHLIGHT_GOLD, 2);
            eLbl.lineHeight = 20;
        } else {
            const kingTier = ctx.getThroneRaidTier();
            const freeLeft = ctx.getThroneRaidFreeRemaining();
            handles.throneRaidButton = host.createStyledButton(
                gameRoot, 'MenuThroneRaidShortcut', slotX, -304, slotW, 84,
                () => ctx.onOpenThroneRaid(),
                throneUnlocked ? new Color(192, 96, 255, 255) : THEME.DISABLED_GRAY,
                84,
                'secondarySlate',
                ctx.btnSecondarySlateSprite
            );
            const tText = throneUnlocked
                ? (slotCount === 3 ? `王座讨伐\nLv.${kingTier} · 免费${freeLeft}` : `王座讨伐 · Lv.${kingTier}（免费${freeLeft}次）`)
                : (slotCount === 3 ? `王座讨伐\n${THRONE_RAID_UNLOCK_STAGE}关解锁` : `王座讨伐 · ${THRONE_RAID_UNLOCK_STAGE}关解锁`);
            const tLbl = host.createLabel(
                handles.throneRaidButton.node,
                tText,
                0,
                0,
                slotCount === 3 ? 15 : 16,
                throneUnlocked ? new Color(232, 168, 255, 255) : THEME.TEXT_WARM_GRAY,
                2
            );
            tLbl.lineHeight = 20;
            if (!throneUnlocked) host.setButtonState(handles.throneRaidButton, 'disabled');
            handles.throneRaidRedDot = ctx.createRedDot(handles.throneRaidButton.node, 'ThroneRaidDot', slotW / 2 - 18, 28);
            handles.throneRaidRedDot.active = throneUnlocked && freeLeft > 0;
        }
    });

    const startBtnY = hasShortcutRow ? -414 : -358;
    const startBtnH = hasShortcutRow ? 94 : 100;
    handles.startButton = host.createStyledButton(
        gameRoot, 'MenuStartBattle', 0, startBtnY, 436, startBtnH,
        () => ctx.onStartCampaign(ctx.currentStage),
        THEME.ALLY_GREEN,
        84,
        'primaryGold',
        ctx.btnPrimaryGoldSprite
    );
    const startLabel = host.createLabel(handles.startButton.node, '开始战斗', 0, 0, 28, THEME.TEXT_WARM_WHITE, 3);
    startLabel.isBold = true;

    // 7. 底部 3 个导航按钮
    const bottomLayout = host.createNode(gameRoot, 'MenuBottomNavigation');
    bottomLayout.addComponent(UITransform).setContentSize(720, 118);
    const bottomWidget = bottomLayout.addComponent(Widget);
    bottomWidget.isAlignBottom = true;
    bottomWidget.bottom = 35;
    bottomWidget.isAlignHorizontalCenter = true;
    handles.bottomDockLayoutNode = bottomLayout;

    host.createPanel(bottomLayout, 'MenuBottomPanel', 0, 0, 688, 108, true, false);

    const camp = host.createStyledButton(
        bottomLayout, 'MenuCamp', -222, 0, 204, 84,
        () => ctx.onOpenCamp(),
        THEME.BORDER_GOLD,
        84,
        'secondarySlate',
        ctx.btnSecondarySlateSprite
    );
    host.createLabel(camp.node, '营地 / 武器库', 0, 0, 17, THEME.TEXT_WARM_WHITE);
    handles.campRedDot = host.createNode(camp.node, 'UpgradeAvailableDot', 86, 28);
    const dot = handles.campRedDot.addComponent(Graphics);
    dot.fillColor = THEME.ENEMY_RED;
    dot.circle(0, 0, 8);
    dot.fill();
    dot.strokeColor = THEME.HIGHLIGHT_GOLD;
    dot.lineWidth = 2;
    dot.circle(0, 0, 8);
    dot.stroke();

    const stageNav = host.createStyledButton(
        bottomLayout, 'MenuStageSelect', 0, 0, 204, 84,
        () => ctx.onOpenStageSelect(),
        THEME.SILVER_BLUE,
        84,
        'secondarySlate',
        ctx.btnSecondarySlateSprite
    );
    host.createLabel(stageNav.node, '选关 / 挑战', 0, 0, 17, THEME.TEXT_WARM_WHITE);

    const activity = host.createStyledButton(
        bottomLayout, 'MenuActivity', 222, 0, 204, 84,
        () => ctx.onOpenDailyTasks(),
        THEME.BORDER_GOLD,
        84,
        'secondarySlate',
        ctx.btnSecondarySlateSprite
    );
    host.createLabel(activity.node, '每日活动', 0, 0, 17, THEME.TEXT_WARM_WHITE);
    handles.dailyTaskRedDot = ctx.createRedDot(activity.node, 'DailyTaskClaimableDot', 88, 30);

    host.setLayerRecursively(gameRoot);
}

export function getNextMenuUnlockHint(ctx: MainMenuContext): string {
    const upcoming: { stage: number; name: string }[] = [];
    for (const type of Object.keys(ctx.soldierUnlockStage) as SoldierType[]) {
        if (!ctx.isSoldierUnlocked(type)) {
            upcoming.push({ stage: ctx.soldierUnlockStage[type], name: ctx.soldierConfig[type].name });
        }
    }
    for (const skill of Object.keys(ctx.skillUnlockStage) as SkillType[]) {
        const stage = ctx.skillUnlockStage[skill];
        if (stage !== undefined && stage > 0 && !ctx.isSkillUnlocked(skill)) {
            upcoming.push({ stage, name: ctx.skillNames[skill] });
        }
    }
    if (upcoming.length === 0) return '下一解锁：全兵种与技能已解锁';
    const nextStage = Math.min(...upcoming.map((unlock) => unlock.stage));
    const names = upcoming.filter((unlock) => unlock.stage === nextStage).map((unlock) => unlock.name);
    return `下一解锁：通关第 ${nextStage} 关解锁 ${names.join(' / ')}`;
}

export function refreshMainMenuUIView(ctx: MainMenuContext) {
    const { host, save, handles } = ctx;
    const dailyTasksReset = ctx.resetDailyTasksIfNeeded();
    const dailyAdGoldReset = ctx.resetDailyAdGoldIfNeeded();
    if (dailyTasksReset || dailyAdGoldReset) ctx.savePersistentData();
    if (handles.powerLabel) {
        const power = 100 +
            save.healthLevel * 22 +
            save.attackLevel * 18 +
            save.weaponLevel * 14 +
            save.skillPowerLevel * 12 +
            (save.legionLevel ?? 0) * 20 +
            (save.fortressLevel ?? 0) * 15 +
            (save.bladeUnlocked ? 50 : 0);
        const rank = getHonorRank(save.honorPoints);
        handles.powerLabel.string = `${rank.title} · 战力 ${power}`;
    }
    if (handles.goldLabel) {
        const curStamina = save.stamina ?? 100;
        handles.goldLabel.string = `金币 ${save.gold} · 体力 ${curStamina}/100`;
    }
    if (handles.adGoldRemainingLabel) {
        const remaining = Math.max(0, DAILY_AD_GOLD_LIMIT - save.dailyAdGoldCount);
        handles.adGoldRemainingLabel.string = remaining > 0 ? `看广告 ${remaining}/5` : '今日已满';
    }
    if (handles.adGoldButton) {
        const canClaim = save.dailyAdGoldCount < DAILY_AD_GOLD_LIMIT && !ctx.isRewardedVideoAdShowing;
        host.setButtonState(
            handles.adGoldButton,
            canClaim ? 'available' : 'disabled'
        );
        Tween.stopAllByTarget(handles.adGoldButton.node);
        if (canClaim) {
            tween(handles.adGoldButton.node)
                .to(0.75, { scale: new Vec3(1.03, 1.03, 1) })
                .to(0.75, { scale: new Vec3(1, 1, 1) })
                .union()
                .repeatForever()
                .start();
        } else {
            handles.adGoldButton.node.setScale(1, 1, 1);
        }
    }
    if (handles.stageLabel) {
        handles.stageLabel.string = `第 ${ctx.currentStage} 关 · ${ctx.stageNames[ctx.currentStage - 1]}`;
    }
    if (handles.stageHintLabel) {
        handles.stageHintLabel.string = `已解锁 1 – ${Math.min(30, save.maxCompletedStage + 1)} 关 · 点击选择关卡`;
    }
    if (handles.nextUnlockLabel) handles.nextUnlockLabel.string = getNextMenuUnlockHint(ctx);
    if (handles.heroSprite) {
        const frame = ctx.getHeroFrame();
        handles.heroSprite.spriteFrame = frame ? ctx.getCleanUnitFrame(frame) : null;
        const skin = getHeroSkinConfig(save.equippedHeroSkin);
        handles.heroSprite.color = skin.tint;
        if (handles.heroAuraNode?.isValid) {
            handles.heroAuraNode.active = skin.hasAura;
            const ag = handles.heroAuraNode.getComponent(Graphics);
            if (ag) {
                ag.clear();
                if (skin.hasAura) {
                    ag.fillColor = new Color(skin.auraColor.r, skin.auraColor.g, skin.auraColor.b, 38);
                    ag.circle(0, 0, 132);
                    ag.fill();
                    ag.strokeColor = new Color(skin.accentColor.r, skin.accentColor.g, skin.accentColor.b, 95);
                    ag.lineWidth = 2;
                    ag.circle(0, 0, 138);
                    ag.stroke();
                    ag.strokeColor = new Color(skin.auraColor.r, skin.auraColor.g, skin.auraColor.b, 155);
                    ag.lineWidth = 4;
                    ag.circle(0, 0, 128);
                    ag.stroke();
                }
            }
        }
    }
    if (handles.weaponLabel) {
        handles.weaponLabel.string = ctx.currentWeapon === 'hammer'
            ? '雷霆战锤 · 已装备'
            : ctx.currentWeapon === 'blade'
                ? '烈焰大刀 · 已装备'
                : '散弹枪 · 已装备';
    }
    if (handles.campRedDot) {
        const bladeAffordable = !save.bladeUnlocked && save.gold >= 500;
        const hammerAffordable = !save.hammerUnlocked && save.gold >= 800;
        const upgradeAffordable = (['health', 'attack', 'weapon', 'skill', 'legion', 'fortress'] as PermanentUpgrade[]).some(
            (type) => ctx.getUpgradeLevel(type) < ctx.getUpgradeMaxLevel(type) && save.gold >= ctx.getUpgradeCost(type)
        );
        handles.campRedDot.active = bladeAffordable || hammerAffordable || upgradeAffordable;
    }
    if (handles.signInRedDot) {
        handles.signInRedDot.active = save.signInDays < SIGN_IN_REWARDS.length &&
            save.lastSignInDate !== ctx.getLocalDateString();
    }
    if (handles.dailyTaskRedDot) handles.dailyTaskRedDot.active = ctx.hasClaimableDailyTaskReward();
    if (handles.galleryRedDot) handles.galleryRedDot.active = ctx.hasClaimableAchievement();
    if (handles.dailyChallengeRedDot) handles.dailyChallengeRedDot.active = !ctx.isDailyChallengeClearedToday();
    if (handles.throneRaidRedDot) handles.throneRaidRedDot.active = ctx.isThroneRaidUnlocked() && ctx.getThroneRaidFreeRemaining() > 0;
    if (handles.stageSelectRedDot) handles.stageSelectRedDot.active = ctx.hasClaimableStarChest();
}
