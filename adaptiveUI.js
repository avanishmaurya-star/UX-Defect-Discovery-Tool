// Adaptive UI Module - Responds to confusion detection
class AdaptiveUI {
    constructor() {
        this.activeTooltips = new Map();
        this.helpChatbotVisible = false;
        this.sustainedConfusionTimer = null;
        this.confusionStartTime = null;
    }

    handleConfusion(event) {
        const zone = event.zone;
        const element = event.element;

        if (!element) return;

        // Visual highlight
        this.highlightElement(element);

        // Show contextual tooltip
        this.showTooltip(element, zone);

        // Auto-expand collapsed sections
        this.expandRelevantSections(zone);

        // Track sustained confusion for chatbot
        this.trackSustainedConfusion();
    }

    handleConfusionCleared(zone) {
        const element = zone.element;
        
        // Remove highlight
        this.removeHighlight(element);

        // Remove tooltip
        this.removeTooltip(element);

        // Clear sustained confusion timer
        this.clearSustainedConfusionTimer();
    }

    highlightElement(element) {
        element.classList.add('confusion-highlight');
    }

    removeHighlight(element) {
        element.classList.remove('confusion-highlight');
    }

    showTooltip(element, zone) {
        // Remove existing tooltip for this element
        this.removeTooltip(element);

        // Get tooltip message based on zone
        const message = this.getTooltipMessage(zone);

        // Create tooltip
        const tooltip = document.createElement('div');
        tooltip.className = 'tooltip';
        tooltip.textContent = message;
        tooltip.id = `tooltip-${zone}`;

        // Position tooltip
        const rect = element.getBoundingClientRect();
        tooltip.style.left = `${rect.left + rect.width / 2}px`;
        tooltip.style.top = `${rect.top - 10}px`;
        tooltip.style.transform = 'translate(-50%, -100%)';

        // Add to container
        const container = document.getElementById('tooltipContainer') || document.body;
        container.appendChild(tooltip);

        // Store reference
        this.activeTooltips.set(zone, tooltip);

        // Auto-remove after 5 seconds if confusion persists
        setTimeout(() => {
            if (this.activeTooltips.has(zone)) {
                // Keep it if confusion is still active
            }
        }, 5000);
    }

    removeTooltip(element) {
        const zone = element.getAttribute('data-zone');
        if (zone && this.activeTooltips.has(zone)) {
            const tooltip = this.activeTooltips.get(zone);
            tooltip.remove();
            this.activeTooltips.delete(zone);
        }
    }

    getTooltipMessage(zone) {
        const messages = {
            'total': 'This is your total including tax. Click for breakdown.',
            'tax': 'This is the tax amount (8%). It\'s included in your total.',
            'fee-breakdown': 'Here\'s a detailed breakdown of all charges.',
            'terms': 'By checking this, you agree to our terms and conditions.',
            'submit': 'Click here to complete your purchase securely.',
            'card-number': 'Enter your 16-digit card number here.',
            'expiry': 'Enter your card\'s expiration date (MM/YY).',
            'cvv': 'Enter the 3-digit security code on the back of your card.',
            'name': 'Enter the name exactly as it appears on your card.'
        };

        return messages[zone] || 'Need help with this section?';
    }

    expandRelevantSections(zone) {
        // Auto-expand fee breakdown if user is confused about total/tax
        if (zone === 'total' || zone === 'tax' || zone === 'fee-breakdown') {
            const feeBreakdown = document.getElementById('feeBreakdown');
            if (feeBreakdown && feeBreakdown.classList.contains('collapsed')) {
                feeBreakdown.classList.remove('collapsed');
                feeBreakdown.classList.add('expanded');
                const expandBtn = document.getElementById('expandFees');
                if (expandBtn) {
                    expandBtn.textContent = 'Hide Fee Breakdown';
                }
            }
        }
    }

    trackSustainedConfusion() {
        // If this is the first confusion event, start timer
        if (!this.confusionStartTime) {
            this.confusionStartTime = Date.now();
        }

        // Check if confusion has been sustained for 15 seconds
        if (this.confusionStartTime) {
            const elapsed = Date.now() - this.confusionStartTime;
            
            if (elapsed >= 15000 && !this.helpChatbotVisible) {
                this.showHelpChatbot();
            }
        }
    }

    clearSustainedConfusionTimer() {
        this.confusionStartTime = null;
        if (this.sustainedConfusionTimer) {
            clearTimeout(this.sustainedConfusionTimer);
            this.sustainedConfusionTimer = null;
        }
    }

    showHelpChatbot() {
        const chatbot = document.getElementById('helpChatbot');
        if (chatbot) {
            chatbot.classList.remove('hidden');
            this.helpChatbotVisible = true;
        }
    }

    hideHelpChatbot() {
        const chatbot = document.getElementById('helpChatbot');
        if (chatbot) {
            chatbot.classList.add('hidden');
            this.helpChatbotVisible = false;
        }
    }

    // Handle chatbot interactions
    setupChatbot() {
        const closeBtn = document.getElementById('closeChatbot');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                this.hideHelpChatbot();
            });
        }

        const chatOptions = document.querySelectorAll('.chat-option');
        chatOptions.forEach(option => {
            option.addEventListener('click', (e) => {
                const text = e.target.textContent;
                this.handleChatOption(text);
            });
        });
    }

    handleChatOption(option) {
        // Handle different chat options
        if (option.includes('total')) {
            const feeBreakdown = document.getElementById('feeBreakdown');
            if (feeBreakdown) {
                feeBreakdown.classList.remove('collapsed');
                feeBreakdown.classList.add('expanded');
            }
            this.showTooltip(document.querySelector('[data-zone="total"]'), 'total');
        } else if (option.includes('payment')) {
            // Could show payment help
            alert('Payment help: Make sure your card details are correct and you have sufficient funds.');
        } else if (option.includes('human')) {
            alert('A human agent will be with you shortly. Please wait...');
        }
    }

    // Setup fee breakdown toggle
    setupFeeBreakdown() {
        const expandBtn = document.getElementById('expandFees');
        if (expandBtn) {
            expandBtn.addEventListener('click', () => {
                const breakdown = document.getElementById('feeBreakdown');
                if (breakdown) {
                    if (breakdown.classList.contains('collapsed')) {
                        breakdown.classList.remove('collapsed');
                        breakdown.classList.add('expanded');
                        expandBtn.textContent = 'Hide Fee Breakdown';
                    } else {
                        breakdown.classList.remove('expanded');
                        breakdown.classList.add('collapsed');
                        expandBtn.textContent = 'Show Fee Breakdown';
                    }
                }
            });
        }
    }
}

// Export for use in other files
const adaptiveUI = new AdaptiveUI();

