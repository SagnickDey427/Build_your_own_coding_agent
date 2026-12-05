import type { ScrollBoxRenderable } from "@opentui/core";
import type { RefObject } from "react";

export type CommandContext = {
    exit : ()=>void
};

export type Command ={
    name: string,
    description:string,
    value:string,
    action?:(ctx:CommandContext)=> void | Promise<void>
};

// type for command menu props 
export type CommandMenuProps = {
    query:string,
    selectedIndex:number,
    scrollRef : RefObject<ScrollBoxRenderable|null>,
    onSelect : (index : number) =>void,
    onExecute : (index:number) => void
};
//type for return value of use-command-menu hook
export type UseCommandMenuReturn = {
    showCommandMenu : boolean,
    commandQuery : string,
    selectedIndex : number,
    scrollRef : RefObject<ScrollBoxRenderable | null >,
    handleContentChange : (text : string) => void,
    resolveCommand : (index : number) => Command | undefined,
    setSelectedIndex : (index:number) => void
};