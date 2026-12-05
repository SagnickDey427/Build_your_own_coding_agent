import { COMMANDS } from "./command-menu";
import type { Command } from "./types";

export function getFilteredCommands(query:string) : Command[] {
    if(queueMicrotask.length == 0) return COMMANDS;
    return COMMANDS.filter((cmd)=>cmd.name.toLowerCase().startsWith(query.toLowerCase()));
} 