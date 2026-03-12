import React, {useCallback, useEffect, useRef, useState} from "react";
import styled from "styled-components";
import {Button} from "../en-components/button/Button";
import {Wrapper} from "./rectangle/Wrapper";
import {useTouchInputMode} from "../en-components/logics/useTouchInputMode";

const DEFAULT_ARTICLE_WIDTH = 500;
const MIN_RECTANGLE_WIDTH = 140;

type WrappButtonProps = {
    closeOnSingleWordMode?: boolean;
};

export const WrappButton = ({closeOnSingleWordMode = false}: WrappButtonProps) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const isTouchMode = useTouchInputMode();
    const [isRectangleVisible, setIsRectangleVisible] = useState(false);
    const [articleBounds, setArticleBounds] = useState({
        left: 0,
        width: DEFAULT_ARTICLE_WIDTH
    });

    const updateArticleBounds = useCallback(() => {
        const articleElement = containerRef.current?.closest("article");

        if (!articleElement) {
            setArticleBounds({
                left: 0,
                width: DEFAULT_ARTICLE_WIDTH
            });
            return;
        }

        const rect = articleElement.getBoundingClientRect();
        setArticleBounds({
            left: rect.left,
            width: rect.width
        });
    }, []);

    useEffect(() => {
        updateArticleBounds();
        window.addEventListener("resize", updateArticleBounds);

        return () => {
            window.removeEventListener("resize", updateArticleBounds);
        };
    }, [updateArticleBounds]);

    useEffect(() => {
        if (closeOnSingleWordMode) {
            setIsRectangleVisible(false);
        }
    }, [closeOnSingleWordMode]);

    const rectangleWidth = Math.max(MIN_RECTANGLE_WIDTH, Math.round(articleBounds.width * 0.5));

    const handleToggleRectangle = (event: React.MouseEvent<HTMLButtonElement>) => {
        event.stopPropagation();
        updateArticleBounds();
        setIsRectangleVisible(!isRectangleVisible);
    };

    return (
        <Wrap ref={containerRef}>
            <Button
                onClick={handleToggleRectangle}
                iconId={"closedWords"}
                isActiveVisual={isRectangleVisible}
            />

            <Wrapper
                isVisible={isRectangleVisible}
                isTouchMode={isTouchMode}
                rectangleWidth={rectangleWidth}
                articleBounds={articleBounds}
                toggleVisibility={() => setIsRectangleVisible(false)}
            />
        </Wrap>
    );
};

const Wrap = styled.div`
    position: relative;
`;
