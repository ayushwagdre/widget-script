(function () {
  "use strict";

  // Enhanced default configuration
  const defaultConfig = {
    // Branding
    brandName: "PaySplit Pro",
    brandLogo: null,

    // Colors
    primaryColor: "#667eea",
    secondaryColor: "#764ba2",
    accentColor: "#f093fb",
    textColor: "#1F2937",
    bgColor: "#FFFFFF",

    // Content
    title: "Pay your total in 3",
    subtitle: "Select PaySplit at checkout",
    installmentCount: 3,
    currency: "$",
    amount: null,

    // Features
    features: [
      { icon: "🔒", text: "Bank-level security" },
      { icon: "⚡", text: "Instant approval" },
      { icon: "📱", text: "Mobile optimized" },
      { icon: "🌟", text: "Premium support" },
    ],

    // Social proof
    rating: 4.8,
    userCount: "2.5M+ Happy Customers",
    securityText: "SSL Secured Payments",
    trustBadges: ["ssl", "pci", "norton"],

    // Behavior
    autoShow: false,
    showCloseButton: true,
    overlayClose: true,
    animationDuration: 400,
    showConfetti: true,
    enableParticles: true,
    soundEffects: false,

    // Advanced Features
    deviceOptimization: true,
    smartTiming: true,
    abTestVariant: "A",
    personalizedOffers: true,
    socialProof: true,
    urgencyTimer: false,
    trustBadges: true,
    riskAssessment: false,
    progressBar: true,

    // Accessibility
    highContrast: false,
    reduceMotion: false,
    screenReaderOptimized: true,
    keyboardNavigation: true,

    // Analytics
    trackInteractions: true,
    heatmapTracking: false,
    conversionOptimization: true,

    // Internationalization
    language: "en",
    rtlSupport: false,
    timezone: "auto",

    // Advanced Styling
    theme: "modern",
    glassmorphism: false,
    neumorphism: false,
    darkMode: false,
    customCSS: null,
    particleCount: 30,

    // Callbacks
    onOpen: null,
    onClose: null,
    onPaymentSelect: null,
    onInteraction: null,
    onConversion: null,
    onError: null,
  };

  // Localization
  const translations = {
    en: {
      triggerText: "Pay in {count} installments",
      triggerAriaLabel: "Open payment options",
      modalTitle: "Pay your total in {count}",
      modalSubtitle: "Select {brand} at checkout",
      payNow: "Pay Now",
      month: "Month",
      noInterest: "Always interest free",
      noHidden: "No hidden charges",
      quickSignup: "Sign-up in seconds",
      buyerProtection: "Buyer protections",
      securedBy: "Secured by",
    },
    es: {
      triggerText: "Pagar en {count} cuotas",
      triggerAriaLabel: "Abrir opciones de pago",
      modalTitle: "Paga tu total en {count}",
      modalSubtitle: "Selecciona {brand} al finalizar",
      payNow: "Pagar Ahora",
      month: "Mes",
      noInterest: "Siempre sin intereses",
      noHidden: "Sin cargos ocultos",
      quickSignup: "Registro en segundos",
      buyerProtection: "Protección al comprador",
      securedBy: "Protegido por",
    },
  };

  // Enhanced Widget class
  class BNPLWidgetPro {
    constructor(element, config = {}) {
      this.element = element;
      this.config = { ...defaultConfig, ...config };
      this.isOpen = false;
      this.overlay = null;
      this.modal = null;
      this.particles = [];
      this.analytics = {
        impressions: 0,
        clicks: 0,
        conversions: 0,
        timeSpent: 0,
        interactions: [],
        sessionId: this.generateSessionId(),
      };
      this.startTime = Date.now();
      this.deviceInfo = this.getDeviceInfo();
      this.observers = new Map();

      this.init();
    }

    init() {
      this.parseDataAttributes();
      this.applyDeviceOptimizations();
      this.setupAnalytics();
      this.createTrigger();
      this.bindEvents();
      this.preloadAssets();
      this.setupAccessibility();

      if (this.config.autoShow) {
        const delay = this.config.smartTiming
          ? this.calculateOptimalTiming()
          : 1000;
        setTimeout(() => this.show(), delay);
      }

      this.trackImpression();
    }

    // Enhanced data attribute parsing
    parseDataAttributes() {
      const data = this.element.dataset;
      Object.keys(data).forEach((key) => {
        const camelKey = key.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
        let value = data[key];

        // Enhanced type conversion
        if (key === "amount" && value) {
          value = parseFloat(value);
        } else if (
          [
            "installment-count",
            "particle-count",
            "animation-duration",
          ].includes(key) &&
          value
        ) {
          value = parseInt(value);
        } else if (
          [
            "auto-show",
            "show-close-button",
            "overlay-close",
            "show-confetti",
            "enable-particles",
            "device-optimization",
          ].includes(key)
        ) {
          value = value === "true";
        } else if (key === "features" && value) {
          try {
            value = JSON.parse(value);
          } catch (e) {
            console.warn("Invalid features JSON:", value);
          }
        }

        this.config[camelKey] = value;
      });
    }

    // Device optimization
    getDeviceInfo() {
      const ua = navigator.userAgent;
      return {
        isMobile: /Mobile|Android|iPhone|iPad/.test(ua),
        isTablet: /iPad|Android.*tablet/i.test(ua),
        isTouch: "ontouchstart" in window,
        screenWidth: window.innerWidth,
        screenHeight: window.innerHeight,
        pixelRatio: window.devicePixelRatio || 1,
        connection: navigator.connection
          ? navigator.connection.effectiveType
          : "unknown",
        battery: navigator.getBattery ? "available" : "unavailable",
      };
    }

    applyDeviceOptimizations() {
      if (!this.config.deviceOptimization) return;

      // Reduce particles on mobile/low-power devices
      if (
        this.deviceInfo.isMobile ||
        this.deviceInfo.connection === "slow-2g"
      ) {
        this.config.particleCount = Math.min(this.config.particleCount, 10);
        this.config.enableParticles = false;
        this.config.animationDuration = Math.min(
          this.config.animationDuration,
          200
        );
      }

      // Disable motion on request
      if (
        window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion)").matches
      ) {
        this.config.reduceMotion = true;
        this.config.enableParticles = false;
        this.config.showConfetti = false;
      }
    }

    // Smart timing calculation
    calculateOptimalTiming() {
      const baseDelay = 2000;
      const scrollPercentage =
        (window.scrollY / (document.body.scrollHeight - window.innerHeight)) *
        100;
      const timeOnPage = Date.now() - this.startTime;

      // Show sooner if user is engaged
      if (scrollPercentage > 25 || timeOnPage > 10000) {
        return baseDelay * 0.5;
      }

      return baseDelay;
    }

    // Enhanced trigger creation
    createTrigger() {
      const triggerText = this.getLocalizedText(
        "triggerText",
        "Pay in {count} installments"
      ).replace("{count}", this.config.installmentCount);

      const pulseKeyframes =
        this.config.enableParticles && !this.config.reduceMotion
          ? "animation: bnpl-pulse 3s infinite;"
          : "";

      this.element.innerHTML = `
        <button class="bnpl-trigger-pro" style="
          background: linear-gradient(135deg, ${
            this.config.primaryColor
          }, ${this.adjustColor(this.config.primaryColor, -20)});
          color: white;
          border: none;
          padding: 16px 32px;
          border-radius: 16px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 12px;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
          overflow: hidden;
          box-shadow: 0 8px 32px rgba(0,0,0,0.12);
          ${pulseKeyframes}
          ${this.getThemeStyles()}
        ">
          <span class="bnpl-icon-pro" style="
            font-size: 20px;
            transition: transform 0.3s ease;
            filter: drop-shadow(0 2px 4px rgba(0,0,0,0.2));
          ">💳</span>
          <span class="bnpl-text-pro">${triggerText}</span>
          ${this.createSparkleEffect()}
          ${this.createTrustIndicator()}
        </button>
      `;

      this.addEnhancedTriggerEffects();
      this.injectAdvancedKeyframes();
    }

    getThemeStyles() {
      switch (this.config.theme) {
        case "glassmorphism":
          return `
            backdrop-filter: blur(20px);
            background: rgba(255, 255, 255, 0.2);
            border: 1px solid rgba(255, 255, 255, 0.3);
          `;
        case "neumorphism":
          return `
            background: linear-gradient(145deg, ${this.lightenColor(
              this.config.primaryColor,
              10
            )}, ${this.darkenColor(this.config.primaryColor, 10)});
            box-shadow: 8px 8px 16px ${this.darkenColor(
              this.config.primaryColor,
              20
            )},
                        -8px -8px 16px ${this.lightenColor(
                          this.config.primaryColor,
                          20
                        )};
          `;
        default:
          return "";
      }
    }

    createSparkleEffect() {
      if (!this.config.enableParticles || this.config.reduceMotion) return "";

      return `
        <div class="sparkle-container" style="
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          overflow: hidden;
        ">
          ${Array.from(
            { length: 3 },
            (_, i) => `
            <div class="sparkle" style="
              position: absolute;
              width: 4px;
              height: 4px;
              background: rgba(255,255,255,0.8);
              border-radius: 50%;
              animation: sparkle-${i} 2s infinite ${i * 0.6}s;
            "></div>
          `
          ).join("")}
        </div>
      `;
    }

    createTrustIndicator() {
      if (!this.config.socialProof) return "";

      return `
        <div class="trust-indicator" style="
          position: absolute;
          top: -6px;
          right: -6px;
          background: ${this.config.accentColor};
          color: white;
          border-radius: 12px;
          padding: 2px 6px;
          font-size: 10px;
          font-weight: bold;
          box-shadow: 0 2px 8px rgba(0,0,0,0.2);
          animation: trust-bounce 2s infinite 1s;
        ">
          ✓ Trusted
        </div>
      `;
    }

    addEnhancedTriggerEffects() {
      const trigger = this.element.querySelector(".bnpl-trigger-pro");
      const icon = trigger.querySelector(".bnpl-icon-pro");

      // Enhanced hover effects
      trigger.addEventListener("mouseenter", () => {
        if (!this.config.reduceMotion) {
          trigger.style.transform = "translateY(-4px) scale(1.02)";
          trigger.style.boxShadow = "0 16px 48px rgba(0,0,0,0.2)";
          icon.style.transform = "rotate(5deg) scale(1.1)";
        }
      });

      trigger.addEventListener("mouseleave", () => {
        trigger.style.transform = "translateY(0) scale(1)";
        trigger.style.boxShadow = "0 8px 32px rgba(0,0,0,0.12)";
        icon.style.transform = "rotate(0deg) scale(1)";
      });

      // Click effect
      trigger.addEventListener("click", () => {
        if (!this.config.reduceMotion) {
          trigger.style.transform = "translateY(-2px) scale(0.98)";
          setTimeout(() => {
            trigger.style.transform = "translateY(-4px) scale(1.02)";
          }, 150);
        }

        if (this.config.showConfetti) {
          this.createConfetti();
        }
      });
    }

    // Analytics and tracking
    setupAnalytics() {
      if (!this.config.trackInteractions) return;

      // Track scroll depth
      this.setupScrollTracking();

      // Track mouse movement (heatmap)
      if (this.config.heatmapTracking) {
        this.setupHeatmapTracking();
      }

      // Performance monitoring
      this.trackPerformance();
    }

    trackImpression() {
      this.analytics.impressions++;
      this.trackEvent("impression", {
        timestamp: Date.now(),
        device: this.deviceInfo,
        variant: this.config.abTestVariant,
      });
    }

    trackInteraction(type, data = {}) {
      this.analytics.clicks++;
      this.analytics.interactions.push({
        type,
        timestamp: Date.now(),
        data,
      });

      this.trackEvent("interaction", {
        type,
        timestamp: Date.now(),
        sessionId: this.analytics.sessionId,
        ...data,
      });

      if (this.config.onInteraction) {
        this.config.onInteraction(type, data);
      }
    }

    trackEvent(eventName, data) {
      if (typeof gtag !== "undefined") {
        gtag("event", eventName, {
          event_category: "bnpl_widget",
          event_label: this.config.brandName,
          custom_parameters: data,
        });
      }

      // Send to your analytics endpoint
      if (this.config.analyticsEndpoint) {
        fetch(this.config.analyticsEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            event: eventName,
            widget_id: this.element.id || "anonymous",
            ...data,
          }),
        }).catch(() => {}); // Silent fail
      }
    }

    // Enhanced modal creation
    createModal() {
      this.createOverlay();
      this.createModalContent();
      this.animateModalIn();
      this.bindAdvancedModalEvents();
      this.startProgressTracking();

      if (this.config.enableParticles && !this.config.reduceMotion) {
        this.createParticleSystem();
      }
    }

    createOverlay() {
      this.overlay = document.createElement("div");
      this.overlay.className = "bnpl-overlay-pro";
      this.overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.6);
        backdrop-filter: blur(8px);
        z-index: 10000;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        box-sizing: border-box;
        opacity: 0;
        transition: all ${this.config.animationDuration}ms cubic-bezier(0.4, 0, 0.2, 1);
      `;
    }

    createModalContent() {
      this.modal = document.createElement("div");
      this.modal.className = "bnpl-modal-pro";
      this.modal.innerHTML = this.getEnhancedModalHTML();
      this.modal.style.cssText = `
        background: ${this.config.bgColor};
        border-radius: 24px;
        max-width: 440px;
        width: 100%;
        max-height: 90vh;
        overflow-y: auto;
        position: relative;
        transform: scale(0.8) translateY(40px);
        transition: all ${
          this.config.animationDuration
        }ms cubic-bezier(0.4, 0, 0.2, 1);
        box-shadow: 0 32px 64px rgba(0, 0, 0, 0.2);
        ${
          this.config.glassmorphism
            ? "backdrop-filter: blur(20px); background: rgba(255, 255, 255, 0.9);"
            : ""
        }
      `;

      this.overlay.appendChild(this.modal);
      document.body.appendChild(this.overlay);
    }

    getEnhancedModalHTML() {
      const installmentAmount = this.config.amount
        ? (this.config.amount / this.config.installmentCount).toFixed(2)
        : "XX.XX";

      return `
        <div class="bnpl-modal-content-pro" style="padding: 32px; text-align: center;">
          ${this.createModalHeader()}
          ${this.createPaymentSchedule(installmentAmount)}
          ${this.createAmountDisplay(installmentAmount)}
          ${this.createFeaturesGrid()}
          ${this.createTrustBadges()}
          ${this.createSocialProof()}
          ${this.createProgressBar()}
        </div>
      `;
    }

    createModalHeader() {
      const title = this.getLocalizedText(
        "modalTitle",
        this.config.title
      ).replace("{count}", this.config.installmentCount);
      const subtitle = this.getLocalizedText(
        "modalSubtitle",
        this.config.subtitle
      ).replace("{brand}", this.config.brandName);

      return `
        ${
          this.config.showCloseButton
            ? `
          <button class="bnpl-close-pro" style="
            position: absolute;
            top: 20px;
            right: 20px;
            background: rgba(0,0,0,0.1);
            border: none;
            width: 40px;
            height: 40px;
            border-radius: 50%;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #6B7280;
            font-size: 20px;
            transition: all 0.3s ease;
          " aria-label="Close">×</button>
        `
            : ""
        }

        <div class="brand-header" style="margin-bottom: 32px;">
          ${
            this.config.brandLogo
              ? `<img src="${this.config.brandLogo}" alt="${this.config.brandName}" style="height: 48px; margin-bottom: 16px;">`
              : `<div style="
              font-size: 28px;
              font-weight: bold;
              background: linear-gradient(135deg, ${this.config.primaryColor}, ${this.config.secondaryColor});
              -webkit-background-clip: text;
              -webkit-text-fill-color: transparent;
              margin-bottom: 12px;
            ">💳 ${this.config.brandName}</div>`
          }
          <div style="font-size: 16px; color: ${
            this.config.textColor
          }; opacity: 0.7;">${subtitle}</div>
        </div>

        <h2 style="
          font-size: 32px;
          font-weight: bold;
          background: linear-gradient(135deg, ${
            this.config.textColor
          }, ${this.adjustColor(this.config.textColor, 30)});
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          margin: 0 0 40px 0;
          line-height: 1.2;
        ">${title}</h2>
      `;
    }

    createPaymentSchedule(installmentAmount) {
      return `
        <div style="display: flex; justify-content: space-between; margin-bottom: 40px; gap: 16px;">
          ${Array.from(
            { length: this.config.installmentCount },
            (_, i) => `
            <div style="flex: 1; text-align: center; position: relative;">
              <div style="
                width: 90px;
                height: 90px;
                border-radius: 50%;
                background: ${this.createGradientForIndex(i)};
                display: flex;
                align-items: center;
                justify-content: center;
                margin: 0 auto 16px auto;
                position: relative;
                box-shadow: 0 8px 24px rgba(0,0,0,0.1);
                ${
                  i === 0
                    ? "animation: payment-glow 2s infinite alternate;"
                    : ""
                }
              ">
                <div style="
                  width: 70px;
                  height: 70px;
                  background: white;
                  border-radius: 50%;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  font-size: 16px;
                  font-weight: bold;
                  color: ${this.config.textColor};
                  box-shadow: inset 0 2px 8px rgba(0,0,0,0.05);
                ">
                  1/${this.config.installmentCount}
                </div>
                ${this.createPaymentIndicator(i)}
              </div>
              <div style="font-weight: 700; color: ${
                this.config.textColor
              }; margin-bottom: 8px; font-size: 16px;">
                ${this.getOrdinal(i + 1)} ${this.getLocalizedText(
              "month",
              "Month"
            )}
              </div>
              ${
                i === 0
                  ? `<div style="
                color: ${this.config.accentColor};
                font-size: 14px;
                font-weight: 600;
                background: linear-gradient(135deg, ${
                  this.config.accentColor
                }20, ${this.config.accentColor}10);
                padding: 4px 8px;
                border-radius: 8px;
                display: inline-block;
              ">${this.getLocalizedText("payNow", "Pay Now")}</div>`
                  : ""
              }
            </div>
          `
          ).join("")}
        </div>
      `;
    }

    // Utility methods
    adjustColor(color, amount) {
      const usePound = color[0] === "#";
      const col = usePound ? color.slice(1) : color;
      const num = parseInt(col, 16);
      let r = (num >> 16) + amount;
      let g = ((num >> 8) & 0x00ff) + amount;
      let b = (num & 0x0000ff) + amount;
      r = r > 255 ? 255 : r < 0 ? 0 : r;
      g = g > 255 ? 255 : g < 0 ? 0 : g;
      b = b > 255 ? 255 : b < 0 ? 0 : b;
      return (
        (usePound ? "#" : "") +
        ((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")
      );
    }

    lightenColor(color, amount) {
      return this.adjustColor(color, amount);
    }

    darkenColor(color, amount) {
      return this.adjustColor(color, -amount);
    }

    createGradientForIndex(index) {
      const colors = [
        this.config.primaryColor,
        this.config.secondaryColor,
        this.config.accentColor,
      ];
      const startColor = colors[index % colors.length];
      const endColor = colors[(index + 1) % colors.length];
      return `conic-gradient(${startColor} 0deg, ${endColor} 180deg, ${startColor} 360deg)`;
    }

    createPaymentIndicator(index) {
      if (index === 0) {
        return `<div style="
          position: absolute;
          top: -8px;
          right: -8px;
          width: 28px;
          height: 28px;
          background: linear-gradient(135deg, ${
            this.config.accentColor
          }, ${this.adjustColor(this.config.accentColor, -20)});
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 14px;
          font-weight: bold;
          box-shadow: 0 4px 12px rgba(0,0,0,0.2);
          animation: indicator-pulse 2s infinite;
        ">●</div>`;
      }
      return "";
    }

    createAmountDisplay(installmentAmount) {
      if (!this.config.amount) return "";

      return `
        <div style="
          background: linear-gradient(135deg, ${this.config.primaryColor}15, ${
        this.config.secondaryColor
      }15);
          padding: 24px;
          border-radius: 16px;
          margin-bottom: 32px;
          border: 1px solid ${this.config.primaryColor}20;
          position: relative;
          overflow: hidden;
        ">
          <div style="
            position: absolute;
            top: -50%;
            left: -50%;
            width: 200%;
            height: 200%;
            background: radial-gradient(circle, ${
              this.config.primaryColor
            }05 0%, transparent 70%);
            animation: amount-shimmer 3s infinite;
          "></div>
          <div style="position: relative; z-index: 1;">
            <div style="font-size: 16px; color: ${
              this.config.textColor
            }; opacity: 0.7; margin-bottom: 8px;">
              Each installment
            </div>
            <div style="
              font-size: 40px;
              font-weight: bold;
              background: linear-gradient(135deg, ${
                this.config.primaryColor
              }, ${this.config.secondaryColor});
              -webkit-background-clip: text;
              -webkit-text-fill-color: transparent;
              margin-bottom: 8px;
            ">
              ${this.config.currency}${installmentAmount}
            </div>
            <div style="font-size: 14px; color: ${
              this.config.textColor
            }; opacity: 0.6;">
              Total: ${this.config.currency}${this.config.amount.toFixed(2)}
            </div>
          </div>
        </div>
      `;
    }

    createFeaturesGrid() {
      return `
        <div style="
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
          margin-bottom: 32px;
        ">
          ${this.config.features
            .map(
              (feature) => `
            <div style="
              display: flex;
              align-items: center;
              gap: 12px;
              font-size: 15px;
              color: ${this.config.textColor};
              background: ${this.config.primaryColor}08;
              padding: 12px;
              border-radius: 12px;
              transition: all 0.3s ease;
            " class="feature-item">
              <span style="
                font-size: 20px;
                filter: drop-shadow(0 2px 4px rgba(0,0,0,0.1));
              ">${feature.icon}</span>
              <span style="font-weight: 500;">${feature.text}</span>
            </div>
          `
            )
            .join("")}
        </div>
      `;
    }

    createTrustBadges() {
      if (!this.config.trustBadges) return "";

      return `
        <div style="
          display: flex;
          justify-content: center;
          gap: 16px;
          margin-bottom: 24px;
          padding: 16px;
          background: ${this.config.textColor}05;
          border-radius: 12px;
        ">
          <div style="display: flex; align-items: center; gap: 4px; font-size: 12px; color: ${this.config.textColor}; opacity: 0.7;">
            🔒 SSL
          </div>
          <div style="display: flex; align-items: center; gap: 4px; font-size: 12px; color: ${this.config.textColor}; opacity: 0.7;">
            💳 PCI DSS
          </div>
          <div style="display: flex; align-items: center; gap: 4px; font-size: 12px; color: ${this.config.textColor}; opacity: 0.7;">
            🛡️ Norton
          </div>
        </div>
      `;
    }

    createSocialProof() {
      return `
        <div style="
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 32px;
          padding-top: 24px;
          border-top: 1px solid #E5E7EB;
          font-size: 14px;
          color: ${this.config.textColor};
        ">
          <div style="display: flex; align-items: center; gap: 8px;">
            <div style="color: #F59E0B; font-size: 16px;">⭐⭐⭐⭐⭐</div>
            <span style="font-weight: 600; color: ${this.config.primaryColor};">${this.config.rating}</span>
          </div>
          <div style="display: flex; align-items: center; gap: 8px;">
            <span style="opacity: 0.8; font-weight: 500;">${this.config.userCount}</span>
          </div>
        </div>

        <div style="
          text-align: center;
          margin-top: 12px;
          font-size: 12px;
          color: ${this.config.textColor};
          opacity: 0.6;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 4px;
        ">
          🔒 ${this.config.securityText}
        </div>
      `;
    }

    createProgressBar() {
      if (!this.config.progressBar) return "";

      return `
        <div style="
          position: absolute;
          bottom: 0;
          left: 0;
          width: 100%;
          height: 4px;
          background: ${this.config.primaryColor}20;
          border-radius: 0 0 24px 24px;
          overflow: hidden;
        ">
          <div style="
            width: 0%;
            height: 100%;
            background: linear-gradient(90deg, ${this.config.primaryColor}, ${this.config.accentColor});
            transition: width 0.3s ease;
            animation: progress-fill 5s infinite;
          " class="progress-fill"></div>
        </div>
      `;
    }

    // Particle system
    createParticleSystem() {
      if (!this.config.enableParticles || this.config.reduceMotion) return;

      const particleContainer = document.createElement("div");
      particleContainer.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: -1;
      `;

      for (let i = 0; i < this.config.particleCount; i++) {
        const particle = this.createParticle();
        particleContainer.appendChild(particle);
      }

      this.modal.appendChild(particleContainer);
    }

    createParticle() {
      const particle = document.createElement("div");
      const size = Math.random() * 4 + 2;
      const x = Math.random() * 100;
      const y = Math.random() * 100;
      const delay = Math.random() * 5;

      particle.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        background: ${this.config.primaryColor};
        border-radius: 50%;
        left: ${x}%;
        top: ${y}%;
        opacity: 0.6;
        animation: particle-float 6s infinite ${delay}s ease-in-out;
      `;

      return particle;
    }

    // Confetti effect
    createConfetti() {
      if (!this.config.showConfetti || this.config.reduceMotion) return;

      const colors = [
        this.config.primaryColor,
        this.config.secondaryColor,
        this.config.accentColor,
      ];
      const confettiContainer = document.createElement("div");
      confettiContainer.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 10001;
      `;

      for (let i = 0; i < 30; i++) {
        const confetti = document.createElement("div");
        const color = colors[Math.floor(Math.random() * colors.length)];
        const x = Math.random() * window.innerWidth;
        const rotation = Math.random() * 360;
        const delay = Math.random() * 3;

        confetti.style.cssText = `
          position: absolute;
          width: 6px;
          height: 6px;
          background: ${color};
          left: ${x}px;
          top: -10px;
          transform: rotate(${rotation}deg);
          animation: confetti-fall 3s linear ${delay}s forwards;
        `;

        confettiContainer.appendChild(confetti);
      }

      document.body.appendChild(confettiContainer);

      setTimeout(() => {
        confettiContainer.remove();
      }, 6000);
    }

    // Advanced keyframe injection
    injectAdvancedKeyframes() {
      if (document.getElementById("bnpl-advanced-keyframes")) return;

      const style = document.createElement("style");
      style.id = "bnpl-advanced-keyframes";
      style.textContent = `
        @keyframes bnpl-pulse {
          0%, 100% { box-shadow: 0 8px 32px rgba(0,0,0,0.12), 0 0 0 0 ${this.config.primaryColor}40; }
          50% { box-shadow: 0 8px 32px rgba(0,0,0,0.12), 0 0 0 8px transparent; }
        }

        @keyframes sparkle-0 {
          0%, 100% { opacity: 0; transform: translate(10px, 10px) scale(0); }
          50% { opacity: 1; transform: translate(15px, 8px) scale(1); }
        }

        @keyframes sparkle-1 {
          0%, 100% { opacity: 0; transform: translate(30px, 15px) scale(0); }
          50% { opacity: 1; transform: translate(25px, 12px) scale(1); }
        }

        @keyframes sparkle-2 {
          0%, 100% { opacity: 0; transform: translate(50px, 8px) scale(0); }
          50% { opacity: 1; transform: translate(45px, 15px) scale(1); }
        }

        @keyframes trust-bounce {
          0%, 100% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-2px) scale(1.05); }
        }

        @keyframes payment-glow {
          0% { box-shadow: 0 8px 24px rgba(0,0,0,0.1), 0 0 0 0 ${this.config.primaryColor}30; }
          100% { box-shadow: 0 8px 24px rgba(0,0,0,0.1), 0 0 0 8px transparent; }
        }

        @keyframes indicator-pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }

        @keyframes amount-shimmer {
          0%, 100% { transform: translateX(-100%) translateY(-100%); }
          50% { transform: translateX(0%) translateY(0%); }
        }

        @keyframes particle-float {
          0%, 100% { transform: translateY(0px) rotate(0deg); opacity: 0.6; }
          50% { transform: translateY(-20px) rotate(180deg); opacity: 1; }
        }

        @keyframes confetti-fall {
          to {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
          }
        }

        @keyframes progress-fill {
          0% { width: 0%; }
          100% { width: 100%; }
        }

        .bnpl-trigger-pro:hover .sparkle {
          animation-play-state: running !important;
        }

        .feature-item:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }

        .bnpl-close-pro:hover {
          background: rgba(0,0,0,0.2) !important;
          transform: scale(1.1);
        }
      `;

      document.head.appendChild(style);
    }

    // Localization support
    getLocalizedText(key, fallback) {
      const lang = this.config.language;
      return translations[lang]?.[key] || fallback;
    }

    // Enhanced show method
    show() {
      if (this.isOpen) return;

      this.trackInteraction("modal_open");
      this.createModal();
      this.isOpen = true;

      if (this.config.onOpen) {
        this.config.onOpen();
      }
    }

    animateModalIn() {
      requestAnimationFrame(() => {
        this.overlay.style.opacity = "1";
        this.modal.style.transform = "scale(1) translateY(0)";
      });
    }

    bindAdvancedModalEvents() {
      // Enhanced close functionality
      const closeBtn = this.modal.querySelector(".bnpl-close-pro");
      if (closeBtn) {
        closeBtn.addEventListener("click", () => {
          this.trackInteraction("close_button_click");
          this.hide();
        });
      }

      // Enhanced overlay close
      if (this.config.overlayClose) {
        this.overlay.addEventListener("click", (e) => {
          if (e.target === this.overlay) {
            this.trackInteraction("overlay_click");
            this.hide();
          }
        });
      }

      // Enhanced escape key handling
      const escapeHandler = (e) => {
        if (e.key === "Escape") {
          this.trackInteraction("escape_key");
          this.hide();
          document.removeEventListener("keydown", escapeHandler);
        }
      };
      document.addEventListener("keydown", escapeHandler);

      // Track feature interactions
      this.modal.querySelectorAll(".feature-item").forEach((item, index) => {
        item.addEventListener("click", () => {
          this.trackInteraction("feature_click", { feature_index: index });
        });
      });
    }

    startProgressTracking() {
      if (!this.config.progressBar) return;

      const progressFill = this.modal.querySelector(".progress-fill");
      if (progressFill) {
        let progress = 0;
        const interval = setInterval(() => {
          progress += 2;
          progressFill.style.width = `${Math.min(progress, 100)}%`;

          if (progress >= 100 || !this.isOpen) {
            clearInterval(interval);
          }
        }, 100);
      }
    }

    // Enhanced hide method
    hide() {
      if (!this.isOpen) return;

      this.trackInteraction("modal_close");

      if (this.overlay) {
        this.overlay.style.opacity = "0";
        this.modal.style.transform = "scale(0.8) translateY(40px)";

        setTimeout(() => {
          if (this.overlay) {
            this.overlay.remove();
            this.overlay = null;
            this.modal = null;
          }
        }, this.config.animationDuration);
      }

      this.isOpen = false;

      if (this.config.onClose) {
        this.config.onClose();
      }
    }

    // Additional utility methods
    setupScrollTracking() {
      let scrollDepth = 0;
      const trackScroll = () => {
        const currentDepth = Math.round(
          (window.scrollY / (document.body.scrollHeight - window.innerHeight)) *
            100
        );
        if (currentDepth > scrollDepth && currentDepth % 25 === 0) {
          scrollDepth = currentDepth;
          this.trackEvent("scroll_depth", { depth: scrollDepth });
        }
      };

      window.addEventListener("scroll", trackScroll, { passive: true });
    }

    setupHeatmapTracking() {
      let mouseMovements = [];
      const trackMouse = (e) => {
        mouseMovements.push({
          x: e.clientX,
          y: e.clientY,
          timestamp: Date.now(),
        });

        if (mouseMovements.length > 100) {
          this.trackEvent("heatmap_data", { movements: mouseMovements });
          mouseMovements = [];
        }
      };

      document.addEventListener("mousemove", trackMouse, { passive: true });
    }

    trackPerformance() {
      if (typeof performance !== "undefined") {
        const loadTime = performance.now() - this.startTime;
        this.trackEvent("performance", {
          load_time: loadTime,
          device_info: this.deviceInfo,
        });
      }
    }

    setupAccessibility() {
      if (!this.config.screenReaderOptimized) return;

      // Add ARIA labels and descriptions
      this.element.setAttribute("role", "region");
      this.element.setAttribute("aria-label", "Payment options widget");

      // Announce when modal opens
      const announcement = document.createElement("div");
      announcement.setAttribute("aria-live", "polite");
      announcement.setAttribute("aria-atomic", "true");
      announcement.style.cssText = `
        position: absolute;
        left: -10000px;
        width: 1px;
        height: 1px;
        overflow: hidden;
      `;
      document.body.appendChild(announcement);

      this.announcementEl = announcement;
    }

    preloadAssets() {
      // Preload any images or fonts that might be needed
      if (this.config.brandLogo) {
        const img = new Image();
        img.src = this.config.brandLogo;
      }
    }

    generateSessionId() {
      return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    getOrdinal(n) {
      const ordinals = ["1st", "2nd", "3rd"];
      return ordinals[n - 1] || `${n}th`;
    }

    // Public API methods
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

    getAnalytics() {
      return {
        ...this.analytics,
        timeSpent: Date.now() - this.startTime,
      };
    }

    destroy() {
      if (this.overlay) {
        this.overlay.remove();
      }

      // Clean up event listeners
      this.observers.forEach((observer) => observer.disconnect());

      // Remove injected styles
      const styles = document.getElementById("bnpl-advanced-keyframes");
      if (styles) styles.remove();

      // Clean up announcement element
      if (this.announcementEl) {
        this.announcementEl.remove();
      }
    }
  }

  // Auto-initialization
  function initEnhancedWidgets() {
    const widgets = document.querySelectorAll(".bnpl-widget-pro");
    widgets.forEach((element) => {
      if (!element._bnplWidgetPro) {
        element._bnplWidgetPro = new BNPLWidgetPro(element);
      }
    });
  }

  // Initialize when DOM is ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initEnhancedWidgets);
  } else {
    initEnhancedWidgets();
  }

  // Global API
  window.BNPLWidgetPro = BNPLWidgetPro;
  window.initBNPLWidgetsPro = initEnhancedWidgets;
})();
