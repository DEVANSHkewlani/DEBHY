from langchain.text_splitter import RecursiveCharacterTextSplitter
from sentence_transformers import SentenceTransformer

splitter = RecursiveCharacterTextSplitter(
    chunk_size=800,
    chunk_overlap=150
)

# Free local embeddings - no API key needed, no rate limits!
embeddings_model = SentenceTransformer('all-MiniLM-L6-v2')

def chunk_and_embed(text: str):
    docs = splitter.create_documents([text])
    vectors = embeddings_model.encode(
        [doc.page_content for doc in docs],
        convert_to_numpy=True
    ).tolist()
    return vectors
