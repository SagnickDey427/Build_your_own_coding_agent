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
