import React, { useEffect, useRef } from "react";
import { swaying } from "../../../utils/themeAnimations";

const TypeFour = ({ attributes }) => {
    const { gsapAnimation, content, prefixText = "", suffixText = "" } = attributes;
    const { fontStretch = "200%", animationDuration = 1, waveEffect = 25 } = gsapAnimation;

    const rootRef = useRef(null);

    useEffect(() => {
        const rootEl = rootRef.current;
        if (!rootEl) return;

        // Letters sway in a wave while the block fades in; returns the cleanup
        return swaying(rootEl, { fontStretch, animationDuration, waveEffect });
    }, [fontStretch, animationDuration, waveEffect, content]);

    return (
        <div className="content" ref={rootRef}>
            {prefixText && (<span className="prefix-text">{prefixText}</span>)}
            <div className="wrapper">
                <h1 className="txt">{content}</h1>
            </div>
            {suffixText && (<span className="suffix-text">{suffixText}</span>)}
        </div>
    );
};

export default TypeFour;
