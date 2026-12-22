import { Color, Graphics, Node, Sprite, UIOpacity } from 'cc';
import type { AttackAnimStyle, FootDustParticle, UnitAnimState, WalkAnimProfile } from './types';

export interface UnitAnimTickContext {
    reduceScreenShakeAndFlash: boolean;
    onUpdateFootDust: (unitNode: Node, anim: UnitAnimState, dt: number, inAction: boolean) => void;
}

export interface FootDustSpawnContext {
    world: Node | null | undefined;
    footDustPool: Node[];
    footDustParticles: FootDustParticle[];
    footDustInterval: number;
    maxFootDustParticles: number;
    acquirePooledNode: (pool: Node[], parent: Node, name: string, x: number, y: number) => Node;
}

export function createUnitAnimState(
    createNode: (parent: Node, name: string, x?: number, y?: number) => Node,
    body: Node,
    flashRadius: number,
    walkProfile: WalkAnimProfile,
    dustOffsetY: number
): UnitAnimState {
    const flash = createNode(body, 'HitFlash', 0, 0);
    const fg = flash.addComponent(Graphics);
    fg.fillColor = new Color(255, 224, 195, 130);
    fg.circle(0, 0, flashRadius);
    fg.fill();
    fg.strokeColor = new Color(255, 245, 220, 215);
    fg.lineWidth = 2.5;
    fg.circle(0, 0, flashRadius);
    fg.stroke();
    flash.active = false;
    return {
        attackTimer: 0,
        attackDuration: 0.25,
        attackStyle: 'none',
        attackDir: 1,
        hitTimer: 0,
        hitDuration: 0.1,
        hitDir: 1,
        hitCooldown: 0,
        poseLockTimer: 0,
        flashNode: flash,
        walkProfile,
        isMoving: false,
        moveDir: 1,
        moveSpeedFactor: 1,
        walkBlend: 0,
        dustTimer: 0,
        dustOffsetY
    };
}

export function setUnitAnimMoving(anim: UnitAnimState, moving: boolean, moveDir: number, speedFactor = 1) {
    anim.isMoving = moving;
    if (moving) {
        anim.moveDir = moveDir >= 0 ? 1 : -1;
        anim.moveSpeedFactor = speedFactor;
    } else {
        anim.walkBlend = 0;
        anim.dustTimer = 0;
    }
}

export function resetUnitWalkAnimState(anim: UnitAnimState) {
    anim.isMoving = false;
    anim.walkBlend = 0;
    anim.moveSpeedFactor = 1;
    anim.poseLockTimer = 0;
    anim.dustTimer = 0;
}

export function suppressUnitWalkPoseState(anim: UnitAnimState, duration: number) {
    anim.poseLockTimer = Math.max(anim.poseLockTimer, duration);
    anim.walkBlend = 0;
    anim.dustTimer = 0;
}

export function triggerUnitAttackAnim(anim: UnitAnimState, style: AttackAnimStyle, duration: number, dir: number) {
    suppressUnitWalkPoseState(anim, duration);
    anim.attackStyle = style;
    anim.attackDuration = Math.max(0.08, duration);
    anim.attackTimer = anim.attackDuration;
    anim.attackDir = dir >= 0 ? 1 : -1;
}

export function triggerUnitHitAnim(anim: UnitAnimState, knockbackDir: number, heavy = false) {
    suppressUnitWalkPoseState(anim, heavy ? 0.13 : 0.10);
    anim.hitDir = knockbackDir >= 0 ? 1 : -1;
    if (anim.hitCooldown > 0) {
        anim.hitTimer = Math.max(anim.hitTimer, 0.06);
        return;
    }
    anim.hitCooldown = 0.06;
    anim.hitDuration = heavy ? 0.13 : 0.10;
    anim.hitTimer = anim.hitDuration;
}

export function spawnUnitFootDust(
    ctx: FootDustSpawnContext,
    unitNode: Node,
    anim: UnitAnimState,
    dt: number,
    inAction: boolean
) {
    if (!anim.isMoving || inAction) {
        anim.dustTimer = 0;
        return;
    }

    anim.dustTimer -= dt;
    if (anim.dustTimer > 0) return;
    anim.dustTimer = ctx.footDustInterval / Math.max(0.7, anim.moveSpeedFactor);
    if (!ctx.world?.isValid || ctx.footDustParticles.length >= ctx.maxFootDustParticles) return;

    const node = ctx.acquirePooledNode(
        ctx.footDustPool,
        ctx.world,
        'FootDust',
        unitNode.position.x + (Math.random() - 0.5) * 8,
        unitNode.position.y + anim.dustOffsetY
    );
    const graphics = node.getComponent(Graphics) || node.addComponent(Graphics);
    graphics.clear();
    graphics.fillColor = new Color(178, 153, 121, 105);
    graphics.circle(0, 0, 2 + Math.random() * 1.5);
    graphics.fill();
    const opacity = node.getComponent(UIOpacity) || node.addComponent(UIOpacity);
    opacity.opacity = 150;
    node.setSiblingIndex(Math.max(0, unitNode.getSiblingIndex() - 1));
    ctx.footDustParticles.push({
        node,
        age: 0,
        lifetime: 0.34 + Math.random() * 0.12,
        velocityX: -anim.moveDir * (3 + Math.random() * 5) + (Math.random() - 0.5) * 6,
        velocityY: 7 + Math.random() * 9,
        startOpacity: opacity.opacity
    });
}

export function stepFootDustParticles(
    footDustParticles: FootDustParticle[],
    footDustPool: Node[],
    recyclePooledNode: (node: Node, pool: Node[]) => void,
    dt: number
) {
    for (let i = footDustParticles.length - 1; i >= 0; i--) {
        const particle = footDustParticles[i];
        if (!particle.node.isValid) {
            footDustParticles.splice(i, 1);
            continue;
        }

        particle.age += dt;
        if (particle.age >= particle.lifetime) {
            recyclePooledNode(particle.node, footDustPool);
            footDustParticles.splice(i, 1);
            continue;
        }

        const progress = particle.age / particle.lifetime;
        particle.node.setPosition(
            particle.node.position.x + particle.velocityX * dt,
            particle.node.position.y + particle.velocityY * dt,
            0
        );
        const scale = 0.45 + progress * 0.75;
        particle.node.setScale(scale, scale, 1);
        const opacity = particle.node.getComponent(UIOpacity);
        if (opacity) opacity.opacity = Math.round(particle.startOpacity * (1 - progress));
    }
}

export function stepUnitAnim(
    body: Node,
    anim: UnitAnimState,
    dt: number,
    baseScaleX: number,
    baseScaleY: number,
    ctx: UnitAnimTickContext
) {
    if (anim.hitCooldown > 0) anim.hitCooldown = Math.max(0, anim.hitCooldown - dt);
    if (anim.poseLockTimer > 0) anim.poseLockTimer = Math.max(0, anim.poseLockTimer - dt);
    const inAction = anim.attackTimer > 0 || anim.hitTimer > 0 || anim.poseLockTimer > 0;

    let atkX = 0;
    let atkY = 0;
    let atkAngle = 0;
    let atkSx = 1;
    let atkSy = 1;

    if (anim.attackTimer > 0) {
        anim.attackTimer = Math.max(0, anim.attackTimer - dt);
        const p = 1 - anim.attackTimer / Math.max(0.001, anim.attackDuration);
        const d = anim.attackDir;
        switch (anim.attackStyle) {
            case 'taunt': {
                const wave = Math.sin(p * Math.PI);
                atkY = 12 * wave;
                atkAngle = Math.sin(p * Math.PI * 2) * 9;
                atkSx = 1 + 0.12 * wave;
                atkSy = 1 + 0.08 * wave;
                break;
            }
            case 'punch': {
                const lunge = p < 0.38 ? p / 0.38 : Math.max(0, 1 - (p - 0.38) / 0.62);
                atkX = d * 16 * lunge;
                atkAngle = -d * 10 * lunge;
                atkSx = 1 + 0.12 * lunge;
                atkSy = 1 - 0.08 * lunge;
                break;
            }
            case 'blade': {
                if (p < 0.22) {
                    const w = p / 0.22;
                    atkX = -d * 6 * w;
                    atkAngle = d * 12 * w;
                } else if (p < 0.58) {
                    const s = (p - 0.22) / 0.36;
                    atkX = d * (-6 + 28 * s);
                    atkAngle = d * (12 - 30 * s);
                    atkSx = 1 + 0.18 * s;
                    atkSy = 1 - 0.10 * s;
                } else {
                    const r = 1 - (p - 0.58) / 0.42;
                    atkX = d * 22 * r;
                    atkAngle = -d * 18 * r;
                    atkSx = 1 + 0.18 * r;
                    atkSy = 1 - 0.10 * r;
                }
                break;
            }
            case 'hammer': {
                if (p < 0.32) {
                    const w = p / 0.32;
                    atkX = -d * 10 * w;
                    atkAngle = d * 22 * w;
                    atkSx = 1 - 0.08 * w;
                    atkSy = 1 + 0.14 * w;
                } else if (p < 0.58) {
                    const s = (p - 0.32) / 0.26;
                    atkX = d * (-10 + 34 * s);
                    atkAngle = d * (22 - 48 * s);
                    atkSx = 1 + 0.26 * s;
                    atkSy = 1 - 0.18 * s;
                } else {
                    const r = 1 - (p - 0.58) / 0.42;
                    atkX = d * 24 * r;
                    atkAngle = -d * 26 * r;
                    atkSx = 1 + 0.26 * r;
                    atkSy = 1 - 0.18 * r;
                }
                break;
            }
            case 'shotgun':
            case 'bladeWave': {
                const recoil = p < 0.28 ? p / 0.28 : Math.max(0, 1 - (p - 0.28) / 0.72);
                atkX = -d * 8 * recoil;
                atkAngle = d * 8 * recoil;
                atkSx = 1 - 0.08 * recoil;
                atkSy = 1 + 0.08 * recoil;
                break;
            }
            case 'infantrySlash': {
                const lunge = p < 0.35 ? p / 0.35 : Math.max(0, 1 - (p - 0.35) / 0.65);
                atkX = d * 14 * lunge;
                atkAngle = -d * 12 * lunge;
                atkSx = 1 + 0.10 * lunge;
                break;
            }
            case 'spearThrust': {
                const thrust = p < 0.32 ? p / 0.32 : Math.max(0, 1 - (p - 0.32) / 0.68);
                atkX = d * 18 * thrust;
                atkSx = 1 + 0.16 * thrust;
                atkSy = 1 - 0.08 * thrust;
                break;
            }
            case 'heavySmash':
            case 'knightCharge': {
                const maxPush = anim.attackStyle === 'knightCharge' ? 22 : 16;
                if (p < 0.26) {
                    const w = p / 0.26;
                    atkX = -d * 5 * w;
                    atkAngle = d * 8 * w;
                } else if (p < 0.58) {
                    const s = (p - 0.26) / 0.32;
                    atkX = d * (-5 + (maxPush + 5) * s);
                    atkAngle = d * (8 - 25 * s);
                    atkSx = 1 + 0.14 * s;
                } else {
                    const r = 1 - (p - 0.58) / 0.42;
                    atkX = d * maxPush * r;
                    atkAngle = -d * 17 * r;
                    atkSx = 1 + 0.14 * r;
                }
                break;
            }
            case 'bowShot': {
                if (p < 0.45) {
                    const draw = p / 0.45;
                    atkX = -d * 6 * draw;
                    atkAngle = d * 10 * draw;
                    atkSx = 1 - 0.06 * draw;
                } else {
                    const rel = Math.max(0, 1 - (p - 0.45) / 0.55);
                    atkX = d * 5 * rel;
                    atkAngle = -d * 4 * rel;
                }
                break;
            }
            case 'healerCast': {
                const wave = Math.sin(p * Math.PI);
                atkY = 8 * wave;
                atkAngle = Math.sin(p * Math.PI * 2) * 5;
                atkSx = 1 + 0.12 * wave;
                atkSy = 1 + 0.12 * wave;
                break;
            }
            case 'enemySlash':
            case 'bossSmash': {
                const maxLunge = anim.attackStyle === 'bossSmash' ? 22 : 15;
                const maxTilt = anim.attackStyle === 'bossSmash' ? 20 : 14;
                if (p < 0.32) {
                    const w = p / 0.32;
                    atkX = -d * 6 * w;
                    atkY = 4 * w;
                    atkAngle = d * 10 * w;
                } else if (p < 0.62) {
                    const s = (p - 0.32) / 0.30;
                    atkX = d * (-6 + (maxLunge + 6) * s);
                    atkY = 4 * (1 - s);
                    atkAngle = d * (10 - (maxTilt + 10) * s);
                    atkSx = 1 + 0.14 * s;
                    atkSy = 1 - 0.08 * s;
                } else {
                    const r = 1 - (p - 0.62) / 0.38;
                    atkX = d * maxLunge * r;
                    atkAngle = -d * maxTilt * r;
                    atkSx = 1 + 0.14 * r;
                    atkSy = 1 - 0.08 * r;
                }
                break;
            }
            default:
                break;
        }
        if (anim.attackTimer === 0) anim.attackStyle = 'none';
    }

    let hitX = 0;
    let hitY = 0;
    let hitAngle = 0;
    let hitSx = 1;
    let hitSy = 1;
    const isHit = anim.hitTimer > 0;

    if (isHit) {
        anim.hitTimer = Math.max(0, anim.hitTimer - dt);
        const hp = 1 - anim.hitTimer / Math.max(0.001, anim.hitDuration);
        const k = Math.sin(hp * Math.PI);
        hitX = anim.hitDir * 6 * k;
        hitY = 2 * k;
        hitAngle = -anim.hitDir * 10 * k;
        hitSx = 1 - 0.09 * k;
        hitSy = 1 + 0.08 * k;
    }

    let walkAngle = 0;
    if (inAction) {
        anim.walkBlend = 0;
    } else {
        if (anim.isMoving) {
            anim.walkBlend = Math.min(1, anim.walkBlend + dt * 10);
        } else {
            anim.walkBlend = 0;
        }
        if (anim.walkBlend > 0) {
            const prof = anim.walkProfile;
            const dir = anim.moveDir >= 0 ? 1 : -1;
            walkAngle = -dir * prof.leanAngle * anim.walkBlend;
        }
    }

    const showHitFlash = anim.hitTimer > 0 && !ctx.reduceScreenShakeAndFlash;
    if (anim.flashNode?.isValid) {
        anim.flashNode.active = showHitFlash;
    }
    const sprite = body.getComponent(Sprite);
    if (sprite) {
        sprite.color = showHitFlash ? new Color(255, 205, 190, 255) : (anim.baseTint ?? Color.WHITE);
    }

    body.setPosition(atkX + hitX, atkY + hitY, 0);
    body.angle = walkAngle + atkAngle + hitAngle;
    body.setScale(baseScaleX * atkSx * hitSx, baseScaleY * atkSy * hitSy, 1);
    const unitNode = body.parent;
    if (unitNode) ctx.onUpdateFootDust(unitNode, anim, dt, inAction);
}
