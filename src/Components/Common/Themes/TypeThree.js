import React, { useEffect, useRef } from "react";
import { zoomWords } from "../../../utils/themeAnimations";
import { getMultiShadowCSS } from '../../../../../bpl-tools/utils/getCSS';

const TypeThree = ({ attributes }) => {
    const { textAlignment, gsapAnimation, content, prefixText = "", suffixText = "" } = attributes;
    const { animationSpeed = 1, repeatDelay = 1, repeatBehavior, randomColor, color, textShadow = [], isTextShadow = false } = gsapAnimation;



    const textRef = useRef(null);

    useEffect(() => {
        if (!content) return;

        // Words zoom in and out one at a time in the same slot; returns the cleanup
        return zoomWords(textRef.current, {
            content,
            animationSpeed,
            repeatDelay,
            repeatBehavior,
            randomColor,
            color,
            getTextShadow: () => isTextShadow && getMultiShadowCSS(textShadow, "text"),
            getRandomColor
        });
    }, [content, textAlignment, animationSpeed, repeatBehavior, repeatDelay, randomColor, textShadow, isTextShadow]);

    // Function to generate random colors
    const getRandomColor = () => {
        const letters = "0123456789ABCDEF";
        let color = "#";
        for (let i = 0; i < 6; i++) {
            color += letters[Math.floor(Math.random() * 16)];
        }
        return color;
    };

    return (
        <div className={`content align-${textAlignment}`}>
            {prefixText && (
                <span className="prefix-text">{prefixText}</span>
            )}

            {/* FIXED ANIMATION SLOT */}
            <span className="animated-wrapper">
                <span className="animated-text" ref={textRef}></span>
            </span>

            {suffixText && (
                <span className="suffix-text">{suffixText}</span>
            )}
        </div>
    );
};

export default TypeThree;