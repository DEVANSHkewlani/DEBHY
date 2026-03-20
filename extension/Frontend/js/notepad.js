// Notepad functionality - Connected to Backend API
import { apiRequest } from "./api.js";

let currentNote = {
    id: null,
    title: 'Untitled',
    content: '',
    lastSaved: new Date(),
    autoSave: true
};

let notes = [];
let autoSaveInterval = null;

export async function initializeNotepad() {
    await loadNotesList();
    initializeEditor();
    initializeFormatButtons();
    initializeAutoSave();

    // Add event listeners
    const createNewNoteBtn = document.getElementById('createNewNoteBtn');
    if (createNewNoteBtn) createNewNoteBtn.addEventListener('click', createNewNote);

    const insertLinkBtn = document.getElementById('insertLinkBtn');
    if (insertLinkBtn) insertLinkBtn.addEventListener('click', insertLink);

    const insertImageBtn = document.getElementById('insertImageBtn');
    if (insertImageBtn) insertImageBtn.addEventListener('click', insertImage);

    const discardNoteBtn = document.getElementById('discardNoteBtn');
    if (discardNoteBtn) discardNoteBtn.addEventListener('click', discardNote);

    const saveNoteBtn = document.getElementById('saveNoteBtn');
    if (saveNoteBtn) saveNoteBtn.addEventListener('click', saveNote);

    const noteSelector = document.getElementById('noteSelector');
    if (noteSelector) noteSelector.addEventListener('change', loadSelectedNote);
}

async function loadNotesList() {
    try {
        const response = await apiRequest("/notes", "GET");
        notes = response.notes || [];

        // Populate dropdown
        const selector = document.getElementById('noteSelector');
        if (selector) {
            // Keep the first option (current note placeholder)
            selector.innerHTML = '<option value="">Select a note...</option>';

            notes.forEach(note => {
                const option = document.createElement('option');
                option.value = note.id;
                option.textContent = note.title || 'Untitled';
                selector.appendChild(option);
            });
        }

        // Load most recent note if available
        if (notes.length > 0) {
            currentNote.id = notes[0].id;
            currentNote.title = notes[0].title;
            currentNote.content = notes[0].content;

            const editor = document.getElementById('noteEditor');
            if (editor) {
                editor.innerHTML = currentNote.content || '<p>Start writing...</p>';
            }
            if (selector) selector.value = notes[0].id;
        }
    } catch (error) {
        console.error("Failed to load notes:", error);
    }
}

function initializeEditor() {
    const editor = document.getElementById('noteEditor');
    if (!editor) return;

    // Set initial content
    if (!editor.innerHTML.trim() || editor.innerHTML === '<br>') {
        editor.innerHTML = '<p class="text-gray-500 italic">Start typing your ideas here...</p>';
    }

    // Add event listeners
    editor.addEventListener('input', function () {
        currentNote.content = this.innerHTML;
        updateSaveStatus('editing');
    });

    editor.addEventListener('paste', function (e) {
        e.preventDefault();
        const text = e.clipboardData.getData('text/plain');
        document.execCommand('insertText', false, text);
    });

    // Handle placeholder
    editor.addEventListener('focus', function () {
        if (this.innerHTML.includes('Start typing your ideas here')) {
            this.innerHTML = '';
        }
    });

    editor.addEventListener('blur', function () {
        if (this.innerHTML.trim() === '' || this.innerHTML === '<br>') {
            this.innerHTML = '<p class="text-gray-500 italic">Start typing your ideas here...</p>';
        }
    });
}

function initializeFormatButtons() {
    const formatButtons = document.querySelectorAll('.format-btn');
    formatButtons.forEach(button => {
        button.addEventListener('click', function (e) {
            e.preventDefault();
            const format = this.getAttribute('data-format');
            applyFormat(format);
        });
    });
}

function applyFormat(format) {
    document.execCommand(format, false, null);
    document.getElementById('noteEditor')?.focus();
    updateSaveStatus('editing');
}

function insertLink() {
    const url = prompt('Enter URL:');
    if (url) {
        document.execCommand('createLink', false, url);
        updateSaveStatus('editing');
    }
}

function insertImage() {
    const url = prompt('Enter image URL:');
    if (url) {
        document.execCommand('insertImage', false, url);
        updateSaveStatus('editing');
    }
}

async function loadSelectedNote() {
    const selector = document.getElementById('noteSelector');
    if (!selector || !selector.value) return;

    const selectedId = parseInt(selector.value);

    try {
        const note = await apiRequest(`/notes/${selectedId}`, "GET");

        currentNote.id = note.id;
        currentNote.title = note.title;
        currentNote.content = note.content;

        const editor = document.getElementById('noteEditor');
        if (editor) {
            editor.innerHTML = note.content || '<p>Start writing...</p>';
        }

        updateSaveStatus('saved');
    } catch (error) {
        console.error("Failed to load note:", error);
    }
}

async function createNewNote() {
    const title = prompt('Enter note title:') || 'Untitled Note';

    try {
        const newNote = await apiRequest("/notes", "POST", {
            title: title,
            content: '<p>Start writing your new note here...</p>'
        });

        // Add to local array and selector
        notes.unshift(newNote);

        const selector = document.getElementById('noteSelector');
        const option = document.createElement('option');
        option.value = newNote.id;
        option.textContent = title;
        selector.insertBefore(option, selector.firstChild.nextSibling);

        // Switch to new note
        currentNote.id = newNote.id;
        currentNote.title = newNote.title;
        currentNote.content = newNote.content;

        selector.value = newNote.id;

        const editor = document.getElementById('noteEditor');
        if (editor) {
            editor.innerHTML = newNote.content;
        }
    } catch (error) {
        console.error("Failed to create note:", error);
    }
}

async function saveNote() {
    const editor = document.getElementById('noteEditor');
    if (!editor) return;

    currentNote.content = editor.innerHTML;
    currentNote.lastSaved = new Date();

    try {
        if (currentNote.id) {
            // Update existing note
            await apiRequest(`/notes/${currentNote.id}`, "PATCH", {
                title: currentNote.title,
                content: currentNote.content
            });
        } else {
            // Create new note
            const newNote = await apiRequest("/notes", "POST", {
                title: currentNote.title || 'Untitled',
                content: currentNote.content
            });
            currentNote.id = newNote.id;
        }

        updateSaveStatus('saved');
    } catch (error) {
        console.error("Failed to save note:", error);
    }
}

async function discardNote() {
    if (!currentNote.id) {
        // Just clear editor if no saved note
        const editor = document.getElementById('noteEditor');
        if (editor) {
            editor.innerHTML = '<p class="text-gray-500 italic">Start typing your ideas here...</p>';
        }
        return;
    }

    if (confirm('Are you sure you want to permanently delete this note?')) {
        try {
            // Delete from backend
            await apiRequest(`/notes/${currentNote.id}`, "DELETE");

            // Remove from local array
            notes = notes.filter(n => n.id !== currentNote.id);

            // Remove from dropdown
            const selector = document.getElementById('noteSelector');
            if (selector) {
                const optionToRemove = selector.querySelector(`option[value="${currentNote.id}"]`);
                if (optionToRemove) optionToRemove.remove();
            }

            // Clear editor and reset current note
            currentNote.id = null;
            currentNote.title = 'Untitled';
            currentNote.content = '';

            const editor = document.getElementById('noteEditor');
            if (editor) {
                editor.innerHTML = '<p class="text-gray-500 italic">Start typing your ideas here...</p>';
            }

            // Load next available note if any
            if (notes.length > 0 && selector) {
                selector.value = notes[0].id;
                await loadSelectedNote();
            }
        } catch (error) {
            console.error("Failed to delete note:", error);
        }
    }
}

function initializeAutoSave() {
    autoSaveInterval = setInterval(() => {
        if (currentNote.autoSave && currentNote.content && currentNote.id) {
            saveNote();
            updateSaveStatus('auto-saved');
        }
    }, 30000); // Auto-save every 30 seconds
}

function updateSaveStatus(status) {
    const saveIndicator = document.getElementById('saveIndicator');
    const saveStatus = document.getElementById('saveStatus');

    if (!saveIndicator || !saveStatus) return;

    switch (status) {
        case 'editing':
            saveIndicator.className = 'w-1.5 h-1.5 rounded-full bg-yellow-500/70';
            saveStatus.textContent = 'Editing...';
            break;
        case 'saved':
            saveIndicator.className = 'w-1.5 h-1.5 rounded-full bg-green-500/70';
            saveStatus.textContent = 'Saved just now';
            break;
        case 'auto-saved':
            saveIndicator.className = 'w-1.5 h-1.5 rounded-full bg-green-500/50';
            saveStatus.textContent = 'Auto-saved just now';
            break;
        default:
            saveIndicator.className = 'w-1.5 h-1.5 rounded-full bg-gray-500/50';
            saveStatus.textContent = 'Not saved';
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

// Cleanup on page unload
window.addEventListener('beforeunload', function () {
    if (autoSaveInterval) {
        clearInterval(autoSaveInterval);
    }
});