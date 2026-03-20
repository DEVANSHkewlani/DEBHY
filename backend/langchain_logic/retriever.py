from sentence_transformers import SentenceTransformer
from db.vector_store import similarity_search

# Free local embeddings - no API key needed, no rate limits!
embeddings_model = SentenceTransformer('all-MiniLM-L6-v2')

def retrieve_context(page_hash: str, question: str) -> str:
    query_embedding = embeddings_model.encode(question, convert_to_numpy=True).tolist()

    chunks = similarity_search(
        page_hash=page_hash,
        query_embedding=query_embedding,
        top_k=10  # Increased from 5 for better coverage
    )

    MAX_CHARS = 12000  # Increased from 4000 for more comprehensive context
    context = "\n\n".join(chunks)
    return context[:MAX_CHARS]
