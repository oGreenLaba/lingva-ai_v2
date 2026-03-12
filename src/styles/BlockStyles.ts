import styled from "styled-components";
import {theme} from "./Theme";

//All notes
export const WordsBlock = styled.div`
    max-width: 900px;
    width: 100%;
    margin: 0 auto;
    padding: 0 15px;
`

export const Article = styled.article`
    position: relative;
    width: 100%;
    max-width: 100%;
    padding: 15px;
    border-radius: ${theme.radius.md};
    border: 1px solid rgba(24, 24, 24, 0.08);
    background-color: ${theme.color.article};
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.18);
    color: ${theme.color.articleText};
`;


export const TypeTitle = styled.h2`
    margin-bottom: 20px;
    font-weight: 600;
    font-size: 30px;
    font-style: normal;
    color: ${theme.color.text};
`

export const Link = styled.a`

`


//App==========

const Main = styled.main`
    display: grid;
    grid-template-rows: auto 1fr auto; /* Верхняя часть, контент, подвал */
    min-height: 100vh; /* Заставляем main быть минимум высотой в экран */
    color: ${theme.color.text};
`

const GlobalWrapper = styled.div`
    grid-row: 2; /* Контейнер находится на второй строке грида (в центре) */
    position: relative;

`
const Container = styled.div`
    max-width: 1120px;
    width: 100%;
    margin: 0 auto;
    padding: 40px 0 100px 0;
    background-color: transparent;
`

const MainTitle = styled.h1`
    max-width: 900px;
    margin: 0 auto 36px auto;
    font-weight: 600;
    font-size: clamp(28px, 4vw, 36px);
    font-style: normal;
    color: ${theme.color.text};
    padding: 0 15px;
`
const NoteBlock = styled.section`
    width: 100%;
    margin: 0 auto;
`

//App==========


export const S = {
    Main, GlobalWrapper, Container, MainTitle, NoteBlock,
}
