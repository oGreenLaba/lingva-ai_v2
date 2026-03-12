import {createGlobalStyle} from "styled-components";
import {theme} from "./Theme";

export const GlobalStyles = createGlobalStyle`
    :root {
        --brand-bg: ${theme.color.bg};
        --brand-surface: ${theme.color.surface};
        --brand-surface-soft: ${theme.color.surfaceSoft};
        --brand-text: ${theme.color.text};
        --brand-text-muted: ${theme.color.textMuted};
        --brand-accent: ${theme.color.accent};
        --brand-accent-strong: ${theme.color.accentStrong};
        --brand-accent-deep: ${theme.color.accentDeep};
        --brand-border: ${theme.color.border};
        --brand-radius-sm: ${theme.radius.sm};
        --brand-radius-md: ${theme.radius.md};
        --brand-radius-lg: ${theme.radius.lg};
        --brand-shadow: ${theme.shadow.brand};
        --brand-focus: 0 0 0 3px rgba(63, 178, 123, 0.35);
    }

    *,
    *::before,
    *::after {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
    }

    html,
    body {
        min-height: 100%;
    }

    body {
        position: relative;
        isolation: isolate;
        background: var(--brand-bg);
        color: var(--brand-text);
        font-family: "Open Sans", "Segoe UI", Roboto, Arial, sans-serif;
        line-height: 1.5;
        min-height: 100vh;
    }

    body::before {
        content: "";
        position: fixed;
        inset: 0;
        z-index: -1;
        pointer-events: none;
        background:
            radial-gradient(1100px 800px at 15% 0%, rgba(21, 121, 77, 0.22), transparent 55%),
            radial-gradient(900px 650px at 95% 25%, rgba(63, 178, 123, 0.18), transparent 55%),
            var(--brand-bg);
    }

    ul {
        list-style: none;
    }

    a {
        text-decoration: none;
        cursor: pointer;
        color: inherit;
    }

    button {
        background-color: unset;
        border: none;
        cursor: pointer;
    }

    ::selection {
        background: rgba(63, 178, 123, 0.35);
    }

    :focus-visible {
        outline: none;
        box-shadow: var(--brand-focus);
        border-radius: 10px;
    }

    /* Global styles.css */
    body[data-theme='light'] {
        --background-color: #2a2d30;
        --text-color: #fff;
    }

    body[data-theme='dark'] {
        --background-color: #fff;
        --text-color: #000;
    }
    
`


