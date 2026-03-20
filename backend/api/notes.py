from fastapi import APIRouter, HTTPException
from schemas.note import NoteCreate, NoteUpdate, NoteResponse, NoteList
from db.notes import get_all_notes, get_note_by_id, create_note, update_note, delete_note

router = APIRouter()

@router.get("/notes", response_model=NoteList)
async def list_notes():
    """Get all notes"""
    notes = get_all_notes()
    return NoteList(notes=notes, total=len(notes))

@router.get("/notes/{note_id}", response_model=NoteResponse)
async def get_single_note(note_id: int):
    """Get a single note by ID"""
    note = get_note_by_id(note_id)
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    return note

@router.post("/notes", response_model=NoteResponse)
async def add_note(payload: NoteCreate):
    """Create a new note"""
    try:
        data = payload.model_dump(exclude_none=True)
        note = create_note(data)
        if not note:
            raise HTTPException(status_code=500, detail="Failed to create note")
        return note
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.patch("/notes/{note_id}", response_model=NoteResponse)
async def modify_note(note_id: int, payload: NoteUpdate):
    """Update an existing note"""
    data = payload.model_dump(exclude_none=True)
    if not data:
        raise HTTPException(status_code=400, detail="No update data provided")
    
    note = update_note(note_id, data)
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    return note

@router.delete("/notes/{note_id}")
async def remove_note(note_id: int):
    """Delete a note"""
    success = delete_note(note_id)
    if not success:
        raise HTTPException(status_code=404, detail="Note not found")
    return {"status": "deleted", "id": note_id}
