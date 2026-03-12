import React from "react";
import styled from "styled-components";
import {Article} from "../../styles/BlockStyles";
import {FlexWrapper} from "../../components/FlexWrapper";
import {Button} from "../en-components/button/Button";
import {theme} from "../../styles/Theme";
import {MemoryGameLevel, getMemoryPairLimit} from "../en-components/logics/useMemoryGame";

type MemoryGameSettingsProps = {
    level: MemoryGameLevel;
    onLevelChange: (level: MemoryGameLevel) => void;
    onBack: () => void;
    onStart: () => void;
};

type LevelMeta = {
    id: MemoryGameLevel;
    title: string;
};

const LEVELS: LevelMeta[] = [
    {id: "minimum", title: "Minimum"},
    {id: "middle", title: "Middle"},
    {id: "optimal", title: "Optimal"},
    {id: "hard", title: "Hard"},
    {id: "extreme", title: "Extreme"}
];

const WHEEL_ITEM_HEIGHT = 56;
const WHEEL_VISIBLE_ITEMS = 5;
const WHEEL_SPACER_HEIGHT = ((WHEEL_VISIBLE_ITEMS - 1) * WHEEL_ITEM_HEIGHT) / 2;
const TABLET_MIN_WIDTH = 768;
const SNAP_DELAY_MS = 160;

const clamp = (value: number, min: number, max: number) => {
    return Math.min(Math.max(value, min), max);
};

export const MemoryGameSettings = (
    {level, onLevelChange, onBack, onStart}: MemoryGameSettingsProps) => {
    const listRef = React.useRef<HTMLDivElement | null>(null);
    const rootRef = React.useRef<HTMLDivElement | null>(null);
    const snapTimeoutRef = React.useRef<number | null>(null);
    const hasInitializedRef = React.useRef(false);
    const [viewportWidth, setViewportWidth] = React.useState<number>(() => (
        typeof window !== "undefined" ? window.innerWidth : TABLET_MIN_WIDTH
    ));

    const activeIndex = React.useMemo(() => {
        const index = LEVELS.findIndex((item) => item.id === level);
        return index >= 0 ? index : 0;
    }, [level]);

    const clearSnapTimeout = () => {
        if (snapTimeoutRef.current !== null) {
            window.clearTimeout(snapTimeoutRef.current);
            snapTimeoutRef.current = null;
        }
    };

    const snapToIndex = (index: number, smooth = true) => {
        if (!listRef.current) return;

        listRef.current.scrollTo({
            top: index * WHEEL_ITEM_HEIGHT,
            behavior: smooth ? "smooth" : "auto"
        });
    };

    React.useEffect(() => {
        if (!listRef.current) return;

        if (!hasInitializedRef.current) {
            hasInitializedRef.current = true;
            snapToIndex(activeIndex, false);
            return;
        }

        // External level changes should keep wheel synced, but without fighting active scrolling.
        if (snapTimeoutRef.current === null) {
            snapToIndex(activeIndex, true);
        }
    }, [activeIndex]);

    React.useEffect(() => {
        const handleResize = () => {
            if (typeof window === "undefined") return;
            setViewportWidth(window.innerWidth);
        };

        handleResize();
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    React.useEffect(() => {
        rootRef.current?.focus();

        return () => {
            clearSnapTimeout();
        };
    }, []);

    const handleScroll = () => {
        if (!listRef.current) return;

        const rawIndex = Math.round(listRef.current.scrollTop / WHEEL_ITEM_HEIGHT);
        const nearestIndex = clamp(rawIndex, 0, LEVELS.length - 1);

        clearSnapTimeout();
        snapTimeoutRef.current = window.setTimeout(() => {
            snapToIndex(nearestIndex, true);
            const nextLevel = LEVELS[nearestIndex].id;
            if (nextLevel !== level) {
                onLevelChange(nextLevel);
            }
            snapTimeoutRef.current = null;
        }, SNAP_DELAY_MS);
    };

    const handleLevelClick = (nextLevel: MemoryGameLevel, index: number) => {
        onLevelChange(nextLevel);
        snapToIndex(index, true);
        onStart();
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (event.key !== "Enter") return;
        if ((event.target as HTMLElement).tagName === "BUTTON") return;

        event.preventDefault();
        onStart();
    };

    const pairLimit = getMemoryPairLimit(level, viewportWidth);
    const cardsText = pairLimit === null ? "All validated cards" : `${pairLimit * 2} cards`;
    const helperText = pairLimit === null
        ? "Uses every pair that passes length validation."
        : "Amount is auto-adapted by your current screen width.";

    return (
        <Article>
            <FlexWrapper
                gap={'20px'}
                margin={'0 0 20px 0'}
                justify={'end'}
                wrap={'wrap'}
                position={'relative'}
            >
                <Button iconId={"back"} onClick={onBack}/>
                <Button iconId={"startMode"} onClick={onStart}/>
            </FlexWrapper>

            <FlexWrapper
                ref={rootRef}
                direction="column"
                gap="18px"
                tabIndex={0}
                onKeyDown={handleKeyDown}
            >
                <SettingsBlock>
                    <Label>Memory game mode</Label>
                    <WheelFrame>
                        <WheelViewport
                            ref={listRef}
                            onScroll={handleScroll}
                        >
                            <WheelSpacer/>

                            {LEVELS.map((item, index) => (
                                <WheelItem
                                    key={item.id}
                                    type="button"
                                    onClick={() => handleLevelClick(item.id, index)}
                                    $active={item.id === level}
                                >
                                    {item.title}
                                </WheelItem>
                            ))}

                            <WheelSpacer/>
                        </WheelViewport>

                        <CenterHighlight/>
                    </WheelFrame>

                    <Value>{cardsText}</Value>
                    <Hint>{helperText}</Hint>
                </SettingsBlock>
            </FlexWrapper>
        </Article>
    );
};

const SettingsBlock = styled.div`
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 12px;
    border-radius: ${theme.radius.sm};
    border: 1px solid rgba(24, 24, 24, 0.08);
    background: linear-gradient(180deg, #ffffff, #f7fbf9);
`;

const Label = styled.label`
    font-size: 14px;
    font-weight: 600;
    color: ${theme.color.articleText};
`;

const Value = styled.div`
    font-size: 13px;
    font-weight: 600;
    color: ${theme.color.articleText};
`;

const Hint = styled.div`
    font-size: 12px;
    color: rgba(24, 24, 24, 0.62);
`;

const WheelFrame = styled.div`
    position: relative;
    border-radius: ${theme.radius.md};
    border: 1px solid rgba(24, 24, 24, 0.08);
    background: linear-gradient(180deg, #ffffff, #eff8f3);
    overflow: hidden;
`;

const WheelViewport = styled.div`
    height: ${WHEEL_ITEM_HEIGHT * WHEEL_VISIBLE_ITEMS}px;
    overflow-y: auto;
    scroll-snap-type: y proximity;
    -ms-overflow-style: none;
    scrollbar-width: none;
    mask-image: linear-gradient(180deg, transparent 0%, #000000 24%, #000000 76%, transparent 100%);
    overscroll-behavior: contain;
    scroll-behavior: smooth;

    &::-webkit-scrollbar {
        display: none;
    }
`;

const WheelSpacer = styled.div`
    height: ${WHEEL_SPACER_HEIGHT}px;
`;

const WheelItem = styled.button<{ $active: boolean }>`
    height: ${WHEEL_ITEM_HEIGHT}px;
    width: 100%;
    scroll-snap-align: center;
    scroll-snap-stop: normal;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: ${({$active}) => ($active ? "18px" : "15px")};
    font-weight: ${({$active}) => ($active ? 700 : 500)};
    color: ${({$active}) => ($active ? theme.color.accentStrong : "rgba(24, 24, 24, 0.62)")};
    transition: color ${theme.animations.transition}, font-size ${theme.animations.transition};
`;

const CenterHighlight = styled.div`
    pointer-events: none;
    position: absolute;
    left: 8px;
    right: 8px;
    top: 50%;
    transform: translateY(-50%);
    height: ${WHEEL_ITEM_HEIGHT}px;
    border-radius: 10px;
    border: 1px solid rgba(63, 178, 123, 0.36);
    background: rgba(63, 178, 123, 0.09);
`;
