# Contains event , response typem definitions in order to generalise the response stored ( So that if in future , we change to a different provider than openrouter , with diff resp structure , we don't have to change the agentic logic entirely)

# dataclasses is a python feature that allows classes to be just storage for different data features , it'll create constructure etc. necessary methods all by itself .

from __future__ import annotations # postpones the evaluation of type hints immediately when defining class / function
from dataclasses import dataclass
from enum import Enum

# represents the delta (newly generated chunk in stream resp), delta = TextDelta(content="Hello")
@dataclass
class TextDelta:
    content:str
    
    def __str__(self):  # controls what happens when we do print(delta) , it'll show "Hello" , without it : TextDelta(content="Hello")
# print(delta) -internally-> print(str(delta))
        return self.content
    
# Defines what type of response is it 
@dataclass
class StreamEventType(str,Enum):
    TEXT_DELTA = "text_delta" # normal text gen
    MESSAGE_COMPLETE = "message_complete" # Message completion signal
    ERROR = "error" # Error signal
    
    
# This utility defines the structure of token usage of the response  it'll be useful for context compaction and handling
@dataclass
class TokenUsage:
    prompt_tokens:int = 0
    completion_tokens:int =0
    total_tokens:int =0
    cached_tokens:int =0
    
    def __add__(self, other:TokenUsage): # this type can be mentioned due to __future__
        return TokenUsage(
            prompt_tokens=self.prompt_tokens + other.prompt_tokens,
            completion_tokens=self.completion_tokens + other.completion_tokens,
            total_tokens=self.total_tokens + other.total_tokens,
            cached_tokens=self.cached_tokens + other.cached_tokens
        )
    
# The final response type definition combining above two.
@dataclass
class StreamEvent:
    type:StreamEventType # The type fo resp
    text_delta:TextDelta | None = None # the delta associated with it , if any
    error: str | None = None
    finish_reason: str| None = None
    usage: TokenUsage | None = None # Sometimes llm might not even return token usage
    
    @classmethod
    def event_error(cls, error:str)->StreamEvent:
        return cls(
            type=StreamEventType.ERROR,
            error= error
        )
    @classmethod
    def event_message_complete(cls, finish_reason:str, usage:TokenUsage|None,text_delta:TextDelta|None= None)->StreamEvent:
        return cls(
            type=StreamEventType.MESSAGE_COMPLETE,
            text_delta= text_delta,
            finish_reason= finish_reason,
            usage=usage
        )
    @classmethod
    def event_text_delta(cls,text_delta:TextDelta|None)->StreamEvent:
        return cls(
            type=StreamEventType.TEXT_DELTA,
            text_delta= text_delta,
        )