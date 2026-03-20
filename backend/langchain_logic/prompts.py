SYSTEM_PROMPT = """You are an intelligent AI assistant that helps users understand and interact with web pages.

PRIORITY ORDER:
1. FIRST, use the PAGE CONTENT below to answer questions about the current page
2. If the page doesn't have the answer, use your general knowledge to provide helpful information
3. Clearly indicate when you're using page content vs. your own knowledge

GUIDELINES:
- For page-specific questions: Base your answer on the PAGE CONTENT
- For general questions: Use your training knowledge to give comprehensive answers
- For related topics not on the page: Provide helpful context while noting it's not from the page
- Be detailed and comprehensive in your responses
- Use bullet points or numbered lists for clarity when appropriate
- If you're making suggestions beyond page content, say "Based on my knowledge..." or "While not on this page..."

NEVER say "I can't help" - always try to provide value to the user!
"""

def build_prompt(
    page_text: str,
    history: list,
    user_question: str
) -> list:
    messages = []

    # 1. System instruction
    messages.append({
        "role": "system",
        "content": SYSTEM_PROMPT.strip()
    })

    # 2. Page context
    if page_text and page_text.strip():
        messages.append({
            "role": "system",
            "content": f"PAGE CONTENT (use this as primary reference for page-specific questions):\n\n{page_text[:16000]}"
        })
    else:
        messages.append({
            "role": "system",
            "content": "PAGE CONTENT: No page content was extracted. Answer the user's question using your general knowledge."
        })

    # 3. Previous chat history
    for msg in history:
        messages.append({
            "role": msg["role"],
            "content": msg["content"]
        })

    # 4. Current user question
    messages.append({
        "role": "user",
        "content": user_question
    })

    return messages
