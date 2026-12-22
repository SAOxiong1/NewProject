import { Color, Graphics, Label, Node, UITransform } from 'cc';
import { BLADE_UNLOCK_COST, HAMMER_UNLOCK_COST, THEME } from './config';
import type {
    ButtonState,
    PermanentUpgrade,
    SaveData,
    SkillSlot,
    SkillType,
    UIButtonHandle,
    WeaponType
} from './types';
import { createModalOverlay, type ModalHost } from './ui_modals';

export interface CampUIHandles {
    goldLabel: Label | null;
    weaponLabel: Label | null;
    weaponIconNode: Node | null;
    bladeButton: UIButtonHandle | null;
    weaponCompareButtons: Partial<Record<WeaponType, UIButtonHandle>>;
    weaponCompareBg: Partial<Record<WeaponType, Graphics>>;
    weaponCompareStatus: Partial<Record<WeaponType, Label>>;
    upgradeLabels: Partial<Record<PermanentUpgrade, Label>>;
    upgradeButtons: Partial<Record<PermanentUpgrade, UIButtonHandle>>;
    slotLabels: Label[];
    slotButtons: UIButtonHandle[];
    slotIconNodes: Node[];
    skillLabels: Partial<Record<SkillType, Label>>;
    skillButtons: Partial<Record<SkillType, UIButtonHandle>>;
    skillIconNodes: Partial<Record<SkillType, Node>>;
}

export interface CampModalContext {
    host: ModalHost;
    save: SaveData;
    currentWeapon: WeaponType;
    activeSkillSlot: SkillSlot;
    setActiveSkillSlot: (slot: SkillSlot) => void;
    skillNames: Record<SkillType, string>;
    skillCooldowns: Record<SkillType, number>;
    handles: CampUIHandles;
    drawWeaponStateIcon: (node: Node, weapon: WeaponType) => void;
    drawSkillIcon: (node: Node, skill: SkillType, size?: number) => void;
    drawEmptySkillIcon: (node: Node, size?: number) => void;
    getUpgradeLevel: (type: PermanentUpgrade) => number;
    getUpgradeMaxLevel: (type: PermanentUpgrade) => number;
    getUpgradeCost: (type: PermanentUpgrade) => number;
    isSkillUnlocked: (skill: SkillType) => boolean;
    skillUnlockDescription: (skill: SkillType) => string;
    onPurchaseOrEquipBlade: () => void;
    onSelectWeapon: (weapon: WeaponType) => void;
    onBuyPermanentUpgrade: (type: PermanentUpgrade) => void;
    onEquipSkill: (skill: SkillType) => void;
}

export function createEmptyCampUIHandles(): CampUIHandles {
    return {
        goldLabel: null,
        weaponLabel: null,
        weaponIconNode: null,
        bladeButton: null,
        weaponCompareButtons: {},
        weaponCompareBg: {},
        weaponCompareStatus: {},
        upgradeLabels: {},
        upgradeButtons: {},
        slotLabels: [],
        slotButtons: [],
        slotIconNodes: [],
        skillLabels: {},
        skillButtons: {},
        skillIconNodes: {}
    };
}

export function openCampModalView(ctx: CampModalContext) {
    const { host, save, handles } = ctx;
    const overlay = createModalOverlay(host, 'CampModalOverlay', 'camp', 225);
    if (!overlay) return;

    // 安全区 y: -558 ~ +510，避让顶部 95px 胶囊区与底部 35px 手势区
    const panel = host.createPanel(overlay, 'CampPanel', 0, -24, 684, 1068, true, true);
    const campTitle = host.createLabel(panel, '营地 / 武器库', 0, 480, 30, THEME.HIGHLIGHT_GOLD);
    campTitle.node.getComponent(UITransform)!.setContentSize(400, 44);
    const close = host.createStyledButton(panel, 'CampClose', 280, 480, 84, 84, () => host.closeModal(), THEME.ENEMY_RED, 84, 'secondarySlate');
    host.createLabel(close.node, '关闭', 0, 0, 16, THEME.TEXT_WARM_WHITE);
    handles.goldLabel = host.createLabel(panel, '', 0, 424, 20, THEME.GOLD_AMBER);
    handles.goldLabel.node.getComponent(UITransform)!.setContentSize(360, 34);

    handles.bladeButton = host.createStyledButton(panel, 'BladePurchaseButton', 0, 362, 640, 84, () => ctx.onPurchaseOrEquipBlade(), THEME.GOLD_AMBER, 84, 'primaryGold');
    handles.weaponIconNode = host.createNode(handles.bladeButton.node, 'CampWeaponIcon', -266, 0);
    ctx.drawWeaponStateIcon(handles.weaponIconNode, save.bladeUnlocked ? ctx.currentWeapon : 'blade');
    handles.weaponLabel = host.createLabel(handles.bladeButton.node, '', 22, 0, 19, THEME.TEXT_WARM_WHITE);
    handles.weaponLabel.node.getComponent(UITransform)!.setContentSize(510, 40);

    handles.weaponCompareButtons = {};
    handles.weaponCompareBg = {};
    handles.weaponCompareStatus = {};
    const weaponSpecs: {
        type: WeaponType;
        x: number;
        title: string;
        stats: string;
        trait: string;
    }[] = [
        {
            type: 'shotgun',
            x: -218,
            title: '散弹枪',
            stats: '14×5/25拳 · 0.85s',
            trait: '扇形击退+快拳'
        },
        {
            type: 'blade',
            x: 0,
            title: '烈焰大刀',
            stats: '32~58斩/28波 · 0.40s',
            trait: '群伤灼烧+火技'
        },
        {
            type: 'hammer',
            x: 218,
            title: '雷霆战锤',
            stats: '36~72震/40雷 · 0.52s',
            trait: '破甲眩晕+连锁雷'
        }
    ];
    for (const spec of weaponSpecs) {
        const accent = spec.type === 'hammer' ? THEME.SILVER_BLUE : spec.type === 'blade' ? new Color(255, 118, 64) : THEME.GOLD_AMBER;
        const btn = host.createStyledButton(
            panel,
            `WeaponCompare_${spec.type}`,
            spec.x,
            268,
            204,
            92,
            () => ctx.onSelectWeapon(spec.type),
            accent,
            84
        );
        handles.weaponCompareButtons[spec.type] = btn;

        // 显著的武器图标徽章
        const iconWrap = host.createNode(btn.node, `WeaponCompareIcon_${spec.type}`, -68, 18);
        const iconBg = iconWrap.addComponent(Graphics);
        iconBg.fillColor = new Color(accent.r, accent.g, accent.b, 48);
        iconBg.circle(0, 0, 22);
        iconBg.fill();
        iconBg.strokeColor = accent;
        iconBg.lineWidth = 2;
        iconBg.circle(0, 0, 22);
        iconBg.stroke();
        ctx.drawWeaponStateIcon(iconWrap, spec.type);

        const titleLabel = host.createLabel(btn.node, spec.title, -36, 26, 16, THEME.HIGHLIGHT_GOLD, 2);
        titleLabel.node.getComponent(UITransform)!.setAnchorPoint(0, 0.5);
        titleLabel.horizontalAlign = Label.HorizontalAlign.LEFT;
        titleLabel.isBold = true;

        const statusLabel = host.createLabel(btn.node, '', 92, 26, 12, THEME.GOLD_AMBER, 2);
        statusLabel.node.getComponent(UITransform)!.setAnchorPoint(1, 0.5);
        statusLabel.horizontalAlign = Label.HorizontalAlign.RIGHT;
        handles.weaponCompareStatus[spec.type] = statusLabel;

        const statsLabel = host.createLabel(btn.node, spec.stats, 0, -10, 12, THEME.TEXT_WARM_WHITE, 1);
        statsLabel.node.getComponent(UITransform)!.setContentSize(192, 22);
        statsLabel.enableWrapText = false;
        statsLabel.overflow = Label.Overflow.SHRINK;

        const traitLabel = host.createLabel(btn.node, spec.trait, 0, -30, 12, accent, 1);
        traitLabel.node.getComponent(UITransform)!.setContentSize(192, 20);
        traitLabel.enableWrapText = false;
        traitLabel.overflow = Label.Overflow.SHRINK;
    }

    host.createLabel(panel, '永久养成（英雄 · 军团 · 城防）', 0, 204, 18, THEME.HIGHLIGHT_GOLD);
    handles.upgradeLabels = {};
    handles.upgradeButtons = {};
    const upgrades: { type: PermanentUpgrade; x: number; y: number; title: string }[] = [
        { type: 'health', x: -218, y: 144, title: '英雄生命' },
        { type: 'attack', x: 0, y: 144, title: '英雄攻击' },
        { type: 'weapon', x: 218, y: 144, title: '武器精炼' },
        { type: 'skill', x: -218, y: 54, title: '技能威力' },
        { type: 'legion', x: 0, y: 54, title: '军团训练' },
        { type: 'fortress', x: 218, y: 54, title: '城防加固' }
    ];
    for (const upgrade of upgrades) {
        const btn = host.createStyledButton(panel, `Permanent_${upgrade.type}`, upgrade.x, upgrade.y, 204, 78, () => ctx.onBuyPermanentUpgrade(upgrade.type), THEME.ALLY_GREEN);
        const label = host.createLabel(btn.node, '', 0, 0, 14, THEME.TEXT_WARM_WHITE);
        label.node.getComponent(UITransform)!.setContentSize(192, 64);
        label.lineHeight = 20;
        label.overflow = Label.Overflow.SHRINK;
        handles.upgradeLabels[upgrade.type] = label;
        handles.upgradeButtons[upgrade.type] = btn;
    }

    host.createLabel(panel, '技能装配：先选槽位，再点已解锁技能', 0, -18, 17, THEME.HIGHLIGHT_GOLD);
    handles.slotLabels = [];
    handles.slotButtons = [];
    handles.slotIconNodes = [];
    for (let slot = 0; slot < 2; slot++) {
        const btn = host.createStyledButton(panel, `EquipSlot${slot + 1}`, slot === 0 ? -164 : 164, -78, 312, 84, () => {
            ctx.setActiveSkillSlot(slot as SkillSlot);
            refreshCampModalUI({ ...ctx, activeSkillSlot: slot as SkillSlot });
        }, THEME.SILVER_BLUE);
        handles.slotButtons.push(btn);
        const icon = host.createNode(btn.node, `EquippedSkillIcon${slot + 1}`, -118, 0);
        handles.slotIconNodes.push(icon);
        handles.slotLabels.push(host.createLabel(btn.node, '', 24, 0, 15, THEME.TEXT_WARM_WHITE));
    }

    handles.skillLabels = {};
    handles.skillButtons = {};
    handles.skillIconNodes = {};
    const skillTypes: SkillType[] = ['shotgunBlast', 'arrowRain', 'iceRing', 'kingHorn', 'firewave', 'inferno', 'randomSummon'];
    skillTypes.forEach((skill, index) => {
        const isLastSingle = index === skillTypes.length - 1;
        const x = isLastSingle ? 0 : (index % 2 === 0 ? -164 : 164);
        const y = -168 - Math.floor(index / 2) * 76;
        const width = isLastSingle ? 640 : 312;
        const btn = host.createStyledButton(panel, `SkillChoice_${skill}`, x, y, width, 68, () => ctx.onEquipSkill(skill), skill === 'randomSummon' ? new Color(188, 132, 255) : THEME.SILVER_BLUE);
        const icon = host.createNode(btn.node, `CampSkillIcon_${skill}`, isLastSingle ? -276 : -118, 0);
        handles.skillIconNodes[skill] = icon;
        handles.skillLabels[skill] = host.createLabel(btn.node, '', isLastSingle ? 16 : 24, 0, 14, THEME.TEXT_WARM_WHITE);
        handles.skillButtons[skill] = btn;
    });

    host.createLabel(panel, '圆桌誓约 · 精炼兵刃与秘术，率军团守卫圣盔谷', 0, -454, 14, THEME.TEXT_WARM_GRAY);
    host.setLayerRecursively(overlay);
    refreshCampModalUI(ctx);
}

export function refreshCampModalUI(ctx: CampModalContext) {
    const { host, save, handles } = ctx;
    if (handles.goldLabel) handles.goldLabel.string = `局外金币：${save.gold}`;
    const hammerUnlocked = save.hammerUnlocked === true;
    const weaponDisplayName = save.equippedWeapon === 'hammer'
        ? '雷霆战锤'
        : save.equippedWeapon === 'blade'
            ? '烈焰大刀'
            : '散弹枪';
    if (handles.weaponLabel) {
        if (!save.bladeUnlocked) {
            handles.weaponLabel.string = `购买烈焰大刀　${BLADE_UNLOCK_COST} 金币（解锁专属火技）`;
        } else if (!hammerUnlocked) {
            handles.weaponLabel.string = `购买雷霆战锤　${HAMMER_UNLOCK_COST} 金币（破甲眩晕+连锁雷）`;
        } else {
            handles.weaponLabel.string = `已全解锁 · 装备中：${weaponDisplayName}（点击切换）`;
        }
    }
    if (handles.bladeButton) {
        const bladeState: ButtonState = !save.bladeUnlocked
            ? (save.gold >= BLADE_UNLOCK_COST ? 'available' : 'disabled')
            : !hammerUnlocked
                ? (save.gold >= HAMMER_UNLOCK_COST ? 'available' : 'disabled')
                : 'selected';
        host.setButtonState(handles.bladeButton, bladeState);
    }
    if (handles.weaponIconNode) {
        const bannerWeapon: WeaponType = !save.bladeUnlocked ? 'blade' : (!hammerUnlocked ? 'hammer' : ctx.currentWeapon);
        ctx.drawWeaponStateIcon(handles.weaponIconNode, bannerWeapon);
    }
    for (const wType of ['shotgun', 'blade', 'hammer'] as WeaponType[]) {
        const btn = handles.weaponCompareButtons[wType];
        const statusLabel = handles.weaponCompareStatus[wType];
        const unlocked = wType === 'shotgun' || (wType === 'blade' ? save.bladeUnlocked : hammerUnlocked);
        const equipped = save.equippedWeapon === wType && unlocked;
        const unlockCost = wType === 'hammer' ? HAMMER_UNLOCK_COST : BLADE_UNLOCK_COST;
        if (btn) {
            const state: ButtonState = equipped
                ? 'selected'
                : unlocked
                    ? 'normal'
                    : (save.gold >= unlockCost ? 'available' : 'disabled');
            host.setButtonState(btn, state);
        }
        if (statusLabel) {
            if (equipped) {
                statusLabel.string = '装备中';
                statusLabel.color = THEME.ALLY_GREEN;
            } else if (unlocked) {
                statusLabel.string = '点击装备';
                statusLabel.color = THEME.GOLD_AMBER;
            } else {
                statusLabel.string = `${unlockCost}金`;
                statusLabel.color = save.gold >= unlockCost ? THEME.HIGHLIGHT_GOLD : THEME.TEXT_WARM_GRAY;
            }
        }
    }
    const upgradeTitles: Record<PermanentUpgrade, string> = {
        health: `英雄生命 Lv.${save.healthLevel}`,
        attack: `英雄攻击 Lv.${save.attackLevel}`,
        weapon: `武器精炼 Lv.${save.weaponLevel}`,
        skill: `技能威力 Lv.${save.skillPowerLevel}`,
        legion: `军团训练 Lv.${save.legionLevel ?? 0}`,
        fortress: `城防加固 Lv.${save.fortressLevel ?? 0}`
    };
    const upgradeHints: Record<PermanentUpgrade, string> = {
        health: `生命+${save.healthLevel * 22}`,
        attack: `攻击+${save.attackLevel * 10}%`,
        weapon: `武伤+${save.weaponLevel * 7}%`,
        skill: `技伤+${save.skillPowerLevel * 16}%`,
        legion: `兵血攻+${(save.legionLevel ?? 0) * 10}%`,
        fortress: `城门+${(save.fortressLevel ?? 0) * 25}`
    };
    for (const type of ['health', 'attack', 'weapon', 'skill', 'legion', 'fortress'] as PermanentUpgrade[]) {
        const label = handles.upgradeLabels[type];
        const btn = handles.upgradeButtons[type];
        if (!label) continue;
        const level = ctx.getUpgradeLevel(type);
        const max = ctx.getUpgradeMaxLevel(type);
        const cost = ctx.getUpgradeCost(type);
        label.string = level >= max
            ? `${upgradeTitles[type]}\n${upgradeHints[type]} · 已满级`
            : `${upgradeTitles[type]}\n${upgradeHints[type]} · ${cost}金`;
        if (btn) {
            host.setButtonState(btn, level >= max ? 'selected' : (save.gold >= cost ? 'available' : 'disabled'));
        }
    }
    for (let slot = 0; slot < 2; slot++) {
        const equipped = save.skillLoadout[slot];
        const name = equipped ? ctx.skillNames[equipped] : '空槽';
        const prefix = ctx.activeSkillSlot === slot ? '▶ ' : '';
        if (handles.slotLabels[slot]) handles.slotLabels[slot].string = `${prefix}槽位 ${slot + 1}\n${name}`;
        if (handles.slotButtons[slot]) {
            host.setButtonState(handles.slotButtons[slot], ctx.activeSkillSlot === slot ? 'selected' : 'normal');
        }
        const iconNode = handles.slotIconNodes[slot];
        if (iconNode) {
            if (equipped) ctx.drawSkillIcon(iconNode, equipped, 36);
            else ctx.drawEmptySkillIcon(iconNode, 36);
        }
    }
    for (const skill of Object.keys(handles.skillLabels) as SkillType[]) {
        const label = handles.skillLabels[skill];
        const btn = handles.skillButtons[skill];
        if (!label) continue;
        const iconNode = handles.skillIconNodes[skill];
        if (iconNode) ctx.drawSkillIcon(iconNode, skill, 36);
        const unlocked = ctx.isSkillUnlocked(skill);
        const equippedHere = save.skillLoadout[0] === skill || save.skillLoadout[1] === skill;
        if (unlocked) {
            label.string = `${ctx.skillNames[skill]}\n冷却 ${ctx.skillCooldowns[skill]}s`;
        } else {
            label.string = `${ctx.skillNames[skill]}\n${ctx.skillUnlockDescription(skill)}`;
        }
        if (btn) {
            host.setButtonState(btn, !unlocked ? 'disabled' : (equippedHere ? 'selected' : 'normal'));
        }
    }
}
