import type { Command } from "./types";

export const COMMANDS : Command[] = [
    {
        name:"new",
        description : "Initiates a new session",
        value:"/new",
    },
    {
        name:"exit",
        description:"Exit the current conversation",
        value:"/exit",
        action:(ctx) =>{
            ctx.exit();
        }
    }
];