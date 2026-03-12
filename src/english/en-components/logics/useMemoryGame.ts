import {useCallback, useEffect, useMemo, useRef, useState} from "react";
import {shuffleArray} from "./useToggleArray";

export type MemoryWord = {
    source: string;
    target: string;
};

export type MemoryCard = {
    id: string;
    pairId: number;
    value: string;
    side: "source" | "target";
};

export type MemoryGameLevel = "minimum" | "middle" | "optimal" | "hard" | "extreme";

type PairLimit = number | null;

type UseMemoryGameParams = {
    words: MemoryWord[];
    level: MemoryGameLevel;
    onComplete: () => void;
    maxTextLength?: number;
};

const TABLET_MIN_WIDTH = 768;
const TABLET_THREE_COLUMNS_MAX_WIDTH = 899;
const MOBILE_WIDE_MIN_WIDTH = 425;
const MOBILE_COMPACT_MAX_WIDTH = 424;
const DEFAULT_MEMORY_LEVEL: MemoryGameLevel = "optimal";

export const MEMORY_MAX_TEXT_LENGTH = 24;

export const getMemoryPairLimit = (level: MemoryGameLevel, width: number): PairLimit => {
    switch (level) {
        case "minimum":
            return 5;
        case "middle":
            return width >= TABLET_MIN_WIDTH ? 12 : 8;
        case "optimal":
            if (width <= MOBILE_COMPACT_MAX_WIDTH) return 8;
            if (width >= MOBILE_WIDE_MIN_WIDTH && width < TABLET_MIN_WIDTH) return 10;
            return 16;
        case "hard":
            if (width <= MOBILE_COMPACT_MAX_WIDTH) return 10;
            if (width >= MOBILE_WIDE_MIN_WIDTH && width < TABLET_MIN_WIDTH) return 14;
            return 26;
        case "extreme":
            return null;
        default:
            return 16;
    }
};

const normalizeWords = (words: MemoryWord[], maxTextLength: number) => {
    const unique = new Set<string>();

    return words
        .map((word) => ({
            source: word.source.trim(),
            target: word.target.trim()
        }))
        .filter((word) => word.source.length > 0 && word.target.length > 0)
        .filter((word) => word.source.length <= maxTextLength && word.target.length <= maxTextLength)
        .filter((word) => {
            const key = `${word.source}::${word.target}`;
            if (unique.has(key)) {
                return false;
            }

            unique.add(key);
            return true;
        });
};

const createDeck = (words: MemoryWord[]) => {
    const pairs = words.map((word, index) => ({
        pairId: index + 1,
        source: word.source,
        target: word.target
    }));

    const cards = pairs.flatMap((pair) => ([
        {
            id: `pair-${pair.pairId}-source`,
            pairId: pair.pairId,
            value: pair.source,
            side: "source"
        },
        {
            id: `pair-${pair.pairId}-target`,
            pairId: pair.pairId,
            value: pair.target,
            side: "target"
        }
    ] as MemoryCard[]));

    return shuffleArray(cards);
};

const normalizePairsForTabletThreeColumns = (
    desiredPairs: number,
    availablePairs: number,
    viewportWidth: number
) => {
    const isTabletThreeColumnsRange =
        viewportWidth >= TABLET_MIN_WIDTH &&
        viewportWidth <= TABLET_THREE_COLUMNS_MAX_WIDTH;

    if (!isTabletThreeColumnsRange) {
        return Math.min(desiredPairs, availablePairs);
    }

    const lower = desiredPairs - (desiredPairs % 3);
    const upper = lower + 3;

    const candidates = [lower, upper]
        .filter((value) => value > 0 && value <= availablePairs);

    if (candidates.length === 0) {
        return Math.min(desiredPairs, availablePairs);
    }

    return candidates.sort((a, b) => {
        const deltaA = Math.abs(a - desiredPairs);
        const deltaB = Math.abs(b - desiredPairs);

        if (deltaA !== deltaB) {
            return deltaA - deltaB;
        }

        return b - a;
    })[0];
};

export const useMemoryGame = ({
    words,
    level = DEFAULT_MEMORY_LEVEL,
    onComplete,
    maxTextLength = MEMORY_MAX_TEXT_LENGTH
}: UseMemoryGameParams) => {
    const [cards, setCards] = useState<MemoryCard[]>([]);
    const [openedCardIds, setOpenedCardIds] = useState<string[]>([]);
    const [matchedPairIds, setMatchedPairIds] = useState<number[]>([]);
    const [isBusy, setIsBusy] = useState(false);
    const timeoutRef = useRef<number | null>(null);

    const cardMap = useMemo(() => {
        return new Map(cards.map((card) => [card.id, card]));
    }, [cards]);

    const clearPendingTimeout = useCallback(() => {
        if (timeoutRef.current !== null) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        }
    }, []);

    const resetGame = useCallback(() => {
        clearPendingTimeout();
        setOpenedCardIds([]);
        setMatchedPairIds([]);
        setIsBusy(false);

        const normalizedWords = normalizeWords(words, maxTextLength);
        const viewportWidth = typeof window !== "undefined" ? window.innerWidth : TABLET_MIN_WIDTH;
        const desiredPairs = getMemoryPairLimit(level, viewportWidth);
        const pairLimit = desiredPairs === null
            ? normalizedWords.length
            : normalizePairsForTabletThreeColumns(
                desiredPairs,
                normalizedWords.length,
                viewportWidth
            );
        const selectedWords = shuffleArray(normalizedWords).slice(0, pairLimit);
        setCards(createDeck(selectedWords));
    }, [clearPendingTimeout, level, maxTextLength, words]);

    useEffect(() => {
        resetGame();
        return clearPendingTimeout;
    }, [clearPendingTimeout, resetGame]);

    const handleCardClick = useCallback((cardId: string) => {
        if (isBusy) return;
        if (openedCardIds.includes(cardId)) return;

        const card = cardMap.get(cardId);
        if (!card) return;
        if (matchedPairIds.includes(card.pairId)) return;

        const nextOpened = [...openedCardIds, cardId];
        setOpenedCardIds(nextOpened);

        if (nextOpened.length < 2) {
            return;
        }

        const [firstCardId, secondCardId] = nextOpened;
        const firstCard = cardMap.get(firstCardId);
        const secondCard = cardMap.get(secondCardId);

        if (!firstCard || !secondCard) {
            setOpenedCardIds([]);
            return;
        }

        if (firstCard.pairId === secondCard.pairId) {
            const nextMatchedPairs = [...matchedPairIds, firstCard.pairId];
            setMatchedPairIds(nextMatchedPairs);
            setOpenedCardIds([]);

            const totalPairs = cards.length / 2;
            if (nextMatchedPairs.length === totalPairs && totalPairs > 0) {
                timeoutRef.current = window.setTimeout(() => {
                    onComplete();
                }, 350);
            }
            return;
        }

        setIsBusy(true);
        timeoutRef.current = window.setTimeout(() => {
            setOpenedCardIds([]);
            setIsBusy(false);
        }, 700);
    }, [cardMap, cards.length, isBusy, matchedPairIds, onComplete, openedCardIds]);

    return {
        cards,
        openedCardIds,
        matchedPairIds,
        isBusy,
        maxTextLength,
        resetGame,
        handleCardClick
    };
};
