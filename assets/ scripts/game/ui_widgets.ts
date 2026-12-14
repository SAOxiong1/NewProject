import { Button, Color, Graphics, Label, LabelOutline, Node, Sprite, SpriteFrame, UITransform } from 'cc';
import { THEME } from './config';
import type { ButtonState, UIButtonHandle, UIButtonVariant } from './types';

export type CreateNodeFn = (parent: Node, name: string, x?: number, y?: number) => Node;

export interface ButtonCreationContext {
    createNode: CreateNodeFn;
    labelBaseColors: WeakMap<Label, Color>;
    btnPrimaryGoldSprite: SpriteFrame | null;
    btnSecondarySlateSprite: SpriteFrame | null;
    resolveUiFrame: (key: 'btn_battle_card' | 'btn_square_icon') => SpriteFrame | null;
    onAutoSpriteHandleCreated: (handle: UIButtonHandle) => void;
    onButtonTriggerAudio: () => void;
}

export function ensureSlicedSpriteFrame(frame: SpriteFrame | null | undefined): SpriteFrame | null {
    if (!frame) return null;
    if (
        frame.insetTop === 0 &&
        frame.insetBottom === 0 &&
        frame.insetLeft === 0 &&
        frame.insetRight === 0
    ) {
        const rw = frame.rect?.width || frame.originalSize?.width || 0;
        const rh = frame.rect?.height || frame.originalSize?.height || 0;
        if (rw > 0 && rh > 0) {
            const base = Math.max(12, Math.min(36, Math.round(Math.min(rw, rh) * 0.16)));
            const insetX = Math.min(base, Math.max(4, Math.floor((rw - 4) / 2)));
            const insetY = Math.min(base, Math.max(4, Math.floor((rh - 4) / 2)));
            frame.insetLeft = insetX;
            frame.insetRight = insetX;
            frame.insetTop = insetY;
            frame.insetBottom = insetY;
        }
    }
    return frame;
}

export function applyCustomSpriteToButton(
    handle: UIButtonHandle,
    frame: SpriteFrame,
    labelBaseColors: WeakMap<Label, Color>
) {
    if (!handle.node || !handle.node.isValid) return;
    ensureSlicedSpriteFrame(frame);
    handle.spriteFrame = frame;

    if (handle.shadowLayer && handle.shadowLayer.isValid) {
        handle.shadowLayer.active = false;
    }
    if (handle.highlightLayer && handle.highlightLayer.isValid) {
        handle.highlightLayer.active = false;
    }

    let sp = handle.bodyLayer.getComponent(Sprite);
    if (!sp) {
        const oldGraphics = handle.bodyLayer.getComponent(Graphics);
        if (oldGraphics) {
            oldGraphics.clear();
            oldGraphics.enabled = false;
        }
        const parent = handle.bodyLayer.parent;
        if (parent) {
            const oldBody = handle.bodyLayer;
            const newBody = new Node('BodyLayer');
            newBody.layer = oldBody.layer;
            newBody.setPosition(0, 0, 0);
            newBody.addComponent(UITransform).setContentSize(handle.width, handle.height);
            parent.insertChild(newBody, oldBody.getSiblingIndex());
            if (oldBody && oldBody.isValid) {
                oldBody.removeFromParent();
                oldBody.destroy();
            }
            handle.bodyLayer = newBody;
        }
        sp = handle.bodyLayer.addComponent(Sprite);
    }
    sp.type = Sprite.Type.SLICED;
    sp.sizeMode = Sprite.SizeMode.CUSTOM;
    sp.spriteFrame = frame;
    const prevState = handle.state ?? 'normal';
    handle.state = undefined;
    setButtonState(handle, prevState, labelBaseColors);
}

export function createPanel(
    createNode: CreateNodeFn,
    parent: Node,
    name: string,
    x: number,
    y: number,
    width: number,
    height: number,
    primary = true,
    epicBorder = false,
    customSprite?: SpriteFrame | null
): Node {
    const node = createNode(parent, name, x, y);
    node.addComponent(UITransform).setContentSize(width, height);

    const shadow = createNode(node, 'ShadowLayer', 0, -4);
    shadow.addComponent(UITransform).setContentSize(width, height);
    const sg = shadow.addComponent(Graphics);
    sg.fillColor = THEME.DROP_SHADOW;
    sg.roundRect(-width / 2, -height / 2, width, height, 10);
    sg.fill();

    const body = createNode(node, 'BodyLayer', 0, 0);
    body.addComponent(UITransform).setContentSize(width, height);
    if (customSprite) {
        shadow.active = false;
        ensureSlicedSpriteFrame(customSprite);
        const sp = body.addComponent(Sprite);
        sp.type = Sprite.Type.SLICED;
        sp.sizeMode = Sprite.SizeMode.CUSTOM;
        sp.spriteFrame = customSprite;
        sp.color = Color.WHITE;
        return node;
    }

    const bg = body.addComponent(Graphics);
    bg.fillColor = primary ? THEME.PANEL_BG : THEME.CARD_BG;
    bg.roundRect(-width / 2, -height / 2, width, height, 10);
    bg.fill();
    bg.fillColor = new Color(12, 9, 8, 95);
    bg.roundRect(-width / 2 + 2, -height / 2 + 2, width - 4, Math.max(8, Math.floor(height * 0.28)), 8);
    bg.fill();
    bg.strokeColor = epicBorder ? THEME.HIGHLIGHT_GOLD : THEME.BORDER_GOLD;
    bg.lineWidth = epicBorder ? 3 : 2;
    bg.roundRect(-width / 2, -height / 2, width, height, 10);
    bg.stroke();

    if (width >= 200 && height >= 120) {
        bg.fillColor = epicBorder ? THEME.HIGHLIGHT_GOLD : THEME.BORDER_GOLD;
        const inset = 10;
        for (const [rx, ry] of [
            [-width / 2 + inset, height / 2 - inset],
            [width / 2 - inset, height / 2 - inset],
            [-width / 2 + inset, -height / 2 + inset],
            [width / 2 - inset, -height / 2 + inset]
        ]) {
            bg.circle(rx, ry, 2.5);
            bg.fill();
        }
    }

    const highlight = createNode(node, 'HighlightLayer', 0, 0);
    highlight.addComponent(UITransform).setContentSize(width, height);
    const hg = highlight.addComponent(Graphics);
    hg.strokeColor = THEME.INNER_HIGHLIGHT;
    hg.lineWidth = 1;
    hg.moveTo(-width / 2 + 10, height / 2 - 2);
    hg.lineTo(width / 2 - 10, height / 2 - 2);
    hg.stroke();

    return node;
}

export function createStyledButton(
    ctx: ButtonCreationContext,
    parent: Node,
    name: string,
    x: number,
    y: number,
    width: number,
    height: number,
    onClick: () => void,
    accentColor?: Color,
    minWidth = 84,
    variant: UIButtonVariant = 'default',
    customSprite?: SpriteFrame | null,
    autoSpriteKey?: 'btn_battle_card' | 'btn_square_icon'
): UIButtonHandle {
    const w = Math.max(minWidth, width);
    const h = Math.max(56, height);
    const node = ctx.createNode(parent, name, x, y);
    node.addComponent(UITransform).setContentSize(w, h);

    const frameName = customSprite?.name ?? '';
    const inset = autoSpriteKey === 'btn_square_icon'
        ? { x: 14, y: 14 }
        : customSprite === ctx.btnPrimaryGoldSprite || frameName === 'btnPrimaryGoldSprite'
            ? { x: 28, y: 24 }
            : customSprite === ctx.btnSecondarySlateSprite || frameName === 'btnSecondarySlateSprite'
                ? { x: 22, y: 18 }
                : autoSpriteKey === 'btn_battle_card' || frameName === 'btn_battle_card'
                    ? { x: 18, y: 14 }
                    : { x: 14, y: 10 };
    (node as any).__labelSafeSize = { width: Math.max(1, w - inset.x * 2), height: Math.max(1, h - inset.y * 2) };

    const autoFallbackSprite = !customSprite && !autoSpriteKey
        ? (variant === 'primaryGold'
            ? ctx.btnPrimaryGoldSprite
            : variant === 'secondarySlate'
                ? ctx.btnSecondarySlateSprite
                : null)
        : null;
    const resolvedSprite = customSprite
        ? ensureSlicedSpriteFrame(customSprite)
        : (autoSpriteKey ? ctx.resolveUiFrame(autoSpriteKey) : ensureSlicedSpriteFrame(autoFallbackSprite));

    const shadowLayer = ctx.createNode(node, 'ShadowLayer', 0, -4);
    shadowLayer.addComponent(UITransform).setContentSize(w, h);
    const sg = shadowLayer.addComponent(Graphics);
    sg.fillColor = THEME.DROP_SHADOW;
    sg.roundRect(-w / 2, -h / 2, w, h, 10);
    sg.fill();
    if (resolvedSprite) {
        shadowLayer.active = false;
    }

    const bodyLayer = ctx.createNode(node, 'BodyLayer', 0, 0);
    bodyLayer.addComponent(UITransform).setContentSize(w, h);
    if (resolvedSprite) {
        const sp = bodyLayer.addComponent(Sprite);
        sp.type = Sprite.Type.SLICED;
        sp.sizeMode = Sprite.SizeMode.CUSTOM;
        sp.spriteFrame = resolvedSprite;
        sp.color = Color.WHITE;
    } else {
        bodyLayer.addComponent(Graphics);
    }

    const highlightLayer = ctx.createNode(node, 'HighlightLayer', 0, 0);
    highlightLayer.addComponent(UITransform).setContentSize(w, h);
    if (resolvedSprite) {
        highlightLayer.active = false;
    } else {
        const hg = highlightLayer.addComponent(Graphics);
        hg.strokeColor = THEME.INNER_HIGHLIGHT;
        hg.lineWidth = 1;
        hg.moveTo(-w / 2 + 10, h / 2 - 2);
        hg.lineTo(w / 2 - 10, h / 2 - 2);
        hg.stroke();
    }

    const btn = node.addComponent(Button);
    btn.target = node;
    btn.transition = Button.Transition.SCALE;
    btn.zoomScale = 0.92;
    btn.duration = 0.08;
    node.on(Button.EventType.CLICK, () => {
        if (!btn.interactable) return;
        ctx.onButtonTriggerAudio();
        onClick();
    });

    const handle: UIButtonHandle = {
        node,
        button: btn,
        bodyLayer,
        highlightLayer,
        shadowLayer,
        width: w,
        height: h,
        accentColor,
        variant,
        spriteFrame: resolvedSprite ?? null,
        autoSpriteKey
    };
    if (autoSpriteKey && !resolvedSprite) {
        ctx.onAutoSpriteHandleCreated(handle);
    }
    setButtonState(handle, 'normal', ctx.labelBaseColors);
    return handle;
}

export function setButtonState(
    handle: UIButtonHandle | null | undefined,
    state: ButtonState,
    labelBaseColors: WeakMap<Label, Color>
) {
    if (!handle || !handle.node.isValid) return;
    if (handle.state === state) return;
    handle.state = state;
    const disabled = state === 'disabled';
    handle.button.interactable = !disabled;

    if (handle.spriteFrame) {
        ensureSlicedSpriteFrame(handle.spriteFrame);
        if (handle.shadowLayer && handle.shadowLayer.isValid) {
            handle.shadowLayer.active = false;
        }
        if (handle.highlightLayer && handle.highlightLayer.isValid) {
            handle.highlightLayer.active = false;
        }
        const sp = handle.bodyLayer.getComponent(Sprite);
        if (sp) {
            sp.type = Sprite.Type.SLICED;
            sp.sizeMode = Sprite.SizeMode.CUSTOM;
            sp.color = disabled
                ? THEME.DISABLED_GRAY
                : state === 'selected'
                    ? new Color(255, 246, 224, 255)
                    : Color.WHITE;
        }
        applyDisabledTintRecursively(handle.node, disabled, labelBaseColors);
        return;
    }

    const g = handle.bodyLayer.getComponent(Graphics) || handle.bodyLayer.addComponent(Graphics);
    g.clear();
    const w = handle.width;
    const h = handle.height;
    const variant = handle.variant ?? 'default';

    if (variant === 'primaryGold' && !disabled) {
        g.fillColor = new Color(22, 66, 44, 252);
        g.roundRect(-w / 2, -h / 2, w, h, 14);
        g.fill();

        g.fillColor = new Color(47, 133, 90, 235);
        g.roundRect(-w / 2 + 4, 0, w - 8, h / 2 - 4, 10);
        g.fill();

        g.fillColor = new Color(16, 48, 32, 215);
        g.roundRect(-w / 2 + 4, -h / 2 + 4, w - 8, h / 2 - 4, 10);
        g.fill();

        g.strokeColor = THEME.BORDER_GOLD;
        g.lineWidth = 1.5;
        g.roundRect(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 10);
        g.stroke();

        g.strokeColor = THEME.HIGHLIGHT_GOLD;
        g.lineWidth = 3.5;
        g.roundRect(-w / 2, -h / 2, w, h, 14);
        g.stroke();
    } else if (variant === 'secondarySlate' && !disabled) {
        g.fillColor = state === 'selected' ? THEME.CARD_SELECTED_BG : new Color(33, 29, 27, 240);
        g.roundRect(-w / 2, -h / 2, w, h, 10);
        g.fill();

        g.fillColor = new Color(14, 11, 10, 95);
        g.roundRect(-w / 2 + 2, -h / 2 + 2, w - 4, Math.max(8, Math.floor(h * 0.34)), 8);
        g.fill();

        g.strokeColor = state === 'selected' ? THEME.HIGHLIGHT_GOLD : THEME.BORDER_GOLD;
        g.lineWidth = state === 'selected' ? 2.5 : 2;
        g.roundRect(-w / 2, -h / 2, w, h, 10);
        g.stroke();
    } else {
        const fill = disabled
            ? new Color(42, 38, 36, 225)
            : state === 'selected'
                ? THEME.CARD_SELECTED_BG
                : state === 'available'
                    ? THEME.CARD_READY_BG
                    : THEME.CARD_BG;
        g.fillColor = fill;
        g.roundRect(-w / 2, -h / 2, w, h, 10);
        g.fill();

        if (handle.accentColor && !disabled) {
            g.fillColor = new Color(handle.accentColor.r, handle.accentColor.g, handle.accentColor.b, state === 'available' ? 42 : 24);
            g.roundRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 8);
            g.fill();
        } else {
            g.fillColor = new Color(12, 9, 8, 80);
            g.roundRect(-w / 2 + 2, -h / 2 + 2, w - 4, Math.max(8, Math.floor(h * 0.3)), 8);
            g.fill();
        }

        const borderColor = disabled
            ? THEME.DISABLED_GRAY
            : state === 'selected' || state === 'available'
                ? THEME.HIGHLIGHT_GOLD
                : THEME.BORDER_GOLD;
        g.strokeColor = borderColor;
        g.lineWidth = state === 'selected' ? 3 : 2;
        g.roundRect(-w / 2, -h / 2, w, h, 10);
        g.stroke();

        if (w >= 76 && h >= 56) {
            g.fillColor = borderColor;
            const inset = 9;
            for (const [rx, ry] of [
                [-w / 2 + inset, h / 2 - inset],
                [w / 2 - inset, h / 2 - inset],
                [-w / 2 + inset, -h / 2 + inset],
                [w / 2 - inset, -h / 2 + inset]
            ]) {
                g.circle(rx, ry, 2.2);
                g.fill();
            }
        }
    }

    const hg = handle.highlightLayer.getComponent(Graphics);
    if (hg) {
        hg.clear();
        hg.strokeColor = disabled
            ? new Color(119, 119, 119, 70)
            : variant === 'primaryGold'
                ? new Color(255, 236, 179, 200)
                : THEME.INNER_HIGHLIGHT;
        hg.lineWidth = variant === 'primaryGold' && !disabled ? 1.5 : 1;
        hg.moveTo(-w / 2 + 12, h / 2 - 2);
        hg.lineTo(w / 2 - 12, h / 2 - 2);
        hg.stroke();
    }

    applyDisabledTintRecursively(handle.node, disabled, labelBaseColors);
}

export function applyDisabledTintRecursively(
    root: Node,
    disabled: boolean,
    labelBaseColors: WeakMap<Label, Color>
) {
    for (const child of root.children) {
        if (child.name === 'ShadowLayer' || child.name === 'BodyLayer' || child.name === 'HighlightLayer') continue;
        const sprite = child.getComponent(Sprite);
        if (sprite) {
            sprite.color = disabled ? THEME.DISABLED_GRAY : Color.WHITE;
        }
        const label = child.getComponent(Label);
        if (label) {
            let base = labelBaseColors.get(label);
            if (!base) {
                base = label.color.clone();
                labelBaseColors.set(label, base);
            }
            label.color = disabled
                ? new Color(Math.floor(base.r * 0.47), Math.floor(base.g * 0.47), Math.floor(base.b * 0.47), base.a)
                : base;
        }
        applyDisabledTintRecursively(child, disabled, labelBaseColors);
    }
}

export function createBox(
    createNode: CreateNodeFn,
    parent: Node,
    name: string,
    x: number,
    y: number,
    width: number,
    height: number,
    color: Color
): Node {
    const node = createNode(parent, name, x, y);
    node.addComponent(UITransform).setContentSize(width, height);
    const g = node.addComponent(Graphics);
    g.fillColor = color;
    g.roundRect(-width / 2, -height / 2, width, height, 10);
    g.fill();
    g.strokeColor = THEME.BORDER_GOLD;
    g.lineWidth = 2;
    g.roundRect(-width / 2, -height / 2, width, height, 10);
    g.stroke();
    return node;
}

export function createLabel(
    createNode: CreateNodeFn,
    labelBaseColors: WeakMap<Label, Color>,
    parent: Node,
    text: string,
    x: number,
    y: number,
    fontSize: number,
    color: Color = THEME.TEXT_WARM_WHITE,
    outlineWidth = 2
): Label {
    const node = createNode(parent, 'Label', x, y);
    const tf = node.getComponent(UITransform) || node.addComponent(UITransform);
    tf.setAnchorPoint(0.5, 0.5);
    const safeSize = (parent as any).__labelSafeSize as { width: number; height: number } | undefined;
    const lines = text ? text.split('\n') : [''];
    const maxLineLen = lines.reduce((max, line) => Math.max(max, line.length), 0);
    const estimatedWidth = Math.min(660, Math.max(120, Math.ceil(Math.max(4, maxLineLen) * fontSize * 1.18) + 32));
    const estimatedHeight = Math.max(36, lines.length * Math.max(fontSize + 12, 28) + 8);
    tf.setContentSize(
        safeSize?.width ?? Math.max(tf.width, estimatedWidth),
        safeSize?.height ?? estimatedHeight
    );
    const label = node.addComponent(Label);
    label.string = text;
    label.fontSize = fontSize;
    label.lineHeight = Math.max(fontSize + 10, 28);
    label.horizontalAlign = Label.HorizontalAlign.CENTER;
    label.verticalAlign = Label.VerticalAlign.CENTER;
    label.overflow = Label.Overflow.SHRINK;
    label.color = color;
    labelBaseColors.set(label, color.clone());
    if (outlineWidth > 0) {
        const outline = node.getComponent(LabelOutline) || node.addComponent(LabelOutline);
        outline.color = THEME.OUTLINE_DARK;
        outline.width = outlineWidth;
        (label as any).enableOutline = true;
        (label as any).outlineColor = THEME.OUTLINE_DARK;
        (label as any).outlineWidth = outlineWidth;
    }
    return label;
}

export function setLabelColor(
    label: Label | null | undefined,
    color: Color,
    labelBaseColors: WeakMap<Label, Color>
) {
    if (!label) return;
    labelBaseColors.set(label, color.clone());
    label.color = color;
}
