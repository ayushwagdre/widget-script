(function() {
  'use strict';

  // Default configuration
  const defaultConfig = {
    // Branding
    brandName: 'PaySplit',
    brandLogo: null,

    // Colors
    primaryColor: '#40B5A6',
    secondaryColor: '#6366F1',
    accentColor: '#10B981',
    textColor: '#1F2937',
    bgColor: '#FFFFFF',

    // Content
    title: 'Pay your total in 3',
    subtitle: 'Select PaySplit at checkout',
    installmentCount: 3,
    currency: '$',
    amount: null,

    // Features
    features: [
      { icon: '%', text: 'Always interest free' },
      { icon: '🚫', text: 'No hidden charges' },
      { icon: '✓', text: 'Sign-up in seconds' },
      { icon: '🛡️', text: 'Buyer protections' }
    ],

    // Social proof
    rating: 4.3,
    userCount: '1 Million + Shoppers',
    securityText: 'Payments Secured',

    // Behavior
    autoShow: false,
    showCloseButton: true,
    overlayClose: true,

    // Callbacks
    onOpen: null,
    onClose: null,
    onPaymentSelect: null
  };

  // Widget class
  class BNPLWidget {
    constructor(element, config = {}) {
      this.element = element;
      this.config = { ...defaultConfig, ...config };
      this.isOpen = false;
      this.overlay = null;
      this.modal = null;

      this.init();
    }

    init() {
      this.parseDataAttributes();
      this.createTrigger();
      this.bindEvents();

      if (this.config.autoShow) {
        setTimeout(() => this.show(), 1000);
      }
    }

    parseDataAttributes() {
      const data = this.element.dataset;

      // Parse data attributes and merge with config
      Object.keys(data).forEach(key => {
        const camelKey = key.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
        let value = data[key];

        // Convert specific types
        if (key === 'amount' && value) {
          value = parseFloat(value);
        } else if (key === 'installment-count' && value) {
          value = parseInt(value);
        } else if (key === 'auto-show' || key === 'show-close-button' || key === 'overlay-close') {
          value = value === 'true';
        } else if (key === 'features' && value) {
          try {
            value = JSON.parse(value);
          } catch (e) {
            console.warn('Invalid features JSON:', value);
          }
        }

        this.config[camelKey] = value;
      });
    }

    createTrigger() {
      // Replace placeholder with trigger button
      this.element.innerHTML = `
        <button class="bnpl-trigger" style="
          background: ${this.config.primaryColor};
          color: white;
          border: none;
          padding: 12px 24px;
          border-radius: 8px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: all 0.2s ease;
        ">
          <span>💳</span>
          Pay in ${this.config.installmentCount} installments
        </button>
      `;

      // Add hover effects
      const trigger = this.element.querySelector('.bnpl-trigger');
      trigger.addEventListener('mouseenter', () => {
        trigger.style.transform = 'translateY(-2px)';
        trigger.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
      });

      trigger.addEventListener('mouseleave', () => {
        trigger.style.transform = 'translateY(0)';
        trigger.style.boxShadow = 'none';
      });
    }

    bindEvents() {
      this.element.addEventListener('click', (e) => {
        if (e.target.closest('.bnpl-trigger')) {
          this.show();
        }
      });
    }

    show() {
      if (this.isOpen) return;

      this.createModal();
      this.isOpen = true;

      if (this.config.onOpen) {
        this.config.onOpen();
      }
    }

    hide() {
      if (!this.isOpen) return;

      if (this.overlay) {
        this.overlay.remove();
        this.overlay = null;
        this.modal = null;
      }

      this.isOpen = false;

      if (this.config.onClose) {
        this.config.onClose();
      }
    }

    createModal() {
      // Create overlay
      this.overlay = document.createElement('div');
      this.overlay.className = 'bnpl-overlay';
      this.overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.5);
        z-index: 10000;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        box-sizing: border-box;
        opacity: 0;
        transition: opacity 0.3s ease;
      `;

      // Create modal
      this.modal = document.createElement('div');
      this.modal.className = 'bnpl-modal';
      this.modal.innerHTML = this.getModalHTML();
      this.modal.style.cssText = `
        background: ${this.config.bgColor};
        border-radius: 16px;
        max-width: 400px;
        width: 100%;
        max-height: 90vh;
        overflow-y: auto;
        position: relative;
        transform: scale(0.9) translateY(20px);
        transition: all 0.3s ease;
        box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
      `;

      this.overlay.appendChild(this.modal);
      document.body.appendChild(this.overlay);

      // Animate in
      requestAnimationFrame(() => {
        this.overlay.style.opacity = '1';
        this.modal.style.transform = 'scale(1) translateY(0)';
      });

      // Bind modal events
      this.bindModalEvents();
    }

    getModalHTML() {
      const installmentAmount = this.config.amount ?
        (this.config.amount / this.config.installmentCount).toFixed(2) : 'XX.XX';

      return `
        <div class="bnpl-modal-content" style="padding: 24px; text-align: center;">
          ${this.config.showCloseButton ? `
            <button class="bnpl-close" style="
              position: absolute;
              top: 16px;
              right: 16px;
              background: #F3F4F6;
              border: none;
              width: 32px;
              height: 32px;
              border-radius: 50%;
              cursor: pointer;
              display: flex;
              align-items: center;
              justify-content: center;
              color: #6B7280;
              font-size: 18px;
            ">×</button>
          ` : ''}

          <!-- Brand Header -->
          <div style="margin-bottom: 24px;">
            ${this.config.brandLogo ?
              `<img src="${this.config.brandLogo}" alt="${this.config.brandName}" style="height: 40px; margin-bottom: 16px;">` :
              `<div style="font-size: 24px; font-weight: bold; color: ${this.config.primaryColor}; margin-bottom: 8px;">💳 ${this.config.brandName}</div>`
            }
            <div style="font-size: 14px; color: ${this.config.textColor}; opacity: 0.7;">${this.config.subtitle}</div>
          </div>

          <!-- Main Title -->
          <h2 style="
            font-size: 28px;
            font-weight: bold;
            color: ${this.config.textColor};
            margin: 0 0 32px 0;
            line-height: 1.2;
          ">${this.config.title}</h2>

          <!-- Payment Schedule -->
          <div style="display: flex; justify-content: space-between; margin-bottom: 32px; gap: 16px;">
            ${Array.from({ length: this.config.installmentCount }, (_, i) => `
              <div style="flex: 1; text-align: center;">
                <div style="
                  width: 80px;
                  height: 80px;
                  border-radius: 50%;
                  background: ${i === 0 ? this.config.primaryColor : `conic-gradient(${this.config.primaryColor} 0deg, ${this.config.secondaryColor} 120deg, ${this.config.accentColor} 240deg)`};
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  margin: 0 auto 12px auto;
                  position: relative;
                ">
                  <div style="
                    width: 60px;
                    height: 60px;
                    background: white;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 18px;
                    font-weight: bold;
                    color: ${this.config.textColor};
                  ">
                    1/${this.config.installmentCount}
                  </div>
                  ${i === 0 ? `<div style="
                    position: absolute;
                    top: -8px;
                    right: -8px;
                    width: 24px;
                    height: 24px;
                    background: ${this.config.accentColor};
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    font-size: 12px;
                  ">●</div>` : ''}
                </div>
                <div style="font-weight: 600; color: ${this.config.textColor}; margin-bottom: 4px;">
                  ${this.getOrdinal(i + 1)} Month
                </div>
                ${i === 0 ? `<div style="color: ${this.config.accentColor}; font-size: 14px; font-weight: 600;">Pay Now</div>` : ''}
              </div>
            `).join('')}
          </div>

          <!-- Amount Display -->
          ${this.config.amount ? `
            <div style="
              background: linear-gradient(135deg, ${this.config.primaryColor}15, ${this.config.secondaryColor}15);
              padding: 16px;
              border-radius: 12px;
              margin-bottom: 24px;
            ">
              <div style="font-size: 14px; color: ${this.config.textColor}; opacity: 0.7; margin-bottom: 4px;">
                Each installment
              </div>
              <div style="font-size: 32px; font-weight: bold; color: ${this.config.textColor};">
                ${this.config.currency}${installmentAmount}
              </div>
            </div>
          ` : ''}

          <!-- Features Grid -->
          <div style="
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 16px;
            margin-bottom: 24px;
          ">
            ${this.config.features.map(feature => `
              <div style="
                display: flex;
                align-items: center;
                gap: 8px;
                font-size: 14px;
                color: ${this.config.textColor};
              ">
                <span style="font-size: 16px;">${feature.icon}</span>
                <span>${feature.text}</span>
              </div>
            `).join('')}
          </div>

          <!-- Hero Image -->
          <div style="
            width: 120px;
            height: 120px;
            background: linear-gradient(135deg, ${this.config.primaryColor}20, ${this.config.secondaryColor}20);
            border-radius: 50%;
            margin: 24px auto;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 48px;
          ">👤</div>

          <!-- Social Proof -->
          <div style="
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-top: 24px;
            padding-top: 20px;
            border-top: 1px solid #E5E7EB;
            font-size: 14px;
            color: ${this.config.textColor};
          ">
            <div style="display: flex; align-items: center; gap: 4px;">
              <div style="color: #F59E0B;">★★★★☆</div>
              <span style="opacity: 0.7;">${this.config.rating}</span>
            </div>
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="opacity: 0.7;">${this.config.userCount}</span>
            </div>
          </div>

          <div style="text-align: center; margin-top: 8px; font-size: 12px; color: ${this.config.textColor}; opacity: 0.6;">
            🔒 ${this.config.securityText}
          </div>
        </div>
      `;
    }

    bindModalEvents() {
      // Close button
      const closeBtn = this.modal.querySelector('.bnpl-close');
      if (closeBtn) {
        closeBtn.addEventListener('click', () => this.hide());
      }

      // Overlay close
      if (this.config.overlayClose) {
        this.overlay.addEventListener('click', (e) => {
          if (e.target === this.overlay) {
            this.hide();
          }
        });
      }

      // Escape key
      const escapeHandler = (e) => {
        if (e.key === 'Escape') {
          this.hide();
          document.removeEventListener('keydown', escapeHandler);
        }
      };
      document.addEventListener('keydown', escapeHandler);
    }

    getOrdinal(n) {
      const ordinals = ['1st', '2nd', '3rd'];
      return ordinals[n - 1] || `${n}th`;
    }

    // Public methods
    setAmount(amount) {
      this.config.amount = amount;
      if (this.isOpen) {
        this.hide();
        setTimeout(() => this.show(), 100);
      }
    }

    updateConfig(newConfig) {
      this.config = { ...this.config, ...newConfig };
      this.createTrigger();
    }
  }

  // Auto-initialize widgets
  function initWidgets() {
    const widgets = document.querySelectorAll('.bnpl-widget');
    widgets.forEach(element => {
      if (!element._bnplWidget) {
        element._bnplWidget = new BNPLWidget(element);
      }
    });
  }

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWidgets);
  } else {
    initWidgets();
  }

  // Global API
  window.BNPLWidget = BNPLWidget;
  window.initBNPLWidgets = initWidgets;

})();