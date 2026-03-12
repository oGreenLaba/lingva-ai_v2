import {useCallback, useEffect, useRef, useState} from "react";
import type {PointerEvent as ReactPointerEvent} from "react";

type RectanglePosition = {
    x: number;
    y: number;
};

export type RectangleArticleBounds = {
    left: number;
    width: number;
};

type RectangleLogicParams = {
    isVisible: boolean;
    isTouchMode: boolean;
    rectangleWidth: number;
    articleBounds: RectangleArticleBounds;
    toggleVisibility: () => void;
};

const TOP_OFFSET_MOUSE = 30;
const MIN_BOTTOM_VISIBLE_HEIGHT = 70;
const DEFAULT_TOP_RATIO = 0.32;
const DEFAULT_SIDE_PADDING = 16;

const clamp = (value: number, min: number, max: number) => {
    return Math.min(Math.max(value, min), max);
};

const getViewportWidth = () => {
    return typeof window !== "undefined" ? window.innerWidth : 1440;
};

const getViewportHeight = () => {
    return typeof window !== "undefined" ? window.innerHeight : 900;
};

const getHorizontalLimits = (articleBounds: RectangleArticleBounds, rectangleWidth: number) => {
    const fallbackWidth = getViewportWidth() - DEFAULT_SIDE_PADDING * 2;
    const baseLeft = articleBounds.width > 0 ? articleBounds.left : DEFAULT_SIDE_PADDING;
    const baseWidth = articleBounds.width > 0 ? articleBounds.width : fallbackWidth;

    const minX = baseLeft;
    const maxX = baseLeft + Math.max(baseWidth - rectangleWidth, 0);

    return {minX, maxX};
};

const clampTouchPosition = (
    position: RectanglePosition,
    articleBounds: RectangleArticleBounds,
    rectangleWidth: number
) => {
    const {minX, maxX} = getHorizontalLimits(articleBounds, rectangleWidth);
    const viewportHeight = getViewportHeight();

    return {
        x: clamp(position.x, minX, maxX),
        y: clamp(position.y, 0, Math.max(viewportHeight - MIN_BOTTOM_VISIBLE_HEIGHT, 0))
    };
};

const getDefaultTouchPosition = (
    articleBounds: RectangleArticleBounds,
    rectangleWidth: number
) => {
    const {minX, maxX} = getHorizontalLimits(articleBounds, rectangleWidth);
    const viewportHeight = getViewportHeight();

    return {
        x: (minX + maxX) / 2,
        y: Math.round(viewportHeight * DEFAULT_TOP_RATIO)
    };
};

type DragState = {
    active: boolean;
    pointerId: number | null;
    offsetX: number;
    offsetY: number;
};

export const useRectangleLogic = ({
    isVisible,
    isTouchMode,
    rectangleWidth,
    articleBounds,
    toggleVisibility
}: RectangleLogicParams) => {
    const [cursorPosition, setCursorPosition] = useState<RectanglePosition>({x: 0, y: 0});
    const dragRef = useRef<DragState>({
        active: false,
        pointerId: null,
        offsetX: 0,
        offsetY: 0
    });

    useEffect(() => {
        if (!isVisible) {
            return;
        }

        if (isTouchMode) {
            setCursorPosition((previous) => {
                const fallback = getDefaultTouchPosition(articleBounds, rectangleWidth);
                const basePosition = previous.x === 0 && previous.y === 0 ? fallback : previous;
                return clampTouchPosition(basePosition, articleBounds, rectangleWidth);
            });
            return;
        }

        const handleMouseMovement = (event: MouseEvent) => {
            const viewportWidth = getViewportWidth();
            const viewportHeight = getViewportHeight();

            setCursorPosition({
                x: clamp(event.clientX - rectangleWidth / 2, 0, Math.max(viewportWidth - rectangleWidth, 0)),
                y: clamp(event.clientY - TOP_OFFSET_MOUSE, 0, Math.max(viewportHeight - MIN_BOTTOM_VISIBLE_HEIGHT, 0))
            });
        };

        window.addEventListener("mousemove", handleMouseMovement);

        return () => {
            window.removeEventListener("mousemove", handleMouseMovement);
        };
    }, [articleBounds, isTouchMode, isVisible, rectangleWidth]);

    useEffect(() => {
        if (!isVisible || isTouchMode) {
            return;
        }

        const handleClick = () => {
            toggleVisibility();
        };

        window.addEventListener("click", handleClick);
        return () => {
            window.removeEventListener("click", handleClick);
        };
    }, [isTouchMode, isVisible, toggleVisibility]);

    const handlePointerDown = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
        if (!isTouchMode || !isVisible) {
            return;
        }

        if (event.pointerType === "mouse") {
            return;
        }

        const target = event.currentTarget;
        const rect = target.getBoundingClientRect();

        dragRef.current = {
            active: true,
            pointerId: event.pointerId,
            offsetX: event.clientX - rect.left,
            offsetY: event.clientY - rect.top
        };

        target.setPointerCapture(event.pointerId);
        event.preventDefault();
    }, [isTouchMode, isVisible]);

    const handlePointerMove = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
        if (!isTouchMode || !dragRef.current.active) {
            return;
        }

        if (dragRef.current.pointerId !== event.pointerId) {
            return;
        }

        const nextPosition = {
            x: event.clientX - dragRef.current.offsetX,
            y: event.clientY - dragRef.current.offsetY
        };

        setCursorPosition(clampTouchPosition(nextPosition, articleBounds, rectangleWidth));
        event.preventDefault();
    }, [articleBounds, isTouchMode, rectangleWidth]);

    const releaseDrag = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
        if (!dragRef.current.active) {
            return;
        }

        if (dragRef.current.pointerId !== event.pointerId) {
            return;
        }

        dragRef.current = {
            active: false,
            pointerId: null,
            offsetX: 0,
            offsetY: 0
        };

        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
        }
    }, []);

    return {
        cursorPosition,
        handlePointerDown,
        handlePointerMove,
        handlePointerUp: releaseDrag,
        handlePointerCancel: releaseDrag
    };
};
