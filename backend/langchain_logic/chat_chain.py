from langchain_groq import ChatGroq
from langchain_core.messages import HumanMessage, AIMessage, SystemMessage

llm = ChatGroq(
    model="llama-3.1-8b-instant",
    temperature=0
)

def run_chat(messages: list) -> str:
    """
    Takes a list of message dicts with 'role' and 'content' keys,
    converts them to LangChain message objects, and runs the LLM.
    """
    langchain_messages = []
    
    for msg in messages:
        role = msg.get("role", "user")
        content = msg.get("content", "")
        
        if role == "system":
            langchain_messages.append(SystemMessage(content=content))
        elif role == "assistant":
            langchain_messages.append(AIMessage(content=content))
        else:  # "user" or unknown
            langchain_messages.append(HumanMessage(content=content))
    
    response = llm.invoke(langchain_messages)
    return response.content
