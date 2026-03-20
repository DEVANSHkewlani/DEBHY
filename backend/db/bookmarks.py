from .supabase_client import supabase
from typing import List, Optional

def get_all_bookmarks() -> List[dict]:
    """Fetch all bookmarks for single user"""
    res = supabase.table("bookmarks").select("*").order("created_at", desc=True).execute()
    return res.data or []

def create_bookmark(data: dict) -> dict:
    """Create a new bookmark"""
    # Set default user_id for single-user mode
    data["user_id"] = "default"
    res = supabase.table("bookmarks").insert(data).execute()
    return res.data[0] if res.data else None

def delete_bookmark(bookmark_id: int) -> bool:
    """Delete a bookmark by ID"""
    res = supabase.table("bookmarks").delete().eq("id", bookmark_id).execute()
    return bool(res.data)

def get_bookmark_by_id(bookmark_id: int) -> Optional[dict]:
    """Get a single bookmark by ID"""
    res = supabase.table("bookmarks").select("*").eq("id", bookmark_id).single().execute()
    return res.data

def update_bookmark(bookmark_id: int, data: dict) -> Optional[dict]:
    """Update a bookmark"""
    res = supabase.table("bookmarks").update(data).eq("id", bookmark_id).execute()
    return res.data[0] if res.data else None
