# Handles response fetching , streaming of response ,  retrying etc. here

# Start from 32:00
from openai import AsyncOpenAI
from typing import Any

class LLMClient:
    def __init__(self)-> None:
        self._client : AsyncOpenAI | None = None
    def get_client(self)->AsyncOpenAI:
        if self._client is None:
            self._client = AsyncOpenAI(
                api_key='sk-.....',
                base_url='https://openrouter.ai/api/v1'  # These two will be passed through env variables later
            )
        return self._client
    async def close(self)->None:
        if self._client:
            await self._client.close()
            self._client = None
    async def chat_completion(self, messages: list[dict[str,Any]] , stream:bool)->None:
        client = self.get_client()
        kwargs = {
            "model":"openrouter/free",
            "messages":messages,
            "stream":stream
        }
        if stream:
            await self._stream_response()
        else:
            await self._non_stream_response(client, kwargs)
    async def _non_stream_response(self, client:AsyncOpenAI, kwargs:dict[str,Any]):
        resp = await client.chat.completions.create(**kwargs)
        print(resp)
    async def _stream_response():
        pass