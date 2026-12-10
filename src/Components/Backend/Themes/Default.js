import React from 'react';
import { useEffect, useRef } from 'react';
import { defaultAnimationOptions } from '../../../utils/config';
import { playDefaultAnimation } from '../../../utils/defaultAnimation';

const Default = ({ attributes }) => {
    const { loop, animateIn, inEffect, inSequence, outEffect, outSequence, content, prefixText = "", suffixText = "" } = attributes;

    const contentRef = useRef(null);

    useEffect(() => {
        const contentEl = contentRef.current;
        if (!contentEl) return;

        // The animation replaces the children, keep React's nodes to put back on cleanup
        const originalNodes = Array.from(contentEl.childNodes);
        const stop = playDefaultAnimation(contentEl, defaultAnimationOptions(attributes));

        return () => {
            stop();
            contentEl.replaceChildren(...originalNodes);
        };
    }, [loop, animateIn, inEffect, inSequence, outEffect, outSequence, content]);

    return <div className='defaultTheme'>
        {prefixText && (<span className='prefix-text'>{prefixText}</span>)}
        <p className='content' ref={contentRef}>{content}</p>
        {suffixText && (<span className='suffix-text'>{suffixText}</span>)}
    </div>
};

export default Default;
