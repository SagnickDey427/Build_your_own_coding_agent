import asyncio
from client.llm_client import LLMClient

async def main():
    client = LLMClient()
    messages = [
        {
            "role":"user",
            "content":"What's up"
        }
    ]
    await client.chat_completion(messages, False)
    
    
asyncio.run(main())