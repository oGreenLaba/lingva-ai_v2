import {useEffect, useState} from "react";

const COARSE_POINTER_QUERY = "(hover: none) and (pointer: coarse)";

const hasWindow = typeof window !== "undefined";

const getTouchMode = () => {
    if (!hasWindow) {
        return false;
    }

    const coarseByMedia = typeof window.matchMedia === "function"
        ? window.matchMedia(COARSE_POINTER_QUERY).matches
        : false;

    const touchPoints = typeof navigator !== "undefined"
        ? navigator.maxTouchPoints > 0
        : false;

    return coarseByMedia || touchPoints;
};

export const useTouchInputMode = () => {
    const [isTouchMode, setIsTouchMode] = useState(getTouchMode);

    useEffect(() => {
        if (!hasWindow) {
            return;
        }

        const handleUpdate = () => {
            setIsTouchMode(getTouchMode());
        };

        window.addEventListener("resize", handleUpdate);

        if (typeof window.matchMedia !== "function") {
            return () => {
                window.removeEventListener("resize", handleUpdate);
            };
        }

        const mediaQuery = window.matchMedia(COARSE_POINTER_QUERY);

        if (typeof mediaQuery.addEventListener === "function") {
            mediaQuery.addEventListener("change", handleUpdate);
        } else if (typeof mediaQuery.addListener === "function") {
            mediaQuery.addListener(handleUpdate);
        }

        return () => {
            window.removeEventListener("resize", handleUpdate);

            if (typeof mediaQuery.removeEventListener === "function") {
                mediaQuery.removeEventListener("change", handleUpdate);
            } else if (typeof mediaQuery.removeListener === "function") {
                mediaQuery.removeListener(handleUpdate);
            }
        };
    }, []);

    return isTouchMode;
};
