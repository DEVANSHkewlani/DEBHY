from fastapi import APIRouter, HTTPException
from schemas.chat import ChatRequest, ChatResponse
from langchain_logic.retriever import retrieve_context
from langchain_logic.chat_chain import run_chat
from db.chat_history import save_history, fetch_recent_history
from langchain_logic.prompts import build_prompt
import uuid

router = APIRouter()

@router.post("/chat", response_model=ChatResponse)
async def chat_endpoint(payload: ChatRequest):
    try:
        # 1. Retrieve page context (embeddings / text)
        context = None
        if payload.page_hash:
            context = retrieve_context(
                page_hash=payload.page_hash,
                question=payload.question
            )

        # 2. Fetch recent chat history from Supabase
        history = fetch_recent_history(
            user_id=payload.user_id,
            page_hash=payload.page_hash
        )

        # 3. Build prompt (SYSTEM + PAGE + HISTORY + QUESTION)
        messages = build_prompt(
            page_text=context or "",
            history=history,
            user_question=payload.question
        )

        # 4. Run LLM
        answer = run_chat(messages)

        # 5. Persist chat messages
        conversation_id = payload.conversation_id or str(uuid.uuid4())
        save_history(payload.user_id, payload.page_hash, payload.question, "user", conversation_id=conversation_id)
        save_history(payload.user_id, payload.page_hash, answer, "assistant", conversation_id=conversation_id)

        return ChatResponse(answer=answer, conversation_id=conversation_id)

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/chat/history")
async def get_chat_history(user_id: str, conversation_id: str):
    history= fetch_recent_history(user_id=user_id, page_hash="", conversation_id=conversation_id)
    return {"history": history}