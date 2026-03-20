from .supabase_client import supabase

def upsert_page(page_hash: str, url: str, title: str):
    supabase.table("pages").upsert({
        "page_hash": page_hash,
        "url": url,
        "title": title
    }).execute()
