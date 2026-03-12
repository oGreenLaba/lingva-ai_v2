import React from "react";
import styled from "styled-components";
import {Button} from "../en-components/button/Button";
import {theme} from "../../styles/Theme";
import {fluidFont} from "../../styles/Common";
import {MemoryGameLevel, useMemoryGame, MemoryWord} from "../en-components/logics/useMemoryGame";

type MemoryGameOverlayProps = {
    words: MemoryWord[];
    level: MemoryGameLevel;
    onExitToList: () => void;
    onOpenSettings: () => void;
};

const TABLET_MIN_WIDTH = 768;
const DESKTOP_MIN_WIDTH = 1024;
const GRID_FILL_MIN_WIDTH = 344;
const GRID_GAP = 12;
const GRID_MIN_CARD_WIDTH_MOBILE = 130;
const GRID_MIN_CARD_WIDTH_MOBILE_WIDE = 190;
const GRID_MIN_CARD_WIDTH_TABLET = 200;
const GRID_CARD_MAX_WIDTH = 300;
const GRID_MAX_WIDTH = 1700;
const OVERLAY_SIDE_PADDING = 32;
const COORDINATES_TOP_GUTTER = 34;
const COORDINATE_CLUSTER_TOLERANCE = 3;
const GRID_SIDE_GUTTER = 5;
const COLUMN_MARKER_GAP = 8;
const ROW_MARKER_GAP = 10;
const ROW_GUTTER_BASE = 6;
const ROW_GUTTER_PER_DIGIT = 8;

type CoordinateMarker = {
    id: string;
    x: number;
    y: number;
};

type GridLayout = {
    columns: number | undefined;
    cardMinWidth: number;
};

const getCardScale = (value: string) => {
    const length = value.trim().length;

    if (length <= 10) return 1;
    if (length <= 16) return 0.94;
    if (length <= 24) return 0.88;
    return 0.78;
};

const getDivisors = (value: number) => {
    const divisors: number[] = [];

    for (let i = 1; i <= Math.sqrt(value); i += 1) {
        if (value % i === 0) {
            divisors.push(i);

            const counterpart = value / i;
            if (counterpart !== i) {
                divisors.push(counterpart);
            }
        }
    }

    return divisors.sort((a, b) => a - b);
};

const getSpreadsheetColumn = (index: number) => {
    let value = index;
    let result = "";

    do {
        result = String.fromCharCode(65 + (value % 26)) + result;
        value = Math.floor(value / 26) - 1;
    } while (value >= 0);

    return result;
};

const groupCoordinates = (values: number[]) => {
    if (values.length === 0) {
        return [];
    }

    const sorted = [...values].sort((a, b) => a - b);
    const groups: number[] = [];

    sorted.forEach((value) => {
        const last = groups[groups.length - 1];
        if (last === undefined || Math.abs(value - last) > COORDINATE_CLUSTER_TOLERANCE) {
            groups.push(value);
        }
    });

    return groups;
};

const areMarkersEqual = (previous: CoordinateMarker[], next: CoordinateMarker[]) => {
    if (previous.length !== next.length) {
        return false;
    }

    for (let index = 0; index < previous.length; index += 1) {
        const prev = previous[index];
        const current = next[index];

        if (
            prev.id !== current.id ||
            Math.abs(prev.x - current.x) > 0.1 ||
            Math.abs(prev.y - current.y) > 0.1
        ) {
            return false;
        }
    }

    return true;
};

const areLayoutsEqual = (previous: GridLayout, next: GridLayout) => {
    return previous.columns === next.columns && Math.abs(previous.cardMinWidth - next.cardMinWidth) < 0.5;
};

const getBaseCardMinWidth = (viewportWidth: number, rowGutter: number) => {
    if (viewportWidth >= TABLET_MIN_WIDTH) {
        return GRID_MIN_CARD_WIDTH_TABLET;
    }

    const contentPadding = rowGutter + (GRID_SIDE_GUTTER * 2);
    const availableWidth = Math.max(
        GRID_MIN_CARD_WIDTH_MOBILE,
        viewportWidth - OVERLAY_SIDE_PADDING - contentPadding
    );
    const twoColumnFit = Math.floor((availableWidth - GRID_GAP) / 2);

    return Math.max(
        GRID_MIN_CARD_WIDTH_MOBILE,
        Math.min(GRID_MIN_CARD_WIDTH_MOBILE_WIDE, twoColumnFit)
    );
};

const getFloorCardMinWidth = (viewportWidth: number) => {
    if (viewportWidth >= TABLET_MIN_WIDTH) {
        return 160;
    }

    return GRID_MIN_CARD_WIDTH_MOBILE;
};

const getAdaptiveLayout = (cardsCount: number, viewportWidth: number, rowGutter: number): GridLayout => {
    const baseCardMinWidth = getBaseCardMinWidth(viewportWidth, rowGutter);
    const floorCardMinWidth = getFloorCardMinWidth(viewportWidth);
    const contentPadding = rowGutter + (GRID_SIDE_GUTTER * 2);
    const availableWidth = Math.min(
        GRID_MAX_WIDTH,
        Math.max(viewportWidth - OVERLAY_SIDE_PADDING - contentPadding, floorCardMinWidth)
    );

    if (cardsCount <= 0 || viewportWidth < GRID_FILL_MIN_WIDTH) {
        return {
            columns: undefined,
            cardMinWidth: Math.max(
                GRID_MIN_CARD_WIDTH_MOBILE,
                Math.min(baseCardMinWidth, availableWidth)
            )
        };
    }

    const maxColumnsByWidth = Math.max(1, Math.floor((availableWidth + GRID_GAP) / (floorCardMinWidth + GRID_GAP)));

    const divisors = getDivisors(cardsCount).filter(
        (divisor) => divisor <= maxColumnsByWidth
    );

    if (divisors.length === 0) {
        return {
            columns: 1,
            cardMinWidth: Math.max(
                GRID_MIN_CARD_WIDTH_MOBILE,
                Math.min(baseCardMinWidth, availableWidth)
            )
        };
    }

    const bestDivisor = divisors.sort((a, b) => b - a)[0];
    let selectedColumns = bestDivisor;

    // Prevent harsh 4 -> 2 jumps on tablet widths for decks like 32 cards.
    // In this narrow window, a 3-column layout keeps the grid visually denser.
    if (
        viewportWidth >= TABLET_MIN_WIDTH &&
        maxColumnsByWidth === 3 &&
        bestDivisor === 2
    ) {
        selectedColumns = 3;
    }

    // For compact decks keep a more readable rows/columns balance,
    // so cards do not become tiny on desktop.
    if (cardsCount <= 32 && viewportWidth >= DESKTOP_MIN_WIDTH) {
        const balanced = divisors.filter((divisor) => {
            const rows = cardsCount / divisor;
            return rows >= 3 && rows <= 6;
        });

        const candidates = balanced.length > 0 ? balanced : divisors;

        selectedColumns = candidates.sort((a, b) => {
            const rowsA = cardsCount / a;
            const rowsB = cardsCount / b;
            const balanceA = Math.abs(a - rowsA);
            const balanceB = Math.abs(b - rowsB);

            if (balanceA !== balanceB) {
                return balanceA - balanceB;
            }

            return b - a;
        })[0];
    }

    const fittedCardMinWidth = Math.floor(
        (availableWidth - (GRID_GAP * Math.max(0, selectedColumns - 1))) / selectedColumns
    );
    const cardMinWidth = Math.max(
        floorCardMinWidth,
        Math.min(baseCardMinWidth, fittedCardMinWidth, GRID_CARD_MAX_WIDTH)
    );

    return {
        columns: selectedColumns,
        cardMinWidth
    };
};

export const MemoryGameOverlay = ({words, level, onExitToList, onOpenSettings}: MemoryGameOverlayProps) => {
    const {
        cards,
        openedCardIds,
        matchedPairIds,
        isBusy,
        handleCardClick
    } = useMemoryGame({
        words,
        level,
        onComplete: onExitToList
    });
    const [layout, setLayout] = React.useState<GridLayout>({
        columns: undefined,
        cardMinWidth: GRID_MIN_CARD_WIDTH_MOBILE
    });
    const [columnMarkers, setColumnMarkers] = React.useState<CoordinateMarker[]>([]);
    const [rowMarkers, setRowMarkers] = React.useState<CoordinateMarker[]>([]);
    const [rowDigits, setRowDigits] = React.useState(1);
    const gridAreaRef = React.useRef<HTMLDivElement | null>(null);
    const gridRef = React.useRef<HTMLDivElement | null>(null);
    const frameRef = React.useRef<number | null>(null);
    const rowGutter = React.useMemo(() => {
        return ROW_GUTTER_BASE + (rowDigits * ROW_GUTTER_PER_DIGIT);
    }, [rowDigits]);
    const mismatchedCardIds = React.useMemo(() => {
        if (openedCardIds.length !== 2) {
            return new Set<string>();
        }

        const [firstId, secondId] = openedCardIds;
        const firstCard = cards.find((card) => card.id === firstId);
        const secondCard = cards.find((card) => card.id === secondId);

        if (!firstCard || !secondCard || firstCard.pairId === secondCard.pairId) {
            return new Set<string>();
        }

        return new Set<string>([firstId, secondId]);
    }, [cards, openedCardIds]);

    const updateMarkers = React.useCallback(() => {
        const gridArea = gridAreaRef.current;
        const grid = gridRef.current;

        if (!gridArea || !grid) {
            return;
        }

        const cardNodes = Array.from(
            grid.querySelectorAll<HTMLButtonElement>("[data-memory-card='true']")
        );

        if (cardNodes.length === 0) {
            setColumnMarkers([]);
            setRowMarkers([]);
            return;
        }

        const areaRect = gridArea.getBoundingClientRect();
        const rects = cardNodes.map((node) => {
            const rect = node.getBoundingClientRect();

            return {
                left: rect.left - areaRect.left,
                top: rect.top - areaRect.top,
                width: rect.width,
                height: rect.height
            };
        });

        const leftPoints = groupCoordinates(rects.map((rect) => rect.left));
        const topPoints = groupCoordinates(rects.map((rect) => rect.top));
        const nextRowDigits = Math.max(1, String(topPoints.length).length);
        const nextRowGutter = ROW_GUTTER_BASE + (nextRowDigits * ROW_GUTTER_PER_DIGIT);

        const nextColumns = leftPoints.map((leftPoint, index) => {
            const inColumn = rects.filter(
                (rect) => Math.abs(rect.left - leftPoint) <= COORDINATE_CLUSTER_TOLERANCE
            );
            const first = inColumn[0];
            const top = Math.min(...inColumn.map((rect) => rect.top));
            const centerX = first.left + first.width / 2;

            return {
                id: getSpreadsheetColumn(index),
                x: Math.round(centerX * 10) / 10,
                y: Math.round(Math.max(4, top - COLUMN_MARKER_GAP) * 10) / 10
            };
        });

        const nextRows = topPoints.map((topPoint, index) => {
            const inRow = rects.filter(
                (rect) => Math.abs(rect.top - topPoint) <= COORDINATE_CLUSTER_TOLERANCE
            );
            const first = inRow[0];
            const left = Math.min(...inRow.map((rect) => rect.left));
            const centerY = first.top + first.height / 2;

            return {
                id: `${index + 1}`,
                x: Math.round(Math.max(nextRowGutter - 1, left - ROW_MARKER_GAP) * 10) / 10,
                y: Math.round(centerY * 10) / 10
            };
        });

        setRowDigits((previous) => (previous === nextRowDigits ? previous : nextRowDigits));
        setColumnMarkers((previous) => (areMarkersEqual(previous, nextColumns) ? previous : nextColumns));
        setRowMarkers((previous) => (areMarkersEqual(previous, nextRows) ? previous : nextRows));
    }, []);

    const scheduleMarkersUpdate = React.useCallback(() => {
        if (typeof window === "undefined") {
            return;
        }

        if (frameRef.current !== null) {
            window.cancelAnimationFrame(frameRef.current);
        }

        frameRef.current = window.requestAnimationFrame(() => {
            frameRef.current = null;
            updateMarkers();
        });
    }, [updateMarkers]);

    const updateLayout = React.useCallback(() => {
        if (typeof window === "undefined") {
            return;
        }

        const nextLayout = getAdaptiveLayout(cards.length, window.innerWidth, rowGutter);
        setLayout((previous) => (areLayoutsEqual(previous, nextLayout) ? previous : nextLayout));
    }, [cards.length, rowGutter]);

    React.useEffect(() => {
        updateLayout();
        window.addEventListener("resize", updateLayout);

        return () => {
            window.removeEventListener("resize", updateLayout);
        };
    }, [updateLayout]);

    React.useEffect(() => {
        scheduleMarkersUpdate();
    }, [cards.length, layout.columns, openedCardIds, matchedPairIds, scheduleMarkersUpdate]);

    React.useEffect(() => {
        scheduleMarkersUpdate();
    }, [rowDigits, scheduleMarkersUpdate]);

    React.useEffect(() => {
        if (typeof window === "undefined") {
            return;
        }

        const handleResize = () => {
            scheduleMarkersUpdate();
        };

        const observer = typeof ResizeObserver !== "undefined"
            ? new ResizeObserver(() => {
                scheduleMarkersUpdate();
            })
            : null;

        if (observer && gridAreaRef.current) {
            observer.observe(gridAreaRef.current);
        }

        if (observer && gridRef.current) {
            observer.observe(gridRef.current);
        }

        window.addEventListener("resize", handleResize);

        return () => {
            window.removeEventListener("resize", handleResize);
            observer?.disconnect();

            if (frameRef.current !== null) {
                window.cancelAnimationFrame(frameRef.current);
                frameRef.current = null;
            }
        };
    }, [scheduleMarkersUpdate]);

    return (
        <Backdrop>
            <TopActions>
                <Button iconId={"back"} onClick={onExitToList}/>
                <Button iconId={"settingsMode"} onClick={onOpenSettings}/>
            </TopActions>

            <GridArea ref={gridAreaRef} $rowGutter={rowGutter}>
                <CoordinatesLayer aria-hidden={true}>
                    {columnMarkers.map((marker) => (
                        <ColumnCoordinate
                            key={`column-${marker.id}`}
                            style={{left: `${marker.x}px`, top: `${marker.y}px`}}
                        >
                            {marker.id}
                        </ColumnCoordinate>
                    ))}

                    {rowMarkers.map((marker) => (
                        <RowCoordinate
                            key={`row-${marker.id}`}
                            $digits={rowDigits}
                            style={{left: `${marker.x}px`, top: `${marker.y}px`}}
                        >
                            {marker.id}
                        </RowCoordinate>
                    ))}
                </CoordinatesLayer>

                <Grid
                    ref={gridRef}
                    $columns={layout.columns}
                    $cardMinWidth={layout.cardMinWidth}
                >
                    {cards.map((card) => {
                        const isOpened = openedCardIds.includes(card.id);
                        const isMatched = matchedPairIds.includes(card.pairId);
                        const isRevealed = isOpened || isMatched;

                        return (
                            <CardButton
                                key={card.id}
                                type="button"
                                data-memory-card="true"
                                onClick={() => handleCardClick(card.id)}
                                disabled={isBusy || isMatched}
                                $revealed={isRevealed}
                                $matched={isMatched}
                                $mismatched={mismatchedCardIds.has(card.id)}
                            >
                                {isRevealed ? (
                                    <CardTextViewport>
                                        <CardText $scale={getCardScale(card.value)}>
                                            {card.value}
                                        </CardText>
                                    </CardTextViewport>
                                ) : null}
                            </CardButton>
                        );
                    })}
                </Grid>
            </GridArea>
        </Backdrop>
    );
};

const Backdrop = styled.div`
    position: fixed;
    inset: 0;
    z-index: 10000;
    padding: 16px;
    background:
        radial-gradient(1100px 800px at 15% 0%, rgba(21, 121, 77, 0.22), transparent 55%),
        radial-gradient(900px 650px at 95% 25%, rgba(63, 178, 123, 0.18), transparent 55%),
        ${theme.color.bg};
    display: flex;
    flex-direction: column;
    gap: 14px;
    overflow: auto;
`;

const TopActions = styled.div`
    display: flex;
    justify-content: flex-start;
    gap: 10px;
    position: sticky;
    top: 0;
    z-index: 50;
    width: fit-content;
`;

const GridArea = styled.div<{ $rowGutter: number }>`
    position: relative;
    width: 100%;
    padding-top: ${COORDINATES_TOP_GUTTER}px;
    padding-left: ${({$rowGutter}) => `${$rowGutter + GRID_SIDE_GUTTER}px`};
    padding-right: ${GRID_SIDE_GUTTER}px;
    box-sizing: border-box;
    overflow: visible;
`;

const CoordinatesLayer = styled.div`
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 3;
`;

const CoordinateText = styled.span`
    position: absolute;
    color: rgba(255, 255, 255, 0.84);
    font-weight: 600;
    line-height: 1;
    user-select: none;
    text-shadow: 0 1px 3px rgba(0, 0, 0, 0.55);
`;

const ColumnCoordinate = styled(CoordinateText)`
    display: inline-block;
    transform: translate(-50%, -100%);
    letter-spacing: 0.02em;
    ${() => fluidFont({minSize: 14, maxSize: 16, minViewport: 320, maxViewport: 1440})};
`;

const RowCoordinate = styled(CoordinateText)<{ $digits: number }>`
    transform: translate(-100%, -50%);
    text-align: right;
    width: ${({$digits}) => `${$digits}ch`};
    font-variant-numeric: tabular-nums;
    font-feature-settings: "tnum";
    ${({$digits}) => fluidFont({
        minSize: $digits >= 3 ? 11 : 12,
        maxSize: $digits >= 3 ? 13 : 14,
        minViewport: 320,
        maxViewport: 1440
    })};
`;

const Grid = styled.div<{ $columns?: number; $cardMinWidth: number }>`
    --card-min-width: ${({$cardMinWidth}) => `${$cardMinWidth}px`};
    --card-max-width: ${GRID_CARD_MAX_WIDTH}px;

    display: grid;
    grid-template-columns: ${({$columns}) => (
        $columns
            ? `repeat(${$columns}, minmax(var(--card-min-width), var(--card-max-width)))`
            : "repeat(auto-fit, minmax(var(--card-min-width), min(100%, var(--card-max-width))))"
    )};
    gap: 12px;
    justify-content: center;
    align-content: start;
    width: 100%;
    max-width: 1700px;
    margin: 0 auto;
    padding-bottom: 24px;
    position: relative;
    z-index: 2;
`;

const CardButton = styled.button<{ $revealed: boolean; $matched: boolean; $mismatched: boolean }>`
    min-height: 92px;
    width: 100%;
    max-width: ${GRID_CARD_MAX_WIDTH}px;
    box-sizing: border-box;
    border-radius: ${theme.radius.md};
    border: 1px solid ${({$revealed, $mismatched}) => {
        if ($mismatched) {
            return "rgba(165, 38, 10, 0.42)";
        }

        return $revealed ? "rgba(24, 24, 24, 0.16)" : "rgba(63, 178, 123, 0.5)";
    }};
    background: ${({$revealed, $matched, $mismatched}) => {
        if ($matched) {
            return "linear-gradient(180deg, #d2f8e2, #b4f0ce)";
        }

        if ($mismatched) {
            return "linear-gradient(180deg, rgba(233, 126, 109, 0.95), rgba(201, 83, 63, 0.95))";
        }

        if ($revealed) {
            return "linear-gradient(180deg, #ffffff, #f5f8f6)";
        }

        return "linear-gradient(180deg, #252525, #1f1f1f)";
    }};
    color: ${({$revealed}) => ($revealed ? theme.color.articleText : theme.color.text)};
    box-shadow: ${theme.shadow.soft};
    padding: 12px;
    text-align: center;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: none;
    cursor: pointer;

    &:disabled {
        cursor: default;
    }

    @media screen and (min-width: 768px) {
        min-height: 108px;
        padding: 14px;
    }

    @media screen and (min-width: 1024px) {
        min-height: 122px;
        padding: 16px;
    }
`;

const CardTextViewport = styled.div`
    width: 100%;
    max-width: 100%;
    max-height: 100%;
    overflow-x: auto;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: thin;
    scrollbar-color: rgba(24, 24, 24, 0.35) transparent;

    &::-webkit-scrollbar {
        height: 5px;
    }

    &::-webkit-scrollbar-thumb {
        background: rgba(24, 24, 24, 0.35);
        border-radius: 999px;
    }
`;

const CardText = styled.span<{ $scale: number }>`
    display: block;
    width: 100%;
    text-align: center;
    font-weight: 600;
    line-height: 1.24;
    white-space: normal;
    overflow-wrap: break-word;
    word-break: normal;
    ${({$scale}) => fluidFont({minSize: 16 * $scale, maxSize: 23 * $scale})};

    @media ${theme.media.mobile} {
        ${({$scale}) => fluidFont({minSize: 17 * $scale, maxSize: 23 * $scale, minViewport: 320, maxViewport: 576})};
    }
`;
