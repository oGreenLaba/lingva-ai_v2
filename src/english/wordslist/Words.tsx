import React, {useEffect, useRef, useState} from 'react';
import styled from "styled-components";
import {Article, TypeTitle, WordsBlock} from "../../styles/BlockStyles";
import {S} from '../English_Styles';
import {useToggleArray} from "../en-components/logics/useToggleArray";
import {useWordTest} from "../en-components/logics/useWordTest";
import {FlexWrapper} from "../../components/FlexWrapper";
import {Button} from "../en-components/button/Button";
import {categoriesData} from '../en-components/data/categoriesData';
import {WrappButton} from "../wrapper/WrappButton";
import {useSwapWords} from "../en-components/logics/useSwapWords";
import {DisplayController, DisplayWord} from "../display/DisplayController";
import {DEFAULT_DISPLAY_CONFIG, DisplayConfig} from "../display/DisplaySettings";
import {MemoryGameOverlay} from "../game/MemoryGameOverlay";
import {MemoryGameSettings} from "../game/MemoryGameSettings";
import {MemoryGameLevel} from "../en-components/logics/useMemoryGame";
import {WordFocusPopup} from "./WordFocusPopup";

type WordListProps = {
    categoryKey: keyof typeof categoriesData;
    title: string
}


// ======= new
type WordsMode = "list" | "display-settings" | "display-running" | "memory-settings" | "memory-running";
// ======= new

const getAdaptiveScale = (value: string) => {
    const length = value.trim().length;

    if (length <= 10) return 1;
    if (length <= 18) return 0.92;
    if (length <= 30) return 0.82;
    if (length <= 45) return 0.72;

    return 0.62;
};


export const Words = ({categoryKey, title}: WordListProps) => {

    const [categoryWords, setCategoryWords] = useState(categoriesData[categoryKey]);
    const inputRef = useRef<HTMLInputElement | null>(null);


    useEffect(() => {
        setCategoryWords(categoriesData[categoryKey]);
        setMode("list");
    }, [categoryKey]);
    const {array: words, toggleArray, isShuffled} = useToggleArray(categoryWords);

    const {
        isSingleWordMode,
        toggleMode,
        currentWord,
        inputValue,
        setInputValue,
        isCorrect,
        handleNextWord,
        handleCheckTranslation
        //handleCheckTranslation - функция поверки, проверки временно нет
    } = useWordTest(words);

    const { isSwapped, toggleSwap } = useSwapWords();

    // Добавлен эффект для установки фокуса на поле ввода при переходе к следующему слову
    useEffect(() => {
        if (!isCorrect && inputRef.current) {
            inputRef.current.focus();
        }
    }, [isCorrect, currentWord]);


    // ======= new
    const [mode, setMode] = useState<WordsMode>("list");
    const [displayConfig, setDisplayConfig] = useState<DisplayConfig>(
        DEFAULT_DISPLAY_CONFIG
    );
    const [memoryLevel, setMemoryLevel] = useState<MemoryGameLevel>("optimal");
    const [focusedWord, setFocusedWord] = useState<string | null>(null);

    const displayWords: DisplayWord[] = words.map(word => ({
        source: word.source,
        target: word.target
    }));

    const handleOpenWordFocus = (value: string) => {
        if (!value.trim()) return;
        setFocusedWord(value);
    };

    const handleCloseWordFocus = () => {
        setFocusedWord(null);
    };

    useEffect(() => {
        if (mode !== "list") {
            setFocusedWord(null);
        }
    }, [mode]);
    // ======= new

    return (
        <WordsBlock>
            <TypeTitle>{title}</TypeTitle>

            {/* ========== ОСНОВНОЙ РЕЖИМ (СЛОВАРЬ) ========== */}
            {mode === "list" && (
                <Article>
                    <FiltersRow
                        margin={'0 0 20px 0'}
                        justify={'end'}
                        wrap={'wrap'}
                        position={'relative'}
                    >
                        <Button
                            onClick={toggleArray}
                            iconId={'random'}
                            isActiveVisual={isShuffled}
                        />
                        <Button
                            onClick={toggleMode}
                            iconId={isSingleWordMode ? "back" : "englishWord"}
                            isActiveVisual={isSingleWordMode}
                        />
                        <WrappButton closeOnSingleWordMode={isSingleWordMode}/>
                        <Button
                            onClick={toggleSwap}
                            iconId={'arrows'}
                            isActiveVisual={isSwapped}
                        />

                        <Button
                            iconId="displayMode"
                            onClick={() => setMode("display-settings")}
                        />
                        <Button
                            iconId="gameMode"
                            onClick={() => setMode("memory-settings")}
                        />
                    </FiltersRow>

                    {isSingleWordMode ? (
                        <div>
                            <S.TextWrapper>
                                {isSwapped ? (
                                    <S.TargetWord
                                        $scale={getAdaptiveScale(currentWord.source)}
                                        onClick={() => handleOpenWordFocus(currentWord.source)}
                                    >
                                        {currentWord.source}
                                    </S.TargetWord>
                                ) : (
                                    <S.TargetWord
                                        $scale={getAdaptiveScale(currentWord.target)}
                                        onClick={() => handleOpenWordFocus(currentWord.target)}
                                    >
                                        {currentWord.target}
                                    </S.TargetWord>
                                )}

                                {isCorrect ? (
                                    isSwapped ? (
                                        <S.SourceWord
                                            $scale={getAdaptiveScale(currentWord.target)}
                                            onClick={() => handleOpenWordFocus(currentWord.target)}
                                        >
                                            {currentWord.target}
                                        </S.SourceWord>
                                    ) : (
                                        <S.SourceWord
                                            $scale={getAdaptiveScale(currentWord.source)}
                                            onClick={() => handleOpenWordFocus(currentWord.source)}
                                        >
                                            {currentWord.source}
                                        </S.SourceWord>
                                    )
                                ) : (
                                    <S.Input
                                        ref={inputRef}
                                        type="text"
                                        value={inputValue}
                                        onChange={(e) => setInputValue(e.target.value)}
                                        placeholder="Введите перевод"
                                    />
                                )}
                            </S.TextWrapper>

                            <FlexWrapper justify={'end'} margin={'20px 0 0 0'}>
                                {!isCorrect ? (
                                    <Button
                                        onClick={handleCheckTranslation}
                                        title="Проверить"
                                    />
                                ) : (
                                    <Button
                                        onClick={handleNextWord}
                                        title="Следующее слово"
                                    />
                                )}
                            </FlexWrapper>
                        </div>
                    ) : (
                        words.map((word, index) => (
                            <S.ListRow key={index}>
                                {isSwapped ? (
                                    <>
                                        <S.ListTargetWord
                                            $scale={getAdaptiveScale(word.target)}
                                            onClick={() => handleOpenWordFocus(word.target)}
                                        >
                                            {word.target}
                                        </S.ListTargetWord>
                                        <S.ListSourceWord
                                            $scale={getAdaptiveScale(word.source)}
                                            onClick={() => handleOpenWordFocus(word.source)}
                                        >
                                            {word.source}
                                        </S.ListSourceWord>
                                    </>
                                ) : (
                                    <>
                                        <S.ListTargetWord
                                            $scale={getAdaptiveScale(word.source)}
                                            onClick={() => handleOpenWordFocus(word.source)}
                                        >
                                            {word.source}
                                        </S.ListTargetWord>
                                        <S.ListSourceWord
                                            $scale={getAdaptiveScale(word.target)}
                                            onClick={() => handleOpenWordFocus(word.target)}
                                        >
                                            {word.target}
                                        </S.ListSourceWord>
                                    </>
                                )}
                            </S.ListRow>
                        ))
                    )}
                </Article>
            )}

            {/*{======= new =======}*/}
            {(mode === "display-settings" || mode === "display-running") && (
                <DisplayController
                    words={displayWords}
                    mode={mode === "display-settings" ? "settings" : "running"}
                    config={displayConfig}
                    onConfigChange={setDisplayConfig}
                    onStart={() => setMode("display-running")}
                    onBackToSettings={() => setMode("display-settings")}
                    onExit={() => setMode("list")}
                />
            )}

            {mode === "memory-settings" && (
                <MemoryGameSettings
                    level={memoryLevel}
                    onLevelChange={setMemoryLevel}
                    onBack={() => setMode("list")}
                    onStart={() => setMode("memory-running")}
                />
            )}

            {mode === "memory-running" && (
                <MemoryGameOverlay
                    words={displayWords}
                    level={memoryLevel}
                    onExitToList={() => setMode("list")}
                    onOpenSettings={() => setMode("memory-settings")}
                />
            )}
            {/*{======= new =======}*/}

            {focusedWord && (
                <WordFocusPopup
                    text={focusedWord}
                    onClose={handleCloseWordFocus}
                />
            )}
        </WordsBlock>
    );
};

const FiltersRow = styled(FlexWrapper)`
    gap: 20px;

    @media screen and (max-width: 400px) {
        gap: 7px;
    }
`;
