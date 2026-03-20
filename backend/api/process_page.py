from fastapi import APIRouter
from schemas.page import PagePayload
from langchain.text_splitter import RecursiveCharacterTextSplitter
from db.pages import upsert_page
from db.vector_store import insert_embeddings, embeddings_exist
from sentence_transformers import SentenceTransformer
import logging

router = APIRouter()

logger = logging.getLogger(__name__)

# Free local embeddings - no API key needed, no rate limits!
embeddings_model = SentenceTransformer('all-MiniLM-L6-v2')

splitter = RecursiveCharacterTextSplitter(
    chunk_size=1500,
    chunk_overlap=200
)

def embed_documents(chunks):
    """Embed documents using Sentence Transformers."""
    return embeddings_model.encode(chunks, convert_to_numpy=True).tolist()

@router.post("/process-page")
async def process_page(payload: PagePayload):
    page_hash = payload.page_hash
    text = payload.text
    metadata = payload.metadata

    # 1️⃣ Check cache FIRST
    if embeddings_exist(page_hash):
        return {
            "status": "reused",
            "page_hash": page_hash
        }

    # 2️⃣ Store page metadata
    upsert_page(
        page_hash=page_hash,
        url=metadata.get('url', ''),
        title=metadata.get('title', 'Unknown Page')
    )

    # 3️⃣ Chunk
    docs = splitter.create_documents([text])
    chunks = [doc.page_content for doc in docs]

    # 4️⃣ Embed (no retries needed - local model!)
    try:
        vectors = embed_documents(chunks)
        
        # 5️⃣ Store embeddings
        insert_embeddings(
            page_hash=page_hash,
            chunks=chunks,
            embeddings=vectors,
            model="all-MiniLM-L6-v2"
        )
        
        status = "embedded"
    except Exception as e:
        logger.error(f"Embedding failed: {e}")
        status = "stored_without_embeddings"

    # 6️⃣ Cleanup
    del text, docs, chunks
    if 'vectors' in locals():
        del vectors

    return {
        "status": status,
        "page_hash": page_hash
    }
