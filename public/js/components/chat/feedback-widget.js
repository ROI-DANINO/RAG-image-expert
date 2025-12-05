/**
 * Feedback Widget Component
 * Handles thumbs up/down, ratings, and detailed feedback
 */

import { apiService } from '../../services/api.js';

class FeedbackWidget extends HTMLElement {
    constructor() {
        super();
        this.feedbackId = null;
        this.state = {
            thumbs: null,
            rating: null,
            notes: '',
            resultImage: null
        };
    }

    connectedCallback() {
        this.feedbackId = this.getAttribute('feedback-id');
        this.sessionId = this.getAttribute('session-id');
        this.render();
        this.attachEventListeners();
    }

    render() {
        this.innerHTML = `
            <div class="feedback-container" id="${this.feedbackId}">
                <div class="feedback-buttons">
                    <button class="feedback-btn thumbs-up" aria-label="Good response">👍</button>
                    <button class="feedback-btn thumbs-down" aria-label="Bad response">👎</button>
                </div>
                <div class="star-rating">
                    ${[1,2,3,4,5,6,7].map(i => `<span class="star" data-rating="${i}">★</span>`).join('')}
                </div>
                <button class="feedback-expand">Add details</button>
            </div>
            
            <div class="feedback-details" style="display: none;">
                <textarea placeholder="What should be fixed? (optional)" rows="3"></textarea>
                <input type="file" accept="image/*" style="display:none;">
                <button class="add-image-btn" style="align-self: flex-start; background: #764ba2;">📷 Add result image</button>
                
                <div class="feedback-image-preview" style="display:none; margin: 8px 0;">
                    <img style="max-width: 200px; border-radius: 8px;">
                    <button class="remove-image-btn" style="background: #ef4444; margin-left: 8px;">Remove</button>
                </div>
                
                <button class="submit-btn">Submit Feedback</button>
            </div>
        `;
        
        this.updateUI();
    }

    attachEventListeners() {
        // Thumbs
        this.querySelector('.thumbs-up').addEventListener('click', () => this.toggleThumb('up'));
        this.querySelector('.thumbs-down').addEventListener('click', () => this.toggleThumb('down'));

        // Stars
        this.querySelectorAll('.star').forEach(star => {
            star.addEventListener('click', (e) => {
                const rating = parseInt(e.target.dataset.rating);
                this.setRating(rating);
            });
        });

        // Expand details
        this.querySelector('.feedback-expand').addEventListener('click', () => {
            const details = this.querySelector('.feedback-details');
            details.style.display = details.style.display === 'none' ? 'flex' : 'none';
            details.classList.toggle('show'); // Keep class for CSS animations if any
        });

        // Image upload
        const fileInput = this.querySelector('input[type="file"]');
        this.querySelector('.add-image-btn').addEventListener('click', () => fileInput.click());
        
        fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) this.handleImage(file);
        });

        this.querySelector('.remove-image-btn').addEventListener('click', () => {
            this.state.resultImage = null;
            this.querySelector('.feedback-image-preview').style.display = 'none';
            fileInput.value = '';
        });

        // Submit
        this.querySelector('.submit-btn').addEventListener('click', () => this.submit());
        
        // Notes
        const textarea = this.querySelector('textarea');
        textarea.addEventListener('input', (e) => {
            this.state.notes = e.target.value;
        });

        // Paste image support in textarea
        textarea.addEventListener('paste', (e) => {
            const items = e.clipboardData?.items;
            if (!items) return;

            for (const item of items) {
                if (item.type.startsWith('image/')) {
                    e.preventDefault();
                    const file = item.getAsFile();
                    if (file) this.handleImage(file);
                    break;
                }
            }
        });
    }

    toggleThumb(direction) {
        if (this.state.thumbs === direction) {
            this.state.thumbs = null;
        } else {
            this.state.thumbs = direction;
        }
        this.updateUI();
    }

    setRating(rating) {
        this.state.rating = rating;
        this.updateUI();
    }

    updateUI() {
        // Update thumbs
        const upBtn = this.querySelector('.thumbs-up');
        const downBtn = this.querySelector('.thumbs-down');
        
        upBtn.classList.toggle('active', this.state.thumbs === 'up');
        downBtn.classList.toggle('active', this.state.thumbs === 'down');

        // Update stars
        this.querySelectorAll('.star').forEach((star, index) => {
            star.classList.toggle('active', index < (this.state.rating || 0));
        });
    }

    handleImage(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            this.state.resultImage = e.target.result;
            const img = this.querySelector('.feedback-image-preview img');
            img.src = e.target.result;
            this.querySelector('.feedback-image-preview').style.display = 'block';
        };
        reader.readAsDataURL(file);
    }

    async submit() {
        if (!this.state.thumbs && !this.state.rating && !this.state.notes) {
            alert('Please provide some feedback (thumbs, rating, or notes)');
            return;
        }

        try {
            const data = {
                feedbackId: this.feedbackId,
                sessionId: this.sessionId,
                timestamp: new Date().toISOString(),
                ...this.state
            };

            // Add context data if available in attributes
            const contextData = {
                queryText: this.getAttribute('query-text'),
                responseText: this.getAttribute('response-text'),
                ragContext: this.getAttribute('rag-context')
            };

            // Add generation metadata if available
            const generationData = {
                generationModel: this.getAttribute('generation-model'),
                generationMode: this.getAttribute('generation-mode'),
                generationSettings: this.getAttribute('generation-settings')
            };

            await apiService.submitFeedback({ ...data, ...contextData, ...generationData });

            this.innerHTML = '<span style="color: #4ade80; padding: 10px;">✓ Thanks for your feedback!</span>';
        } catch (error) {
            alert('Failed to submit feedback: ' + error.message);
        }
    }
}

customElements.define('feedback-widget', FeedbackWidget);
export { FeedbackWidget };
