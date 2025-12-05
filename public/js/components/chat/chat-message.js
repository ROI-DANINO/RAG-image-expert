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

        // Image Gallery (for user uploads and generated images)
        let imagesHTML = '';
        if (images && images.length > 0) {
            imagesHTML = `
                <div class="message-images" style="display: flex; gap: 8px; margin-bottom: 8px; flex-wrap: wrap;">
                    ${images.map((img, index) => `
                        <img src="${img.data}"
                             alt="${img.name}"
                             class="clickable-image"
                             data-image-index="${index}"
                             style="max-width: 200px; max-height: 200px; border-radius: 8px; object-fit: cover; cursor: pointer; transition: transform 0.2s;"
                             onmouseover="this.style.transform='scale(1.05)'"
                             onmouseout="this.style.transform='scale(1)'">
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

        // Attach click handlers to images
        if (images && images.length > 0) {
            this.querySelectorAll('.clickable-image').forEach((img, index) => {
                img.addEventListener('click', () => this.openImageModal(images, index));
            });
        }
    }

    openImageModal(images, startIndex) {
        const modal = document.createElement('div');
        modal.className = 'image-modal';
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(0, 0, 0, 0.9);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
            animation: fadeIn 0.2s;
        `;

        let currentIndex = startIndex;

        const renderModal = () => {
            const img = images[currentIndex];
            modal.innerHTML = `
                <button style="position: absolute; top: 20px; right: 20px; background: rgba(255,255,255,0.2); border: none; color: white; font-size: 32px; cursor: pointer; padding: 10px 20px; border-radius: 8px; z-index: 10001;" aria-label="Close">&times;</button>
                ${images.length > 1 ? `
                    <button style="position: absolute; left: 20px; top: 50%; transform: translateY(-50%); background: rgba(255,255,255,0.2); border: none; color: white; font-size: 32px; cursor: pointer; padding: 10px 20px; border-radius: 8px; z-index: 10001;" aria-label="Previous">&#8249;</button>
                    <button style="position: absolute; right: 20px; top: 50%; transform: translateY(-50%); background: rgba(255,255,255,0.2); border: none; color: white; font-size: 32px; cursor: pointer; padding: 10px 20px; border-radius: 8px; z-index: 10001;" aria-label="Next">&#8250;</button>
                ` : ''}
                <div style="max-width: 90vw; max-height: 90vh; display: flex; flex-direction: column; align-items: center; gap: 16px;">
                    <img src="${img.data}" style="max-width: 100%; max-height: 80vh; object-fit: contain; border-radius: 8px;">
                    <div style="color: white; text-align: center;">
                        <div style="font-size: 16px; margin-bottom: 4px;">${img.name}</div>
                        ${images.length > 1 ? `<div style="font-size: 14px; opacity: 0.7;">${currentIndex + 1} / ${images.length}</div>` : ''}
                    </div>
                </div>
            `;

            // Close button
            modal.querySelector('button[aria-label="Close"]').addEventListener('click', () => {
                modal.style.animation = 'fadeOut 0.2s';
                setTimeout(() => modal.remove(), 200);
            });

            // Navigation buttons
            if (images.length > 1) {
                modal.querySelector('button[aria-label="Previous"]').addEventListener('click', () => {
                    currentIndex = (currentIndex - 1 + images.length) % images.length;
                    renderModal();
                });

                modal.querySelector('button[aria-label="Next"]').addEventListener('click', () => {
                    currentIndex = (currentIndex + 1) % images.length;
                    renderModal();
                });
            }

            // Close on background click
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.style.animation = 'fadeOut 0.2s';
                    setTimeout(() => modal.remove(), 200);
                }
            });

            // Keyboard navigation
            const handleKeydown = (e) => {
                if (e.key === 'Escape') {
                    modal.style.animation = 'fadeOut 0.2s';
                    setTimeout(() => modal.remove(), 200);
                    document.removeEventListener('keydown', handleKeydown);
                } else if (e.key === 'ArrowLeft' && images.length > 1) {
                    currentIndex = (currentIndex - 1 + images.length) % images.length;
                    renderModal();
                } else if (e.key === 'ArrowRight' && images.length > 1) {
                    currentIndex = (currentIndex + 1) % images.length;
                    renderModal();
                }
            };
            document.addEventListener('keydown', handleKeydown);
        };

        renderModal();
        document.body.appendChild(modal);
    }
}

customElements.define('chat-message', ChatMessage);
export { ChatMessage };
