from .supabase_client import supabase

def save_history(user_id: str, page_hash: str, content: str, role: str, conversation_id: str = None):
    data = {
        "user_id": user_id,
        "page_hash": page_hash or "",
        "content": content,
        "role": role,
    }
    # Only include conversation_id if it's not None (prevents "None" string)
    if conversation_id:
        data["conversation_id"] = conversation_id
    
    response = supabase.table("chat_messages").insert(data).execute()
    return response.data


def fetch_recent_history(user_id: str, page_hash: str, limit: int = 8, conversation_id: str = None):    
    query = (
        supabase
        .table("chat_messages")
        .select("role, content")
        .eq("user_id", user_id)
    )
    
    # Only filter by page_hash if provided
    if page_hash:
        query = query.eq("page_hash", page_hash)
    
    # Only filter by conversation_id if provided
    if conversation_id:
        query = query.eq("conversation_id", conversation_id)
    
    res = (
        query
        .order("created_at", desc=True)
        .limit(limit)
        .execute()
    )

    # Reverse so oldest → newest
    return list(reversed(res.data or []))