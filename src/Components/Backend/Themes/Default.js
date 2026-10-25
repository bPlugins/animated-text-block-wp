import React from 'react';
import { useEffect, useRef } from 'react';
const $ = jQuery;
import { textillateConfig } from '../../../utils/config';

const Default = ({ attributes }) => {
    const { loop, animateIn, inEffect, inSequence, outEffect, outSequence, content, prefixText = "", suffixText = "" } = attributes;

    const contentRef = useRef(null);

    useEffect(() => {
        const contentEl = contentRef.current;
        if (!contentEl) return;

        // Use the jQuery of the document the block lives in (editor iframe or frontend), if textillate is there
        const view = contentEl.ownerDocument.defaultView;
        const jq = view?.jQuery?.fn?.textillate ? view.jQuery : $;

        // Textillate replaces the children, keep React's nodes to put back on cleanup
        const originalNodes = Array.from(contentEl.childNodes);

        const $content = jq(contentEl);
        $content.textillate(textillateConfig(attributes));
        const instance = $content.data('textillate');

        return () => {
            if (instance) {
                instance.stop();
                // Halt any pending start/loop step of the old instance
                instance.setOptions({ ...instance.options, autoStart: false, loop: false });
            }
            $content.removeData('textillate');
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
