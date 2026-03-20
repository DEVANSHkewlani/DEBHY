from .supabase_client import supabase

def embeddings_exist(page_hash: str) -> bool:
    res = supabase.table("embeddings") \
        .select("id") \
        .eq("page_hash", page_hash) \
        .limit(1) \
        .execute()

    return bool(res.data)


def insert_embeddings(
    page_hash: str,
    chunks: list[str],
    embeddings: list[list[float]],
    model: str
):
    rows = []
    for i, (content, vector) in enumerate(zip(chunks, embeddings)):
        rows.append({
            "page_hash": page_hash,
            "chunk_index": i,
            "content": content,
            "embedding": vector,
            "embedding_model": model
        })

    supabase.table("embeddings").insert(rows).execute()


def similarity_search(
    page_hash: str,
    query_embedding: list[float],
    top_k: int = 5
) -> list[str]:
    top_k = min(top_k, 15)

    result = supabase.rpc(
        "match_embeddings",
        {
            "query_embedding": query_embedding,
            "match_page_hash": page_hash,
            "match_count": top_k
        }
    ).execute()

    if not result.data:
        return []

    return [row["content"] for row in result.data]
