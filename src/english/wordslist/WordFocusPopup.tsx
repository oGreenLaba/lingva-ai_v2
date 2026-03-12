import React from "react";
import styled from "styled-components";
import {theme} from "../../styles/Theme";
import {fluidFont} from "../../styles/Common";

type WordFocusPopupProps = {
    text: string;
    onClose: () => void;
};

export const WordFocusPopup = ({text, onClose}: WordFocusPopupProps) => {
    return (
        <Backdrop onClick={onClose}>
            <Card>
                <Word>{text}</Word>
            </Card>
        </Backdrop>
    );
};

const Backdrop = styled.div`
    position: fixed;
    inset: 0;
    z-index: 10050;
    padding: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(0, 0, 0, 0.22);
`;

const Card = styled.div`
    width: min(760px, calc(100vw - 32px));
    min-height: 120px;
    padding: 18px 22px;
    border-radius: ${theme.radius.md};
    border: 1px solid rgba(24, 24, 24, 0.08);
    background-color: ${theme.color.article};
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.22);
    display: flex;
    align-items: center;
    justify-content: center;
`;

const Word = styled.p`
    font-weight: 600;
    line-height: 1.3;
    text-align: center;
    color: ${theme.color.articleText};
    overflow-wrap: anywhere;
    ${fluidFont({minSize: 20, maxSize: 34, minViewport: 320, maxViewport: 1440})};
`;
