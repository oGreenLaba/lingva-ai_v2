import styled from "styled-components";
import {fluidFont, font} from "../styles/Common";
import {theme} from "../styles/Theme";

const getTabletScale = (scale: number) => Math.max(scale, 0.78);
const getMobileScale = (scale: number) => Math.max(scale, 0.86);


const TextWrapper = styled.div`
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 50px;

    @media ${theme.media.tablet} {
        gap: 80px;
    }

    @media ${theme.media.mobile} {
        gap: 15px;
    }
`

type WordTextProps = {
    $scale: number
}

const SourceWord = styled.p<WordTextProps>`
    ${font({weight: 600, maxW: 20, minW: 15})};
    ${({$scale}) => fluidFont({minSize: 14 * $scale, maxSize: 30 * $scale})};
    font-style: normal;
    color: ${theme.color.articleText};
    max-width: 100%;
    width: 50%;
    min-height: clamp(56px, 9vw, 88px);
    display: flex;
    align-items: center;
    padding: 20px;
    overflow-wrap: anywhere;
    line-height: 1.25;
    cursor: pointer;

    @media ${theme.media.tablet} {
        ${({$scale}) => fluidFont({
            minSize: 15 * getTabletScale($scale),
            maxSize: 27 * getTabletScale($scale),
            minViewport: 320,
            maxViewport: 800
        })};
    }

    @media ${theme.media.mobile} {
        padding: 5px;
        ${({$scale}) => fluidFont({
            minSize: 16 * getMobileScale($scale),
            maxSize: 25 * getMobileScale($scale),
            minViewport: 320,
            maxViewport: 576
        })};
    }

`
const TargetWord = styled.p<WordTextProps>`
    ${font({weight: 600, maxW: 20, minW: 15})};
    ${({$scale}) => fluidFont({minSize: 14 * $scale, maxSize: 30 * $scale})};
    font-style: normal;
    color: ${theme.color.articleText};
    max-width: 100%;
    width: 50%;
    min-height: clamp(56px, 9vw, 88px);
    display: flex;
    align-items: center;
    padding: 20px;
    text-align: start;
    overflow-wrap: anywhere;
    line-height: 1.25;
    cursor: pointer;

    @media ${theme.media.tablet} {
        ${({$scale}) => fluidFont({
            minSize: 15 * getTabletScale($scale),
            maxSize: 27 * getTabletScale($scale),
            minViewport: 320,
            maxViewport: 800
        })};
    }

    @media ${theme.media.mobile} {
        padding: 5px;
        ${({$scale}) => fluidFont({
            minSize: 16 * getMobileScale($scale),
            maxSize: 25 * getMobileScale($scale),
            minViewport: 320,
            maxViewport: 576
        })};
    }
`

const Input = styled.input`
    width: 50%;
    max-width: 100%;
    border: 1px solid rgba(24, 24, 24, 0.14);
    background: #f4f7f5;
    padding: 20px;
    font-weight: 400;
    font-size: 23px;
    font-style: normal;
    color: ${theme.color.articleText};
    border-radius: ${theme.radius.sm};
    transition: box-shadow ${theme.animations.transition}, border-color ${theme.animations.transition},
    background-color ${theme.animations.transition};

    &::placeholder {
        color: rgba(24, 24, 24, 0.5);
    }

    &:focus {
        border-color: rgba(63, 178, 123, 0.65);
        box-shadow: 0 0 0 3px rgba(63, 178, 123, 0.22);
        background: #ffffff;
    }

`

const ListRow = styled.div`
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    column-gap: clamp(18px, 3.8vw, 40px);
    align-items: stretch;
    border-bottom: 1px solid rgba(24, 24, 24, 0.1);

    &:first-of-type {
        border-top: 1px solid rgba(24, 24, 24, 0.1);
    }

    &::after {
        content: "";
        position: absolute;
        top: 0;
        bottom: 0;
        left: 50%;
        width: 1px;
        background: rgba(24, 24, 24, 0.1);
        transform: translateX(-50%);
        pointer-events: none;
    }

    @media ${theme.media.tablet} {
        column-gap: 20px;
    }

    @media ${theme.media.mobile} {
        column-gap: 12px;
    }
`;

type ListWordProps = {
    $scale: number
}

const ListWordBase = styled.p<ListWordProps>`
    ${font({weight: 600, maxW: 20, minW: 15})};
    ${({$scale}) => fluidFont({minSize: 14 * $scale, maxSize: 30 * $scale})};
    font-style: normal;
    color: ${theme.color.articleText};
    max-width: 100%;
    width: auto;
    min-height: 0;
    display: flex;
    align-items: center;
    padding: 16px 18px;
    overflow-wrap: anywhere;
    line-height: 1.3;
    cursor: pointer;

    @media screen and (max-width: 767px) {
        ${({$scale}) => fluidFont({
            minSize: 15 * getTabletScale($scale),
            maxSize: 27 * getTabletScale($scale),
            minViewport: 320,
            maxViewport: 800
        })};
        padding: 13px 14px;
    }

    @media ${theme.media.mobile} {
        ${({$scale}) => fluidFont({
            minSize: 16 * getMobileScale($scale),
            maxSize: 25 * getMobileScale($scale),
            minViewport: 320,
            maxViewport: 576
        })};
        padding: 12px 10px;
    }
`;

const ListSourceWord = styled(ListWordBase)``;
const ListTargetWord = styled(ListWordBase)``;

export const S = {
    TextWrapper,
    SourceWord,
    TargetWord,
    Input,
    ListRow,
    ListSourceWord,
    ListTargetWord
}
