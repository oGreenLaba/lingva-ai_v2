import styled from "styled-components";

type FlexWrapperPropsType = {
    justify?: string
    direction?: string
    align?: string
    wrap?: string
    gap?: string
    padding?: string
    margin?: string
    position?: string
    background?: string
    height?: string
    border?: string
}

const blockedDomProps = new Set([
    "justify",
    "direction",
    "align",
    "wrap",
    "gap",
    "padding",
    "margin",
    "position",
    "background",
    "height",
    "border"
]);

export const FlexWrapper = styled.div.withConfig({
    shouldForwardProp: (prop) =>
        !blockedDomProps.has(prop)
})<FlexWrapperPropsType>`
    display: flex;
    justify-content: ${props => props.justify || "flex-start"};
    flex-direction: ${props => props.direction || "row"};
    align-items: ${props => props.align || "stretch"};
    flex-wrap: ${props => props.wrap || "nowrap"};
    gap: ${props => props.gap};
    padding: ${props => props.padding};
    margin: ${props => props.margin};
    position: ${props => props.position};
    background-color: ${props => props.background || 'transparent'};
    height:${props => props.height};
    border-radius: ${props => props.border};
`
