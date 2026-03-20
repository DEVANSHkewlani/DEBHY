from .supabase_client import supabase
from typing import List, Optional

def get_all_notes() -> List[dict]:
    """Fetch all notes for single user"""
    res = supabase.table("notes").select("*").order("updated_at", desc=True).execute()
    return res.data or []

def get_note_by_id(note_id: int) -> Optional[dict]:
    """Get a single note by ID"""
    res = supabase.table("notes").select("*").eq("id", note_id).single().execute()
    return res.data

def create_note(data: dict) -> dict:
    """Create a new note"""
    # Set default user_id for single-user mode
    data["user_id"] = "default"
    res = supabase.table("notes").insert(data).execute()
    return res.data[0] if res.data else None

def update_note(note_id: int, data: dict) -> Optional[dict]:
    """Update a note"""
    res = supabase.table("notes").update(data).eq("id", note_id).execute()
    return res.data[0] if res.data else None

def delete_note(note_id: int) -> bool:
    """Delete a note by ID"""
    res = supabase.table("notes").delete().eq("id", note_id).execute()
    return bool(res.data)

def upsert_note(data: dict) -> dict:
    """Create or update note based on existence"""
    data["user_id"] = "default"
    res = supabase.table("notes").upsert(data).execute()
    return res.data[0] if res.data else None
