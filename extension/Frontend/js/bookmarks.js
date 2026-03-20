// Bookmarks functionality - Connected to Backend API
import { apiRequest } from "./api.js";

let bookmarks = [];
let selectedTags = [];
let countdownIntervals = {};
let isDeadlineEnabled = true;
let isPanelCollapsed = false;

export async function initializeBookmarks() {
    await loadBookmarksList();
    initializeTagButtons();
    initializeDeadlineToggle();
    initializeCollapseArrow();
    setDefaultDeadlineDate();

    const addTagBtn = document.getElementById('addTagBtn');
    if (addTagBtn) addTagBtn.addEventListener('click', addNewTag);

    const saveBookmarkBtn = document.getElementById('saveBookmarkBtn');
    if (saveBookmarkBtn) saveBookmarkBtn.addEventListener('click', saveBookmark);
}

function setDefaultDeadlineDate() {
    const dateInput = document.getElementById('deadlineDate');
    const timeInput = document.getElementById('deadlineTime');

    if (dateInput) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        dateInput.value = tomorrow.toISOString().split('T')[0];
    }
    if (timeInput) {
        timeInput.value = '23:59';
    }
}

function initializeCollapseArrow() {
    const collapseArrow = document.getElementById('collapseArrow');
    const addBookmarkPanel = document.getElementById('addBookmarkPanel');

    if (!collapseArrow || !addBookmarkPanel) return;

    collapseArrow.addEventListener('click', () => {
        isPanelCollapsed = !isPanelCollapsed;

        // Get all direct children except the header
        const panelContent = addBookmarkPanel.querySelectorAll(':scope > div:not(:first-child), :scope > button');

        panelContent.forEach(el => {
            if (isPanelCollapsed) {
                el.style.display = 'none';
            } else {
                el.style.display = '';
            }
        });

        // Rotate arrow
        collapseArrow.style.transform = isPanelCollapsed ? 'rotate(180deg)' : 'rotate(0deg)';
        collapseArrow.textContent = isPanelCollapsed ? 'keyboard_arrow_down' : 'keyboard_arrow_up';
    });
}

function initializeDeadlineToggle() {
    const toggle = document.getElementById('deadlineToggle');
    const deadlineInputs = document.getElementById('deadlineInputs');

    if (!toggle) return;

    toggle.addEventListener('click', () => {
        isDeadlineEnabled = !isDeadlineEnabled;
        toggle.setAttribute('data-enabled', isDeadlineEnabled.toString());

        const indicator = toggle.querySelector('div');

        if (isDeadlineEnabled) {
            indicator.classList.remove('left-1', 'bg-gray-600');
            indicator.classList.add('right-1', 'bg-primary');
            toggle.classList.add('bg-primary/20', 'border-primary/40');
            toggle.classList.remove('bg-white/5', 'border-white/10');
            if (deadlineInputs) deadlineInputs.style.display = '';
        } else {
            indicator.classList.remove('right-1', 'bg-primary');
            indicator.classList.add('left-1', 'bg-gray-600');
            toggle.classList.remove('bg-primary/20', 'border-primary/40');
            toggle.classList.add('bg-white/5', 'border-white/10');
            if (deadlineInputs) deadlineInputs.style.display = 'none';
        }
    });
}

async function loadBookmarksList() {
    const bookmarksList = document.getElementById('bookmarksList');
    if (!bookmarksList) return;

    bookmarksList.innerHTML = '<div class="text-gray-500 text-center py-4">Loading bookmarks...</div>';

    // Clear any existing countdown intervals
    Object.values(countdownIntervals).forEach(clearInterval);
    countdownIntervals = {};

    try {
        const response = await apiRequest("/bookmarks", "GET");
        bookmarks = response.bookmarks || [];

        bookmarksList.innerHTML = '';

        if (bookmarks.length === 0) {
            bookmarksList.innerHTML = '<div class="text-gray-500 text-center py-4">No bookmarks yet. Add your first one!</div>';
        } else {
            bookmarks.forEach(bookmark => {
                const bookmarkElement = createBookmarkElement(bookmark);
                bookmarksList.appendChild(bookmarkElement);
            });
        }

        updateBookmarkCount();
    } catch (error) {
        console.error("Failed to load bookmarks:", error);
        bookmarksList.innerHTML = '<div class="text-red-400 text-center py-4">Failed to load bookmarks</div>';
    }
}

function formatCountdown(targetDate) {
    const now = new Date();
    const target = new Date(targetDate);
    const diff = target - now;

    if (diff <= 0) {
        return { text: 'EXPIRED', isExpired: true, isUrgent: false };
    }

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    const isUrgent = hours < 24;

    if (hours >= 24) {
        const days = Math.floor(hours / 24);
        const remainingHours = hours % 24;
        return {
            text: `${days}d ${remainingHours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`,
            isExpired: false,
            isUrgent: false
        };
    }

    return {
        text: `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`,
        isExpired: false,
        isUrgent: true
    };
}

function createBookmarkElement(bookmark) {
    const div = document.createElement('div');
    div.className = 'group relative overflow-hidden bg-gradient-to-br from-card-start to-card-end rounded-2xl p-4 border border-white/5 hover:border-white/10 transition-all max-w-full';
    div.setAttribute('data-bookmark-id', bookmark.id);

    const tags = bookmark.tags || [];
    const hasDeadline = bookmark.deadline_at;
    const hasNote = bookmark.user_note && bookmark.user_note.trim();

    let deadlineHtml = '';
    let glowHtml = '';

    if (hasDeadline) {
        const countdown = formatCountdown(bookmark.deadline_at);
        const colorClass = countdown.isExpired ? 'text-gray-500' : (countdown.isUrgent ? 'text-neon-rose' : 'text-neon-cyan');
        const label = countdown.isExpired ? 'Expired' : (countdown.isUrgent ? 'Urgent' : 'Active');
        const icon = countdown.isUrgent ? 'bolt' : 'timer';

        glowHtml = countdown.isUrgent
            ? '<div class="absolute top-0 right-0 w-32 h-32 bg-neon-rose/5 blur-3xl rounded-full -mr-16 -mt-16 pointer-events-none"></div>'
            : '<div class="absolute top-0 right-0 w-32 h-32 bg-neon-cyan/5 blur-3xl rounded-full -mr-16 -mt-16 pointer-events-none"></div>';

        deadlineHtml = `
            <div class="flex flex-col items-end">
                <span class="text-[9px] uppercase font-black ${colorClass} mb-1 opacity-70 tracking-widest">${label}</span>
                <div class="countdown-display flex items-center gap-2 ${colorClass} font-mono text-xl font-bold neon-text-shadow leading-none">
                    <span class="material-symbols-outlined text-sm">${icon}</span>
                    <span class="countdown-text">${countdown.text}</span>
                </div>
            </div>
        `;
    }

    const noteHtml = hasNote ? `
        <div class="mt-3 pt-3 border-t border-white/5">
            <p class="text-[11px] text-gray-400 italic line-clamp-2">"${bookmark.user_note}"</p>
        </div>
    ` : '';

    div.innerHTML = `
        ${glowHtml}
        <div class="flex justify-between items-start mb-4 relative z-10">
            <div class="flex gap-4">
                <div class="w-12 h-12 rounded-xl bg-black border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
                    ${bookmark.favicon ?
            `<img class="w-7 h-7" src="${bookmark.favicon}" alt="${bookmark.title} icon"/>` :
            '<span class="material-symbols-outlined text-gray-400">language</span>'
        }
                </div>
                <div>
                    <h4 class="text-sm font-bold text-white group-hover:text-primary transition-colors line-clamp-1">${bookmark.title || 'Untitled'}</h4>
                    <p class="text-[10px] text-gray-500 font-mono mt-0.5 line-clamp-1">${bookmark.url}</p>
                </div>
            </div>
            <span class="material-symbols-outlined text-gray-600 hover:text-red-500 cursor-pointer transition-colors delete-btn" data-id="${bookmark.id}">delete</span>
        </div>
        <div class="flex items-end justify-between relative z-10">
            <div class="flex gap-1.5">
                ${tags.map(tag =>
            `<span class="px-2 py-1 bg-black/50 border border-white/5 text-[9px] font-bold rounded-md text-gray-400 uppercase tracking-tighter">${tag}</span>`
        ).join('')}
            </div>
            ${deadlineHtml}
        </div>
        ${noteHtml}
    `;

    // Setup live countdown if deadline exists
    if (hasDeadline) {
        const countdownText = div.querySelector('.countdown-text');
        const countdownDisplay = div.querySelector('.countdown-display');

        if (countdownText) {
            countdownIntervals[bookmark.id] = setInterval(() => {
                const countdown = formatCountdown(bookmark.deadline_at);
                countdownText.textContent = countdown.text;

                // Update colors if status changed
                if (countdown.isExpired) {
                    countdownDisplay.className = 'countdown-display flex items-center gap-2 text-gray-500 font-mono text-xl font-bold leading-none';
                }
            }, 1000);
        }
    }

    // Add click handler to open bookmark
    div.addEventListener('click', (e) => {
        if (!e.target.closest('.delete-btn')) {
            const url = bookmark.url.startsWith('http') ? bookmark.url : `https://${bookmark.url}`;
            window.open(url, '_blank');
        }
    });

    const deleteBtn = div.querySelector('.delete-btn');
    if (deleteBtn) {
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            deleteBookmark(bookmark.id);
        });
    }

    return div;
}

function initializeTagButtons() {
    const tagButtons = document.querySelectorAll('.tag-button');
    tagButtons.forEach(button => {
        button.addEventListener('click', function () {
            const tag = this.getAttribute('data-tag');
            if (tag) {
                toggleTag(tag, this);
            }
        });
    });
}

function toggleTag(tag, buttonElement) {
    const index = selectedTags.indexOf(tag);

    if (index > -1) {
        selectedTags.splice(index, 1);
        buttonElement.classList.remove('active', 'bg-primary/10', 'text-primary', 'border-primary/20');
        buttonElement.classList.add('bg-white/5', 'text-gray-300', 'border-white/5');
    } else {
        selectedTags.push(tag);
        buttonElement.classList.add('active', 'bg-primary/10', 'text-primary', 'border-primary/20');
        buttonElement.classList.remove('bg-white/5', 'text-gray-300', 'border-white/5');
    }
}

function addNewTag() {
    const tagName = prompt('Enter new tag name:');
    if (tagName && tagName.trim()) {
        selectedTags.push(tagName.trim());
    }
}

async function saveBookmark() {
    const urlInput = document.getElementById('bookmarkUrl');
    const notesInput = document.getElementById('bookmarkNotes');
    const deadlineDate = document.getElementById('deadlineDate');
    const deadlineTime = document.getElementById('deadlineTime');

    const url = urlInput?.value.trim();
    const notes = notesInput?.value.trim();

    if (!url) {
        return;
    }

    const saveBtn = document.getElementById('saveBookmarkBtn');
    if (saveBtn) saveBtn.disabled = true;

    try {
        const newBookmark = {
            url: url.replace(/^https?:\/\//, ''),
            title: extractTitleFromUrl(url),
            tags: [...selectedTags],
            user_note: notes || null,
            importance_score: 0,
            priority: 'normal'
        };

        // Add deadline if enabled
        if (isDeadlineEnabled && deadlineDate?.value && deadlineTime?.value) {
            const deadlineDateTime = new Date(`${deadlineDate.value}T${deadlineTime.value}`);
            newBookmark.deadline_at = deadlineDateTime.toISOString();
            newBookmark.priority = 'active';
        }

        await apiRequest("/bookmarks", "POST", newBookmark);

        // Clear form
        if (urlInput) urlInput.value = '';
        if (notesInput) notesInput.value = '';
        selectedTags = [];
        setDefaultDeadlineDate();

        // Reload list
        await loadBookmarksList();
    } catch (error) {
        console.error("Failed to save bookmark:", error);
    } finally {
        if (saveBtn) saveBtn.disabled = false;
    }
}

function extractTitleFromUrl(url) {
    try {
        const domain = new URL(url.startsWith('http') ? url : 'https://' + url).hostname;
        return domain.replace('www.', '').split('.')[0].charAt(0).toUpperCase() +
            domain.replace('www.', '').split('.')[0].slice(1) + ' Resource';
    } catch {
        return 'New Bookmark';
    }
}

async function deleteBookmark(id) {
    if (!confirm('Are you sure you want to delete this bookmark?')) return;

    // Clear countdown interval
    if (countdownIntervals[id]) {
        clearInterval(countdownIntervals[id]);
        delete countdownIntervals[id];
    }

    try {
        await apiRequest(`/bookmarks/${id}`, "DELETE");
        await loadBookmarksList();
    } catch (error) {
        console.error("Failed to delete bookmark:", error);
    }
}

function updateBookmarkCount() {
    const countElement = document.getElementById('bookmarkCount');
    if (countElement) {
        countElement.textContent = bookmarks.length;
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
window.addEventListener('beforeunload', () => {
    Object.values(countdownIntervals).forEach(clearInterval);
});