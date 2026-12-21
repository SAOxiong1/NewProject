import { Graphics, Node, Tween, UIOpacity } from 'cc';

export const DEFAULT_POOL_MAX_SIZE = 128;

export function takePooledNode(pool: Node[]): Node | null {
    while (pool.length > 0) {
        const node = pool.pop();
        if (node?.isValid) return node;
    }
    return null;
}

export function acquirePooledNode(
    pool: Node[],
    parent: Node,
    name: string,
    x: number,
    y: number,
    createNode: (parent: Node, name: string, x: number, y: number) => Node
): Node {
    const node = takePooledNode(pool);
    if (!node) return createNode(parent, name, x, y);
    if (node.parent !== parent) node.setParent(parent);
    node.active = true;
    node.setPosition(x, y, 0);
    node.setScale(1, 1, 1);
    node.angle = 0;
    return node;
}

export function acquirePooledGraphics(
    pool: Node[],
    parent: Node,
    name: string,
    x: number,
    y: number,
    createNode: (parent: Node, name: string, x: number, y: number) => Node
): { node: Node; g: Graphics } {
    const node = acquirePooledNode(pool, parent, name, x, y, createNode);
    let g = node.getComponent(Graphics);
    if (!g) {
        g = node.addComponent(Graphics);
    } else {
        g.clear();
    }
    return { node, g };
}

export function recyclePooledNode(
    node: Node,
    pool: Node[],
    maxSize: number = DEFAULT_POOL_MAX_SIZE
) {
    if (!node || !node.isValid) return;
    Tween.stopAllByTarget(node);
    const opacity = node.getComponent(UIOpacity);
    if (opacity) {
        Tween.stopAllByTarget(opacity);
        opacity.opacity = 255;
    }
    if (pool.length >= maxSize) {
        node.destroy();
        return;
    }
    node.active = false;
    node.removeFromParent();
    node.setPosition(0, 0, 0);
    node.setScale(1, 1, 1);
    node.angle = 0;
    pool.push(node);
}

export function clearNodePools(pools: Node[][]) {
    for (const pool of pools) {
        for (const node of pool) {
            if (!node?.isValid) continue;
            Tween.stopAllByTarget(node);
            const opacity = node.getComponent(UIOpacity);
            if (opacity) Tween.stopAllByTarget(opacity);
            node.destroy();
        }
        pool.length = 0;
    }
}
