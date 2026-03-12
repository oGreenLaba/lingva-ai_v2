import React from "react";
import './App.css';
import {English} from "./english/English";
import {S} from "./styles/BlockStyles";
import styled from "styled-components";
import {theme} from "./styles/Theme";


const App = () => {
    return (
        <S.Main>
            <S.GlobalWrapper>
                <HeaderBar>
                    <Container>
                        <Brand>
                            <Logo
                                src="/missing-assets/lingva-logo-placeholder.svg"
                                alt="Lingva logo placeholder (replace with real logo)"
                            />
                            <BrandText>
                                <strong>Lingva</strong>
                                <span>Words and Translation Workspace</span>
                            </BrandText>
                        </Brand>

                        <HeaderNav>
                            <LoginButton type="button">Login</LoginButton>
                        </HeaderNav>
                    </Container>
                </HeaderBar>
                <S.Container>
                    <S.MainTitle>English words and phrases</S.MainTitle>
                    <S.NoteBlock>
                        <English/>
                    </S.NoteBlock>
                </S.Container>
            </S.GlobalWrapper>
        </S.Main>
    );
};


export default App;

const HeaderBar = styled.header`
    width: 100%;
    border-bottom: 1px solid ${theme.color.border};
    background:
            linear-gradient(180deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.02)),
            ${theme.color.surface};
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
`;

const Container = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    margin: 0 auto;
    max-width: 900px;
    padding: 14px 15px;
    color: ${theme.color.text};

    @media ${theme.media.mobile} {
        padding: 12px 15px;
    }
`;

const Brand = styled.div`
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;

    @media ${theme.media.mobile} {
        gap: 8px;
    }
`;

const Logo = styled.img`
    width: 44px;
    height: 44px;
    object-fit: contain;
    border-radius: 10px;
    border: 1px solid ${theme.color.border};
    background: ${theme.color.surfaceSoft};
    flex-shrink: 0;
`;

const BrandText = styled.div`
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;

    strong {
        font-size: 18px;
        line-height: 1.1;
        letter-spacing: 0.2px;
    }

    span {
        font-size: 12px;
        line-height: 1.2;
        color: ${theme.color.textMuted};
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    @media ${theme.media.mobile} {
        strong {
            font-size: 16px;
        }
    }
`;

const HeaderNav = styled.nav`
    display: flex;
    align-items: center;
`;

const LoginButton = styled.button`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 10px 14px;
    min-height: 40px;
    border-radius: ${theme.radius.sm};
    border: 1px solid rgba(0, 0, 0, 0.22);
    background: radial-gradient(circle at 30% 30%, ${theme.color.accent}, ${theme.color.accentStrong});
    color: ${theme.color.surface};
    font-size: 14px;
    font-weight: 600;
    letter-spacing: 0.2px;
    box-shadow: ${theme.shadow.soft};
    transition: transform ${theme.animations.transition}, filter ${theme.animations.transition};

    &:hover {
        transform: translateY(-1px);
        filter: brightness(1.02);
    }

    &:active {
        transform: translateY(0);
        filter: brightness(0.98);
    }
`;
