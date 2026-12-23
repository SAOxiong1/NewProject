import { Color, Graphics, Node, Sprite, SpriteFrame, UITransform } from 'cc';
import { THEME } from './config';
import type { BufferedBarDrawState, SkillType, SoldierType, WeaponType } from './types';
import type { CreateNodeFn } from './ui_widgets';

export function soldierGlow(type: SoldierType): Color {
    const colors: Record<SoldierType, Color> = {
        infantry: new Color(99, 184, 232),
        archer: new Color(69, 224, 153),
        spearman: new Color(112, 203, 234),
        heavy: new Color(173, 184, 202),
        healer: new Color(132, 239, 154),
        knight: new Color(245, 180, 77),
        giant: new Color(218, 168, 88),
        bomber: new Color(238, 128, 62)
    };
    return colors[type];
}

export function skillGlow(skill: SkillType): Color {
    const colors: Record<SkillType, Color> = {
        shotgunBlast: new Color(255, 116, 49),
        arrowRain: new Color(67, 220, 136),
        iceRing: new Color(80, 190, 255),
        kingHorn: new Color(255, 205, 72),
        firewave: new Color(255, 99, 36),
        inferno: new Color(255, 65, 29),
        randomSummon: new Color(188, 132, 255)
    };
    return colors[skill];
}

export function fillIconPolygon(g: Graphics, color: Color, points: [number, number][]) {
    if (points.length < 3) return;
    g.fillColor = color;
    g.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) g.lineTo(points[i][0], points[i][1]);
    g.close();
    g.fill();
}

export function strokeIconPath(g: Graphics, color: Color, width: number, points: [number, number][]) {
    if (points.length < 2) return;
    g.strokeColor = color;
    g.lineWidth = width;
    g.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) g.lineTo(points[i][0], points[i][1]);
    g.stroke();
}

export function drawIconStar(g: Graphics, x: number, y: number, radius: number, innerRadius: number, color: Color) {
    const points: [number, number][] = [];
    for (let i = 0; i < 8; i++) {
        const angle = -Math.PI / 2 + i * Math.PI / 4;
        const r = i % 2 === 0 ? radius : innerRadius;
        points.push([x + Math.cos(angle) * r, y + Math.sin(angle) * r]);
    }
    fillIconPolygon(g, color, points);
}

export function drawCurrencyGlyphOnGraphics(g: Graphics, currency: 'silver' | 'gold') {
    if (currency === 'silver') {
        g.fillColor = new Color(99, 179, 237, 50);
        g.circle(0, 0, 12);
        g.fill();
        fillIconPolygon(g, THEME.SILVER_BLUE, [[-8, -2], [-4, 6], [4, 6], [8, -2], [5, -7], [-5, -7]]);
        strokeIconPath(g, new Color(220, 245, 255), 1.4, [[-8, -2], [-4, 6], [4, 6], [8, -2], [5, -7], [-5, -7], [-8, -2]]);
    } else {
        g.fillColor = new Color(236, 201, 75, 50);
        g.circle(0, 0, 12);
        g.fill();
        g.fillColor = THEME.GOLD_AMBER;
        g.circle(0, 0, 8);
        g.fill();
        g.strokeColor = THEME.HIGHLIGHT_GOLD;
        g.lineWidth = 1.6;
        g.circle(0, 0, 8);
        g.stroke();
    }
}

export function drawCurrencyGlyph(
    createNode: CreateNodeFn,
    parent: Node,
    x: number,
    y: number,
    currency: 'silver' | 'gold',
    scale = 1
): Node {
    const node = createNode(parent, currency === 'silver' ? 'SilverGlyph' : 'GoldGlyph', x, y);
    node.setScale(scale, scale, 1);
    const g = node.addComponent(Graphics);
    drawCurrencyGlyphOnGraphics(g, currency);
    return node;
}

export function drawRewardVideoIcon(
    createNode: CreateNodeFn,
    parent: Node,
    x: number,
    y: number,
    scale = 1
): Node {
    const iconNode = createNode(parent, 'RewardVideoIcon', x, y);
    iconNode.setScale(scale, scale, 1);
    const g = iconNode.addComponent(Graphics);
    g.fillColor = new Color(26, 22, 20, 220);
    g.roundRect(-16, -12, 32, 24, 6);
    g.fill();
    g.strokeColor = THEME.HIGHLIGHT_GOLD;
    g.lineWidth = 2;
    g.roundRect(-16, -12, 32, 24, 6);
    g.stroke();
    g.fillColor = THEME.HIGHLIGHT_GOLD;
    g.moveTo(-4, 6);
    g.lineTo(8, 0);
    g.lineTo(-4, -6);
    g.close();
    g.fill();
    return iconNode;
}

export function drawIconFrame(node: Node, glow: Color) {
    const transform = node.getComponent(UITransform) || node.addComponent(UITransform);
    transform.setContentSize(44, 44);
    const g = node.getComponent(Graphics) || node.addComponent(Graphics);
    g.clear();
    g.fillColor = new Color(glow.r, glow.g, glow.b, 42);
    g.roundRect(-22, -22, 44, 44, 10);
    g.fill();
    g.strokeColor = THEME.OUTLINE_DARK;
    g.lineWidth = 3;
    g.roundRect(-21, -21, 42, 42, 9);
    g.stroke();
    g.fillColor = THEME.PANEL_BG;
    g.roundRect(-18, -18, 36, 36, 7);
    g.fill();
    g.strokeColor = THEME.BORDER_GOLD;
    g.lineWidth = 1.6;
    g.roundRect(-18, -18, 36, 36, 7);
    g.stroke();
    g.strokeColor = new Color(glow.r, glow.g, glow.b, 210);
    g.lineWidth = 1.4;
    g.roundRect(-15.5, -15.5, 31, 31, 5);
    g.stroke();
    g.strokeColor = THEME.INNER_HIGHLIGHT;
    g.lineWidth = 1.2;
    g.moveTo(-11, 15);
    g.lineTo(11, 15);
    g.stroke();
}

export function drawSoldierIcon(node: Node, type: SoldierType) {
    drawIconFrame(node, soldierGlow(type));
    const g = node.getComponent(Graphics)!;
    if (type === 'infantry') {
        fillIconPolygon(g, new Color(85, 153, 191), [[-15, 11], [-13, -5], [0, -13], [13, -5], [15, 11], [0, 17]]);
        strokeIconPath(g, new Color(218, 238, 244), 2, [[-15, 11], [-13, -5], [0, -13], [13, -5], [15, 11], [0, 17], [-15, 11]]);
        strokeIconPath(g, new Color(146, 205, 225), 1.4, [[0, -10], [0, 13]]);
        fillIconPolygon(g, new Color(224, 231, 221), [[4, -15], [8, -17], [14, 8], [11, 13], [8, 8]]);
        fillIconPolygon(g, new Color(197, 149, 77), [[1, -8], [6, -8], [13, 9], [9, 11]]);
        strokeIconPath(g, new Color(239, 200, 111), 2.4, [[2, -8], [10, -5]]);
    } else if (type === 'archer') {
        g.strokeColor = new Color(62, 215, 145);
        g.lineWidth = 3;
        g.arc(-7, 0, 14, -1.08, 1.08, false);
        g.stroke();
        strokeIconPath(g, new Color(202, 242, 206), 1.3, [[-3, -12], [-3, 12]]);
        strokeIconPath(g, new Color(224, 193, 91), 2.2, [[-9, -11], [12, 10]]);
        fillIconPolygon(g, new Color(255, 220, 118), [[12, 10], [6, 8], [10, 4]]);
        strokeIconPath(g, new Color(146, 113, 56), 1.2, [[-11, 0], [-4, 0]]);
    } else if (type === 'spearman') {
        strokeIconPath(g, new Color(185, 157, 105), 2.5, [[-14, -13], [13, 13]]);
        strokeIconPath(g, new Color(205, 177, 115), 2.5, [[-14, 13], [13, -13]]);
        fillIconPolygon(g, new Color(204, 230, 238), [[11, 10], [18, 17], [9, 15]]);
        fillIconPolygon(g, new Color(204, 230, 238), [[11, -10], [18, -17], [9, -15]]);
        fillIconPolygon(g, new Color(193, 220, 232), [[-11, -10], [-18, -17], [-9, -15]]);
        fillIconPolygon(g, new Color(193, 220, 232), [[-11, 10], [-18, 17], [-9, 15]]);
        g.fillColor = new Color(226, 191, 103);
        g.circle(0, 0, 3.2);
        g.fill();
    } else if (type === 'heavy') {
        fillIconPolygon(g, new Color(108, 132, 151), [[-16, 13], [-15, -12], [-5, -17], [8, -14], [13, -8], [12, 13], [-1, 17]]);
        strokeIconPath(g, new Color(204, 218, 227), 1.8, [[-16, 13], [-15, -12], [-5, -17], [8, -14], [13, -8], [12, 13], [-1, 17], [-16, 13]]);
        strokeIconPath(g, new Color(160, 181, 193), 1.2, [[-7, -13], [-4, 12]]);
        fillIconPolygon(g, new Color(175, 184, 194), [[6, -12], [12, -16], [17, -10], [12, -7], [16, 8], [12, 13], [9, 6]]);
        strokeIconPath(g, new Color(237, 199, 116), 2, [[5, -11], [12, -7]]);
        fillIconPolygon(g, new Color(214, 223, 226), [[-6, -16], [-2, -20], [2, -16], [0, -12]]);
    } else if (type === 'healer') {
        strokeIconPath(g, new Color(210, 170, 82), 3, [[-8, -15], [-3, 13]]);
        strokeIconPath(g, new Color(113, 223, 145), 1.4, [[-7, -13], [-2, 11]]);
        g.fillColor = new Color(132, 241, 161);
        g.circle(-9, -13, 4);
        g.fill();
        g.strokeColor = new Color(239, 219, 117);
        g.lineWidth = 1.8;
        g.circle(-9, -13, 5.5);
        g.stroke();
        drawIconStar(g, 8, -4, 8, 3.2, new Color(143, 239, 167));
        fillIconPolygon(g, new Color(226, 255, 196), [[-1, 1], [2, 1], [2, 5], [6, 5], [6, 8], [2, 8], [2, 12], [-1, 12], [-1, 8], [-5, 8], [-5, 5], [-1, 5]]);
    } else if (type === 'giant') {
        // 圣殿巨像：符文战锤 + 圣冠重甲剪影
        strokeIconPath(g, new Color(186, 144, 78), 3.4, [[-12, -13], [6, 5]]);
        fillIconPolygon(g, new Color(152, 162, 174), [[-2, 13], [11, 0], [17, 6], [4, 18]]);
        strokeIconPath(g, new Color(245, 208, 118), 1.8, [[-2, 13], [11, 0], [17, 6], [4, 18], [-2, 13]]);
        g.fillColor = new Color(255, 224, 118);
        g.circle(8, 9, 2.4);
        g.fill();
        fillIconPolygon(g, new Color(178, 56, 56), [[-15, -4], [-7, -12], [-4, -5], [-10, 2]]);
    } else if (type === 'bomber') {
        // 矮人爆破手：黑铁炸弹 + 点燃引信火花
        g.fillColor = new Color(56, 58, 66);
        g.circle(-2, -3, 12);
        g.fill();
        g.strokeColor = new Color(214, 168, 72);
        g.lineWidth = 2;
        g.circle(-2, -3, 12);
        g.stroke();
        strokeIconPath(g, new Color(214, 178, 120), 2.4, [[5, 7], [10, 12], [14, 10]]);
        drawIconStar(g, 15, 11, 7, 3, new Color(255, 198, 72));
        g.fillColor = new Color(255, 118, 48);
        g.circle(-6, 1, 3);
        g.fill();
    } else {
        fillIconPolygon(g, new Color(173, 53, 56), [[-12, -9], [-18, -16], [-7, -13], [-3, -8], [3, -8], [7, -13], [18, -16], [12, -7], [8, -3], [8, 11], [0, 16], [-8, 11], [-8, -3]]);
        strokeIconPath(g, new Color(246, 209, 113), 1.6, [[-12, -9], [-18, -16], [-7, -13], [-3, -8], [3, -8], [7, -13], [18, -16], [12, -7]]);
        fillIconPolygon(g, new Color(222, 187, 94), [[-5, -11], [-3, -17], [0, -12], [3, -17], [5, -11]]);
        g.fillColor = new Color(234, 213, 160);
        g.circle(0, 0, 3);
        g.fill();
        strokeIconPath(g, new Color(234, 197, 99), 2.4, [[8, -13], [16, 12]]);
        fillIconPolygon(g, new Color(255, 219, 111), [[13, 8], [19, 16], [10, 12]]);
    }
}

export function drawSkillIcon(
    createNode: CreateNodeFn,
    node: Node,
    skill: SkillType,
    frame: SpriteFrame | null,
    size = 44
) {
    const cacheKey = frame ? `SpriteSkill:${skill}:${size}` : `VectorSkill:${skill}:${size}`;
    if (node.name === cacheKey) return;
    node.name = cacheKey;
    drawIconFrame(node, skillGlow(skill));
    node.setScale(size / 44, size / 44, 1);
    let spriteNode = node.getChildByName('SkillSprite');
    if (frame) {
        if (!spriteNode) {
            spriteNode = createNode(node, 'SkillSprite', 0, 0);
            spriteNode.addComponent(UITransform).setContentSize(36, 36);
            const sp = spriteNode.addComponent(Sprite);
            sp.sizeMode = Sprite.SizeMode.CUSTOM;
        }
        spriteNode.active = true;
        spriteNode.getComponent(Sprite)!.spriteFrame = frame;
        return;
    }
    if (spriteNode) spriteNode.active = false;
    const g = node.getComponent(Graphics)!;
    if (skill === 'shotgunBlast') {
        fillIconPolygon(g, new Color(229, 83, 39), [[-16, -7], [-8, -11], [-3, -5], [-5, 2], [-13, 5]]);
        fillIconPolygon(g, new Color(255, 174, 62), [[-11, -7], [-7, -9], [-4, -4], [-7, 0], [-11, 1]]);
        strokeIconPath(g, new Color(255, 207, 100), 1.5, [[-4, 0], [8, 11]]);
        strokeIconPath(g, new Color(255, 207, 100), 1.5, [[-4, 0], [12, 2]]);
        strokeIconPath(g, new Color(255, 207, 100), 1.5, [[-4, 0], [8, -8]]);
        for (const [x, y] of [[9, 12], [14, 2], [9, -9]]) {
            g.fillColor = new Color(255, 231, 142);
            g.circle(x, y, 2.2);
            g.fill();
        }
    } else if (skill === 'arrowRain') {
        for (let i = 0; i < 3; i++) {
            const offset = (i - 1) * 7;
            strokeIconPath(g, new Color(88, 230, 147), 1.8, [[-13 + offset, -10], [8 + offset, 11]]);
            fillIconPolygon(g, new Color(204, 255, 176), [[8 + offset, 11], [5 + offset, 3], [13 + offset, 8]]);
            strokeIconPath(g, new Color(178, 221, 130), 1, [[-8 + offset, -4], [-12 + offset, -3]]);
        }
    } else if (skill === 'iceRing') {
        g.strokeColor = new Color(83, 208, 255, 220);
        g.lineWidth = 1.8;
        g.circle(0, 0, 14);
        g.stroke();
        g.strokeColor = new Color(163, 239, 255);
        g.lineWidth = 2.2;
        for (let i = 0; i < 6; i++) {
            const a = i * Math.PI / 3;
            const x = Math.cos(a) * 12;
            const y = Math.sin(a) * 12;
            strokeIconPath(g, new Color(177, 242, 255), 1.8, [[-x, -y], [x, y]]);
            const px = -Math.sin(a) * 3;
            const py = Math.cos(a) * 3;
            strokeIconPath(g, new Color(177, 242, 255), 1.3, [[x, y], [x - Math.cos(a) * 4 + px, y - Math.sin(a) * 4 + py]]);
            strokeIconPath(g, new Color(177, 242, 255), 1.3, [[x, y], [x - Math.cos(a) * 4 - px, y - Math.sin(a) * 4 - py]]);
        }
        fillIconPolygon(g, new Color(202, 250, 255), [[0, 8], [3, 0], [0, -8], [-3, 0]]);
    } else if (skill === 'kingHorn') {
        fillIconPolygon(g, new Color(190, 133, 38), [[-14, -5], [-6, -6], [-3, -10], [1, -8], [3, -3], [15, -12], [17, -9], [8, 3], [6, 10], [0, 8], [-5, 3], [-14, 3]]);
        strokeIconPath(g, new Color(255, 219, 110), 1.7, [[-14, -5], [-6, -6], [-3, -10], [1, -8], [3, -3], [15, -12]]);
        fillIconPolygon(g, new Color(255, 214, 92), [[-15, -8], [-15, 0], [-11, 0], [-11, -7]]);
        g.strokeColor = new Color(255, 220, 103, 210);
        g.lineWidth = 1.6;
        g.arc(0, 0, 19, -0.65, 0.65, false);
        g.stroke();
        g.arc(1, 0, 22, -0.48, 0.48, false);
        g.stroke();
    } else if (skill === 'firewave') {
        fillIconPolygon(g, new Color(212, 54, 29), [[-17, -5], [-9, -2], [-4, 4], [3, 8], [8, 14], [8, 5], [15, 9], [13, 1], [17, -6], [8, -3], [3, -12], [1, -4], [-6, -11], [-7, -3]]);
        fillIconPolygon(g, new Color(255, 150, 43), [[-12, -3], [-5, -1], [0, 5], [6, 8], [4, 1], [10, 4], [8, -2], [12, -5], [4, -3], [1, -8], [-2, -2], [-7, -7]]);
        strokeIconPath(g, new Color(255, 225, 125), 2, [[-14, 11], [-6, 8], [2, 10], [12, 7]]);
    } else {
        fillIconPolygon(g, new Color(215, 72, 32), [[-4, 15], [-7, 7], [-5, -10], [-2, -17], [1, -10], [4, -17], [7, -9], [6, 9], [3, 15]]);
        fillIconPolygon(g, new Color(220, 224, 218), [[-2, 12], [-1, -10], [1, -14], [3, -10], [4, 12], [1, 17]]);
        strokeIconPath(g, new Color(255, 204, 87), 2.4, [[-9, 15], [-5, 9], [-7, 4]]);
        strokeIconPath(g, new Color(255, 130, 42), 2.4, [[9, 15], [5, 9], [7, 4]]);
        fillIconPolygon(g, new Color(184, 130, 58), [[-6, 13], [6, 13], [8, 17], [-8, 17]]);
    }
}

export function drawEmptySkillIcon(node: Node, size = 44, locked = false) {
    const cacheKey = `VectorSkill:${locked ? 'locked' : 'empty'}:${size}`;
    if (node.name === cacheKey) return;
    node.name = cacheKey;
    const spriteNode = node.getChildByName('SkillSprite');
    if (spriteNode) spriteNode.active = false;
    drawIconFrame(node, locked ? new Color(108, 121, 129) : new Color(131, 150, 165));
    node.setScale(size / 44, size / 44, 1);
    const g = node.getComponent(Graphics)!;
    if (locked) {
        g.strokeColor = new Color(169, 180, 185);
        g.lineWidth = 2.2;
        g.moveTo(-5, 1);
        g.lineTo(-5, 7);
        g.lineTo(5, 7);
        g.lineTo(5, 1);
        g.stroke();
        g.fillColor = new Color(157, 169, 174);
        g.roundRect(-8, -10, 16, 12, 2);
        g.fill();
        g.fillColor = new Color(76, 84, 88);
        g.circle(0, -5, 1.6);
        g.fill();
        return;
    }
    g.fillColor = new Color(196, 209, 218);
    for (const x of [-7, 0, 7]) {
        g.circle(x, 0, 2);
        g.fill();
    }
}

export function drawWeaponStateIcon(node: Node, weapon: WeaponType) {
    const cacheKey = `WeaponState:${weapon}`;
    if (node.name === cacheKey) return;
    node.name = cacheKey;
    const glow = weapon === 'hammer'
        ? new Color(102, 214, 255)
        : weapon === 'blade'
            ? new Color(255, 98, 42)
            : new Color(231, 186, 92);
    drawIconFrame(node, glow);
    const g = node.getComponent(Graphics)!;
    if (weapon === 'hammer') {
        // 雷霆战锤：长柄 + 重型金属锤头 + 电光弧
        strokeIconPath(g, new Color(168, 126, 72), 3.2, [[-11, -13], [5, 3]]);
        fillIconPolygon(g, new Color(138, 168, 198), [[-1, 12], [11, 0], [16, 5], [4, 17]]);
        fillIconPolygon(g, new Color(218, 238, 255), [[1, 11], [10, 2], [13, 5], [4, 14]]);
        strokeIconPath(g, new Color(72, 198, 255), 2.1, [[-14, 8], [-7, 13], [-9, 4], [-2, 11]]);
        strokeIconPath(g, new Color(190, 244, 255), 1.6, [[11, -12], [15, -4], [9, -2], [16, 5]]);
        g.fillColor = new Color(255, 246, 176);
        g.circle(7, 8, 2.2);
        g.fill();
    } else if (weapon === 'blade') {
        fillIconPolygon(g, new Color(228, 229, 218), [[-5, -16], [1, -17], [11, 9], [8, 14], [4, 10]]);
        strokeIconPath(g, new Color(255, 166, 54), 2.8, [[-8, -8], [9, 4]]);
        fillIconPolygon(g, new Color(170, 55, 39), [[-15, 12], [-8, 6], [-2, 12], [-8, 17]]);
        strokeIconPath(g, new Color(255, 122, 42), 1.8, [[-15, -10], [-11, -15], [-10, -9]]);
        strokeIconPath(g, new Color(255, 122, 42), 1.8, [[14, -8], [17, -13], [17, -6]]);
    } else {
        fillIconPolygon(g, new Color(163, 176, 181), [[-15, 3], [-5, 3], [1, -1], [12, -1], [14, 3], [8, 7], [-1, 7], [-5, 12], [-12, 11]]);
        fillIconPolygon(g, new Color(195, 205, 205), [[-6, 3], [-2, -3], [11, -3], [15, 0], [11, 3]]);
        strokeIconPath(g, new Color(224, 187, 105), 2.4, [[-8, -2], [-4, 4]]);
        fillIconPolygon(g, new Color(126, 91, 62), [[-13, 8], [-7, 8], [-6, 15], [-12, 15]]);
        fillIconPolygon(g, new Color(240, 178, 75), [[14, -5], [18, -1], [14, 2], [10, -1]]);
    }
}

export function drawBufferedBar(
    bufferedBarDrawStates: WeakMap<Node, BufferedBarDrawState>,
    node: Node,
    width: number,
    height: number,
    hp: number,
    bufferHp: number,
    maxHp: number,
    fillColor: Color,
    borderColor: Color = THEME.BORDER_GOLD
) {
    const previous = bufferedBarDrawStates.get(node);
    if (
        previous &&
        previous.width === width &&
        previous.height === height &&
        previous.hp === hp &&
        previous.bufferHp === bufferHp &&
        previous.maxHp === maxHp &&
        previous.fillColor.r === fillColor.r &&
        previous.fillColor.g === fillColor.g &&
        previous.fillColor.b === fillColor.b &&
        previous.fillColor.a === fillColor.a &&
        previous.borderColor.r === borderColor.r &&
        previous.borderColor.g === borderColor.g &&
        previous.borderColor.b === borderColor.b &&
        previous.borderColor.a === borderColor.a
    ) return;

    const g = node.getComponent(Graphics) || node.addComponent(Graphics);
    g.clear();
    const safeMax = Math.max(1, maxHp);
    const ratio = Math.max(0, Math.min(1, hp / safeMax));
    const bufRatio = Math.max(ratio, Math.min(1, bufferHp / safeMax));
    g.fillColor = THEME.OUTLINE_DARK;
    g.roundRect(-width / 2, -height / 2, width, height, 3);
    g.fill();
    const innerW = width - 2;
    const innerH = height - 2;
    if (bufRatio > ratio + 0.005) {
        g.fillColor = THEME.HP_BUFFER;
        g.rect(-innerW / 2, -innerH / 2, innerW * bufRatio, innerH);
        g.fill();
    }
    if (ratio > 0) {
        g.fillColor = fillColor;
        g.rect(-innerW / 2, -innerH / 2, innerW * ratio, innerH);
        g.fill();
    }
    g.strokeColor = borderColor;
    g.lineWidth = 1.5;
    g.roundRect(-width / 2, -height / 2, width, height, 3);
    g.stroke();
    bufferedBarDrawStates.set(node, {
        width,
        height,
        hp,
        bufferHp,
        maxHp,
        fillColor: fillColor.clone(),
        borderColor: borderColor.clone()
    });
}

/**
 * 纯矢量绘制骨刺攻城车（图鉴与战斗共用，0KB 贴图增量）
 */
export function drawSiegeCartVector(node: Node, scale = 1, locked = false) {
    const g = node.getComponent(Graphics) || node.addComponent(Graphics);
    g.clear();
    const s = scale;
    const wood = locked ? new Color(36, 32, 30, 220) : new Color(96, 62, 40, 255);
    const iron = locked ? new Color(28, 26, 26, 220) : new Color(72, 78, 92, 255);
    const bone = locked ? new Color(46, 42, 40, 220) : new Color(232, 222, 198, 255);
    const accent = locked ? new Color(50, 42, 42, 220) : THEME.ENEMY_RED;

    // 车身主体木箱（朝左冲锋）
    g.fillColor = wood;
    g.roundRect(-24 * s, -8 * s, 52 * s, 26 * s, 4 * s);
    g.fill();
    g.strokeColor = iron;
    g.lineWidth = 2.5 * s;
    g.roundRect(-24 * s, -8 * s, 52 * s, 26 * s, 4 * s);
    g.stroke();

    // 铁箍加固带
    g.strokeColor = iron;
    g.lineWidth = 3 * s;
    g.moveTo(-6 * s, -8 * s);
    g.lineTo(-6 * s, 18 * s);
    g.moveTo(12 * s, -8 * s);
    g.lineTo(12 * s, 18 * s);
    g.stroke();

    // 车顶骨刺
    g.fillColor = bone;
    [-12, 0, 12, 22].forEach((ox) => {
        g.moveTo((ox - 4) * s, 18 * s);
        g.lineTo((ox + 1) * s, 30 * s);
        g.lineTo((ox + 6) * s, 18 * s);
        g.close();
        g.fill();
    });

    // 前端破城骨角撞锤（朝左）
    g.fillColor = bone;
    g.moveTo(-24 * s, -3 * s);
    g.lineTo(-40 * s, 5 * s);
    g.lineTo(-24 * s, 13 * s);
    g.close();
    g.fill();
    g.strokeColor = accent;
    g.lineWidth = 2 * s;
    g.moveTo(-24 * s, -3 * s);
    g.lineTo(-40 * s, 5 * s);
    g.lineTo(-24 * s, 13 * s);
    g.close();
    g.stroke();

    // 两个重型铁箍木轮
    [-12, 16].forEach((wx) => {
        g.fillColor = new Color(34, 24, 18, 255);
        g.circle(wx * s, -12 * s, 10 * s);
        g.fill();
        g.strokeColor = iron;
        g.lineWidth = 2.6 * s;
        g.circle(wx * s, -12 * s, 10 * s);
        g.stroke();
        g.fillColor = bone;
        g.circle(wx * s, -12 * s, 3.2 * s);
        g.fill();
    });
}
