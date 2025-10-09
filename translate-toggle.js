/**
 * Seamless Language Toggle Script
 *
 * This script adds a language toggle button to a webpage, allowing users to
 * translate content using the Google Translate API without a page reload.
 * It's designed to be modular and easy to configure.
 */
function initLanguageToggle(config = {}) {
    // --- 1. DEFAULTS & CONFIGURATION ---
    const options = {
        sourceLang: config.sourceLang || 'en',
        targetLang: config.targetLang || 'hi',
        sourceSymbol: config.sourceSymbol || 'A',
        targetSymbol: config.targetSymbol || 'अ',
        toggleButton: config.toggleButton || null, // Optional: Pass a button element
    };

    // --- 2. STATE MANAGEMENT ---
    let currentLang = localStorage.getItem("selectedLang") || options.sourceLang;
    const originalContentMap = new Map();

    // --- 3. DYNAMICALLY CREATE & INJECT ELEMENTS ---

    function injectCoreStyles() {
        const style = document.createElement('style');
        style.innerHTML = `
            body { top: 0px !important; }
            .notranslate { translate: no !important; }
            .goog-te-banner-frame, .goog-te-gadget, .skiptranslate { display: none !important; }
            .goog-text-highlight { background: none !important; box-shadow: none !important; }
            font {background-color: transparent !important;box-shadow: none !important;}
        `;
        document.head.appendChild(style);
    }

    function injectDefaultButtonStyles() {
        const style = document.createElement('style');
        style.id = 'lang-toggle-btn-styles';
        style.innerHTML = `
            #lang-toggle-btn {
                position: fixed; top: 10px; right: 10px; z-index: 9999;
                background: #222; color: #fff; border: none;
                padding: 8px 14px; border-radius: 20px;
                cursor: pointer; font-size: 14px; transition: 0.3s;
                font-family: sans-serif;
            }
            #lang-toggle-btn:hover { background: #444; }
        `;
        document.head.appendChild(style);
    }

    function setupToggleButton() {
        let btn;
        if (options.toggleButton instanceof HTMLElement) {
            btn = options.toggleButton;
        } else {
            btn = document.createElement('button');
            btn.id = 'lang-toggle-btn';
            document.body.appendChild(btn);
            injectDefaultButtonStyles();
        }
        btn.classList.add('notranslate');
        btn.translate = 'no';
        return btn;
    }
    
    function createGoogleDiv() {
        const googleDiv = document.createElement('div');
        googleDiv.id = 'google_translate_element';
        googleDiv.style.display = 'none';
        document.body.appendChild(googleDiv);
    }

    // --- 4. CORE LOGIC ---

    function storeOriginalContent() {
        const elements = document.body.children;
        for (const el of elements) {
            // Store every top-level element except scripts and the elements we added
            if (el.tagName !== 'SCRIPT' && el.tagName !== 'STYLE' && el.id !== 'google_translate_element' && el.id !== 'lang-toggle-btn') {
                originalContentMap.set(el, el.innerHTML);
            }
        }
    }

    function restoreOriginalContent() {
        for (const [element, originalHtml] of originalContentMap.entries()) {
            element.innerHTML = originalHtml;
        }
        document.documentElement.lang = options.sourceLang;
        document.documentElement.classList.remove('translated-ltr', 'translated-rtl');
    }

    function forceTranslation(lang) {
        const select = document.querySelector(".goog-te-combo");
        if (select) {
            select.value = lang;
            select.dispatchEvent(new Event("change"));
        } else {
            setTimeout(() => forceTranslation(lang), 100);
        }
    }

    function updateButtonText(btn) {
        btn.textContent = currentLang === options.sourceLang ? options.targetSymbol : options.sourceSymbol;
    }
        function clearGoogleTranslateCookie() {
        document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=" + location.hostname.replace(/^www\./i, "");
    }

    // --- 5. INITIALIZATION & EVENT LISTENERS ---

    window.googleTranslateElementInit = function() {
        new google.translate.TranslateElement({
            pageLanguage: options.sourceLang,
            includedLanguages: `${options.sourceLang},${options.targetLang}`
        }, 'google_translate_element');

        if (currentLang === options.targetLang) {
            forceTranslation(currentLang);
        }
    };

    document.addEventListener('DOMContentLoaded', () => {
        injectCoreStyles();
        const toggleBtn = setupToggleButton();
        createGoogleDiv();
        
        storeOriginalContent();
        updateButtonText(toggleBtn);

        toggleBtn.addEventListener("click", () => {
            currentLang = currentLang === options.sourceLang ? options.targetLang : options.sourceLang;
            localStorage.setItem("selectedLang", currentLang);
            updateButtonText(toggleBtn);

            if (currentLang === options.sourceLang) {
                restoreOriginalContent();
                updateButtonText(toggleBtn);
                clearGoogleTranslateCookie();
            } else {
                forceTranslation(options.targetLang);
                updateButtonText(toggleBtn);
            }
        });

        const googleScript = document.createElement('script');
        googleScript.type = 'text/javascript';
        googleScript.src = `https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit`;
        document.body.appendChild(googleScript);
    });
}

