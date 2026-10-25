import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";

const TypeFour = ({ attributes }) => {
    const { gsapAnimation, content, prefixText = "", suffixText = "" } = attributes;
    const { fontStretch = "200%", animationDuration = 1, waveEffect = 25 } = gsapAnimation;

    const rootRef = useRef(null);

    useEffect(() => {
        const rootEl = rootRef.current;
        if (!rootEl) return;

        // Keep the original children of each text element to put back on cleanup
        const textElements = Array.from(rootEl.querySelectorAll(".txt"));
        const originalNodes = textElements.map((textElement) => Array.from(textElement.childNodes));

        const ctx = gsap.context(() => {
            // Manually split text into characters
            textElements.forEach((textElement) => {
                const text = textElement.innerText;
                textElement.innerHTML = text
                    .split("")
                    .map((char) => `<span class="char">${char}</span>`)
                    .join("");
            });

            // GSAP Timeline for wave-like effect
            let gtl = gsap.timeline({ yoyo: true, repeat: -1, delay: 0 });

            function animateText() {
                let tl = gsap.timeline()
                    .to(".char", {
                        fontStretch,
                        ease: "sine.inOut",
                        duration: animationDuration,
                        stagger: {
                            each: 0.2, // Speed up the stagger to get more fluidity
                            yoyo: true, // Makes the animation reverse back after each cycle
                            repeat: -1, // Repeats the animation infinitely
                        },
                        opacity: 1, // Make the characters visible as they animate
                        x: (i) => Math.sin(i * 0.5) * waveEffect, // Moves characters left-right with sin function for wave effect
                    })
                    .to(".char", {
                        fontStretch: "100%", // Shrinks the fontStretch back
                        duration: 0.3, // Faster shrinking transition
                    });

                return tl;
            }

            // The root is the .content element itself, a scoped ".content" selector would only match descendants
            gsap.to(rootEl, {
                autoAlpha: 1, // Fade in the entire container
                duration: 4,
                ease: "none",
            });

            gtl.add(animateText()).seek(6).play();
        }, rootEl);

        return () => {
            ctx.revert();
            textElements.forEach((textElement, i) => textElement.replaceChildren(...originalNodes[i]));
        };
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
