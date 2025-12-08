/**
 * Generation Controls Component
 * UI for configuring image generation settings (Model, Aspect Ratio, etc.)
 */

import { IMAGE_GEN_DEFAULTS } from '../../config.js';

class GenerationControls extends HTMLElement {
    constructor() {
        super();
        this.settings = { ...IMAGE_GEN_DEFAULTS.DEFAULT_SETTINGS };
    }

    connectedCallback() {
        this.render();
        this.attachEventListeners();
        this.updateUI();
    }

    getValues() {
        return { ...this.settings };
    }

    render() {
        this.innerHTML = `
            <div class="gen-controls-container">
                <div class="control-group">
                    <label>Model</label>
                    <select id="modelSelect">
                        ${IMAGE_GEN_DEFAULTS.MODELS.map(m => `
                            <option value="${m.id}" ${m.id === this.settings.model ? 'selected' : ''}>
                                ${m.name}
                            </option>
                        `).join('')}
                    </select>
                </div>

                <div class="control-group">
                    <label>Aspect Ratio</label>
                    <div class="aspect-ratio-grid">
                        ${IMAGE_GEN_DEFAULTS.ASPECT_RATIOS.map(ar => `
                            <button class="aspect-btn ${ar.id === this.settings.aspect_ratio ? 'active' : ''}"
                                    data-id="${ar.id}"
                                    title="${ar.label}">
                                <div class="aspect-icon aspect-${ar.id}"></div>
                                <span>${ar.label.split(' ')[0]}</span>
                            </button>
                        `).join('')}
                    </div>
                </div>

                <div class="control-group generation-mode-controls">
                    <div class="checkbox-control">
                        <input type="checkbox" id="enhancementToggle" ${this.settings.enableEnhancement ? 'checked' : ''}>
                        <label for="enhancementToggle">
                            Enable Prompt Enhancement (RAG + LLM)
                        </label>
                    </div>

                    <div class="checkbox-control">
                        <input type="checkbox" id="imageToImageToggle" ${this.settings.useImageToImage ? 'checked' : ''}>
                        <label for="imageToImageToggle">
                            Use Image-to-Image Mode (when reference attached)
                        </label>
                    </div>

                    <div class="help-text">
                        <strong>Enhancement:</strong> Uses RAG knowledge + Grok to improve your prompt<br>
                        <strong>Image-to-Image:</strong> Sends reference to model vs analyzing it in text
                    </div>
                </div>

                <div class="control-group advanced-toggle">
                    <button id="toggleAdvanced" type="button">Advanced Settings ▼</button>
                </div>

                <div class="advanced-settings" style="display: none;">
                    <div class="control-row">
                        <label>Safety Tolerance (1-5)</label>
                        <input type="range" id="safetyInput" min="1" max="5" step="1" value="${this.settings.safety_tolerance}">
                        <span id="safetyValue">${this.settings.safety_tolerance}</span>
                    </div>
                    
                    <div class="control-row">
                        <label>Seed (Optional)</label>
                        <input type="number" id="seedInput" placeholder="Random" value="${this.settings.seed || ''}">
                    </div>
                </div>
            </div>
        `;

        this.addStyles();
    }

    addStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .gen-controls-container {
                background: var(--background-light);
                border: 1px solid var(--border-color);
                border-radius: 12px;
                padding: 16px;
                margin-bottom: 12px;
                animation: slideDown 0.3s ease-out;
            }

            .control-group {
                margin-bottom: 12px;
            }

            .control-group label {
                display: block;
                font-size: 12px;
                font-weight: 600;
                color: var(--text-muted);
                margin-bottom: 6px;
                text-transform: uppercase;
            }

            select {
                width: 100%;
                padding: 8px;
                border: 1px solid var(--border-color);
                border-radius: 6px;
                background: var(--white);
                font-size: 14px;
            }

            .aspect-ratio-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(80px, 1fr));
                gap: 8px;
            }

            .aspect-btn {
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: 4px;
                padding: 8px;
                background: var(--white);
                border: 1px solid var(--border-color);
                border-radius: 6px;
                cursor: pointer;
                transition: all 0.2s;
            }

            .aspect-btn:hover {
                border-color: var(--primary-color);
                background: #f0f4ff;
            }

            .aspect-btn.active {
                border-color: var(--primary-color);
                background: #e0e7ff;
                color: var(--primary-color);
            }

            .aspect-btn span {
                font-size: 10px;
            }

            /* Icons representing aspect ratios */
            .aspect-icon {
                border: 2px solid currentColor;
                border-radius: 2px;
            }
            .aspect-square_hd { width: 16px; height: 16px; }
            .aspect-portrait_16_9 { width: 10px; height: 18px; }
            .aspect-landscape_16_9 { width: 18px; height: 10px; }
            .aspect-portrait_4_3 { width: 12px; height: 16px; }
            .aspect-landscape_4_3 { width: 16px; height: 12px; }

            .generation-mode-controls {
                background: var(--surface, #f8f9fa);
                border-radius: 8px;
                padding: 12px;
            }

            .checkbox-control {
                display: flex;
                align-items: center;
                margin-bottom: 8px;
            }

            .checkbox-control input[type="checkbox"] {
                width: 18px;
                height: 18px;
                cursor: pointer;
                margin-right: 8px;
                margin-top: 0;
            }

            .checkbox-control label {
                margin: 0 !important;
                cursor: pointer;
                font-size: 14px !important;
                font-weight: 500 !important;
                text-transform: none !important;
                color: var(--text-primary) !important;
                user-select: none;
            }

            .checkbox-control:hover {
                opacity: 0.8;
            }

            .help-text {
                font-size: 12px;
                color: var(--text-secondary, #6c757d);
                margin-top: 8px;
                line-height: 1.4;
                padding-top: 8px;
                border-top: 1px solid var(--border-color);
            }

            .advanced-toggle button {
                background: none;
                border: none;
                color: var(--primary-color);
                font-size: 12px;
                cursor: pointer;
                padding: 0;
            }

            .control-row {
                display: flex;
                align-items: center;
                gap: 12px;
                margin-bottom: 8px;
            }

            .control-row label {
                margin: 0;
                width: 120px;
            }

            .control-row input[type="range"] {
                flex: 1;
            }

            .control-row input[type="number"] {
                width: 100px;
                padding: 4px 8px;
                border: 1px solid var(--border-color);
                border-radius: 4px;
            }

            @keyframes slideDown {
                from { opacity: 0; transform: translateY(-10px); }
                to { opacity: 1; transform: translateY(0); }
            }
        `;
        this.appendChild(style);
    }

    attachEventListeners() {
        // Model Select
        this.querySelector('#modelSelect').addEventListener('change', (e) => {
            this.settings.model = e.target.value;
            this.dispatchEvent(new CustomEvent('settings-changed', { detail: this.settings }));
        });

        // Aspect Ratio Buttons
        this.querySelectorAll('.aspect-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                // Update active state
                this.querySelectorAll('.aspect-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                // Update setting
                this.settings.aspect_ratio = btn.dataset.id;
                this.dispatchEvent(new CustomEvent('settings-changed', { detail: this.settings }));
            });
        });

        // Advanced Toggle
        const advancedBtn = this.querySelector('#toggleAdvanced');
        const advancedPanel = this.querySelector('.advanced-settings');
        advancedBtn.addEventListener('click', () => {
            const isHidden = advancedPanel.style.display === 'none';
            advancedPanel.style.display = isHidden ? 'block' : 'none';
            advancedBtn.textContent = isHidden ? 'Advanced Settings ▲' : 'Advanced Settings ▼';
        });

        // Safety Slider
        const safetyInput = this.querySelector('#safetyInput');
        const safetyValue = this.querySelector('#safetyValue');
        safetyInput.addEventListener('input', (e) => {
            this.settings.safety_tolerance = e.target.value;
            safetyValue.textContent = e.target.value;
        });

        // Seed Input
        this.querySelector('#seedInput').addEventListener('change', (e) => {
            this.settings.seed = e.target.value ? parseInt(e.target.value) : null;
        });

        // Enhancement Toggle
        this.querySelector('#enhancementToggle').addEventListener('change', (e) => {
            this.settings.enableEnhancement = e.target.checked;
            console.log(`[GenerationControls] Enhancement ${e.target.checked ? 'enabled' : 'disabled'}`);
            this.dispatchEvent(new CustomEvent('settings-changed', {
                detail: this.settings,
                bubbles: true,
                composed: true
            }));
        });

        // Image-to-Image Toggle
        this.querySelector('#imageToImageToggle').addEventListener('change', (e) => {
            this.settings.useImageToImage = e.target.checked;
            console.log(`[GenerationControls] Image-to-Image mode ${e.target.checked ? 'enabled' : 'disabled'}`);
            this.dispatchEvent(new CustomEvent('settings-changed', {
                detail: this.settings,
                bubbles: true,
                composed: true
            }));
        });
    }
}

customElements.define('generation-controls', GenerationControls);
export { GenerationControls };
