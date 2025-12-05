/**
 * Service Status Web Component
 * Displays the status of a service (enabled/disabled)
 */

class ServiceStatus extends HTMLElement {
    connectedCallback() {
        const name = this.getAttribute('name') || 'Unknown Service';
        const enabled = this.getAttribute('enabled') === 'true';
        const details = this.getAttribute('details') || '';

        this.innerHTML = `
            <div class="service-status">
                <div class="service-status-name">
                    ${name}
                    ${details ? `<span style="font-size: 12px; color: var(--text-muted); font-weight: normal;"> (${details})</span>` : ''}
                </div>
                <span class="service-status-badge ${enabled ? 'enabled' : 'disabled'}">
                    ${enabled ? '✓ Enabled' : '✗ Disabled'}
                </span>
            </div>
        `;
    }
}

// Define custom element
customElements.define('service-status', ServiceStatus);

export { ServiceStatus };
