from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
load_dotenv()
from api.process_page import router as process_page_router
from api.chat import router as chat_router
from api.bookmarks import router as bookmarks_router
from api.notes import router as notes_router
from api.deadlines import router as deadlines_router

app = FastAPI()

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, specify the extension ID or domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(process_page_router)
app.include_router(chat_router)
app.include_router(bookmarks_router)
app.include_router(notes_router)
app.include_router(deadlines_router)
