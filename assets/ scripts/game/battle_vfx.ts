import { Color, Graphics, Node, Tween, UIOpacity, Vec3, tween } from 'cc';
import { BATTLEFIELD_LEFT, BATTLEFIELD_RIGHT, THEME } from './config';
import type { EnemyData, HeroData, SoldierData } from './types';

export interface BattleVfxContext {
    world: Node | null;
    gameRoot: Node | null;
    laneY: number;
    cameraX: number;
    sceneMode: 'menu' | 'battle';
    reduceScreenShakeAndFlash: boolean;
    createNode: (parent: Node, name: string, x?: number, y?: number) => Node;
    acquirePooledGraphics: (parent: Node, name: string, x: number, y: number) => { node: Node; g: Graphics };
    registerSkillVfxNode: (node: Node) => Node;
    cleanupSkillVfxNode: (node: Node) => void;
    getVfxDuration: (baseSeconds: number) => number;
}

function acquireSkillVfxGraphics(
    ctx: BattleVfxContext,
    parent: Node,
    name: string,
    x: number,
    y: number,
    initialOpacity = 255
): { node: Node; g: Graphics; op: UIOpacity } {
    const { node, g } = ctx.acquirePooledGraphics(parent, name, x, y);
    ctx.registerSkillVfxNode(node);
    const op = node.getComponent(UIOpacity) || node.addComponent(UIOpacity);
    op.opacity = initialOpacity;
    return { node, g, op };
}

export function playShotgunBlastVfx(ctx: BattleVfxContext, x: number, y: number, dir: number) {
    if (!ctx.world?.isValid) return;
    const reduced = ctx.reduceScreenShakeAndFlash;

    const { node: flash, g: fg, op: flashOp } = acquireSkillVfxGraphics(
        ctx,
        ctx.world,
        'ShotgunBlastFlash',
        x,
        y,
        reduced ? 175 : 245
    );
    fg.fillColor = new Color(255, 148, 42, 160);
    fg.circle(dir * 6, 0, 20);
    fg.fill();
    fg.fillColor = new Color(THEME.HIGHLIGHT_GOLD.r, THEME.HIGHLIGHT_GOLD.g, THEME.HIGHLIGHT_GOLD.b, 235);
    fg.circle(dir * 3, 0, 12);
    fg.fill();
    fg.strokeColor = THEME.TEXT_WARM_WHITE;
    fg.lineWidth = 3;
    const rays = [
        [36, 15],
        [42, 7],
        [46, 0],
        [42, -7],
        [36, -15]
    ];
    for (const [rx, ry] of rays) {
        fg.moveTo(0, 0);
        fg.lineTo(dir * rx, ry);
    }
    fg.stroke();
    flash.setScale(0.7, 0.7, 1);
    const flashDur = ctx.getVfxDuration(0.16);
    tween(flash)
        .to(flashDur, { scale: new Vec3(1.85, 1.85, 1) }, { easing: 'quadOut' })
        .call(() => ctx.cleanupSkillVfxNode(flash))
        .start();
    tween(flashOp)
        .to(flashDur, { opacity: 0 }, { easing: 'quadIn' })
        .start();

    const { node: wave, g: wg, op: waveOp } = acquireSkillVfxGraphics(
        ctx,
        ctx.world,
        'ShotgunBlastWave',
        x + dir * 8,
        y,
        reduced ? 170 : 235
    );
    const startAngle = dir >= 0 ? -0.66 : Math.PI - 0.66;
    const endAngle = dir >= 0 ? 0.66 : Math.PI + 0.66;
    wg.strokeColor = new Color(255, 128, 42, 225);
    wg.lineWidth = 7;
    wg.arc(0, 0, 34, startAngle, endAngle, false);
    wg.stroke();
    wg.strokeColor = new Color(THEME.HIGHLIGHT_GOLD.r, THEME.HIGHLIGHT_GOLD.g, THEME.HIGHLIGHT_GOLD.b, 240);
    wg.lineWidth = 3.5;
    wg.arc(0, 0, 26, startAngle * 0.85 + (dir < 0 ? Math.PI * 0.15 : 0), endAngle * 0.85 + (dir < 0 ? Math.PI * 0.15 : 0), false);
    wg.stroke();
    wave.setScale(0.65, 0.65, 1);
    const waveDur = ctx.getVfxDuration(0.22);
    tween(wave)
        .to(
            waveDur,
            {
                position: new Vec3(x + dir * 42, y, 0),
                scale: new Vec3(2.25, 2.25, 1)
            },
            { easing: 'quadOut' }
        )
        .call(() => ctx.cleanupSkillVfxNode(wave))
        .start();
    tween(waveOp)
        .to(waveDur, { opacity: 0 }, { easing: 'quadIn' })
        .start();
}

function playArrowImpactRing(ctx: BattleVfxContext, x: number, y: number) {
    if (!ctx.world?.isValid) return;
    const { node: ring, g, op } = acquireSkillVfxGraphics(
        ctx,
        ctx.world,
        'ArrowRainImpact',
        x,
        y,
        ctx.reduceScreenShakeAndFlash ? 165 : 230
    );
    g.strokeColor = new Color(THEME.ALLY_GREEN.r, THEME.ALLY_GREEN.g, THEME.ALLY_GREEN.b, 235);
    g.lineWidth = 3;
    g.ellipse(0, 0, 14, 7);
    g.stroke();
    g.strokeColor = new Color(THEME.HIGHLIGHT_GOLD.r, THEME.HIGHLIGHT_GOLD.g, THEME.HIGHLIGHT_GOLD.b, 210);
    g.lineWidth = 1.8;
    g.ellipse(0, 0, 8, 4);
    g.stroke();
    ring.setScale(0.6, 0.6, 1);
    const dur = ctx.getVfxDuration(0.22);
    tween(ring)
        .to(dur, { scale: new Vec3(2.2, 2.2, 1) }, { easing: 'quadOut' })
        .call(() => ctx.cleanupSkillVfxNode(ring))
        .start();
    tween(op)
        .to(dur, { opacity: 0 }, { easing: 'quadIn' })
        .start();
}

export function playArrowRainVfx(ctx: BattleVfxContext, centerX: number, dir: number, targetXs: number[]) {
    if (!ctx.world?.isValid) return;
    const arrowCount = 12;
    const landXs: number[] = [];
    const clampedTargets = targetXs
        .filter(tx => Math.abs(tx - centerX) <= 330)
        .slice(0, Math.min(6, arrowCount));
    landXs.push(...clampedTargets);
    const minX = Math.max(BATTLEFIELD_LEFT + 30, centerX + (dir >= 0 ? -40 : -320));
    const maxX = Math.min(BATTLEFIELD_RIGHT - 30, centerX + (dir >= 0 ? 320 : 40));
    const remain = arrowCount - landXs.length;
    for (let i = 0; i < remain; i++) {
        const t = remain <= 1 ? 0.5 : i / (remain - 1);
        const jitter = (Math.random() - 0.5) * 38;
        landXs.push(Math.max(BATTLEFIELD_LEFT + 24, Math.min(BATTLEFIELD_RIGHT - 24, minX + (maxX - minX) * t + jitter)));
    }

    const reduced = ctx.reduceScreenShakeAndFlash;
    landXs.forEach((landX, idx) => {
        const landY = ctx.laneY + (Math.random() - 0.5) * 30;
        const startX = landX - dir * (95 + Math.random() * 35);
        const startY = ctx.laneY + 330 + Math.random() * 75;
        const { node: arrow, g, op: arrowOp } = acquireSkillVfxGraphics(
            ctx,
            ctx.world!,
            'ArrowRainBolt',
            startX,
            startY,
            0
        );
        g.strokeColor = new Color(THEME.ALLY_GREEN.r, THEME.ALLY_GREEN.g, THEME.ALLY_GREEN.b, 220);
        g.lineWidth = 4.5;
        g.moveTo(-26, 0);
        g.lineTo(6, 0);
        g.stroke();
        g.strokeColor = new Color(THEME.HIGHLIGHT_GOLD.r, THEME.HIGHLIGHT_GOLD.g, THEME.HIGHLIGHT_GOLD.b, 250);
        g.lineWidth = 2.2;
        g.moveTo(-18, 0);
        g.lineTo(12, 0);
        g.stroke();
        g.fillColor = THEME.TEXT_WARM_WHITE;
        g.moveTo(15, 0);
        g.lineTo(6, 4.5);
        g.lineTo(8, 0);
        g.lineTo(6, -4.5);
        g.close();
        g.fill();

        arrow.angle = Math.atan2(landY - startY, landX - startX) * 180 / Math.PI;
        const delay = ctx.getVfxDuration(idx * 0.022 + Math.random() * 0.03);
        const fallDur = ctx.getVfxDuration(0.18 + Math.random() * 0.05);
        tween(arrowOp)
            .delay(delay)
            .to(ctx.getVfxDuration(0.03), { opacity: reduced ? 190 : 255 })
            .start();
        tween(arrow)
            .delay(delay)
            .to(fallDur, { position: new Vec3(landX, landY, 0) }, { easing: 'quadIn' })
            .call(() => {
                const shouldImpact = arrow.isValid && ctx.sceneMode === 'battle';
                ctx.cleanupSkillVfxNode(arrow);
                if (shouldImpact) playArrowImpactRing(ctx, landX, landY);
            })
            .start();
    });
}

function playEnemyFrostWrapVfx(ctx: BattleVfxContext, enemy: EnemyData) {
    if (!enemy.node?.isValid) return;
    const { node: wrap, g, op } = acquireSkillVfxGraphics(
        ctx,
        enemy.node,
        'EnemyFrostWrap',
        0,
        10,
        ctx.reduceScreenShakeAndFlash ? 175 : 235
    );
    g.fillColor = new Color(THEME.SILVER_BLUE.r, THEME.SILVER_BLUE.g, THEME.SILVER_BLUE.b, 65);
    g.circle(0, 0, 24);
    g.fill();
    g.strokeColor = new Color(185, 236, 255, 245);
    g.lineWidth = 2.8;
    for (let i = 0; i < 6; i++) {
        const a = (Math.PI * 2 * i) / 6;
        const px = Math.cos(a) * 26;
        const py = Math.sin(a) * 26;
        if (i === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
    }
    g.close();
    g.stroke();
    wrap.setScale(0.8, 0.8, 1);
    const dur = ctx.getVfxDuration(0.45);
    tween(wrap)
        .to(ctx.getVfxDuration(0.12), { scale: new Vec3(1.18, 1.18, 1) }, { easing: 'quadOut' })
        .to(dur - ctx.getVfxDuration(0.12), { scale: new Vec3(1.0, 1.0, 1) })
        .call(() => ctx.cleanupSkillVfxNode(wrap))
        .start();
    tween(op)
        .delay(ctx.getVfxDuration(0.12))
        .to(dur - ctx.getVfxDuration(0.12), { opacity: 0 }, { easing: 'quadIn' })
        .start();
}

export function playIceRingVfx(ctx: BattleVfxContext, centerX: number, affectedEnemies: EnemyData[]) {
    if (!ctx.world?.isValid) return;
    const reduced = ctx.reduceScreenShakeAndFlash;
    const { node: outer, g: og, op: outerOp } = acquireSkillVfxGraphics(
        ctx,
        ctx.world,
        'IceRingOuter',
        centerX,
        ctx.laneY,
        reduced ? 175 : 240
    );
    og.fillColor = new Color(THEME.SILVER_BLUE.r, THEME.SILVER_BLUE.g, THEME.SILVER_BLUE.b, 42);
    og.circle(0, 0, 52);
    og.fill();
    og.strokeColor = new Color(THEME.SILVER_BLUE.r, THEME.SILVER_BLUE.g, THEME.SILVER_BLUE.b, 245);
    og.lineWidth = 4.5;
    og.circle(0, 0, 52);
    og.stroke();
    og.strokeColor = new Color(226, 246, 255, 240);
    og.lineWidth = 2;
    og.circle(0, 0, 44);
    og.stroke();
    og.strokeColor = new Color(218, 244, 255, 235);
    og.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
        const angle = (Math.PI * 2 * i) / 8;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        og.moveTo(cos * 14, sin * 14);
        og.lineTo(cos * 54, sin * 54);
        const bx = cos * 38;
        const by = sin * 38;
        const leftAngle = angle + 0.52;
        const rightAngle = angle - 0.52;
        og.moveTo(bx, by);
        og.lineTo(bx + Math.cos(leftAngle) * 10, by + Math.sin(leftAngle) * 10);
        og.moveTo(bx, by);
        og.lineTo(bx + Math.cos(rightAngle) * 10, by + Math.sin(rightAngle) * 10);
    }
    og.stroke();
    outer.setScale(0.35, 0.35, 1);
    const outerDur = ctx.getVfxDuration(0.38);
    tween(outer)
        .to(outerDur, { scale: new Vec3(4.0, 4.0, 1) }, { easing: 'quadOut' })
        .call(() => ctx.cleanupSkillVfxNode(outer))
        .start();
    tween(outerOp)
        .to(outerDur, { opacity: 0 }, { easing: 'quadIn' })
        .start();

    const { node: inner, g: ig, op: innerOp } = acquireSkillVfxGraphics(
        ctx,
        ctx.world,
        'IceRingInner',
        centerX,
        ctx.laneY,
        0
    );
    ig.strokeColor = new Color(230, 248, 255, 230);
    ig.lineWidth = 3;
    ig.circle(0, 0, 46);
    ig.stroke();
    inner.setScale(0.25, 0.25, 1);
    const innerDelay = ctx.getVfxDuration(0.05);
    const innerDur = ctx.getVfxDuration(0.32);
    const innerFadeIn = ctx.getVfxDuration(0.04);
    tween(innerOp)
        .delay(innerDelay)
        .to(innerFadeIn, { opacity: reduced ? 145 : 210 })
        .to(Math.max(0.02, innerDur - innerFadeIn), { opacity: 0 }, { easing: 'quadIn' })
        .start();
    tween(inner)
        .delay(innerDelay)
        .to(innerDur, { scale: new Vec3(3.4, 3.4, 1) }, { easing: 'quadOut' })
        .call(() => ctx.cleanupSkillVfxNode(inner))
        .start();

    for (const enemy of affectedEnemies) {
        if (!enemy.node?.isValid) continue;
        playEnemyFrostWrapVfx(ctx, enemy);
    }
}

export function playKingHornVfx(ctx: BattleVfxContext, heroX: number) {
    if (!ctx.world?.isValid) return;
    const reduced = ctx.reduceScreenShakeAndFlash;
    const originY = ctx.laneY + 8;
    const waveConfigs = [
        { delay: 0, baseRadius: 28, endScale: 3.1, dur: 0.44 },
        { delay: 0.09, baseRadius: 24, endScale: 3.7, dur: 0.48 },
        { delay: 0.18, baseRadius: 20, endScale: 4.2, dur: 0.52 }
    ];
    for (const cfg of waveConfigs) {
        const { node: wave, g, op } = acquireSkillVfxGraphics(ctx, ctx.world, 'KingHornWave', heroX, originY, 0);
        g.strokeColor = new Color(THEME.HIGHLIGHT_GOLD.r, THEME.HIGHLIGHT_GOLD.g, THEME.HIGHLIGHT_GOLD.b, 240);
        g.lineWidth = 3.8;
        g.circle(0, 0, cfg.baseRadius);
        g.stroke();
        g.strokeColor = new Color(THEME.GOLD_AMBER.r, THEME.GOLD_AMBER.g, THEME.GOLD_AMBER.b, 200);
        g.lineWidth = 2.2;
        g.circle(0, 0, cfg.baseRadius + 10);
        g.stroke();
        wave.setScale(0.55, 0.55, 1);
        const delay = ctx.getVfxDuration(cfg.delay);
        const dur = ctx.getVfxDuration(cfg.dur);
        const fadeIn = ctx.getVfxDuration(0.05);
        tween(op)
            .delay(delay)
            .to(fadeIn, { opacity: reduced ? 165 : 235 })
            .to(Math.max(0.02, dur - fadeIn), { opacity: 0 }, { easing: 'quadIn' })
            .start();
        tween(wave)
            .delay(delay)
            .to(dur, { scale: new Vec3(cfg.endScale, cfg.endScale, 1) }, { easing: 'quadOut' })
            .call(() => ctx.cleanupSkillVfxNode(wave))
            .start();
    }
}

function ensureKingHornAura(
    createNode: (parent: Node, name: string, x?: number, y?: number) => Node,
    parent: Node,
    offsetY: number,
    rx: number,
    ry: number
): Node {
    let aura = parent.getChildByName('KingHornAura');
    if (!aura || !aura.isValid) {
        aura = createNode(parent, 'KingHornAura', 0, offsetY);
        aura.setSiblingIndex(0);
        aura.addComponent(UIOpacity);
        const g = aura.addComponent(Graphics);
        g.fillColor = new Color(THEME.GOLD_AMBER.r, THEME.GOLD_AMBER.g, THEME.GOLD_AMBER.b, 55);
        g.ellipse(0, 0, rx, ry);
        g.fill();
        g.strokeColor = new Color(THEME.HIGHLIGHT_GOLD.r, THEME.HIGHLIGHT_GOLD.g, THEME.HIGHLIGHT_GOLD.b, 235);
        g.lineWidth = 2.4;
        g.ellipse(0, 0, rx, ry);
        g.stroke();
        g.strokeColor = new Color(THEME.GOLD_AMBER.r, THEME.GOLD_AMBER.g, THEME.GOLD_AMBER.b, 185);
        g.lineWidth = 1.5;
        g.ellipse(0, 0, rx * 0.72, ry * 0.72);
        g.stroke();
        g.fillColor = THEME.HIGHLIGHT_GOLD;
        g.circle(-rx * 0.82, 4, 2.5);
        g.circle(rx * 0.82, 4, 2.5);
        g.fill();
    }
    return aura;
}

export function removeKingHornAura(parent: Node | null | undefined) {
    if (!parent?.isValid) return;
    const aura = parent.getChildByName('KingHornAura');
    if (aura?.isValid) {
        Tween.stopAllByTarget(aura);
        const op = aura.getComponent(UIOpacity);
        if (op) Tween.stopAllByTarget(op);
        aura.destroy();
    }
}

export function syncKingHornBuffAuras(
    hornTimer: number,
    hornAuraPhase: number,
    reduceScreenShakeAndFlash: boolean,
    hero: HeroData | null,
    soldiers: SoldierData[],
    createNode: (parent: Node, name: string, x?: number, y?: number) => Node
) {
    const active = hornTimer > 0;
    if (!active) {
        if (hero?.node?.isValid) removeKingHornAura(hero.node);
        for (const soldier of soldiers) {
            if (soldier.node?.isValid) removeKingHornAura(soldier.node);
        }
        return;
    }
    const pulse = Math.sin(hornAuraPhase);
    const scaleX = 1 + pulse * 0.08;
    const scaleY = 1 + pulse * 0.06;
    const baseOp = reduceScreenShakeAndFlash ? 145 : 210;
    const fadeFactor = hornTimer < 1 ? Math.max(0.25, hornTimer) : 1;
    const auraOpacity = Math.round((baseOp + pulse * 30) * fadeFactor);

    if (hero?.node?.isValid) {
        if (hero.reviveTimer <= 0 && hero.hp > 0) {
            const heroAura = ensureKingHornAura(createNode, hero.node, -22, 28, 10);
            heroAura.active = true;
            heroAura.setScale(scaleX, scaleY, 1);
            const op = heroAura.getComponent(UIOpacity);
            if (op) op.opacity = auraOpacity;
        } else {
            const heroAura = hero.node.getChildByName('KingHornAura');
            if (heroAura?.isValid) heroAura.active = false;
        }
    }
    for (const soldier of soldiers) {
        if (soldier.hp <= 0 || !soldier.node?.isValid) continue;
        const soldierAura = ensureKingHornAura(createNode, soldier.node, -20, 22, 8);
        soldierAura.active = true;
        soldierAura.setScale(scaleX, scaleY, 1);
        const op = soldierAura.getComponent(UIOpacity);
        if (op) op.opacity = auraOpacity;
    }
}

export function playFirewaveCastFlash(ctx: BattleVfxContext, x: number, y: number, dir: number) {
    if (!ctx.world?.isValid) return;
    const { node: flash, g, op } = acquireSkillVfxGraphics(
        ctx,
        ctx.world,
        'FirewaveCastFlash',
        x,
        y,
        ctx.reduceScreenShakeAndFlash ? 170 : 235
    );
    const startAngle = dir >= 0 ? -1.05 : Math.PI - 1.05;
    const endAngle = dir >= 0 ? 1.05 : Math.PI + 1.05;
    g.strokeColor = new Color(255, 86, 36, 225);
    g.lineWidth = 8;
    g.arc(0, 0, 32, startAngle, endAngle, false);
    g.stroke();
    g.strokeColor = THEME.HIGHLIGHT_GOLD;
    g.lineWidth = 3.5;
    g.arc(0, 0, 26, startAngle, endAngle, false);
    g.stroke();
    flash.setScale(0.75, 0.75, 1);
    const dur = ctx.getVfxDuration(0.18);
    tween(flash)
        .to(dur, { position: new Vec3(x + dir * 22, y, 0), scale: new Vec3(1.45, 1.45, 1) }, { easing: 'quadOut' })
        .call(() => ctx.cleanupSkillVfxNode(flash))
        .start();
    tween(op)
        .to(dur, { opacity: 0 }, { easing: 'quadIn' })
        .start();
}

function playInfernoScreenFlash(ctx: BattleVfxContext) {
    if (!ctx.gameRoot?.isValid || !ctx.world?.isValid) return;
    const reduced = ctx.reduceScreenShakeAndFlash;
    const { node: flash, g, op } = acquireSkillVfxGraphics(ctx, ctx.gameRoot, 'InfernoScreenFlash', 0, 0, 0);
    flash.setSiblingIndex(ctx.world.getSiblingIndex() + 1);
    g.fillColor = new Color(255, 86, 36, 255);
    g.rect(-360, -640, 720, 1280);
    g.fill();
    const peakOpacity = reduced ? 26 : 96;
    const riseDur = ctx.getVfxDuration(0.08);
    const fadeDur = ctx.getVfxDuration(reduced ? 0.24 : 0.34);
    tween(op)
        .to(riseDur, { opacity: peakOpacity }, { easing: 'quadOut' })
        .to(fadeDur, { opacity: 0 }, { easing: 'quadIn' })
        .call(() => ctx.cleanupSkillVfxNode(flash))
        .start();
}

function playInfernoPillar(ctx: BattleVfxContext, x: number, y: number, baseDelay: number) {
    if (!ctx.world?.isValid) return;
    const reduced = ctx.reduceScreenShakeAndFlash;
    const { node: pillar, g, op } = acquireSkillVfxGraphics(ctx, ctx.world, 'InfernoPillar', x, y, 0);
    g.fillColor = new Color(235, 62, 26, 145);
    g.ellipse(0, 0, 36, 13);
    g.fill();
    g.fillColor = new Color(228, 56, 24, 190);
    g.moveTo(-24, 0);
    g.lineTo(-14, 145);
    g.lineTo(0, 195);
    g.lineTo(14, 145);
    g.lineTo(24, 0);
    g.close();
    g.fill();
    g.fillColor = new Color(255, 134, 38, 225);
    g.moveTo(-15, 0);
    g.lineTo(-8, 125);
    g.lineTo(0, 168);
    g.lineTo(8, 125);
    g.lineTo(15, 0);
    g.close();
    g.fill();
    g.fillColor = new Color(THEME.HIGHLIGHT_GOLD.r, THEME.HIGHLIGHT_GOLD.g, THEME.HIGHLIGHT_GOLD.b, 245);
    g.circle(0, 26, 14);
    g.fill();
    g.moveTo(-7, 6);
    g.lineTo(0, 128);
    g.lineTo(7, 6);
    g.close();
    g.fill();

    pillar.setScale(0.75, 0.25, 1);
    const delay = ctx.getVfxDuration(baseDelay);
    const riseDur = ctx.getVfxDuration(0.14);
    const fadeDur = ctx.getVfxDuration(0.32);
    tween(op)
        .delay(delay)
        .to(ctx.getVfxDuration(0.05), { opacity: reduced ? 175 : 240 })
        .delay(ctx.getVfxDuration(0.09))
        .to(fadeDur, { opacity: 0 }, { easing: 'quadIn' })
        .start();
    tween(pillar)
        .delay(delay)
        .to(riseDur, { scale: new Vec3(1.15, 1.35, 1) }, { easing: 'quadOut' })
        .to(fadeDur, { scale: new Vec3(0.85, 1.48, 1) }, { easing: 'quadIn' })
        .call(() => ctx.cleanupSkillVfxNode(pillar))
        .start();
}

function playInfernoGroundEmber(ctx: BattleVfxContext, x: number, y: number, baseDelay: number) {
    if (!ctx.world?.isValid) return;
    const reduced = ctx.reduceScreenShakeAndFlash;
    const { node: ember, g, op } = acquireSkillVfxGraphics(ctx, ctx.world, 'InfernoGroundEmber', x, y, 0);
    g.fillColor = new Color(210, 52, 22, 70);
    g.ellipse(0, 0, 42, 14);
    g.fill();
    g.strokeColor = new Color(255, 108, 36, 230);
    g.lineWidth = 3.5;
    g.ellipse(0, 0, 42, 14);
    g.stroke();
    g.strokeColor = new Color(THEME.HIGHLIGHT_GOLD.r, THEME.HIGHLIGHT_GOLD.g, THEME.HIGHLIGHT_GOLD.b, 220);
    g.lineWidth = 2;
    g.ellipse(0, 0, 26, 9);
    g.stroke();
    g.fillColor = THEME.GOLD_AMBER;
    g.circle(-22, 14, 3);
    g.circle(18, 20, 2.5);
    g.circle(4, 28, 2.5);
    g.fill();

    ember.setScale(0.45, 0.45, 1);
    const delay = ctx.getVfxDuration(baseDelay);
    const dur = ctx.getVfxDuration(0.55);
    const fadeIn = ctx.getVfxDuration(0.06);
    tween(op)
        .delay(delay)
        .to(fadeIn, { opacity: reduced ? 160 : 225 })
        .to(Math.max(0.02, dur - fadeIn), { opacity: 0 }, { easing: 'quadIn' })
        .start();
    tween(ember)
        .delay(delay)
        .to(dur, { scale: new Vec3(1.18, 1.18, 1) }, { easing: 'quadOut' })
        .call(() => ctx.cleanupSkillVfxNode(ember))
        .start();
}

export function playInfernoVfx(ctx: BattleVfxContext, enemies: EnemyData[]) {
    if (!ctx.world?.isValid) return;
    playInfernoScreenFlash(ctx);

    const viewCenterX = -ctx.cameraX;
    const minX = Math.max(BATTLEFIELD_LEFT + 40, viewCenterX - 300);
    const maxX = Math.min(BATTLEFIELD_RIGHT - 40, viewCenterX + 300);
    const pillarCount = 7;
    const pillarXs: number[] = [];
    for (const enemy of enemies) {
        if (enemy.x >= minX && enemy.x <= maxX && pillarXs.length < 4) {
            if (pillarXs.every(px => Math.abs(px - enemy.x) > 55)) {
                pillarXs.push(enemy.x);
            }
        }
    }
    const remain = pillarCount - pillarXs.length;
    for (let i = 0; i < remain; i++) {
        const t = remain <= 1 ? 0.5 : i / (remain - 1);
        const jitter = (Math.random() - 0.5) * 42;
        const px = Math.max(minX, Math.min(maxX, minX + (maxX - minX) * t + jitter));
        pillarXs.push(px);
    }

    pillarXs.forEach((px, idx) => {
        const delay = idx * 0.045 + Math.random() * 0.03;
        playInfernoPillar(ctx, px, ctx.laneY - 14, delay);
    });

    const emberCount = 4;
    for (let i = 0; i < emberCount; i++) {
        const t = (i + 0.5) / emberCount;
        const ex = minX + (maxX - minX) * t + (Math.random() - 0.5) * 35;
        playInfernoGroundEmber(ctx, ex, ctx.laneY - 18, i * 0.055);
    }
}

/** 暴击命中时的金色十字星芒火花（复用 skillVfxPool） */
export function playCritSparkVfx(ctx: BattleVfxContext, x: number, y: number) {
    if (!ctx.world?.isValid) return;
    const reduced = ctx.reduceScreenShakeAndFlash;
    const { node: spark, g, op } = acquireSkillVfxGraphics(
        ctx,
        ctx.world,
        'CritSpark',
        x,
        y,
        reduced ? 155 : 235
    );
    g.strokeColor = THEME.GOLD_AMBER;
    g.lineWidth = 3;
    g.moveTo(-18, 0);
    g.lineTo(18, 0);
    g.moveTo(0, -18);
    g.lineTo(0, 18);
    g.stroke();
    g.strokeColor = THEME.TEXT_WARM_WHITE;
    g.lineWidth = 2;
    g.moveTo(-11, -11);
    g.lineTo(11, 11);
    g.moveTo(-11, 11);
    g.lineTo(11, -11);
    g.stroke();
    g.fillColor = THEME.TEXT_WARM_WHITE;
    g.circle(0, 0, 5);
    g.fill();

    spark.setScale(0.55, 0.55, 1);
    const dur = ctx.getVfxDuration(0.16);
    tween(spark)
        .to(dur, { scale: new Vec3(1.45, 1.45, 1) }, { easing: 'quadOut' })
        .call(() => ctx.cleanupSkillVfxNode(spark))
        .start();
    tween(op)
        .to(dur, { opacity: 0 }, { easing: 'quadIn' })
        .start();
}

/** 敌军击杀时的碎骨烟尘消散特效（精英/Boss 额外附带冲击波环） */
export function playEnemyDeathVfx(
    ctx: BattleVfxContext,
    x: number,
    y: number,
    isBoss: boolean,
    isElite: boolean
) {
    if (!ctx.world?.isValid) return;
    const reduced = ctx.reduceScreenShakeAndFlash;
    const { node: puff, g, op } = acquireSkillVfxGraphics(
        ctx,
        ctx.world,
        'EnemyDeathPuff',
        x,
        y + 18,
        reduced ? 160 : 225
    );
    const baseRadius = isBoss ? 34 : isElite ? 24 : 18;
    g.fillColor = new Color(78, 72, 68, 120);
    g.circle(0, 0, baseRadius);
    g.fill();
    g.strokeColor = new Color(235, 224, 202, 220);
    g.lineWidth = isBoss ? 3 : 2;
    g.circle(0, 0, baseRadius * 0.78);
    g.stroke();
    // 飞散骨片
    g.fillColor = new Color(242, 232, 212, 235);
    const shards = [
        [-14, 12, 3.2],
        [15, 10, 3.0],
        [-10, -11, 2.6],
        [12, -9, 2.8]
    ];
    const shardScale = isBoss ? 1.55 : isElite ? 1.25 : 1.0;
    for (const [sx, sy, sr] of shards) {
        g.circle(sx * shardScale, sy * shardScale, sr);
    }
    g.fill();

    puff.setScale(0.6, 0.6, 1);
    const dur = ctx.getVfxDuration(isBoss ? 0.36 : 0.26);
    tween(puff)
        .to(dur, { scale: new Vec3(isBoss ? 1.9 : 1.55, isBoss ? 1.9 : 1.55, 1) }, { easing: 'quadOut' })
        .call(() => ctx.cleanupSkillVfxNode(puff))
        .start();
    tween(op)
        .to(dur, { opacity: 0 }, { easing: 'quadIn' })
        .start();

    if (isBoss || isElite) {
        const { node: ring, g: rg, op: rop } = acquireSkillVfxGraphics(
            ctx,
            ctx.world,
            'EliteDeathRing',
            x,
            y + 18,
            reduced ? 150 : 220
        );
        rg.strokeColor = isBoss ? THEME.GOLD_AMBER : THEME.ENEMY_RED;
        rg.lineWidth = isBoss ? 4.5 : 3;
        rg.circle(0, 0, isBoss ? 36 : 24);
        rg.stroke();
        ring.setScale(0.65, 0.65, 1);
        const ringDur = ctx.getVfxDuration(isBoss ? 0.38 : 0.28);
        tween(ring)
            .to(ringDur, { scale: new Vec3(isBoss ? 2.4 : 1.85, isBoss ? 2.4 : 1.85, 1) }, { easing: 'quadOut' })
            .call(() => ctx.cleanupSkillVfxNode(ring))
            .start();
        tween(rop)
            .to(ringDur, { opacity: 0 }, { easing: 'quadIn' })
            .start();
    }
}
