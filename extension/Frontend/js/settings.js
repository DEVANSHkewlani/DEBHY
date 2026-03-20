// Settings functionality
let userSettings = {
    displayName: 'Workspace User',
    email: '',
    darkMode: true,
    neonAccents: true,
    animations: true,
    autoSaveNotes: true,
    smartNotifications: true,
    defaultLanguage: 'en'
};

export function initializeSettings() {
    loadUserSettings();
    initializeSettingsEvents();
    initializeSettingsToggles();
    updateStorageUsage();

    const exportDataBtn = document.getElementById('exportDataBtn');
    if (exportDataBtn) exportDataBtn.addEventListener('click', exportData);

    const clearDataBtn = document.getElementById('clearDataBtn');
    if (clearDataBtn) clearDataBtn.addEventListener('click', clearData);
}

function loadUserSettings() {
    // Load settings from localStorage
    const savedSettings = localStorage.getItem('userSettings');
    if (savedSettings) {
        userSettings = { ...userSettings, ...JSON.parse(savedSettings) };
    }

    // Load user email from login
    const userEmail = localStorage.getItem('userEmail');
    if (userEmail) {
        userSettings.email = userEmail;
    }

    // Update UI with current settings
    updateSettingsUI();

    // Apply current settings
    applyAllSettings();
}

function updateSettingsUI() {
    const displayNameInput = document.getElementById('displayName');
    const userEmailInput = document.getElementById('userEmail');
    const defaultLanguageSelect = document.getElementById('defaultLanguage');

    if (displayNameInput) {
        displayNameInput.value = userSettings.displayName;
    }

    if (userEmailInput) {
        userEmailInput.value = userSettings.email;
    }

    if (defaultLanguageSelect) {
        defaultLanguageSelect.value = userSettings.defaultLanguage;
    }

    // Update toggle switches to match current settings
    updateToggleStates();
}

function updateToggleStates() {
    const toggles = document.querySelectorAll('.toggle-switch');
    toggles.forEach(toggle => {
        const parentSection = toggle.closest('.bg-gradient-to-b');
        const settingText = toggle.previousElementSibling?.querySelector('span')?.textContent;
        let isEnabled = true;

        switch (settingText) {
            case 'Dark Mode':
                isEnabled = userSettings.darkMode;
                break;
            case 'Neon Accents':
                isEnabled = userSettings.neonAccents;
                break;
            case 'Animations':
                isEnabled = userSettings.animations;
                break;
            case 'Auto-save Notes':
                isEnabled = userSettings.autoSaveNotes;
                break;
            case 'Smart Notifications':
                isEnabled = userSettings.smartNotifications;
                break;
        }

        setToggleState(toggle, isEnabled);
    });
}

function setToggleState(toggle, isEnabled) {
    toggle.setAttribute('data-enabled', isEnabled.toString());
    const indicator = toggle.querySelector('div');

    if (isEnabled) {
        indicator.classList.remove('left-1', 'bg-gray-600');
        indicator.classList.add('right-1', 'bg-primary');
        toggle.classList.add('bg-primary/20', 'border-primary/40');
        toggle.classList.remove('bg-white/5', 'border-white/10');
    } else {
        indicator.classList.remove('right-1', 'bg-primary');
        indicator.classList.add('left-1', 'bg-gray-600');
        toggle.classList.remove('bg-primary/20', 'border-primary/40');
        toggle.classList.add('bg-white/5', 'border-white/10');
    }
}

function initializeSettingsEvents() {
    const displayNameInput = document.getElementById('displayName');
    const defaultLanguageSelect = document.getElementById('defaultLanguage');

    if (displayNameInput) {
        displayNameInput.addEventListener('input', function () {
            userSettings.displayName = this.value;
            saveUserSettings();
        });

        displayNameInput.addEventListener('blur', function () {
            if (!this.value.trim()) {
                this.value = 'Workspace User';
                userSettings.displayName = 'Workspace User';
                saveUserSettings();
            }
        });
    }

    if (defaultLanguageSelect) {
        defaultLanguageSelect.addEventListener('change', function () {
            userSettings.defaultLanguage = this.value;
            saveUserSettings();

            // Update translator default language if available
            updateTranslatorLanguage(this.value);
        });
    }
}

function updateTranslatorLanguage(language) {
    // Update translator default language if on translator page
    const targetLanguageSelect = document.getElementById('targetLanguage');
    if (targetLanguageSelect) {
        targetLanguageSelect.value = language;
    }
}

function initializeSettingsToggles() {
    const toggleSwitches = document.querySelectorAll('.toggle-switch');
    toggleSwitches.forEach(toggle => {
        toggle.addEventListener('click', function () {
            const isEnabled = this.getAttribute('data-enabled') === 'true';
            const newState = !isEnabled;

            setToggleState(this, newState);
            updateSettingFromToggle(this, newState);
        });
    });
}

function updateSettingFromToggle(toggleElement, newState) {
    const settingText = toggleElement.previousElementSibling?.querySelector('span')?.textContent;

    switch (settingText) {
        case 'Dark Mode':
            userSettings.darkMode = newState;
            applyDarkMode(newState);
            break;
        case 'Neon Accents':
            userSettings.neonAccents = newState;
            applyNeonAccents(newState);
            break;
        case 'Animations':
            userSettings.animations = newState;
            applyAnimations(newState);
            break;
        case 'Auto-save Notes':
            userSettings.autoSaveNotes = newState;
            updateNotepadAutoSave(newState);
            break;
        case 'Smart Notifications':
            userSettings.smartNotifications = newState;
            updateNotificationSettings(newState);
            break;
    }

    saveUserSettings();
}

function applyAllSettings() {
    applyDarkMode(userSettings.darkMode);
    applyNeonAccents(userSettings.neonAccents);
    applyAnimations(userSettings.animations);
    updateNotepadAutoSave(userSettings.autoSaveNotes);
    updateNotificationSettings(userSettings.smartNotifications);
}

function applyDarkMode(enabled) {
    const html = document.documentElement;
    if (enabled) {
        html.classList.add('dark');
    } else {
        html.classList.remove('dark');
    }
}

function applyNeonAccents(enabled) {
    const root = document.documentElement;
    if (enabled) {
        root.style.setProperty('--neon-opacity', '1');
        root.style.setProperty('--primary-glow', '0 0 20px rgba(59, 130, 246, 0.4)');
    } else {
        root.style.setProperty('--neon-opacity', '0.3');
        root.style.setProperty('--primary-glow', 'none');
    }

    // Update neon elements
    const neonElements = document.querySelectorAll('.neon-text-shadow, .shadow-primary');
    neonElements.forEach(el => {
        if (enabled) {
            el.style.textShadow = '0 0 10px currentColor';
        } else {
            el.style.textShadow = 'none';
        }
    });
}

function applyAnimations(enabled) {
    const root = document.documentElement;
    if (enabled) {
        root.style.setProperty('--animation-duration', '0.3s');
        root.style.setProperty('--transition-duration', '0.2s');
    } else {
        root.style.setProperty('--animation-duration', '0s');
        root.style.setProperty('--transition-duration', '0s');
    }

    // Update all transition elements
    const transitionElements = document.querySelectorAll('*');
    transitionElements.forEach(el => {
        if (enabled) {
            el.style.transitionDuration = '';
        } else {
            el.style.transitionDuration = '0s';
        }
    });
}

function updateNotepadAutoSave(enabled) {
    // Update notepad auto-save setting
    if (typeof window.currentNote !== 'undefined') {
        window.currentNote.autoSave = enabled;
    }

    // Store setting for notepad to use
    localStorage.setItem('autoSaveEnabled', enabled.toString());
}

function updateNotificationSettings(enabled) {
    // Store notification setting
    localStorage.setItem('notificationsEnabled', enabled.toString());

    if (enabled && 'Notification' in window) {
        // Request notification permission
        Notification.requestPermission();
    }
}

function saveUserSettings() {
    localStorage.setItem('userSettings', JSON.stringify(userSettings));
}

function updateStorageUsage() {
    // Calculate storage usage
    let totalSize = 0;
    for (let key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
            totalSize += localStorage[key].length;
        }
    }

    // Convert to MB
    const sizeInMB = (totalSize / 1024 / 1024).toFixed(2);

    // Update UI
    const storageElement = document.querySelector('.text-neon-cyan.font-mono');
    if (storageElement) {
        storageElement.textContent = `${sizeInMB} MB`;
    }
}

function exportData() {
    try {
        const allData = {
            settings: userSettings,
            bookmarks: JSON.parse(localStorage.getItem('bookmarks') || '[]'),
            notes: JSON.parse(localStorage.getItem('notes') || '{}'),
            chatHistory: JSON.parse(localStorage.getItem('chatHistory') || '[]'),
            translatorHistory: JSON.parse(localStorage.getItem('translatorHistory') || '[]'),
            stopwatchData: JSON.parse(localStorage.getItem('stopwatchData') || '{}'),
            exportDate: new Date().toISOString(),
            version: '1.0.0'
        };

        const dataStr = JSON.stringify(allData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });

        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `workspace-data-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        // Update storage usage after export
        setTimeout(updateStorageUsage, 100);

    } catch (error) {
        console.error('Export failed:', error);
    }
}

function clearData() {
    const confirmText = 'Are you sure you want to clear all data? This will remove:\n\n• All bookmarks\n• All notes\n• Chat history\n• Translator history\n• Stopwatch data\n• All settings (except login)\n\nThis action cannot be undone.';

    if (confirm(confirmText)) {
        try {
            // Store login info before clearing
            const isLoggedIn = localStorage.getItem('isLoggedIn');
            const userEmail = localStorage.getItem('userEmail');

            // Clear all localStorage
            localStorage.clear();

            // Restore login state
            if (isLoggedIn) localStorage.setItem('isLoggedIn', isLoggedIn);
            if (userEmail) localStorage.setItem('userEmail', userEmail);

            // Reset settings to defaults
            userSettings = {
                displayName: 'Workspace User',
                email: userEmail || '',
                darkMode: true,
                neonAccents: true,
                animations: true,
                autoSaveNotes: true,
                smartNotifications: true,
                defaultLanguage: 'en'
            };

            saveUserSettings();
            updateSettingsUI();
            applyAllSettings();
            updateStorageUsage();

            // Show confirmation and refresh
            setTimeout(() => {
                if (confirm('Data cleared! Click OK to refresh the page and see changes.')) {
                    window.location.reload();
                }
            }, 1000);

        } catch (error) {
            console.error('Clear data failed:', error);
        }
    }
}

function showNotification(message, type = 'info') {
    // Check if notifications are enabled
    const notificationsEnabled = localStorage.getItem('notificationsEnabled') !== 'false';

    if (!notificationsEnabled && type !== 'error') {
        return; // Don't show non-error notifications if disabled
    }

    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 px-4 py-2 rounded-lg text-white text-sm z-50 transition-all transform translate-x-full opacity-0 ${type === 'success' ? 'bg-green-600 border border-green-500' :
        type === 'error' ? 'bg-red-600 border border-red-500' :
            'bg-blue-600 border border-blue-500'
        }`;
    notification.innerHTML = `
        <div class="flex items-center gap-2">
            <span class="material-symbols-outlined text-sm">
                ${type === 'success' ? 'check_circle' :
            type === 'error' ? 'error' : 'info'}
            </span>
            <span>${message}</span>
        </div>
    `;

    document.body.appendChild(notification);

    // Animate in
    setTimeout(() => {
        notification.classList.remove('translate-x-full', 'opacity-0');
        notification.classList.add('translate-x-0', 'opacity-100');
    }, 100);

    // Animate out and remove
    setTimeout(() => {
        notification.classList.add('translate-x-full', 'opacity-0');
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}