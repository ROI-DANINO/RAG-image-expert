/**
 * API Key Input Web Component
 * Reusable component for API key input with test connection
 */

import { apiKeyManager } from '../../state/api-keys.js';
import { API_PROVIDERS } from '../../config.js';

class APIKeyInput extends HTMLElement {
    constructor() {
        super();
        this.providerName = '';
        this.label = '';
        this.required = false;
        this.currentStatus = 'not-set';
    }

    async connectedCallback() {
        this.providerName = this.getAttribute('name') || '';
        this.label = this.getAttribute('label') || this.providerName;
        this.required = this.getAttribute('required') === 'true';

        this.render();
        this.attachEventListeners();
        await this.loadCurrentKey();
    }

    render() {
        this.innerHTML = `
            <div class="api-key-input">
                <label>
                    ${this.label}
                    ${this.required ? '<span style="color: var(--error-color);">*</span>' : ''}
                </label>
                <div class="input-group">
                    <input
                        type="password"
                        name="${this.providerName}"
                        placeholder="Enter API key..."
                        class="key-input"
                    >
                    <button class="show-hide" title="Show/hide key">👁️</button>
                    <button class="test-btn" title="Test connection">Test</button>
                </div>
                <span class="status-indicator">${this.getStatusText()}</span>
            </div>
        `;
    }

    attachEventListeners() {
        const input = this.querySelector('.key-input');
        const showHideBtn = this.querySelector('.show-hide');
        const testBtn = this.querySelector('.test-btn');

        // Show/hide password
        showHideBtn?.addEventListener('click', () => {
            if (input) {
                const isPassword = input.type === 'password';
                input.type = isPassword ? 'text' : 'password';
                showHideBtn.textContent = isPassword ? '🙈' : '👁️';
            }
        });

        // Save key on input change (debounced)
        let saveTimeout;
        input?.addEventListener('input', (e) => {
            clearTimeout(saveTimeout);
            saveTimeout = setTimeout(() => {
                const key = e.target.value.trim();
                if (key) {
                    apiKeyManager.saveKey(this.providerName, key);
                    this.updateStatus('unknown', null);
                } else {
                    apiKeyManager.clearKey(this.providerName);
                    this.updateStatus('not-set', null);
                }
            }, 500);
        });

        // Test connection
        testBtn?.addEventListener('click', () => this.testConnection());

        // Test on Enter key
        input?.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                this.testConnection();
            }
        });
    }

    async loadCurrentKey() {
        const input = this.querySelector('.key-input');
        if (!input) return;

        // First, check localStorage
        const localKey = apiKeyManager.getKey(this.providerName);
        if (localKey) {
            input.value = localKey;
            this.currentStatus = 'unknown';
            this.updateStatusDisplay();
            return;
        }

        // If no localStorage key, check if there's a .env key
        try {
            const response = await fetch('/api-keys/env');
            if (response.ok) {
                const envKeys = await response.json();
                const maskedKey = envKeys[this.providerName];

                if (maskedKey) {
                    // Show masked .env key as placeholder
                    input.placeholder = `From .env: ${maskedKey}`;
                    input.title = 'API key is configured in .env file. You can override it here.';
                    this.currentStatus = 'env-configured';
                    this.updateStatusDisplay();
                    return;
                }
            }
        } catch (error) {
            console.error('Failed to load .env keys:', error);
        }

        // No key found anywhere
        this.currentStatus = 'not-set';
        this.updateStatusDisplay();
    }

    async testConnection() {
        const input = this.querySelector('.key-input');
        const testBtn = this.querySelector('.test-btn');

        if (!input) return;

        const key = input.value.trim();

        // If no key in input, check if we should test .env key
        if (!key && this.currentStatus === 'env-configured') {
            // Test using server-side .env key
            if (testBtn) {
                testBtn.disabled = true;
                testBtn.textContent = '...';
            }
            this.updateStatus('testing', null);

            try {
                const result = await apiKeyManager.testConnection(this.providerName, null);

                if (result.valid) {
                    this.updateStatus('connected', null);
                } else {
                    this.updateStatus('error', result.error);
                }
            } catch (error) {
                this.updateStatus('error', error.message);
            } finally {
                if (testBtn) {
                    testBtn.disabled = false;
                    testBtn.textContent = 'Test';
                }
            }
            return;
        }

        if (!key) {
            this.updateStatus('error', 'No API key provided');
            return;
        }

        // Update UI to show testing
        if (testBtn) {
            testBtn.disabled = true;
            testBtn.textContent = '...';
        }
        this.updateStatus('testing', null);

        try {
            const result = await apiKeyManager.testConnection(this.providerName, key);

            if (result.valid) {
                this.updateStatus('connected', null);
            } else {
                this.updateStatus('error', result.error);
            }
        } catch (error) {
            this.updateStatus('error', error.message);
        } finally {
            if (testBtn) {
                testBtn.disabled = false;
                testBtn.textContent = 'Test';
            }
        }
    }

    updateStatus(status, error = null) {
        this.currentStatus = status;
        this.currentError = error;
        this.updateStatusDisplay();
    }

    updateStatusDisplay() {
        const statusEl = this.querySelector('.status-indicator');
        if (!statusEl) return;

        statusEl.textContent = this.getStatusText();
        statusEl.className = 'status-indicator';

        if (this.currentStatus === 'connected') {
            statusEl.classList.add('connected');
        } else if (this.currentStatus === 'error') {
            statusEl.classList.add('error');
        }
    }

    getStatusText() {
        switch (this.currentStatus) {
            case 'not-set':
                return '⚪ Not set';
            case 'env-configured':
                return '🟡 Configured in .env';
            case 'unknown':
                return '⚪ Not tested';
            case 'testing':
                return '🔄 Testing...';
            case 'connected':
                return '🟢 Connected';
            case 'error':
                return `🔴 Error${this.currentError ? ': ' + this.currentError : ''}`;
            default:
                return '⚪ Unknown';
        }
    }

    // Public method to refresh from external calls
    refresh() {
        this.loadCurrentKey();
    }
}

// Define custom element
customElements.define('api-key-input', APIKeyInput);

export { APIKeyInput };
