/**
 * Chat Message Component
 * Renders individual chat messages (user or assistant)
 */

import { parseMarkdown } from '../../utils/markdown.js';

class ChatMessage extends HTMLElement {
    constructor() {
        super();
    }

    connectedCallback() {
        // Ensure message doesn't shrink and keeps layout
        this.style.display = 'flex';
        this.style.flexShrink = '0';
        this.render();
    }

    static get observedAttributes() {
        return ['role', 'content', 'images', 'context'];
    }

    attributeChangedCallback(name, oldValue, newValue) {
        if (oldValue !== newValue) {
            this.render();
        }
    }

    render() {
        const role = this.getAttribute('role') || 'user';
        const content = this.getAttribute('content') || '';
        const images = JSON.parse(this.getAttribute('images') || '[]');
        const context = JSON.parse(this.getAttribute('context') || '[]');
        const isUser = role === 'user';

        this.className = `message ${isUser ? 'user' : 'assistant'}`;

        // Image Gallery (for user uploads)
        let imagesHTML = '';
        if (images && images.length > 0) {
            imagesHTML = `
                <div class="message-images" style="display: flex; gap: 8px; margin-bottom: 8px; flex-wrap: wrap;">
                    ${images.map(img => `
                        <img src="${img.data}" 
                             alt="${img.name}" 
                             style="max-width: 200px; max-height: 200px; border-radius: 8px; object-fit: cover;">
                    `).join('')}
                </div>
            `;
        }

        // Text Content
        let contentHTML = '';
        if (isUser) {
            contentHTML = `<div class="text-content">${content}</div>`;
        } else {
            contentHTML = parseMarkdown(content);
        }

        // Context Sources (for assistant)
        let contextHTML = '';
        if (!isUser && context && context.length > 0) {
            const uniqueSources = [...new Set(context.map(c => c.source))];
            contextHTML = `
                <div class="context-info">
                    <strong>Sources:</strong> ${uniqueSources.join(', ')}
                </div>
            `;
        }

        this.innerHTML = `
            <div class="message-content">
                ${imagesHTML}
                ${contentHTML}
                ${contextHTML}
                <slot name="feedback"></slot>
            </div>
        `;
    }
}

customElements.define('chat-message', ChatMessage);
export { ChatMessage };
