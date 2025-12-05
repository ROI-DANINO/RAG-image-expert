/**
 * Settings Modal Web Component
 * Displays API key management and service status
 */

import { store } from '../../state/store.js';
import { apiKeyManager } from '../../state/api-keys.js';
import { API_PROVIDERS } from '../../config.js';

class SettingsModal extends HTMLElement {
    constructor() {
        super();
        this.unsubscribers = [];
    }

    connectedCallback() {
        this.render();
        this.attachEventListeners();
        this.subscribeToStore();
    }

    disconnectedCallback() {
        // Cleanup subscriptions
        this.unsubscribers.forEach(unsub => unsub());
        this.unsubscribers = [];
    }

    render() {
        this.innerHTML = `
            <div class="modal-overlay">
                <div class="modal-content">
                    <div class="modal-header">
                        <h2>⚙️ Settings</h2>
                        <button class="modal-close" aria-label="Close settings">&times;</button>
                    </div>

                    <div class="modal-section">
                        <h3>API Keys</h3>
                        <p style="font-size: 13px; color: var(--text-muted); margin-bottom: 16px;">
                            ⚠️ Keys are stored in your browser only (localStorage). Use HTTPS in production.
                        </p>

                        ${Object.values(API_PROVIDERS).map(provider => `
                            <api-key-input
                                name="${provider.name}"
                                label="${provider.label}"
                                required="${provider.required}"
                            ></api-key-input>
                        `).join('')}

                        <div style="margin-top: 16px; display: flex; gap: 12px;">
                            <button class="clear-all-keys" style="background: var(--error-color); color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 13px;">
                                Clear All Keys
                            </button>
                            <button class="test-all-keys" style="background: var(--primary-color); color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 13px;">
                                Test All Connections
                            </button>
                        </div>
                    </div>

                    <div class="modal-section">
                        <h3>Service Status</h3>
                        <div id="serviceStatusContainer">
                            <p style="font-size: 13px; color: var(--text-muted);">Loading...</p>
                        </div>
                        <button class="refresh-status" style="background: var(--white); border: 1px solid var(--border-color); padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 13px; margin-top: 12px;">
                            🔄 Refresh Status
                        </button>
                    </div>

                    <div class="modal-section">
                        <h3>Features</h3>
                        <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px; background: var(--background-light); border-radius: 6px;">
                            <div>
                                <div style="font-weight: 500; margin-bottom: 4px;">Session Persistence</div>
                                <div style="font-size: 12px; color: var(--text-muted);">Save conversations to database (52% token reduction)</div>
                            </div>
                            <label class="toggle-switch">
                                <input type="checkbox" id="useDBSessions">
                                <span class="toggle-slider"></span>
                            </label>
                        </div>
                    </div>

                    <div class="modal-section" style="border-top: 1px solid var(--border-color); padding-top: 16px;">
                        <button class="close-settings" style="background: var(--primary-gradient); color: white; border: none; padding: 10px 24px; border-radius: 8px; cursor: pointer; font-size: 14px; font-weight: 600; width: 100%;">
                            Close Settings
                        </button>
                    </div>
                </div>
            </div>
        `;

        // Add toggle switch styles
        const style = document.createElement('style');
        style.textContent = `
            .toggle-switch {
                position: relative;
                display: inline-block;
                width: 50px;
                height: 24px;
            }

            .toggle-switch input {
                opacity: 0;
                width: 0;
                height: 0;
            }

            .toggle-slider {
                position: absolute;
                cursor: pointer;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background-color: #ccc;
                transition: .3s;
                border-radius: 24px;
            }

            .toggle-slider:before {
                position: absolute;
                content: "";
                height: 18px;
                width: 18px;
                left: 3px;
                bottom: 3px;
                background-color: white;
                transition: .3s;
                border-radius: 50%;
            }

            .toggle-switch input:checked + .toggle-slider {
                background-color: var(--primary-color);
            }

            .toggle-switch input:checked + .toggle-slider:before {
                transform: translateX(26px);
            }
        `;
        this.appendChild(style);
    }

    attachEventListeners() {
        // Close button
        const closeBtn = this.querySelector('.modal-close');
        const closeSettingsBtn = this.querySelector('.close-settings');

        closeBtn?.addEventListener('click', () => this.close());
        closeSettingsBtn?.addEventListener('click', () => this.close());

        // Click outside to close
        const overlay = this.querySelector('.modal-overlay');
        overlay?.addEventListener('click', (e) => {
            if (e.target === overlay) {
                this.close();
            }
        });

        // Clear all keys button
        const clearAllBtn = this.querySelector('.clear-all-keys');
        clearAllBtn?.addEventListener('click', () => this.handleClearAllKeys());

        // Test all keys button
        const testAllBtn = this.querySelector('.test-all-keys');
        testAllBtn?.addEventListener('click', () => this.handleTestAllKeys());

        // Refresh status button
        const refreshBtn = this.querySelector('.refresh-status');
        refreshBtn?.addEventListener('click', () => this.loadServiceStatus());

        // DB Sessions toggle
        const dbSessionsToggle = this.querySelector('#useDBSessions');
        if (dbSessionsToggle) {
            // Load current setting
            const useDBSessions = localStorage.getItem('useDBSessions') === 'true';
            dbSessionsToggle.checked = useDBSessions;

            dbSessionsToggle.addEventListener('change', (e) => {
                localStorage.setItem('useDBSessions', e.target.checked);
                store.setState('useDBSessions', e.target.checked);
            });
        }

        // Load service status
        this.loadServiceStatus();
    }

    subscribeToStore() {
        // Subscribe to settings open state
        const unsubSettings = store.subscribe('ui.settingsOpen', (open) => {
            if (!open && this.isConnected) {
                this.remove();
            }
        });

        this.unsubscribers.push(unsubSettings);
    }

    async handleClearAllKeys() {
        if (confirm('Are you sure you want to clear all API keys?')) {
            apiKeyManager.clearAllKeys();

            // Trigger refresh of all api-key-input components
            this.querySelectorAll('api-key-input').forEach(input => {
                input.refresh();
            });

            this.showNotification('All API keys cleared', 'success');
        }
    }

    async handleTestAllKeys() {
        const testAllBtn = this.querySelector('.test-all-keys');
        if (testAllBtn) {
            testAllBtn.disabled = true;
            testAllBtn.textContent = 'Testing...';
        }

        const results = await apiKeyManager.checkAllProviders();

        // Update each api-key-input component
        for (const [provider, result] of Object.entries(results)) {
            const input = this.querySelector(`api-key-input[name="${provider}"]`);
            if (input) {
                input.updateStatus(result.valid ? 'connected' : 'error', result.error);
            }
        }

        if (testAllBtn) {
            testAllBtn.disabled = false;
            testAllBtn.textContent = 'Test All Connections';
        }

        const allValid = Object.values(results).every(r => r.valid);
        this.showNotification(
            allValid ? 'All connections successful!' : 'Some connections failed',
            allValid ? 'success' : 'error'
        );
    }

    async loadServiceStatus() {
        const container = this.querySelector('#serviceStatusContainer');
        if (!container) return;

        container.innerHTML = '<p style="font-size: 13px; color: var(--text-muted);">Loading...</p>';

        try {
            const response = await fetch('/services/status', {
                headers: apiKeyManager.getHeaders()
            });

            if (!response.ok) {
                throw new Error(`Failed to load service status: ${response.status}`);
            }

            const data = await response.json();

            // Update store
            store.setState('services', {
                imageGen: data.imageGeneration?.enabled || false,
                imageToImage: data.imageToImage?.enabled || false,
                memory: data.memory?.enabled || false,
                sessions: data.sessions?.enabled || false,
                rag: data.rag?.enabled || false
            });

            // Render service status
            const imageGenProvider = data.imageGeneration?.provider || 'None';
            const imageGenEnabled = data.imageGeneration?.enabled || false;
            const imageToImageEnabled = data.imageToImage?.enabled || false;
            const imageToImageProvider = data.imageToImage?.provider || 'None';

            container.innerHTML = `
                <service-status name="RAG Search" enabled="${data.rag?.enabled || false}"></service-status>
                <service-status name="Image Generation" enabled="${imageGenEnabled}" details="${imageGenProvider === 'fal' ? 'Fal.ai' : imageGenProvider === 'replicate' ? 'Replicate' : imageGenProvider}"></service-status>
                <service-status name="Image-to-Image" enabled="${imageToImageEnabled}" details="${imageToImageProvider === 'huggingface' ? 'HuggingFace' : imageToImageProvider}"></service-status>
                <service-status name="Memory Bank" enabled="${data.memory?.enabled || false}"></service-status>
                <service-status name="Context7 Docs" enabled="${data.context7?.enabled || false}"></service-status>
                <service-status name="Session Persistence" enabled="${data.sessions?.enabled || false}"></service-status>
            `;

        } catch (error) {
            console.error('Failed to load service status:', error);
            container.innerHTML = `<p style="font-size: 13px; color: var(--error-color);">Failed to load service status: ${error.message}</p>`;
        }
    }

    showNotification(message, type = 'info') {
        // Simple notification (could be enhanced with a toast component)
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 12px 20px;
            background: ${type === 'success' ? 'var(--success-color)' : type === 'error' ? 'var(--error-color)' : 'var(--primary-color)'};
            color: white;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            z-index: 10000;
            animation: fadeIn 0.3s ease-in;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'fadeOut 0.3s ease-out';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    close() {
        store.setState('ui.settingsOpen', false);
        this.remove();
    }
}

// Define custom element
customElements.define('settings-modal', SettingsModal);

export { SettingsModal };
