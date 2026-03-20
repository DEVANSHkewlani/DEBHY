# DEBHY: The Smart Chrome Extension Workspace

DEBHY is a high-performance, AI-driven Chrome extension that transforms your browser into a sophisticated productivity hub. By combining a real-time **Retrieval-Augmented Generation (RAG)** chatbot with specialized tools like a YouTube summarizer, smart bookmarks, and a rich-text notepad, DEBHY orchestrates your focus and knowledge management directly within the browser side panel.

---

## 🛠️ Architecture Overview

DEBHY operates on a hybrid architecture to ensure both speed and deep intelligence:
- **Frontend (Chrome Extension)**: A glassmorphic side panel built with Vanilla JS and Tailwind CSS. It communicates with the active tab via `content.js` to scrape and analyze webpage context.
- **Backend (FastAPI)**: A Python-based server that handles heavy-duty AI logic, including:
  - **LangChain & LLMs**: Processing complex queries and generating summaries.
  - **Local Embeddings**: Using `SentenceTransformers` (`all-MiniLM-L6-v2`) for cost-effective, private, and rapid context retrieval.
  - **Persistence**: Leveraging **Supabase** for secure storage of history, bookmarks, and notes.

---

## 🚀 Core Features & Usage Guide

### 🤖 1. Context-Aware AI Chatbot
Unlike generic chatbots, DEBHY "sees" what you are reading.
- **The Tech**: When you open the extension, `content.js` scrapes the visible text and Shadow DOM of the current page. The backend embeds this data into a temporary vector store.
- **How to Use**:
  1. Open the DEBHY side panel on any article or documentation page.
  2. Ask questions like *"What are the three main points of this article?"* or *"Summarize the installation steps."*
  3. The AI will prioritize page content for its answers, clearly citing if it uses general knowledge.

### 🔖 2. Smart Bookmarks Manager
Orchestrate your resources with AI-powered organization and urgency tracking.
- **The Tech**: Features automated tagging and a deadline-tracking system with a countdown timer.
- **How to Use**:
  1. Paste a URL and click **"Secure Bookmark"**.
  2. The system automatically categorizes it (e.g., "Deep Work", "Resources").
  3. Set a **Deadline** to see a real-time neon countdown, ensuring you return to critical resources before they expire.

### 📺 3. YouTube Summarizer
Extract instant insights from long-form video content without leaving your current tab.
- **The Tech**: Uses the backend's AI chain to analyze video transcripts and generate structured summaries.
- **How to Use**:
  1. Paste a YouTube URL into the summarizer tool.
  2. Select your preferred summary language.
  3. Click **"Summarize Video"** to get a timestamped breakdown of key takeaways.

### 📝 4. Rich Text Notepad
A productivity-focused editor for drafting ideas and taking structured notes.
- **The Tech**: A full WYSIWYG editor with 30-second auto-save functionality to local storage and Supabase.
- **How to Use**:
  1. Use the formatting toolbar (Bold, Lists, Links, Images) to style your notes.
  2. Switch between different notes using the **"Browse Previous Entries"** dropdown.
  3. Trust the auto-save indicator or click **"Save Note"** for manual persistence.

### 🌐 5. AI Translator & Focus Stopwatch
Bridge language gaps and maintain temporal discipline.
- **The Tech**: Integrated multi-language translation engine alongside a high-precision productivity timer.
- **How to Use**:
  1. **Translator**: Enter text for instant auto-detected translation into 10+ target languages.
  2. **Stopwatch**: Start the **Focus Stopwatch** during deep-work sessions. Use the "Lap" feature to track different phases of your task.

---

## 📂 Project Structure

```bash
DEBHY/
├── extension/               # Chrome Extension Root
│   ├── manifest.json        # Extension configuration (v3)
│   ├── background.js        # Service worker for API comms
│   ├── content.js           # Page scraping & context extraction
│   └── Frontend/            # UI components (Side Panel)
│       ├── dashboard.html   # Main workspace interface
│       └── js/              # Tool-specific logic (chatbot, bookmarks, etc.)
├── backend/                 # FastAPI Server
│   ├── main.py              # API entry point
│   ├── api/                 # Endpoint routers (chat, process_page, etc.)
│   ├── db/                  # Supabase & Vector store integration
│   └── langchain_logic/     # RAG chains and AI prompts
└── README.md                # Project documentation
```

---

## ⚡ Setup & Installation

### 1. Backend Setup
1. Navigate to the `backend` directory.
2. Install dependencies: `pip install -r requirements.txt`.
3. Configure your `.env` with `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and AI provider keys (e.g., `GROQ_API_KEY`).
4. Start the server: `uvicorn main:app --reload`.

### 2. Extension Installation
1. Open Chrome and navigate to `chrome://extensions/`.
2. Enable **"Developer mode"** in the top-right corner.
3. Click **"Load unpacked"** and select the `extension` folder from this project.
4. Pin **DEBHY** to your toolbar and open the side panel to begin.

---

## 🧠 Technical Features

- **Responsive Design**: Adaptive glassmorphic UI optimized for the narrow Chrome side-panel.
- **Local Search**: Hybrid retrieval using SentenceTransformers and local storage.
- **Modern Stack**: Vanilla JS (ES6+), FastAPI, Tailwind CSS, and Supabase.

---

## 📜 License

This project is open-source and available under the MIT License.

---

*Note: This project is part of a high-productivity suite. Ensure the backend is running for AI and persistence features to function.*