/**
 * Chat Input Component
 * Handles text input, image pasting/uploading, and sending
 */

import { readImageAsDataURL } from '../../utils/image-utils.js';

class ChatInput extends HTMLElement {
    constructor() {
        super();
        this.attachedImages = [];
    }

    connectedCallback() {
        this.render();
        this.attachEventListeners();
    }

    render() {
        this.innerHTML = `
            <div class="input-container">
                <input type="file" id="imageFileInput" accept="image/*" style="display: none;">
                <button id="imageUploadButton" title="Upload image" aria-label="Upload image">
                    📎
                </button>
                <div class="input-wrapper">
                    <div id="imagePreviewContainer" style="display: none;"></div>
                    <textarea
                        id="messageInput"
                        placeholder="Type your message or paste an image (Ctrl+V)... Press Shift+Enter for new line"
                        rows="1"
                    ></textarea>
                </div>
                <button id="sendButton" aria-label="Send message">Send</button>
            </div>
        `;
    }

    attachEventListeners() {
        const textarea = this.querySelector('#messageInput');
        const sendBtn = this.querySelector('#sendButton');
        const uploadBtn = this.querySelector('#imageUploadButton');
        const fileInput = this.querySelector('#imageFileInput');

        // Auto-resize textarea
        textarea.addEventListener('input', () => {
            textarea.style.height = 'auto';
            textarea.style.height = Math.min(textarea.scrollHeight, 150) + 'px';
        });

        // Send on Enter (without Shift)
        textarea.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });

        sendBtn.addEventListener('click', () => this.sendMessage());

        // Image Upload
        uploadBtn.addEventListener('click', () => fileInput.click());
        
        fileInput.addEventListener('change', async (e) => {
            if (e.target.files[0]) {
                await this.addImage(e.target.files[0]);
                e.target.value = ''; // Reset input
            }
        });

        // Paste Handler
        textarea.addEventListener('paste', async (e) => {
            const items = e.clipboardData?.items;
            if (!items) return;

            for (const item of items) {
                if (item.type.startsWith('image/')) {
                    e.preventDefault();
                    const file = item.getAsFile();
                    if (file) await this.addImage(file);
                }
            }
        });
    }

    async addImage(file) {
        try {
            const imageData = await readImageAsDataURL(file);
            this.attachedImages.push(imageData);
            this.updateImagePreview();
        } catch (error) {
            console.error('Failed to read image:', error);
            alert('Failed to attach image');
        }
    }

    removeImage(index) {
        this.attachedImages.splice(index, 1);
        this.updateImagePreview();
    }

    updateImagePreview() {
        const container = this.querySelector('#imagePreviewContainer');
        
        if (this.attachedImages.length === 0) {
            container.style.display = 'none';
            container.innerHTML = '';
            return;
        }

        container.style.display = 'block';
        container.className = 'image-preview-container';
        container.innerHTML = this.attachedImages.map((img, index) => `
            <div class="image-preview">
                <img src="${img.data}" alt="${img.name}">
                <button class="image-preview-remove" data-index="${index}">×</button>
            </div>
        `).join('');

        // Re-attach remove listeners
        container.querySelectorAll('.image-preview-remove').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idx = parseInt(e.target.dataset.index);
                this.removeImage(idx);
            });
        });
    }

    sendMessage() {
        const textarea = this.querySelector('#messageInput');
        const message = textarea.value.trim();

        if (!message && this.attachedImages.length === 0) return;

        // Dispatch event
        this.dispatchEvent(new CustomEvent('message-sent', {
            detail: {
                message,
                images: [...this.attachedImages]
            },
            bubbles: true
        }));

        // Clear input
        textarea.value = '';
        textarea.style.height = 'auto';
        this.attachedImages = [];
        this.updateImagePreview();
    }

    setDisabled(disabled) {
        const textarea = this.querySelector('#messageInput');
        const sendBtn = this.querySelector('#sendButton');
        
        if (textarea) textarea.disabled = disabled;
        if (sendBtn) sendBtn.disabled = disabled;
        
        if (!disabled && textarea) textarea.focus();
    }

    setInput(text) {
        const textarea = this.querySelector('#messageInput');
        if (textarea) {
            textarea.value = text;
            textarea.focus();
            // Trigger auto-resize
            textarea.dispatchEvent(new Event('input'));
        }
    }
}

customElements.define('chat-input', ChatInput);
export { ChatInput };
