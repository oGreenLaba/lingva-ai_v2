import React from "react";
import {RectangleArticleBounds, useRectangleLogic} from "../../en-components/logics/useRectangleLogic";
import {S} from './Wrapper_Styles'

interface WrapperProps {
    isVisible: boolean;
    isTouchMode: boolean;
    rectangleWidth: number;
    articleBounds: RectangleArticleBounds;
    toggleVisibility: () => void;
}

export const Wrapper = ({isVisible, isTouchMode, rectangleWidth, articleBounds, toggleVisibility}: WrapperProps) => {
    const {
        cursorPosition,
        handlePointerDown,
        handlePointerMove,
        handlePointerUp,
        handlePointerCancel
    } = useRectangleLogic({
        isVisible,
        isTouchMode,
        rectangleWidth,
        articleBounds,
        toggleVisibility
    });

    return isVisible ? (
        <S.Rectangle
            $isTouchMode={isTouchMode}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
            style={{
                left: cursorPosition.x,
                top: cursorPosition.y,
                width: rectangleWidth,
                height: `calc(100vh - ${cursorPosition.y}px)`
            }}
        />
    ) : null;
};





