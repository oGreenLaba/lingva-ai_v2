import styled from "styled-components";
import {theme} from "../../../styles/Theme";

const Button = styled.button<{ $isActiveVisual?: boolean }>`
    display: flex;
    align-items: center;
    justify-content: center;
    top: 10px;
    left: 10px;
    border-radius: ${theme.radius.sm};
    padding: 10px;
    border: 1px solid ${theme.color.border};
    background:
            linear-gradient(180deg, rgba(255, 255, 255, 0.04), rgba(255, 255, 255, 0.02)),
            ${theme.color.surface};
    cursor: pointer;
    color: ${theme.color.text};
    font-style: normal;
    font-size: 16px;
    font-weight: 500;
    min-width: 52px;
    min-height: 52px;
    box-shadow: ${theme.shadow.soft};
    transition: border-color ${theme.animations.transition},
    background ${theme.animations.transition}, filter ${theme.animations.transition},
    outline-color ${theme.animations.transition};

    outline: ${({$isActiveVisual}) => ($isActiveVisual ? "2px solid rgba(63, 178, 123, 0.7)" : "2px solid transparent")};
    outline-offset: 0;

    &:hover {
        border-color: rgba(63, 178, 123, 0.45);
        filter: brightness(1.02);
    }

    &:active {
        filter: brightness(0.98);
    }

    svg {
        width: 30px;
        height: 30px;
    }

    @media ${theme.media.mobile} {
        padding: 7px;
        border-radius: 8px;
        font-size: 14px;
        min-width: 40px;
        min-height: 40px;

        svg {
            width: 22px;
            height: 22px;
        }
    }
`

export const S = {
    Button
}
