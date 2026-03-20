# HANGYO AI Browser Assistant - Copilot Instructions

## Project Overview
HANGYO is a Chrome extension with an AI-powered productivity suite that processes webpage content, generates embeddings, and provides context-aware chat using LangChain and Supabase.

**Core Architecture:**
- **Backend (FastAPI)**: Two main API routes - `/process-page` (ingestion) and `/chat` (retrieval + generation)
- **Vector DB**: Supabase with pgvector for similarity search (RPC: `match_embeddings`)
- **Frontend (Extension)**: Chrome manifest v3 with content scripts for page scraping
- **LLM Chain**: Groq (llama-3.1-70b) with Cohere embeddings (embed-english-v3.0)

## Critical Data Flow
1. **Ingestion**: `background.js` scrapes page → sends to `/process-page` → chunks text (800 chars, 150 overlap) → embeds via Cohere → stores in `embeddings` table
2. **Retrieval**: `/chat` endpoint calls `retrieve_context()` → similarity search returns top-5 chunks → built into system prompt
3. **Generation**: Messages (system + context + history + question) → Groq LLM → persisted to `chat_messages` table

## Key Files & Patterns
- **API Schemas** ([backend/schemas/chat.py](backend/schemas/chat.py)): `ChatRequest` requires `user_id`, `page_hash`, `question`
- **Chat Flow** ([backend/api/chat.py](backend/api/chat.py)): Always fetch history BEFORE building prompt (order matters)
- **Embedding Cache** ([backend/api/process_page.py](backend/api/process_page.py)): Check `embeddings_exist()` FIRST before expensive embedding operations
- **Vector Search** ([backend/db/vector_store.py](backend/db/vector_store.py)): RPC call to `match_embeddings` with `query_embedding`, `match_page_hash`, `match_count`
- **Content Script** ([extension/content.js](extension/content.js)): Responds to `SCRAPE_PAGE` message; must extract page hash, metadata (url/title), and full text

## Environment Setup
**Required .env variables for backend:**
```
SUPABASE_URL
SUPABASE_SERVICE_ROLE_KEY
COHERE_API_KEY
GROQ_API_KEY (implied, used by langchain)
```

**Development URL:** Backend runs on `http://localhost:8000` (hardcoded in [background.js](extension/background.js))

## Extension Specifics
- **Manifest v3**: Uses service worker ([background.js](background.js)) + content script ([content.js](content.js))
- **Permissions**: `activeTab`, `scripting`, `storage`, and host permissions for `<all_urls>` + `localhost:8000`
- **Message Protocol**: Background ↔ Content scripts use `chrome.runtime.onMessage` with `type` field (e.g., `"PROCESS_CURRENT_PAGE"`, `"SCRAPE_PAGE"`)

## Common Patterns & Conventions
- **Error Handling**: Supabase responses checked for `.error` attribute; HTTPException raised with status 500
- **Database Keys**: Supabase tables use `user_id` (not `userid` - check [chat_history.py](backend/db/chat_history.py) for inconsistencies)
- **Memory Cleanup**: Explicit `del` statements after processing large data ([process_page.py line 39](backend/api/process_page.py#L39))
- **Async Pattern**: FastAPI endpoints use `async def`; chat endpoint wraps in try/except

## Before Modifying
1. **Adding DB schema changes**: Update both Supabase migrations AND Python insert/select patterns
2. **Changing embedding model**: Update `embedding_model` in [process_page.py](backend/api/process_page.py#L11-L15) AND stored `embedding_model` field in vector table
3. **Updating LLM parameters**: Modify Groq config in [chat_chain.py](backend/langchain/chat_chain.py) (model, temperature)
4. **Frontend changes**: Remember content script runs on all pages - test cross-domain message passing
5. **Adding new routes**: Remember to include in FastAPI app via `app.include_router()` in [main.py](backend/main.py)

## Testing Checklist
- Vector search returns correct page context before prompt building
- Chat history is fetched in reverse chronological order, reversed again for LLM input
- Page hash uniqueness prevents duplicate embeddings
- Extension message passing works from popup → background → content script
