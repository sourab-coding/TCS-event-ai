/**
 * FyreWall Browser Security SDK
 * Automates detection of client-side threats: XSS, Clickjacking, and Bots.
 */

(function(window) {
    const FyreWall = {
        config: {
            apiKey: null,
            orgName: null,
            endpoint: null,
            autoDetect: true,
            debug: false
        },
        
        init: function(options) {
            this.config = { ...this.config, ...options };
            if (this.config.debug) console.log("[FyreWall] Initialized with config:", this.config);
            
            if (this.config.autoDetect) {
                this.startMonitors();
            }
        },

        reportThreat: async function(type, severity, description) {
            if (!this.config.apiKey) {
                console.error("[FyreWall] Cannot report threat: Missing API Key");
                return;
            }
            if (!this.config.endpoint) {
                console.error("[FyreWall] Cannot report threat: Missing Ingest Endpoint");
                return;
            }

            const payload = {
                type: type,
                severity: severity,
                rule_description: description,
                source_ip: "Client Browser", 
                agent_name: navigator.userAgent.substring(0, 50) + "...",
                org_name: this.config.orgName
            };

            if (this.config.debug) console.log("[FyreWall] Dispatching threat:", payload);

            try {
                const res = await fetch(this.config.endpoint, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-API-Key': this.config.apiKey
                    },
                    body: JSON.stringify(payload)
                });
                
                if (!res.ok) throw new Error("Endpoint returned " + res.status);
                if (this.config.debug) console.log("[FyreWall] Successfully delivered threat payload.");
            } catch (error) {
                if (this.config.debug) console.error("[FyreWall] Primary endpoint failed:", error.message);
                // Fail silently in production to avoid console spam for the end user
            }
        },

        startMonitors: function() {
            if (this.config.debug) console.log("[FyreWall] Activating security monitors...");

            // 1. Bot & Automation Detection
            if (navigator.webdriver || window.document.documentElement.getAttribute("webdriver")) {
                this.reportThreat("bot_detected", "HIGH", "Headless browser or automation framework detected via navigator.webdriver signature.");
            }

            // 2. Clickjacking Detection
            try {
                if (window.top !== window.self) {
                    this.reportThreat("clickjacking", "MEDIUM", "Application is framed inside another site, potential clickjacking attempt.");
                }
            } catch (e) {
                this.reportThreat("clickjacking", "HIGH", "Application is framed inside a cross-origin site, potential clickjacking attempt.");
            }

            // 3. Simple DOM XSS / Script Injection Monitor
            const observer = new MutationObserver((mutations) => {
                for (let mutation of mutations) {
                    if (mutation.addedNodes) {
                        mutation.addedNodes.forEach(node => {
                            if (node.tagName && node.tagName.toLowerCase() === 'script') {
                                const src = node.getAttribute('src');
                                // Whitelist standard scripts, flag unauthorized injections
                                if (src && !src.includes(window.location.hostname) && !src.includes("cdn.fyrewall.com")) {
                                    this.reportThreat("xss_injection", "CRITICAL", "Unauthorized third-party script injected into DOM: " + src);
                                } else if (!src && node.innerHTML.length > 50) {
                                    this.reportThreat("xss_injection", "HIGH", "Dynamic inline script block injected into DOM.");
                                }
                            }
                        });
                    }
                }
            });

            // Start observing the document body for injected nodes
            if (document.body) {
                observer.observe(document.body, { childList: true, subtree: true });
            } else {
                document.addEventListener('DOMContentLoaded', () => {
                    observer.observe(document.body, { childList: true, subtree: true });
                });
            }
            
            // 4. Console Override (Detect Self-XSS attempts)
            const originalLog = console.log;
            console.log = function(...args) {
                if (args[0] && typeof args[0] === 'string' && (args[0].includes("<script>") || args[0].includes("javascript:"))) {
                    FyreWall.reportThreat("xss_injection", "CRITICAL", "Suspicious payload logged to console indicating Self-XSS or tampering.");
                }
                originalLog.apply(console, args);
            };
        }
    };

    window.FyreWall = FyreWall;
})(window);
