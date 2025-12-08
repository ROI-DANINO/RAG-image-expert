/**
 * Chat Container Component
 * Orchestrates the chat interface, manages message history and API interactions
 */

import { apiService } from '../../services/api.js';
import { store } from '../../state/store.js';
import './chat-message.js';
import './chat-input.js';
import './feedback-widget.js';

class ChatContainer extends HTMLElement {
    constructor() {
        super();
        // Persist sessionId across page refreshes
        this.sessionId = this.loadOrCreateSession();
        this.isFirstMessage = true;
    }

    loadOrCreateSession() {
        // Check if we have a session in localStorage
        const storedSessionId = localStorage.getItem('currentSessionId');

        if (storedSessionId) {
            console.log('[ChatContainer] Resuming session:', storedSessionId);
            return storedSessionId;
        }

        // Create new session
        const newSessionId = 'session-' + Date.now();
        localStorage.setItem('currentSessionId', newSessionId);
        console.log('[ChatContainer] Created new session:', newSessionId);
        return newSessionId;
    }

    async connectedCallback() {
        // Host styles to behave like the original flex container
        this.style.display = 'flex';
        this.style.flexDirection = 'column';
        this.style.flex = '1';
        this.style.overflow = 'hidden';

        this.render();
        this.attachEventListeners();

        // Try to load existing messages first
        await this.loadSessionHistory();

        // Show welcome if no messages loaded
        if (this.isFirstMessage) {
            this.welcome();
        }
    }

    async loadSessionHistory() {
        try {
            const response = await fetch(`/sessions/${this.sessionId}`);

            if (response.ok) {
                const data = await response.json();
                const messages = data.messages || [];

                if (messages.length > 0) {
                    console.log(`[ChatContainer] Loaded ${messages.length} messages from session`);
                    this.isFirstMessage = false;

                    // Render each message
                    messages.forEach(msg => {
                        this.addMessage(
                            msg.content,
                            msg.role === 'user',
                            null, // images (not stored currently)
                            null, // context
                            null  // userQuery
                        );
                    });
                }
            } else if (response.status === 404) {
                // Session doesn't exist yet - that's okay
                console.log('[ChatContainer] No existing session found');
            } else if (response.status === 400) {
                // Session persistence disabled
                console.log('[ChatContainer] Session persistence is disabled');
            }
        } catch (error) {
            console.error('[ChatContainer] Failed to load session history:', error);
        }
    }

    render() {
        this.innerHTML = `
            <div class="chat-container" id="chatMessages" style="flex: 1; overflow-y: auto;">
                <!-- Messages will appear here -->
            </div>
            
            <chat-input id="mainInput" style="display: block;"></chat-input>
        `;
    }

    welcome() {
        const messages = this.querySelector('#chatMessages');
        const welcomeDiv = document.createElement('div');
        welcomeDiv.className = 'welcome';
        welcomeDiv.innerHTML = `
            <h2>Visual Director & Prompt Engineer</h2>
            <p>Expert prompts for Higgsfield Soul ID, Nano Banana Pro, and Flux.</p>

            <div class="welcome-examples">
                <h3>Try asking:</h3>
                <div class="example-query" data-query="I need an Instagram Story prompt for a gym mirror selfie">
                    I need an Instagram Story prompt for a gym mirror selfie
                </div>
                <div class="example-query" data-query="Create a Fanvue feed post prompt with golden hour lighting">
                    Create a Fanvue feed post prompt with golden hour lighting
                </div>
                <div class="example-query" data-query="How do I describe fabric textures in Flux prompts?">
                    How do I describe fabric textures in Flux prompts?
                </div>
            </div>
        `;
        messages.appendChild(welcomeDiv);

        // Add listeners for examples
        welcomeDiv.querySelectorAll('.example-query').forEach(el => {
            el.addEventListener('click', () => {
                const input = this.querySelector('chat-input');
                input.setInput(el.getAttribute('data-query'));
                input.sendMessage();
            });
        });
    }

    attachEventListeners() {
        const input = this.querySelector('chat-input');
        input.addEventListener('message-sent', (e) => this.handleMessageSent(e.detail));
        // Generation mode disabled - pure chat interface
        // input.addEventListener('generation-requested', (e) => this.handleGenerationRequest(e.detail));
    }

    async handleMessageSent({ message, images }) {
        if (this.isFirstMessage) {
            const welcome = this.querySelector('.welcome');
            if (welcome) welcome.remove();
            this.isFirstMessage = false;
        }

        const input = this.querySelector('chat-input');

        // 1. Render User Message
        this.addMessage(message, true, images);

        // 2. Lock Input
        input.setDisabled(true);

        // 3. Show Loading
        const loadingId = this.showLoading('Thinking');

        try {
            // 4. API Call
            const data = await apiService.sendMessage({
                sessionId: this.sessionId,
                message: message || 'Please analyze this image',
                images: images.map(img => img.data),
                topK: 5
            });

            // 5. Remove Loading
            this.removeLoading(loadingId);

            // 6. Render Assistant Response
            this.addMessage(data.response, false, null, data.context, message);

        } catch (error) {
            this.removeLoading(loadingId);
            this.showError(error.message);
        } finally {
            // 7. Unlock Input
            input.setDisabled(false);
        }
    }

    // Generation mode disabled - pure chat interface
    /*
    async handleGenerationRequest({ prompt, settings, images }) {
        if (this.isFirstMessage) {
            const welcome = this.querySelector('.welcome');
            if (welcome) welcome.remove();
            this.isFirstMessage = false;
        }

        const input = this.querySelector('chat-input');

        // 1. Render User Message (with settings details)
        const details = `**Generating Image:** ${settings.model} (${settings.aspect_ratio})`;
        this.addMessage(`${prompt}\n\n_${details}_`, true, images);

        // 2. Lock Input
        input.setDisabled(true);

        // 3. Show Loading
        const loadingId = this.showLoading('Generating Image');

        try {
            // 4. API Call
            const requestData = {
                prompt,
                ...settings,
                sessionId: this.sessionId
            };

            // Add reference images if provided (for image-to-image)
            if (images && images.length > 0) {
                requestData.images = images.map(img => img.data);
            }

            const data = await apiService.generateImage(requestData);

            // 5. Remove Loading
            this.removeLoading(loadingId);

            // 6. Format Response
            let content = '';

            // Add vision analysis if available
            if (data.imageAnalysis) {
                content += `**Reference Analysis:** ${data.imageAnalysis}\n\n`;
            }

            // Add mode info
            if (data.metadata?.mode) {
                const modeLabels = {
                    'vision-enhanced-text-to-image': '🎨 Vision-Enhanced Generation',
                    'image-to-image-ip-adapter': '🔄 Image-to-Image (IP-Adapter)',
                    'image-to-image-huggingface': '🔄 Image-to-Image (HuggingFace)',
                    'image-edit': '✏️ Image Edit (nano-banana-pro)',
                    'text-to-image-with-analysis': '🔍 Text-to-Image (with reference analysis)',
                    'text-to-image': '🖼️ Text-to-Image'
                };
                content += `**Mode:** ${modeLabels[data.metadata.mode] || data.metadata.mode}\n\n`;
            }

            // Show enhancement status
            if (data.metadata?.hasOwnProperty('enhancementEnabled')) {
                content += `**Enhancement:** ${data.metadata.enhancementEnabled ? 'Enabled ✓' : 'Disabled (raw prompt)'}\n\n`;
            }

            content += `**Enhanced Prompt:** ${data.enhancedPrompt}\n\n`;

            if (data.images && data.images.length > 0) {
                // Add images as markdown or utilize the images prop if we supported urls there
                // Since chat-message supports images prop with base64/url, let's try to use that
                // But chat-message expects {data: url, name: name}

                const resultImages = data.images.map((url, i) => ({
                    data: url,
                    name: `Generated Image ${i+1}`
                }));

                this.addMessage(content, false, resultImages, null, prompt, data.metadata);
            } else {
                this.addMessage(content + "\n_(No images returned)_", false, null, null, prompt, data.metadata);
            }

        } catch (error) {
            this.removeLoading(loadingId);
            this.showError(error.message);
        } finally {
            // 7. Unlock Input
            input.setDisabled(false);
        }
    }
    */

    addMessage(content, isUser, images = null, context = null, userQuery = null, generationMetadata = null) {
        const container = this.querySelector('#chatMessages');
        const messageEl = document.createElement('chat-message');

        messageEl.setAttribute('role', isUser ? 'user' : 'assistant');
        messageEl.setAttribute('content', content);

        if (images) {
            messageEl.setAttribute('images', JSON.stringify(images));
        }

        if (context) {
            messageEl.setAttribute('context', JSON.stringify(context));
        }

        // Add feedback widget for assistant messages
        if (!isUser) {
            const feedbackId = 'feedback-' + Date.now();
            const feedbackWidget = document.createElement('feedback-widget');
            feedbackWidget.setAttribute('slot', 'feedback');
            feedbackWidget.setAttribute('feedback-id', feedbackId);
            feedbackWidget.setAttribute('session-id', this.sessionId);

            if (userQuery) feedbackWidget.setAttribute('query-text', userQuery);
            feedbackWidget.setAttribute('response-text', content);
            if (context) feedbackWidget.setAttribute('rag-context', JSON.stringify(context));

            // Add generation metadata if available
            if (generationMetadata) {
                feedbackWidget.setAttribute('generation-model', generationMetadata.modelUsed || generationMetadata.model || 'unknown');
                feedbackWidget.setAttribute('generation-mode', generationMetadata.mode || 'text-to-image');
                feedbackWidget.setAttribute('generation-settings', JSON.stringify(generationMetadata));
            }

            // Wait for render to finish
            setTimeout(() => {
                const contentDiv = messageEl.querySelector('.message-content');
                if (contentDiv) contentDiv.appendChild(feedbackWidget);
            }, 0);
        }

        container.appendChild(messageEl);
        this.scrollToBottom();
    }

    showLoading(text = 'Thinking') {
        const container = this.querySelector('#chatMessages');
        const loadingDiv = document.createElement('div');
        loadingDiv.className = 'message assistant loading-message';
        loadingDiv.innerHTML = `
            <div class="message-content loading">
                <span>${text}</span>
                <div class="loading-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            </div>
        `;
        container.appendChild(loadingDiv);
        this.scrollToBottom();
        return loadingDiv;
    }

    removeLoading(loadingElement) {
        if (loadingElement) loadingElement.remove();
    }

    showError(message) {
        const container = this.querySelector('#chatMessages');
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error';
        errorDiv.textContent = `Error: ${message}`;
        container.appendChild(errorDiv);
        this.scrollToBottom();
    }

    scrollToBottom() {
        const container = this.querySelector('#chatMessages');
        setTimeout(() => {
            container.scrollTop = container.scrollHeight;
        }, 0);
    }

    /**
     * Start a new chat session
     * Public method called from UI button
     */
    startNewSession() {
        // Clear current session from localStorage
        localStorage.removeItem('currentSessionId');

        // Create new session
        this.sessionId = 'session-' + Date.now();
        localStorage.setItem('currentSessionId', this.sessionId);
        console.log('[ChatContainer] Started new session:', this.sessionId);

        // Clear chat UI
        const container = this.querySelector('#chatMessages');
        container.innerHTML = '';

        // Reset state
        this.isFirstMessage = true;

        // Show welcome message
        this.welcome();
    }
}

customElements.define('chat-container', ChatContainer);
export { ChatContainer };