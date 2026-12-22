import { Color, Graphics, Label, Node, Sprite, SpriteFrame, UIOpacity, UITransform } from 'cc';
import {
    ACHIEVEMENTS,
    BOSS_KILL_MILESTONES,
    ENEMY_CONFIG,
    ENEMY_GALLERY_HINTS,
    ENEMY_GALLERY_NAMES,
    ENEMY_KILL_MILESTONES,
    ENEMY_TYPES,
    getHonorRank,
    getNextHonorRank,
    SKILL_GALLERY_EFFECTS,
    THEME
} from './config';
import type { AchievementMetric, EnemyType, SaveData, SkillType, SoldierType, UIButtonHandle } from './types';
import { createModalOverlay, type ModalHost } from './ui_modals';
import { drawSiegeCartVector } from './ui_icons';

export interface GalleryModalContext {
    host: ModalHost;
    save: SaveData;
    btnSecondarySlateSprite: SpriteFrame | null;
    soldierConfig: Record<SoldierType, { name: string; cost: number; hp: number; damage: number }>;
    soldierUnlockStage: Record<SoldierType, number>;
    skillNames: Record<SkillType, string>;
    skillCooldowns: Record<SkillType, number>;
    enemyFrames: Record<EnemyType, SpriteFrame | null>;
    fallbackOrcSprite: SpriteFrame | null;
    fallbackTrollSprite: SpriteFrame | null;
    isSoldierUnlocked: (type: SoldierType) => boolean;
    isSkillUnlocked: (skill: SkillType) => boolean;
    skillUnlockDescription: (skill: SkillType) => string;
    getSoldierFrame: (type: SoldierType) => SpriteFrame | null;
    getCleanUnitFrame: (frame: SpriteFrame) => SpriteFrame;
    drawSoldierIcon: (node: Node, type: SoldierType) => void;
    drawSkillIcon: (node: Node, skill: SkillType, size?: number) => void;
    getAchievementProgress: (metric: AchievementMetric) => number;
    onClaimAchievement: (id: string) => boolean;
    getEnemyBonusPct: (type: EnemyType) => number;
    onClaimEnemyMilestone: (type: EnemyType) => boolean;
}

export function openGalleryModalView(ctx: GalleryModalContext) {
    const { host, save } = ctx;
    const overlay = createModalOverlay(host, 'GalleryOverlay', 'gallery', 230);
    if (!overlay) return;

    const panel = host.createPanel(overlay, 'GalleryPanel', 0, 0, 640, 1040, true, true);
    host.createLabel(panel, '军团图鉴', 0, 466, 28, THEME.HIGHLIGHT_GOLD);
    const close = host.createStyledButton(panel, 'GalleryClose', 270, 466, 84, 84, () => host.closeModal(), THEME.ENEMY_RED);
    host.createLabel(close.node, '关闭', 0, 0, 15, THEME.TEXT_WARM_WHITE);

    const categoryNames = ['我方兵种', '英雄技能', '敌军图鉴', '里程碑'];
    const tabButtons: UIButtonHandle[] = [];
    const tabLabels: Label[] = [];
    const tabBorders: Node[] = [];
    let selectedCategory = 0;
    let enemyPage = 0;
    let achievementPage = 0;
    let refreshGallery = () => {};
    let enemyDot: Node | null = null;
    let achievementDot: Node | null = null;
    const tabXs = [-225, -75, 75, 225];
    categoryNames.forEach((name, index) => {
        const tab = host.createStyledButton(
            panel,
            `GalleryTab_${index}`,
            tabXs[index],
            374,
            140,
            72,
            () => {
                selectedCategory = index;
                enemyPage = 0;
                achievementPage = 0;
                refreshGallery();
            },
            THEME.BORDER_GOLD,
            84,
            'secondarySlate',
            ctx.btnSecondarySlateSprite
        );
        tabButtons.push(tab);
        const label = host.createLabel(tab.node, name, 0, 0, 16, THEME.TEXT_WARM_WHITE);
        tabLabels.push(label);
        const border = host.createNode(tab.node, 'SelectedGoldBorder');
        border.addComponent(UITransform).setContentSize(140, 72);
        const borderGraphics = border.addComponent(Graphics);
        borderGraphics.strokeColor = THEME.HIGHLIGHT_GOLD;
        borderGraphics.lineWidth = 3;
        borderGraphics.roundRect(-69, -35, 138, 70, 10);
        borderGraphics.stroke();
        border.active = false;
        tabBorders.push(border);
        if (index === 2 || index === 3) {
            const dot = host.createNode(tab.node, index === 2 ? 'EnemyTabDot' : 'AchievementTabDot', 54, 22);
            dot.addComponent(UITransform).setContentSize(14, 14);
            const dg = dot.addComponent(Graphics);
            dg.fillColor = THEME.ENEMY_RED;
            dg.circle(0, 0, 7);
            dg.fill();
            dg.strokeColor = THEME.HIGHLIGHT_GOLD;
            dg.lineWidth = 1.5;
            dg.circle(0, 0, 7);
            dg.stroke();
            if (index === 2) enemyDot = dot;
            else achievementDot = dot;
        }
    });

    const galleryContent = host.createNode(panel, 'GalleryContent');
    const soldierCards = host.createNode(galleryContent, 'SoldierCards');
    const skillCards = host.createNode(galleryContent, 'SkillCards');
    const enemyCards = host.createNode(galleryContent, 'EnemyCards');
    const achievementCards = host.createNode(galleryContent, 'AchievementCards');
    const enemyPageRoots: Node[] = [];
    const achievementPageRoots: Node[] = [];
    const galleryCardWidth = 286;
    const galleryCardHeight = 236;
    const cardPosition = (index: number) => ({
        x: index % 2 === 0 ? -148 : 148,
        y: 190 - Math.floor(index / 2) * 244
    });

    const createStatusTag = (card: Node, unlocked: boolean) => {
        const tag = host.createNode(card, 'UnlockStatus', 0, 66);
        tag.addComponent(UITransform).setContentSize(100, 26);
        const graphics = tag.addComponent(Graphics);
        graphics.fillColor = unlocked ? new Color(31, 75, 48, 240) : new Color(55, 49, 45, 240);
        graphics.roundRect(-50, -13, 100, 26, 8);
        graphics.fill();
        graphics.strokeColor = unlocked ? THEME.HIGHLIGHT_GOLD : THEME.TEXT_WARM_GRAY;
        graphics.lineWidth = 1.5;
        graphics.roundRect(-50, -13, 100, 26, 8);
        graphics.stroke();
        const label = host.createLabel(
            tag,
            unlocked ? '已解锁' : '未解锁',
            0,
            0,
            13,
            unlocked ? THEME.HIGHLIGHT_GOLD : THEME.TEXT_WARM_GRAY
        );
        label.node.getComponent(UITransform)!.setContentSize(92, 22);
    };

    const drawLockMark = (parent: Node) => {
        const lock = host.createNode(parent, 'GalleryLockMark', 0, 10);
        lock.addComponent(UITransform).setContentSize(36, 36);
        const graphics = lock.addComponent(Graphics);
        graphics.strokeColor = THEME.TEXT_WARM_GRAY;
        graphics.lineWidth = 3;
        graphics.circle(0, 5, 7);
        graphics.stroke();
        graphics.fillColor = new Color(116, 106, 98, 255);
        graphics.roundRect(-11, -11, 22, 17, 3);
        graphics.fill();
        graphics.fillColor = THEME.PANEL_BG;
        graphics.circle(0, -3, 2);
        graphics.fill();
        graphics.rect(-1, -8, 2, 5);
        graphics.fill();
    };

    const createGalleryCard = (
        parent: Node,
        name: string,
        title: string,
        detail: string,
        unlocked: boolean,
        position: { x: number; y: number },
        drawPortrait: (portrait: Node) => void
    ) => {
        const card = host.createPanel(
            parent,
            name,
            position.x,
            position.y,
            galleryCardWidth,
            galleryCardHeight,
            false,
            unlocked
        );
        if (!unlocked) {
            const tint = host.createNode(card, 'LockedCardTint');
            tint.addComponent(UITransform).setContentSize(galleryCardWidth - 4, galleryCardHeight - 4);
            const tintGraphics = tint.addComponent(Graphics);
            tintGraphics.fillColor = new Color(7, 6, 6, 108);
            tintGraphics.roundRect(
                -galleryCardWidth / 2 + 2,
                -galleryCardHeight / 2 + 2,
                galleryCardWidth - 4,
                galleryCardHeight - 4,
                9
            );
            tintGraphics.fill();
        }

        const portrait = host.createNode(card, 'GalleryPortrait', 0, 8);
        portrait.addComponent(UITransform).setContentSize(92, 92);
        drawPortrait(portrait);
        if (!unlocked) {
            const opacity = portrait.addComponent(UIOpacity);
            opacity.opacity = 150;
            drawLockMark(portrait);
        }

        const titleLabel = host.createLabel(
            card,
            title,
            0,
            101,
            17,
            unlocked ? THEME.TEXT_WARM_WHITE : THEME.TEXT_WARM_GRAY,
            2
        );
        titleLabel.node.getComponent(UITransform)!.setContentSize(264, 28);
        createStatusTag(card, unlocked);

        const detailLabel = host.createLabel(
            card,
            detail,
            0,
            -82,
            unlocked ? 13 : 12,
            unlocked ? THEME.TEXT_WARM_WHITE : THEME.TEXT_WARM_GRAY,
            2
        );
        detailLabel.node.getComponent(UITransform)!.setContentSize(264, 48);
        return card;
    };

    (Object.keys(ctx.soldierConfig) as SoldierType[]).forEach((type, index) => {
        const config = ctx.soldierConfig[type];
        const unlocked = ctx.isSoldierUnlocked(type);
        const detail = unlocked
            ? `生命 ${config.hp} · 攻击 ${config.damage}\n费用 ${config.cost} 银`
            : `通关第 ${ctx.soldierUnlockStage[type]} 关解锁`;
        createGalleryCard(
            soldierCards,
            `GallerySoldier_${type}`,
            config.name,
            detail,
            unlocked,
            cardPosition(index),
            (portrait) => {
                const frame = ctx.getSoldierFrame(type);
                if (frame) {
                    const sprite = portrait.addComponent(Sprite);
                    sprite.sizeMode = Sprite.SizeMode.CUSTOM;
                    sprite.spriteFrame = ctx.getCleanUnitFrame(frame);
                    sprite.color = unlocked ? Color.WHITE : new Color(32, 28, 26, 210);
                } else {
                    ctx.drawSoldierIcon(portrait, type);
                    portrait.setScale(1.8, 1.8, 1);
                }
            }
        );
    });

    (Object.keys(ctx.skillNames) as SkillType[]).forEach((skill, index) => {
        const unlocked = ctx.isSkillUnlocked(skill);
        const detail = unlocked
            ? `冷却 ${ctx.skillCooldowns[skill]}s\n${SKILL_GALLERY_EFFECTS[skill]}`
            : ctx.skillUnlockDescription(skill);
        createGalleryCard(
            skillCards,
            `GallerySkill_${skill}`,
            ctx.skillNames[skill],
            detail,
            unlocked,
            cardPosition(index),
            (portrait) => {
                ctx.drawSkillIcon(portrait, skill, 84);
                if (!unlocked) {
                    const iconOpacity = portrait.addComponent(UIOpacity);
                    iconOpacity.opacity = 150;
                }
            }
        );
    });

    const enemyPageSize = 6;
    const enemyPageCount = Math.ceil(ENEMY_TYPES.length / enemyPageSize);
    const rebuildEnemyPages = () => {
        enemyCards.destroyAllChildren();
        enemyPageRoots.length = 0;
        for (let page = 0; page < enemyPageCount; page++) {
            const pageRoot = host.createNode(enemyCards, `EnemyPage_${page + 1}`);
            enemyPageRoots.push(pageRoot);
            ENEMY_TYPES.slice(page * enemyPageSize, (page + 1) * enemyPageSize).forEach((type, index) => {
                const config = ENEMY_CONFIG[type];
                const unlocked = save.maxCompletedStage + 1 >= config.unlockStage;
                const kills = save.enemyKills?.[type] ?? 0;
                const claimedList = save.enemyMilestoneClaimed?.[type] ?? [];
                const milestones = type === 'skeletonKing' ? BOSS_KILL_MILESTONES : ENEMY_KILL_MILESTONES;
                const nextMilestone = milestones.find((m) => !claimedList.includes(m.target));
                const claimableMilestone = milestones.find(
                    (m) => kills >= m.target && !claimedList.includes(m.target)
                );
                const bonusPct = ctx.getEnemyBonusPct(type);
                const milestoneText = nextMilestone
                    ? `击杀 ${kills}/${nextMilestone.target} · 克制 +${bonusPct}%`
                    : `击杀 ${kills} · 满级克制 +${bonusPct}%`;
                const detail = unlocked
                    ? `${ENEMY_GALLERY_HINTS[type].split('\n')[0]}\n${milestoneText}`
                    : `推进至第 ${config.unlockStage} 关遭遇后解锁`;
                const card = createGalleryCard(
                    pageRoot,
                    `GalleryEnemy_${type}`,
                    ENEMY_GALLERY_NAMES[type],
                    detail,
                    unlocked,
                    cardPosition(index),
                    (portrait) => {
                        if (type === 'siegeCart') {
                            drawSiegeCartVector(portrait, 1.05, !unlocked);
                            return;
                        }
                        const frame = ctx.enemyFrames[type] || ctx.fallbackOrcSprite || ctx.fallbackTrollSprite;
                        if (!frame) return;
                        const sprite = portrait.addComponent(Sprite);
                        sprite.sizeMode = Sprite.SizeMode.CUSTOM;
                        sprite.spriteFrame = ctx.getCleanUnitFrame(frame);
                        if (!unlocked) {
                            sprite.color = new Color(32, 28, 26, 210);
                        } else if (type === 'necromancer') {
                            sprite.color = new Color(138, 255, 178, 255);
                        } else {
                            sprite.color = Color.WHITE;
                        }
                    }
                );
                if (claimableMilestone) {
                    const claimBtn = host.createStyledButton(
                        card,
                        `ClaimEnemyMilestone_${type}`,
                        86,
                        56,
                        96,
                        36,
                        () => {
                            if (ctx.onClaimEnemyMilestone(type)) {
                                rebuildEnemyPages();
                                refreshGallery();
                            }
                        },
                        THEME.ALLY_GREEN,
                        84,
                        'secondarySlate',
                        ctx.btnSecondarySlateSprite
                    );
                    host.setButtonState(claimBtn, 'available');
                    host.createLabel(claimBtn.node, `领+${claimableMilestone.rewardGold}金`, 0, 0, 12, THEME.HIGHLIGHT_GOLD);
                }
            });
            pageRoot.active = page === enemyPage;
        }
    };
    rebuildEnemyPages();

    const achievementPageSize = 4;
    let achievementFilter: 'active' | 'done' = 'active';
    let achievementPageCount = 1;
    const getFilteredAchievements = () => {
        if (achievementFilter === 'done') {
            return ACHIEVEMENTS.filter((ach) => save.achievementClaimed.includes(ach.id));
        }
        // 进行中优先把“可领取”排在最前
        return ACHIEVEMENTS
            .filter((ach) => !save.achievementClaimed.includes(ach.id))
            .slice()
            .sort((a, b) => {
                const aReady = ctx.getAchievementProgress(a.metric) >= a.target ? 1 : 0;
                const bReady = ctx.getAchievementProgress(b.metric) >= b.target ? 1 : 0;
                return bReady - aReady;
            });
    };
    const drawHonorBadge = (parent: Node, rankColor: Color, level: number) => {
        const badge = host.createNode(parent, 'HonorRankBadge', -240, 0);
        badge.addComponent(UITransform).setContentSize(64, 68);
        const g = badge.addComponent(Graphics);
        // 盾牌轮廓（纯矢量零包体增量）
        g.fillColor = new Color(20, 24, 34, 255);
        g.moveTo(0, 30);
        g.lineTo(26, 18);
        g.lineTo(22, -12);
        g.lineTo(0, -30);
        g.lineTo(-22, -12);
        g.lineTo(-26, 18);
        g.close();
        g.fill();
        g.strokeColor = rankColor;
        g.lineWidth = 3;
        g.moveTo(0, 30);
        g.lineTo(26, 18);
        g.lineTo(22, -12);
        g.lineTo(0, -30);
        g.lineTo(-22, -12);
        g.lineTo(-26, 18);
        g.close();
        g.stroke();
        // 内嵌星徽
        g.fillColor = rankColor;
        g.circle(0, 4, 10);
        g.fill();
        const lvLbl = host.createLabel(badge, `${level}`, 0, 4, 14, THEME.OUTLINE_DARK, 0);
        lvLbl.isBold = true;
    };
    const rebuildAchievementPages = () => {
        achievementCards.destroyAllChildren();
        achievementPageRoots.length = 0;

        // 顶部：军团荣誉等级条 + 当前军衔徽章 + 筛选按钮
        const honorPoints = Math.max(0, save.honorPoints || 0);
        const rank = getHonorRank(honorPoints);
        const nextRank = getNextHonorRank(honorPoints);
        const honorPanel = host.createPanel(achievementCards, 'HonorRankBanner', 0, 268, 580, 106, false, true);
        drawHonorBadge(honorPanel, rank.color, rank.level);

        const rankLbl = host.createLabel(honorPanel, `${rank.title}`, -192, 26, 20, rank.color);
        rankLbl.node.getComponent(UITransform)!.setAnchorPoint(0, 0.5);
        rankLbl.node.getComponent(UITransform)!.setContentSize(200, 28);
        rankLbl.horizontalAlign = Label.HorizontalAlign.LEFT;

        const bonusLbl = host.createLabel(
            honorPanel,
            nextRank
                ? `荣誉 ${honorPoints}/${nextRank.minPoints} · 开局+${rank.startSilverBonus}银`
                : `荣誉 ${honorPoints}（已满阶）· 开局+${rank.startSilverBonus}银`,
            -192,
            0,
            13,
            THEME.TEXT_WARM_WHITE
        );
        bonusLbl.node.getComponent(UITransform)!.setAnchorPoint(0, 0.5);
        bonusLbl.node.getComponent(UITransform)!.setContentSize(244, 22);
        bonusLbl.horizontalAlign = Label.HorizontalAlign.LEFT;

        const prevPts = rank.minPoints;
        const span = nextRank ? Math.max(1, nextRank.minPoints - prevPts) : 1;
        const honorRatio = nextRank ? Math.max(0, Math.min(1, (honorPoints - prevPts) / span)) : 1;
        const hBar = host.createNode(honorPanel, 'HonorProgressBar', -70, -26);
        const hg = hBar.addComponent(Graphics);
        hg.fillColor = THEME.OUTLINE_DARK;
        hg.roundRect(-122, -6, 244, 12, 5);
        hg.fill();
        if (honorRatio > 0) {
            hg.fillColor = rank.color;
            hg.roundRect(-120, -4, Math.max(6, 240 * honorRatio), 8, 4);
            hg.fill();
        }
        hg.strokeColor = THEME.BORDER_GOLD;
        hg.lineWidth = 1.2;
        hg.roundRect(-122, -6, 244, 12, 5);
        hg.stroke();

        const toggleActiveBtn = host.createStyledButton(
            honorPanel,
            'AchFilterActive',
            122,
            0,
            104,
            66,
            () => {
                if (achievementFilter === 'active') return;
                achievementFilter = 'active';
                achievementPage = 0;
                rebuildAchievementPages();
                refreshGallery();
            },
            achievementFilter === 'active' ? THEME.GOLD_AMBER : THEME.BORDER_GOLD,
            84,
            'default',
            null
        );
        host.setButtonState(toggleActiveBtn, achievementFilter === 'active' ? 'selected' : 'normal');
        const activeCount = ACHIEVEMENTS.filter((a) => !save.achievementClaimed.includes(a.id)).length;
        host.createLabel(toggleActiveBtn.node, `进行中\n${activeCount}`, 0, 0, 14, achievementFilter === 'active' ? THEME.HIGHLIGHT_GOLD : THEME.TEXT_WARM_WHITE).lineHeight = 20;

        const toggleDoneBtn = host.createStyledButton(
            honorPanel,
            'AchFilterDone',
            232,
            0,
            104,
            66,
            () => {
                if (achievementFilter === 'done') return;
                achievementFilter = 'done';
                achievementPage = 0;
                rebuildAchievementPages();
                refreshGallery();
            },
            achievementFilter === 'done' ? THEME.ALLY_GREEN : THEME.BORDER_GOLD,
            84,
            'default',
            null
        );
        host.setButtonState(toggleDoneBtn, achievementFilter === 'done' ? 'selected' : 'normal');
        const doneCount = save.achievementClaimed.length;
        host.createLabel(toggleDoneBtn.node, `已领取\n${doneCount}`, 0, 0, 14, achievementFilter === 'done' ? THEME.HIGHLIGHT_GOLD : THEME.TEXT_WARM_WHITE).lineHeight = 20;

        const filtered = getFilteredAchievements();
        achievementPageCount = Math.max(1, Math.ceil(filtered.length / achievementPageSize));
        achievementPage = Math.max(0, Math.min(achievementPage, achievementPageCount - 1));

        if (filtered.length === 0) {
            const pageRoot = host.createNode(achievementCards, 'AchievementPage_Empty');
            achievementPageRoots.push(pageRoot);
            host.createLabel(
                pageRoot,
                achievementFilter === 'done' ? '尚未领取任何成就奖励' : '恭喜！全部成就已达成并领取',
                0,
                -40,
                18,
                THEME.TEXT_WARM_GRAY
            );
            return;
        }

        for (let page = 0; page < achievementPageCount; page++) {
            const pageRoot = host.createNode(achievementCards, `AchievementPage_${page + 1}`);
            achievementPageRoots.push(pageRoot);
            filtered.slice(page * achievementPageSize, (page + 1) * achievementPageSize).forEach((ach, idx) => {
                const y = 136 - idx * 140;
                const progress = Math.min(ach.target, ctx.getAchievementProgress(ach.metric));
                const completed = progress >= ach.target;
                const claimed = save.achievementClaimed.includes(ach.id);
                const card = host.createPanel(
                    pageRoot,
                    `AchievementCard_${ach.id}`,
                    0,
                    y,
                    580,
                    126,
                    false,
                    completed && !claimed
                );

                const titleLabel = host.createLabel(
                    card,
                    ach.title,
                    -264,
                    34,
                    19,
                    claimed ? THEME.TEXT_WARM_GRAY : THEME.HIGHLIGHT_GOLD
                );
                titleLabel.node.getComponent(UITransform)!.setAnchorPoint(0, 0.5);
                titleLabel.node.getComponent(UITransform)!.setContentSize(300, 28);
                titleLabel.horizontalAlign = Label.HorizontalAlign.LEFT;

                const descLabel = host.createLabel(card, ach.desc, -264, 4, 14, THEME.TEXT_WARM_WHITE);
                descLabel.node.getComponent(UITransform)!.setAnchorPoint(0, 0.5);
                descLabel.node.getComponent(UITransform)!.setContentSize(360, 24);
                descLabel.horizontalAlign = Label.HorizontalAlign.LEFT;

                // 进度条
                const barNode = host.createNode(card, 'AchProgressBar', -124, -30);
                barNode.addComponent(UITransform).setContentSize(280, 14);
                const bg = barNode.addComponent(Graphics);
                bg.fillColor = THEME.OUTLINE_DARK;
                bg.roundRect(-140, -7, 280, 14, 5);
                bg.fill();
                const ratio = Math.max(0, Math.min(1, progress / ach.target));
                if (ratio > 0) {
                    bg.fillColor = claimed ? THEME.DISABLED_GRAY : completed ? THEME.ALLY_GREEN : THEME.GOLD_AMBER;
                    bg.roundRect(-138, -5, 276 * ratio, 10, 4);
                    bg.fill();
                }
                bg.strokeColor = THEME.BORDER_GOLD;
                bg.lineWidth = 1.2;
                bg.roundRect(-140, -7, 280, 14, 5);
                bg.stroke();

                const progLabel = host.createLabel(card, `${progress}/${ach.target}`, 52, -30, 13, THEME.TEXT_WARM_GRAY);
                progLabel.node.getComponent(UITransform)!.setContentSize(84, 22);

                const claimBtn = host.createStyledButton(
                    card,
                    `ClaimAch_${ach.id}`,
                    206,
                    0,
                    136,
                    84,
                    () => {
                        if (ctx.onClaimAchievement(ach.id)) {
                            rebuildAchievementPages();
                            refreshGallery();
                        }
                    },
                    claimed ? THEME.DISABLED_GRAY : completed ? THEME.ALLY_GREEN : THEME.BORDER_GOLD,
                    84,
                    'secondarySlate',
                    ctx.btnSecondarySlateSprite
                );
                host.setButtonState(claimBtn, claimed ? 'disabled' : completed ? 'available' : 'disabled');
                const claimLbl = host.createLabel(
                    claimBtn.node,
                    claimed
                        ? '已领取'
                        : completed
                            ? `领+${ach.rewardGold}金\n+${ach.rewardHonor}荣誉`
                            : `+${ach.rewardGold}金\n+${ach.rewardHonor}荣誉`,
                    0,
                    0,
                    13,
                    claimed ? THEME.TEXT_WARM_GRAY : completed ? THEME.HIGHLIGHT_GOLD : THEME.TEXT_WARM_WHITE
                );
                claimLbl.lineHeight = 19;
            });
            pageRoot.active = page === achievementPage;
        }
    };
    rebuildAchievementPages();

    const previousPage = host.createStyledButton(
        panel,
        'GalleryPreviousPage',
        -134,
        -466,
        96,
        84,
        () => {
            if (selectedCategory === 2) enemyPage = Math.max(0, enemyPage - 1);
            else if (selectedCategory === 3) achievementPage = Math.max(0, achievementPage - 1);
            refreshGallery();
        },
        THEME.BORDER_GOLD,
        84,
        'secondarySlate',
        ctx.btnSecondarySlateSprite
    );
    host.createLabel(previousPage.node, '‹', 0, 0, 32, THEME.HIGHLIGHT_GOLD);
    const pageLabel = host.createLabel(panel, '', 0, -466, 17, THEME.TEXT_WARM_WHITE);
    pageLabel.node.getComponent(UITransform)!.setContentSize(140, 32);
    const nextPage = host.createStyledButton(
        panel,
        'GalleryNextPage',
        134,
        -466,
        96,
        84,
        () => {
            if (selectedCategory === 2) enemyPage = Math.min(enemyPageCount - 1, enemyPage + 1);
            else if (selectedCategory === 3) achievementPage = Math.min(achievementPageCount - 1, achievementPage + 1);
            refreshGallery();
        },
        THEME.BORDER_GOLD,
        84,
        'secondarySlate',
        ctx.btnSecondarySlateSprite
    );
    host.createLabel(nextPage.node, '›', 0, 0, 32, THEME.HIGHLIGHT_GOLD);

    refreshGallery = () => {
        soldierCards.active = selectedCategory === 0;
        skillCards.active = selectedCategory === 1;
        enemyCards.active = selectedCategory === 2;
        achievementCards.active = selectedCategory === 3;
        tabButtons.forEach((tab, index) => {
            const selected = index === selectedCategory;
            host.setButtonState(tab, selected ? 'selected' : 'normal');
            tabLabels[index].color = selected ? THEME.HIGHLIGHT_GOLD : THEME.TEXT_WARM_WHITE;
            tabBorders[index].active = selected;
        });
        if (enemyDot) {
            enemyDot.active = ENEMY_TYPES.some((type) => {
                const kills = save.enemyKills?.[type] ?? 0;
                const claimedList = save.enemyMilestoneClaimed?.[type] ?? [];
                const milestones = type === 'skeletonKing' ? BOSS_KILL_MILESTONES : ENEMY_KILL_MILESTONES;
                return milestones.some((m) => kills >= m.target && !claimedList.includes(m.target));
            });
        }
        if (achievementDot) {
            achievementDot.active = ACHIEVEMENTS.some(
                (ach) => !save.achievementClaimed.includes(ach.id) && ctx.getAchievementProgress(ach.metric) >= ach.target
            );
        }
        enemyPageRoots.forEach((pageRoot, index) => {
            pageRoot.active = selectedCategory === 2 && index === enemyPage;
        });
        achievementPageRoots.forEach((pageRoot, index) => {
            pageRoot.active = selectedCategory === 3 && index === achievementPage;
        });
        const showPages = selectedCategory === 2 || selectedCategory === 3;
        const currentPage = selectedCategory === 3 ? achievementPage : enemyPage;
        const totalPages = selectedCategory === 3 ? achievementPageCount : enemyPageCount;
        previousPage.node.active = showPages;
        nextPage.node.active = showPages;
        pageLabel.node.active = showPages;
        pageLabel.string = `第 ${currentPage + 1} / ${totalPages} 页`;
        host.setButtonState(previousPage, currentPage > 0 ? 'normal' : 'disabled');
        host.setButtonState(nextPage, currentPage < totalPages - 1 ? 'normal' : 'disabled');
    };
    refreshGallery();
    host.setLayerRecursively(overlay);
}
