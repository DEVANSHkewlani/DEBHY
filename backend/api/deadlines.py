from fastapi import APIRouter, HTTPException
from schemas.deadline import DeadlineCreate, DeadlineUpdate, DeadlineResponse, DeadlineList
from db.deadlines import get_all_deadlines, get_deadline_by_id, create_deadline, update_deadline, delete_deadline

router = APIRouter()

@router.get("/deadlines", response_model=DeadlineList)
async def list_deadlines():
    """Get all deadlines"""
    deadlines = get_all_deadlines()
    return DeadlineList(deadlines=deadlines, total=len(deadlines))

@router.post("/deadlines", response_model=DeadlineResponse)
async def add_deadline(payload: DeadlineCreate):
    """Create a new deadline"""
    try:
        data = payload.model_dump(exclude_none=True)
        # Convert datetime to ISO string for Supabase
        if 'deadline_at' in data:
            data['deadline_at'] = data['deadline_at'].isoformat()
        if 'reminder_at' in data and data['reminder_at']:
            data['reminder_at'] = data['reminder_at'].isoformat()
        
        deadline = create_deadline(data)
        if not deadline:
            raise HTTPException(status_code=500, detail="Failed to create deadline")
        return deadline
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.patch("/deadlines/{deadline_id}", response_model=DeadlineResponse)
async def modify_deadline(deadline_id: int, payload: DeadlineUpdate):
    """Update a deadline (e.g., change status)"""
    data = payload.model_dump(exclude_none=True)
    if not data:
        raise HTTPException(status_code=400, detail="No update data provided")
    
    # Convert datetime to ISO string for Supabase
    if 'deadline_at' in data:
        data['deadline_at'] = data['deadline_at'].isoformat()
    if 'reminder_at' in data and data['reminder_at']:
        data['reminder_at'] = data['reminder_at'].isoformat()
    
    deadline = update_deadline(deadline_id, data)
    if not deadline:
        raise HTTPException(status_code=404, detail="Deadline not found")
    return deadline

@router.delete("/deadlines/{deadline_id}")
async def remove_deadline(deadline_id: int):
    """Delete a deadline"""
    success = delete_deadline(deadline_id)
    if not success:
        raise HTTPException(status_code=404, detail="Deadline not found")
    return {"status": "deleted", "id": deadline_id}
