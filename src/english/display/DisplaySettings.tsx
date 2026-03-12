import React from "react";
import styled from "styled-components";
import {Article} from "../../styles/BlockStyles";
import {FlexWrapper} from "../../components/FlexWrapper";
import {Button} from "../en-components/button/Button";
import {theme} from "../../styles/Theme";


export type DisplayConfig = {
    showTarget: boolean;
    sourceDelay: number;
    targetDelay: number;
    random: boolean;
    inverted: boolean;
    audio: boolean;
};


type DisplaySettingsProps = {
    config: DisplayConfig;
    onChange: (config: DisplayConfig) => void;
    onStart: () => void;
    onBack: () => void;
};

export const DISPLAY_DELAY_LIMITS = {
    MIN: 500,
    MAX: 20000,
    STEP: 500
} as const;

export const AUDIO_MIN_DELAY = 4000;


export const DEFAULT_DISPLAY_CONFIG: DisplayConfig = {
    showTarget: true,
    sourceDelay: 2000,
    targetDelay: 2000,
    random: false,
    inverted: false,
    audio: false
};

export const DisplaySettings = (
    {config, onChange, onStart, onBack}: DisplaySettingsProps) => {

    const getDelayMin = (audioEnabled: boolean) =>
        audioEnabled ? AUDIO_MIN_DELAY : DISPLAY_DELAY_LIMITS.MIN;

    const normalizeDelay = (
        value: number,
        audioEnabled: boolean
    ) => {
        const min = getDelayMin(audioEnabled);

        return Math.min(
            DISPLAY_DELAY_LIMITS.MAX,
            Math.max(min, value)
        );
    };

    const update = <K extends keyof DisplayConfig>(
        key: K,
        value: DisplayConfig[K]
    ) => {
        const nextConfig = {
            ...config,
            [key]: value
        };

        onChange({
            ...nextConfig,
            sourceDelay: normalizeDelay(nextConfig.sourceDelay, nextConfig.audio),
            targetDelay: normalizeDelay(nextConfig.targetDelay, nextConfig.audio)
        });
    };

    const delayMin = getDelayMin(config.audio);

    return (
        <Article>

            <FlexWrapper
                gap={'20px'}
                margin={'0 0 20px 0'}
                justify={'end'}
                wrap={'wrap'}
                position={'relative'}
            >
                <Button iconId={"back"} onClick={onBack}/>
                <Button
                    iconId={"random"}
                    nativeTitle={"Random order"}
                    onClick={() => update("random", !config.random)}
                    isActiveVisual={config.random}
                />
                <Button
                    iconId={"arrows"}
                    nativeTitle={"Swap source and translation"}
                    onClick={() => update("inverted", !config.inverted)}
                    isActiveVisual={config.inverted}
                />
                <Button iconId={"startMode"} onClick={onStart}/>

            </FlexWrapper>

            <FlexWrapper direction="column" gap="24px">

                {/* ORIGINAL LANGUAGE */}
                <Block>
                    <Label>Original word delay (ms)</Label>
                    <Range
                        type="range"
                        min={delayMin}
                        max={DISPLAY_DELAY_LIMITS.MAX}
                        step={DISPLAY_DELAY_LIMITS.STEP}
                        value={config.sourceDelay}
                        onChange={(e) =>
                            update("sourceDelay", Number(e.target.value))
                        }
                    />
                    <Value>{config.sourceDelay} ms</Value>
                </Block>

                {/* TRANSLATION */}
                <Block>
                    <CheckboxRow>
                        <input
                            type="checkbox"
                            checked={config.showTarget}
                            onChange={(e) =>
                                update("showTarget", e.target.checked)
                            }
                        />
                        <span>Show translation</span>
                    </CheckboxRow>

                    <Label disabled={!config.showTarget}>
                        Translation delay (ms)
                    </Label>
                    <Range
                        type="range"
                        min={delayMin}
                        max={DISPLAY_DELAY_LIMITS.MAX}
                        step={DISPLAY_DELAY_LIMITS.STEP}
                        value={config.targetDelay}
                        disabled={!config.showTarget}
                        onChange={(e) =>
                            update("targetDelay", Number(e.target.value))
                        }
                    />
                    <Value disabled={!config.showTarget}>
                        {config.targetDelay} ms
                    </Value>
                </Block>

                {/* AUDIO */}
                <Block $highlight>
                    <CheckboxRow $highlight>
                        <input
                            type="checkbox"
                            checked={config.audio}
                            onChange={(e) =>
                                update("audio", e.target.checked)
                            }
                        />
                        <span>Audio playback</span>
                    </CheckboxRow>
                </Block>

            </FlexWrapper>
        </Article>
    );
};

/* ================= styles ================= */
const Block = styled.div<{ $highlight?: boolean }>`
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 12px;
    border-radius: ${theme.radius.sm};
    border: 1px solid rgba(24, 24, 24, 0.08);
    background: ${({$highlight}) => (
        $highlight
            ? `radial-gradient(circle at 30% 30%, ${theme.color.accent}, ${theme.color.accentStrong})`
            : "linear-gradient(180deg, #ffffff, #f7fbf9)"
    )};
    color: ${({$highlight}) => ($highlight ? theme.color.surface : theme.color.articleText)};
    box-shadow: ${({$highlight}) => ($highlight ? theme.shadow.soft : "none")};
`;

const Label = styled.label<{ disabled?: boolean }>`
    font-size: 14px;
    font-weight: 600;
    color: ${theme.color.articleText};
    opacity: ${({disabled}) => (disabled ? 0.4 : 1)};
`;

const Value = styled.div<{ disabled?: boolean }>`
    font-size: 13px;
    color: ${theme.color.articleText};
    opacity: ${({disabled}) => (disabled ? 0.4 : 1)};
`;

const Range = styled.input`
    width: 100%;
    -webkit-appearance: none;
    appearance: none;
    height: 6px;
    border-radius: 999px;
    background: linear-gradient(90deg, ${theme.color.accent} 0%, ${theme.color.accentStrong} 100%);
    outline: none;

    &::-webkit-slider-thumb {
        -webkit-appearance: none;
        appearance: none;
        width: 18px;
        height: 18px;
        border-radius: 50%;
        background: #ffffff;
        border: 2px solid ${theme.color.accentStrong};
        box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
        cursor: pointer;
    }

    &::-moz-range-thumb {
        width: 18px;
        height: 18px;
        border-radius: 50%;
        background: #ffffff;
        border: 2px solid ${theme.color.accentStrong};
        box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
        cursor: pointer;
    }

    &:disabled {
        filter: grayscale(0.4);
        opacity: 0.5;
    }
`;

const CheckboxRow = styled.label<{ $highlight?: boolean }>`
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 14px;
    color: ${({$highlight}) => ($highlight ? theme.color.surface : theme.color.articleText)};
    font-weight: ${({$highlight}) => ($highlight ? 600 : 500)};

    input {
        width: 16px;
        height: 16px;
        accent-color: ${({$highlight}) => (
            $highlight ? theme.color.surface : theme.color.accentStrong
        )};
    }
`;
