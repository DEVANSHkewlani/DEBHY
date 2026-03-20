import { apiRequest } from "./api.js";

let conversationId = localStorage.getItem('conversationId') || null;

// Single-user mode - fixed user identifier
const userId = 'default';

// Chatbot functionality
let chatHistory = [];






function addMessageToChat(message, sender) {
    const chatMessages = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');

    if (sender === 'user') {
        messageDiv.className = 'flex flex-col gap-2 max-w-[90%] self-end';
        messageDiv.innerHTML = `
            <div class="flex items-center justify-end gap-2 mb-1">
                <span class="text-[10px] font-bold text-gray-500 uppercase tracking-widest">You</span>
                <div class="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center overflow-hidden">
                    <img alt="User" class="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBtS7KBk7-_nQxpoz6v5zYOyjtz0L96UIQNLsFe0_ZGiYtlO71L071aJsoqXJRzJy1Wvy0cZL0gZTTsiY1bZuuM6YzEcyMX9Ui70_itqGSUXZhmn2rFcRVGNM3wVeJZ2Mw0NJFi0Ty4mV0xJTHo332KLF-ko9b5JPD5Ggrjj3o4eT2YGnqo0SE6sMbu6QYZ1OHyHZ6MxFblD4g1Plp5iTIxFPQ5pXcS2dNLcjDAdqwS2TjHDYBMnTaafEGN3Qg2y6IPglseBJTN9lM"/>
                </div>
            </div>
            <div class="bg-zinc-900 border border-white/5 rounded-2xl rounded-tr-none p-4 text-sm text-gray-300">
                ${message}
            </div>
        `;
    } else {
        messageDiv.className = 'flex flex-col gap-2 max-w-[90%]';
        messageDiv.innerHTML = `
            <div class="flex items-center gap-2 mb-1">
                <div class="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center">
                    <span class="material-symbols-outlined text-[12px] text-primary">auto_awesome</span>
                </div>
                <span class="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Assistant</span>
            </div>
            <div class="bg-gradient-to-br from-card-start to-card-end ai-bubble-glow rounded-2xl rounded-tl-none p-4 text-sm text-gray-200 leading-relaxed">
                ${message}
            </div>
        `;
    }

    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    // Store in history
    chatHistory.push({ message, sender, timestamp: new Date() });
}

function showTypingIndicator() {
    const chatMessages = document.getElementById('chatMessages');
    const typingDiv = document.createElement('div');
    typingDiv.id = 'typing-indicator';
    typingDiv.className = 'flex flex-col gap-2 max-w-[90%]';
    typingDiv.innerHTML = `
        <div class="flex items-center gap-2 mb-1">
            <div class="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center">
                <span class="material-symbols-outlined text-[12px] text-primary">auto_awesome</span>
            </div>
            <span class="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Assistant</span>
        </div>
        <div class="bg-gradient-to-br from-card-start to-card-end ai-bubble-glow rounded-2xl rounded-tl-none p-4 text-sm text-gray-200 leading-relaxed">
            <div class="flex gap-1">
                <div class="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
                <div class="w-2 h-2 bg-primary rounded-full animate-bounce" style="animation-delay: 0.1s"></div>
                <div class="w-2 h-2 bg-primary rounded-full animate-bounce" style="animation-delay: 0.2s"></div>
            </div>
        </div>
    `;

    chatMessages.appendChild(typingDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function hideTypingIndicator() {
    const typingIndicator = document.getElementById('typing-indicator');
    if (typingIndicator) {
        typingIndicator.remove();
    }
}

// State for the current page context
let currentPageHash = null;
let isProcessingPage = false;

// Initialize: Scrape page -> Process -> Ready for chat
export async function initializeChatbot() {
    const chatInput = document.getElementById('chatInput');
    const sendButton = document.getElementById('sendMessage');

    if (sendButton && !sendButton.hasAttribute('data-hooked')) {
        sendButton.addEventListener('click', sendMessage);
        sendButton.setAttribute('data-hooked', 'true');
    }

    if (chatInput && !chatInput.hasAttribute('data-hooked')) {
        chatInput.addEventListener('keypress', function (e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
            }
        });
        chatInput.setAttribute('data-hooked', 'true');
    }

    // Only load history if it's the first time
    const chatMessages = document.getElementById('chatMessages');
    if (chatMessages && chatMessages.children.length <= 1) {
        loadChatHistory();
    }

    // Start page processing sequence
    await processCurrentPage();
}

async function processCurrentPage() {
    isProcessingPage = true;
    updateAssistantStatus("Analyzing page content...");

    try {
        // 1. Get active tab
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

        if (!tab?.id) {
            console.warn("No active tab found");
            updateAssistantStatus("Ready (No page context)");
            return;
        }

        // 2. Request page content from content.js
        // Check if the URL is valid for scraping (not chrome://, etc.)
        if (tab.url.startsWith('chrome://') || tab.url.startsWith('edge://')) {
            updateAssistantStatus("Ready (System page)");
            return;
        }

        const pageData = await chrome.tabs.sendMessage(tab.id, { type: "SCRAPE_PAGE" })
            .catch(err => {
                console.warn("Content script not reachable:", err.message);
                return null;
            });

        if (!pageData || !pageData.page_hash) {
            updateAssistantStatus("Ready (No page context)");
            return;
        }

        // 3. Send to backend for processing/embedding
        updateAssistantStatus("Indexing knowledge...");

        const res = await apiRequest("/process-page", "POST", {
            user_id: userId,
            page_hash: pageData.page_hash,
            text: pageData.text,
            metadata: pageData.metadata
        });

        // 4. Store hash for chat context
        currentPageHash = res.page_hash;
        console.log("Page processed:", res.status, currentPageHash);

        // Show appropriate status based on result
        if (res.status === 'embedded' || res.status === 'reused') {
            updateAssistantStatus("Page optimized & ready");
        } else if (res.status === 'stored_without_embeddings') {
            updateAssistantStatus("Ready (basic context)");
        } else {
            updateAssistantStatus("Ready");
        }

    } catch (err) {
        console.error("Page processing failed:", err);
        updateAssistantStatus("Ready (Limited context)");
        // We don't block chat, just continue without page context
    } finally {
        isProcessingPage = false;
    }
}

function updateAssistantStatus(text) {
    const statusParams = document.querySelectorAll('.text-\\[10px\\].font-bold.text-gray-500.uppercase');
    // The "Assistant" label is usually the 3rd one if we follow the HTML structure, 
    // but let's target specific UI element if possible or add an ID in HTML later.
    // For now, let's find the status text under the title
    const statusText = document.querySelector('.text-gray-500.text-sm.font-normal.leading-normal');
    if (statusText) {
        statusText.textContent = text;
    }
}

async function sendMessage() {
    const chatInput = document.getElementById('chatInput');
    const message = chatInput.value.trim();

    if (!message) return;

    // 1. Show user message immediately
    addMessageToChat(message, 'user');
    chatInput.value = '';

    // 2. Show typing indicator
    showTypingIndicator();

    try {
        // 3. Send message to backend
        const payload = {
            user_id: userId,
            question: message,
            page_hash: currentPageHash || "", // Ensure it's a string even if no page context
            conversation_id: conversationId || null
        };

        const res = await apiRequest("/chat", "POST", payload);

        // 4. Save conversation ID (first message)
        if (res.conversation_id && !conversationId) {
            conversationId = res.conversation_id;
            localStorage.setItem("conversationId", conversationId);
        }

        // 5. Show assistant response
        hideTypingIndicator();
        addMessageToChat(res.answer, 'assistant');

    } catch (error) {
        hideTypingIndicator();
        addMessageToChat(
            "⚠️ " + (error.message || "Something went wrong."),
            "assistant"
        );
        console.error(error);
    }
}

// Helper for UI (removed generateAIResponse mock)



async function loadChatHistory() {
    const conversationId = localStorage.getItem("conversationId");
    const userId = localStorage.getItem("userId");

    if (!conversationId || !userId) return;

    try {
        const res = await apiRequest(
            `/chat/history?user_id=${userId}&conversation_id=${conversationId}`
        );

        // Clear current UI before loading
        clearChatUI();

        res.history.forEach(msg => {
            addMessageToChat(msg.content, msg.role);
        });

    } catch (err) {
        console.error("Failed to load chat history", err);
    }
}
function clearChatUI() {
    const chatContainer = document.getElementById("chatMessages");
    chatContainer.innerHTML = "";
}
