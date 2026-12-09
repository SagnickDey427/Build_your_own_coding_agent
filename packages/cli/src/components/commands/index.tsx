/*
This function is thr UI component for the command scroll box that'll open when user types /... , The params :
query - the string to match commands and filter out 
selectedIndex - currently selected command to show it visually diferent , if user presses something like down key , it shoulf change
scrollRef - If there are more commands that can be  visible at a time , so when user scrolls down , the scrollbox also should scroll down with it , to keep the selecctedindex within visual box.
onSelect - Callback to update the selectedindex command
onExecute - callback to execute the selected command.
*/


import { TextAttributes, type ScrollBoxRenderable } from "@opentui/core";
import { getFilteredCommands } from "./filter-commands";
import { COMMANDS } from "./command-menu";
import { type CommandMenuProps } from "./types";

const MAX_VISIBLE_ITEMS  = 8;
const COMMAND_COL_WIDTH = Math.max(...COMMANDS.map((cmd)=> cmd.name.length)) + 4;

export function CommandMenu ({query,selectedIndex, scrollRef, onSelect,onExecute}:CommandMenuProps){
    const filtered = getFilteredCommands(query);
    const visibleHeight = Math.min(filtered.length , MAX_VISIBLE_ITEMS);
    if(filtered.length == 0){
        return (
            <box paddingX={1}>
                <text attributes={TextAttributes.DIM}>No matching commands</text>
            </box>
        )
    }

    return (
        <scrollbox>
            {filtered.map((cmd,i)=>{
                const isSelected = i === selectedIndex;
                return (
                    <box
                        key={cmd.value}
                        flexDirection="row"
                        paddingX={1}
                        height={1}
                        overflow="hidden"
                        backgroundColor={isSelected ? "#89B4FA" : undefined}
                        onMouseMove={()=> onSelect(i)}
                        onMouseDown={()=> onExecute(i)}
                    >
                        <box width={COMMAND_COL_WIDTH} flexShrink={0}>
                            <text selectable={false} fg={isSelected ? "black" : "white"}>
                                /{cmd.name}
                            </text>
                        </box>
                    </box>
                )
            })}
        </scrollbox>
    )
}
