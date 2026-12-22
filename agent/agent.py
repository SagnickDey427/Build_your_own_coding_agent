from typing import AsyncGenerator
from __future__ import annotations
from agent.events import AgentEvent, AgentEventType
from client.llm_client import LLMClient
from client.response import StreamEventType


class Agent:
    def __init__(self):
        self.client = LLMClient() # Later it will be defined in sessions class , cuz every session will have its own connection to LLM
        
    async def run(self,message:str): #Main runner func of Agentic loop , cli will call this run() in main.py
        yield AgentEvent.agent_start(message)
        
        # add user message to context
        
        # agentic loop
        final_response = ""
        async for event in self._agentic_loop():
            yield event
            if event.type == AgentEventType.TEXT_COMPLETE:
                final_response = event.data.get("content")
            
        yield AgentEvent.agent_end(final_response)
        
    async def _agentic_loop(self)->AsyncGenerator[AgentEvent,None]:
        # for now it is just for a single turn , will implement the loop later
        messages = [
            {
                "role":"user",
                "content":"What's up"    # Later these messages will come from Context Manager class
            }
        ]
        
        response_text =""
        async for event in  self.client.chat_completion(messages, True):
            if event.type == StreamEventType.TEXT_DELTA:
                content = event.text_delta.content
                response_text += content
                yield AgentEvent.text_delta(content=content)
            elif event.type == StreamEventType.ERROR:
                yield AgentEvent.agent_error(event.error or "Unknown error occured.")
        if response_text:
            yield AgentEvent.text_complete(response_text)
            
            
    async def __aenter__(self)->Agent:
        return self
    
    async def __aexit__(self, exc_type, exc, tb):
        if self.client:
            await self.client.close()
            self.client = None