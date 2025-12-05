/**
 * Markdown Utility
 * Wrapper around the marked library for consistent configuration
 */

// Ensure marked is available
if (typeof marked === 'undefined') {
    console.warn('Marked library not loaded. Markdown parsing will be disabled.');
}

export const parseMarkdown = (text) => {
    if (typeof marked === 'undefined' || !text) return text;
    return marked.parse(text);
};
