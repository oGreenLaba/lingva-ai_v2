import React from 'react';
import {NavLink} from 'react-router-dom';
import { S } from './NavBar_Styles'



type Items = {
    path: string;
    title: string;
}

export type NavBarProps = {
    items: Items[];
}



export const NavBar = ({items} : NavBarProps) => {
    return (
        <S.HeaderNav>
            <S.Nav>
                <S.Ul>
                    {items.map(item => (
                        <S.Li key={item.path}>
                            <NavLink to={item.path}>{item.title}</NavLink>
                        </S.Li>
                    ))}
                </S.Ul>
            </S.Nav>
        </S.HeaderNav>

    );
};
