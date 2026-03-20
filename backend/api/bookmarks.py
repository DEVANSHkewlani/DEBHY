from fastapi import APIRouter, HTTPException
from schemas.bookmark import BookmarkCreate, BookmarkResponse, BookmarkList
from db.bookmarks import get_all_bookmarks, create_bookmark, delete_bookmark, get_bookmark_by_id

router = APIRouter()

@router.get("/bookmarks", response_model=BookmarkList)
async def list_bookmarks():
    """Get all bookmarks"""
    bookmarks = get_all_bookmarks()
    return BookmarkList(bookmarks=bookmarks, total=len(bookmarks))

@router.post("/bookmarks", response_model=BookmarkResponse)
async def add_bookmark(payload: BookmarkCreate):
    """Create a new bookmark"""
    try:
        data = payload.model_dump(exclude_none=True)
        
        # Convert datetime to ISO string for Supabase
        if 'deadline_at' in data and data['deadline_at']:
            data['deadline_at'] = data['deadline_at'].isoformat()
        
        bookmark = create_bookmark(data)
        if not bookmark:
            raise HTTPException(status_code=500, detail="Failed to create bookmark")
        return bookmark
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/bookmarks/{bookmark_id}", response_model=BookmarkResponse)
async def get_bookmark(bookmark_id: int):
    """Get a single bookmark by ID"""
    bookmark = get_bookmark_by_id(bookmark_id)
    if not bookmark:
        raise HTTPException(status_code=404, detail="Bookmark not found")
    return bookmark

@router.delete("/bookmarks/{bookmark_id}")
async def remove_bookmark(bookmark_id: int):
    """Delete a bookmark"""
    success = delete_bookmark(bookmark_id)
    if not success:
        raise HTTPException(status_code=404, detail="Bookmark not found")
    return {"status": "deleted", "id": bookmark_id}
