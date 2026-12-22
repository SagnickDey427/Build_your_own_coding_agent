The interface will look  like : 

Cli interface <--> Agent(AgentEvent) <--> LLMClient(StreamEvent) <--> LLM providers

LLMClient : it handles stream and non stream responses from LLMs and fits them in StreamEvent resposenstructure. 
 |
 |-- The chat_completion() func : main func to get stream or non-stream response. It also handles retrying mechanism and error handling 
 |-- The _stream_response() func : a private func that handles stream response from LLM . It returns chunk by chunk by using 'yield' ,   thus working as an Async generator
 |-- The _non_stream_response() func : 'yields' the non streamed response by acting as a generator 
StreamEvent : converts response from different providers into a common general format .
AgentEvent : Handles the info required for agent to work , like tool_calls, context , sessions , tool_results etc.

Agent : 
 |-- run() func: initialises the agent , adds user message to context , then runs agentic loop and then ends the agent
 |-- agentic_loop() func: will run a loop to handle events coming from chat_completion() method execution
 |-- the __aenter__ and __aexit__ are async enter and exit magic functions that enable us to call Agent() class with the 'with' keyword in main.py

