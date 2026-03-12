import styled from "styled-components";
import {theme} from "../../styles/Theme";

const HeaderNav = styled.header`
    display: flex;
    margin: 0 auto 32px auto;
    //justify-content: center;
    max-width: 900px;
    padding: 0 15px;
`

const Nav = styled.nav`
    position: relative;
    margin: 10px 0;
    padding: 14px;
    border-radius: ${theme.radius.lg};
    border: 1px solid ${theme.color.border};
    background:
            linear-gradient(180deg, rgba(255, 255, 255, 0.06), rgba(255, 255, 255, 0.03)),
            ${theme.color.surface};
    box-shadow: ${theme.shadow.brand};

    @media ${theme.media.mobile} {
        border-radius: ${theme.radius.md};
        padding: 10px;
    }
`

const Ul = styled.ul`
    display: flex;
    flex-wrap: wrap;
    gap: 10px;

    @media ${theme.media.mobile} {
        gap: 8px;
    }
`

const Li = styled.li`
    border: 1px solid ${theme.color.border};
    border-radius: ${theme.radius.sm};
    font-style: normal;
    font-size: 16px;
    background-color: rgba(255, 255, 255, 0.04);
    color: ${theme.color.text};
    cursor: pointer;
    transition: transform ${theme.animations.transition}, background-color ${theme.animations.transition},
    border-color ${theme.animations.transition}, color ${theme.animations.transition};

    a {
        display: block;
        padding: 8px 11px;
        font-size: 15px;
        line-height: 1.2;
        border-radius: inherit;
    }

    a:hover {
        color: ${theme.color.accent};
    }

    a.active {
        color: ${theme.color.surface};
        background: radial-gradient(circle at 30% 30%, ${theme.color.accent}, ${theme.color.accentStrong});
        border-color: transparent;
        box-shadow: ${theme.shadow.soft};
    }

    &:hover {
        border-color: rgba(63, 178, 123, 0.45);
        transform: translateY(-1px);
    }

    @media ${theme.media.mobile} {
        border-radius: 8px;

        a {
            padding: 7px 9px;
            font-size: 13px;
            line-height: 1.2;
        }
    }
`

export const S = {
    HeaderNav, Nav, Ul, Li
}
