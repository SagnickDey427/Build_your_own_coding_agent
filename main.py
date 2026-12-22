import asyncio
import click

from agent.agent import Agent
from agent.events import AgentEventType

class CLI:
    def __init__(self):
        self.agent:Agent|None = None
        
    async def run_single(self, message:str): #Runs the agent
        async with Agent() as agent:
            self.agent = agent
            self._process_message(message) # Captures the events sent by agent.run() and displays to user accordingly
    async def _process_message(self,message:str)->str|None:
        if not self.agent: 
            return None
        async for event in self.agent.run(message):
            if event.type == AgentEventType.TEXT_DELTA:
                        content = event.data.get("content","")
                        # display on screen
                        


@click.command()
@click.argument("prompt", required=False)
def main(prompt:str|None):
    cli = CLI()
    # messages = [
    #         {
    #             "role":"user",
    #             "content":"What's up"
    #         }
    # ]
    if prompt:
        asyncio.run(cli.run_single(prompt))
    print("done")
    
    
asyncio.run(main())