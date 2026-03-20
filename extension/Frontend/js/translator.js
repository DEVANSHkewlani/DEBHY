// Translator and Stopwatch functionality
import { initializeStopwatch } from './stopwatch.js';

export function initializeTranslator() {
    initializeStopwatch();
    initializeTranslatorEvents();

    const swapLanguagesBtn = document.getElementById('swapLanguagesBtn');
    if (swapLanguagesBtn) swapLanguagesBtn.addEventListener('click', swapLanguages);

    const translateTextBtn = document.getElementById('translateTextBtn');
    if (translateTextBtn) translateTextBtn.addEventListener('click', translateText);

    const copyTranslationBtn = document.getElementById('copyTranslationBtn');
    if (copyTranslationBtn) copyTranslationBtn.addEventListener('click', copyTranslation);
}

function initializeTranslatorEvents() {
    const sourceText = document.getElementById('sourceText');
    if (sourceText) {
        sourceText.addEventListener('input', function () {
            if (this.value.trim()) {
                clearTimeout(this.translateTimeout);
                this.translateTimeout = setTimeout(() => {
                    translateText();
                }, 1500);
            }
        });
    }
}

async function translateText() {
    const sourceTextEl = document.getElementById('sourceText');
    const sourceText = sourceTextEl?.value.trim();
    const sourceLang = document.getElementById('sourceLanguage')?.value || 'auto';
    const targetLang = document.getElementById('targetLanguage')?.value || 'es';
    const translatedTextElement = document.getElementById('translatedText');

    if (!sourceText) {
        if (translatedTextElement) {
            translatedTextElement.innerHTML = '<span class="italic text-gray-400">Translation will appear here...</span>';
        }
        return;
    }

    // Show loading state
    if (translatedTextElement) {
        translatedTextElement.innerHTML = `
            <div class="flex items-center gap-2 text-primary">
                <span class="material-symbols-outlined animate-spin text-sm">refresh</span>
                <span class="italic">Translating...</span>
            </div>
        `;
    }

    try {
        const translation = await googleTranslate(sourceText, sourceLang, targetLang);
        if (translatedTextElement) {
            translatedTextElement.innerHTML = `<span class="text-gray-200">${translation}</span>`;
        }
    } catch (error) {
        console.error('Translation failed:', error);
        // Fallback to simple translation indicator
        if (translatedTextElement) {
            translatedTextElement.innerHTML = `<span class="text-gray-200">[${targetLang.toUpperCase()}] ${sourceText}</span>`;
        }
    }
}

async function googleTranslate(text, sourceLang, targetLang) {
    // Use free Google Translate API endpoint
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang}&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;

    const response = await fetch(url);
    if (!response.ok) {
        throw new Error('Translation request failed');
    }

    const data = await response.json();

    // Parse the response - Google returns nested arrays
    // data[0] contains translation segments, each segment[0] is translated text
    if (data && data[0]) {
        return data[0].map(segment => segment[0]).join('');
    }

    throw new Error('Invalid translation response');
}

function swapLanguages() {
    const sourceLang = document.getElementById('sourceLanguage');
    const targetLang = document.getElementById('targetLanguage');

    if (!sourceLang || !targetLang) return;

    if (sourceLang.value === 'auto') {
        sourceLang.value = 'en';
    }

    const temp = sourceLang.value;
    sourceLang.value = targetLang.value;
    targetLang.value = temp;

    // Re-translate if there's text
    const sourceText = document.getElementById('sourceText')?.value.trim();
    if (sourceText) {
        translateText();
    }
}

function copyTranslation() {
    const translatedText = document.getElementById('translatedText')?.textContent;

    if (translatedText && !translatedText.includes('Translation will appear here')) {
        navigator.clipboard.writeText(translatedText).catch(err => {
            console.error('Failed to copy:', err);
        });
    }
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 px-4 py-2 rounded-lg text-white text-sm z-50 transition-all ${type === 'success' ? 'bg-green-600' :
        type === 'error' ? 'bg-red-600' : 'bg-blue-600'
        }`;
    notification.textContent = message;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 3000);
}