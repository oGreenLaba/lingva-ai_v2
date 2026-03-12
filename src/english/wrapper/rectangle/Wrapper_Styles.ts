import styled from "styled-components";
import {theme} from "../../../styles/Theme";

const Rectangle = styled.div<{ $isTouchMode: boolean }>`
    position: fixed;
    z-index: 99999;
    border-radius: 12px 12px 0 0;
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px); /* Для поддержки Safari */
    border: 1px solid ${theme.color.backround};
    touch-action: ${({$isTouchMode}) => ($isTouchMode ? "none" : "auto")};
    user-select: none;
`;

export const S = {
    Rectangle
}
