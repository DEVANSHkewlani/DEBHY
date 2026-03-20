// Dashboard functionality
import { loadPageContent } from './pageLoader.js';
import { initializeChatbot } from './chatbot.js';

document.addEventListener('DOMContentLoaded', function () {
    // Check if user is logged in
    if (localStorage.getItem('isLoggedIn') !== 'true') {
        window.location.href = 'index.html';
        return;
    }

    // Initialize dashboard
    initializeToolButtons();
    initializeChatbot(); // Initialize chatbot listeners

    // Setup logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }

    // Initialize hover effects
    initializeHoverEffects();

    // Load default page content if needed (chatbot is static but others are dynamic)
    // Chatbot is active by default in HTML
});

function initializeToolButtons() {
    const toolButtons = document.querySelectorAll('.tool-button');

    toolButtons.forEach(button => {
        button.addEventListener('click', function () {
            const page = this.getAttribute('data-page');
            switchPage(page);
            setActiveButton(this);
        });
    });
}

function setActiveButton(activeButton) {
    // Remove active class from all buttons
    document.querySelectorAll('.tool-button').forEach(btn => {
        btn.classList.remove('active');
        const icon = btn.querySelector('.material-symbols-outlined');
        icon.classList.remove('text-primary', 'neon-text-shadow');
        icon.classList.add('text-gray-500');

        // Remove active indicator
        const indicator = btn.querySelector('.absolute.w-1\\.5');
        if (indicator) {
            indicator.remove();
        }
    });

    // Add active class to clicked button
    activeButton.classList.add('active');
    const icon = activeButton.querySelector('.material-symbols-outlined');
    icon.classList.remove('text-gray-500');
    icon.classList.add('text-primary', 'neon-text-shadow');

    // Add active indicator if not exists
    if (!activeButton.querySelector('.absolute.w-1\\.5')) {
        const indicator = document.createElement('div');
        indicator.className = 'absolute -left-4 top-1/2 -translate-y-1/2 w-1.5 h-6 bg-primary rounded-r-full shadow-[2px_0_8px_#3b82f6]';
        activeButton.appendChild(indicator);
    }
}

function switchPage(pageName) {
    // Hide all pages
    document.querySelectorAll('.page-content').forEach(page => {
        page.classList.remove('active');
    });

    // Show selected page
    const targetPage = document.getElementById(`${pageName}-page`);
    if (targetPage) {
        targetPage.classList.add('active');

        // For dynamic pages, load content
        if (pageName !== 'chatbot') {
            loadPageContent(pageName);
        }
    }
}

function logout() {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('userEmail');
    window.location.href = 'index.html';
}

function initializeHoverEffects() {
    const toolButtons = document.querySelectorAll('.tool-button');

    toolButtons.forEach(button => {
        button.addEventListener('mouseenter', function () {
            if (!this.classList.contains('active')) {
                const icon = this.querySelector('.material-symbols-outlined');
                icon.classList.remove('text-gray-500');
                icon.classList.add('text-white');
            }
        });

        button.addEventListener('mouseleave', function () {
            if (!this.classList.contains('active')) {
                const icon = this.querySelector('.material-symbols-outlined');
                icon.classList.remove('text-white');
                icon.classList.add('text-gray-500');
            }
        });
    });
}