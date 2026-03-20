from .supabase_client import supabase
from typing import List, Optional

def get_all_deadlines() -> List[dict]:
    """Fetch all deadlines"""
    res = supabase.table("deadlines").select("*").order("deadline_at", desc=False).execute()
    return res.data or []

def get_deadline_by_id(deadline_id: int) -> Optional[dict]:
    """Get a single deadline by ID"""
    res = supabase.table("deadlines").select("*").eq("id", deadline_id).single().execute()
    return res.data

def create_deadline(data: dict) -> dict:
    """Create a new deadline"""
    res = supabase.table("deadlines").insert(data).execute()
    return res.data[0] if res.data else None

def update_deadline(deadline_id: int, data: dict) -> Optional[dict]:
    """Update a deadline"""
    res = supabase.table("deadlines").update(data).eq("id", deadline_id).execute()
    return res.data[0] if res.data else None

def delete_deadline(deadline_id: int) -> bool:
    """Delete a deadline by ID"""
    res = supabase.table("deadlines").delete().eq("id", deadline_id).execute()
    return bool(res.data)

def get_deadlines_by_bookmark(bookmark_id: int) -> List[dict]:
    """Get all deadlines for a specific bookmark"""
    res = supabase.table("deadlines").select("*").eq("bookmark_id", bookmark_id).execute()
    return res.data or []
