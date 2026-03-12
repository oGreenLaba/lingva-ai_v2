import {useCallback, useEffect, useState} from 'react';

export const useWordTest = (word: { source: string; target: string }[]) => {
    const [isSingleWordMode, setIsSingleWordMode] = useState(false);
    const [currentWordIndex, setCurrentWordIndex] = useState(0);
    const [inputValue, setInputValue] = useState('');
    const [isCorrect, setIsCorrect] = useState(false);



    // Тоггл режима просмотра одного слова
    const toggleMode = useCallback(() => {
        setIsSingleWordMode((prev) => !prev);
        setIsCorrect(false);
        setInputValue('');
    }, []);

    // Функция перехода к следующему слову
    const handleNextWord = useCallback(() => {
        if (word.length === 0) {
            return;
        }

        setIsCorrect(false);
        setInputValue('');
        setCurrentWordIndex((prevIndex) => (prevIndex + 1) % word.length);
    }, [word.length]);

    // Функция проверки перевода (упрощенная для вывода правильного слова)
    const handleCheckTranslation = useCallback(() => {
        setIsCorrect(true);
    }, []);

    // Обработка нажатия клавиши Enter
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Enter') {
                if (!isCorrect) {
                    handleCheckTranslation();
                } else {
                    handleNextWord();
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [handleCheckTranslation, handleNextWord, isCorrect]);

    const currentWord = word[currentWordIndex] ?? {source: '', target: ''};

    return {
        isSingleWordMode,
        toggleMode,
        currentWord,
        inputValue,
        setInputValue,
        isCorrect,
        handleNextWord,
        handleCheckTranslation,
    };
};



