/**
 * Chat Input Component
 * Handles text input, image pasting/uploading, and sending
 */

import { readImageAsDataURL } from '../../utils/image-utils.js';
import './generation-controls.js';

class ChatInput extends HTMLElement {
    constructor() {
        super();
        this.attachedImages = [];
        this.isGenerationMode = false;
    }

    connectedCallback() {
        this.render();
        this.attachEventListeners();
    }

    render() {
        this.innerHTML = `
            <div class="input-root">
                <div id="controlsContainer" style="display: none;">
                    <generation-controls></generation-controls>
                </div>
                
                <div class="input-container">
                    <div class="input-actions-left">
                        <button id="toggleGenMode" class="action-btn" title="Toggle Image Generation Mode">
                            🎨
                        </button>
                        <input type="file" id="imageFileInput" accept="image/*" style="display: none;">
                        <button id="imageUploadButton" class="action-btn" title="Upload image" aria-label="Upload image">
                            📎
                        </button>
                    </div>

                    <div class="input-wrapper">
                        <div id="imagePreviewContainer" style="display: none;"></div>
                        <textarea
                            id="messageInput"
                            placeholder="Type your message..."
                            rows="1"
                        ></textarea>
                    </div>
                    
                    <button id="sendButton" aria-label="Send message">Send</button>
                </div>
            </div>
        `;

        this.addStyles();
    }

    addStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .input-root {
                background: var(--white);
                border-top: 1px solid var(--border-color);
            }

            .input-container {
                display: flex;
                padding: 16px;
                align-items: flex-end;
                gap: 12px;
            }

            .input-actions-left {
                display: flex;
                gap: 8px;
                margin-bottom: 6px;
            }

            .action-btn {
                background: none;
                border: 1px solid transparent;
                cursor: pointer;
                font-size: 20px;
                padding: 8px;
                color: var(--text-muted);
                border-radius: 8px;
                transition: all 0.2s;
            }

            .action-btn:hover {
                background: var(--background-light);
                color: var(--primary-color);
            }

            .action-btn.active {
                background: #f0f4ff;
                color: var(--primary-color);
                border-color: var(--primary-color);
            }

            .input-wrapper {
                flex: 1;
                display: flex;
                flex-direction: column;
            }

            #messageInput {
                width: 100%;
                padding: 12px 16px;
                border: 2px solid var(--border-color);
                border-radius: 24px;
                font-size: 14px;
                outline: none;
                transition: border-color 0.2s;
                font-family: inherit;
                resize: none;
                max-height: 150px;
                line-height: 1.5;
                background: var(--white);
            }

            #messageInput:focus {
                border-color: var(--primary-color);
            }

            #sendButton {
                padding: 12px 24px;
                background: var(--primary-gradient);
                color: var(--white);
                border: none;
                border-radius: 24px;
                cursor: pointer;
                font-size: 14px;
                font-weight: 600;
                transition: all 0.2s;
                margin-bottom: 2px;
            }

            #sendButton:hover {
                transform: translateY(-2px);
                box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            }

            #sendButton:disabled {
                opacity: 0.6;
                cursor: not-allowed;
                transform: none;
            }

            /* Generation Mode Styles */
            .gen-mode #messageInput {
                border-color: #9333ea;
            }
            
            .gen-mode #sendButton {
                background: linear-gradient(135deg, #9333ea 0%, #db2777 100%);
            }
        `;
        this.appendChild(style);
    }

    attachEventListeners() {
        const textarea = this.querySelector('#messageInput');
        const sendBtn = this.querySelector('#sendButton');
        const uploadBtn = this.querySelector('#imageUploadButton');
        const fileInput = this.querySelector('#imageFileInput');
        const toggleGenBtn = this.querySelector('#toggleGenMode');
        const controlsContainer = this.querySelector('#controlsContainer');

        // Toggle Generation Mode
        toggleGenBtn.addEventListener('click', () => {
            this.isGenerationMode = !this.isGenerationMode;
            
            // Update UI
            toggleGenBtn.classList.toggle('active', this.isGenerationMode);
            controlsContainer.style.display = this.isGenerationMode ? 'block' : 'none';
            this.classList.toggle('gen-mode', this.isGenerationMode);
            
            // Update placeholders
            if (this.isGenerationMode) {
                textarea.placeholder = "Describe the image you want to generate...";
                sendBtn.textContent = "Generate";
                textarea.focus();
            } else {
                textarea.placeholder = "Type your message...";
                sendBtn.textContent = "Send";
            }
        });

        // Auto-resize textarea function
        const resizeTextarea = () => {
            textarea.style.height = 'auto';
            textarea.style.height = Math.min(textarea.scrollHeight, 150) + 'px';
        };

        // Auto-resize on input
        textarea.addEventListener('input', resizeTextarea);

        // Initial resize (in case there's pre-filled content)
        resizeTextarea();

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

        if (this.isGenerationMode) {
            // Get generation settings
            const controls = this.querySelector('generation-controls');
            const settings = controls ? controls.getValues() : {};

            this.dispatchEvent(new CustomEvent('generation-requested', {
                detail: {
                    prompt: message,
                    settings: settings,
                    images: [...this.attachedImages] // For img2img (later)
                },
                bubbles: true
            }));
        } else {
            // Standard chat message
            this.dispatchEvent(new CustomEvent('message-sent', {
                detail: {
                    message,
                    images: [...this.attachedImages]
                },
                bubbles: true
            }));
        }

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
            textarea.dispatchEvent(new Event('input'));
        }
    }
}

customElements.define('chat-input', ChatInput);
export { ChatInput };