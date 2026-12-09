/*
handleContentChange - takes the inputted text from textarea and sets it to textValue state and set showCommandValue to true
resolveCommand - returns the command for a given index and if a valid command is found then close the commandMenu also.
useKeyboard - handles the keyboard arrow key pressing logic , it updates the selectedindex and scrollbox ui 
*/


import {useRef, useState, useMemo, type RefObject} from "react";
import { ScrollBoxRenderable } from "@opentui/core";
import { useKeyboard } from "@opentui/react";
import { getFilteredCommands } from "../filter-commands";
import type {Command, UseCommandMenuReturn} from "../types";

export function useCommandMenu() : UseCommandMenuReturn {
    const [textValue, setTextValue] = useState("");
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [showCommandMenu, setShowCommandMenu] = useState(false);
    const scrollRef = useRef<ScrollBoxRenderable>(null);
    const commandQuery = showCommandMenu && textValue.startsWith("/") ? textValue.slice(1) : "";
    const filteredCommands = useMemo(()=>getFilteredCommands(commandQuery),[commandQuery]);

    const handleContentChange = (text:string)=>{
        setTextValue(text);
        setSelectedIndex(0);
        const scrollbox = scrollRef.current;
        if(scrollbox){
            scrollbox.scrollTo(0);
        }
        const prefix = text.startsWith("/") ? text.slice(1) : null;

        // If user searches / only , we'll not show the scrollbox
        if(prefix !== null && !prefix.includes(" ")){
            setShowCommandMenu(true);
        } else{
            setShowCommandMenu(false);
        }
    };


    //Resolve a command at a specific index (returns the command , caller handles execution)
    const resolveCommand = (index: number): Command | undefined => {
        const command = filteredCommands[index];
        if(command){
            setShowCommandMenu(false);
        }
        return command;
    };

    //Arrow keys move selection; the list follows along when the highlight goes off-screen
    useKeyboard((key)=>{
        if(!showCommandMenu) return;
        if(key.name === "up"){
            key.preventDefault();
            setSelectedIndex((i:number)=>{
                const newIndex = Math.max(0,i-1);

                const sb = scrollRef.current;
                if(sb && newIndex < sb.scrollTop){
                    sb.scrollTo(newIndex);
                }
                return newIndex;
            });
        } else if (key.name === "down"){
            key.preventDefault();
            setSelectedIndex((i:number)=>{
                if(filteredCommands.length === 0) return 0;
                const newIndex = Math.min(filteredCommands.length-1, i+1);
                const sb = scrollRef.current;
                if(sb){
                    const viewportHeight = sb.viewport.height;
                    const visibleEnd = sb.scrollTop + viewportHeight -1;
                    if(newIndex > visibleEnd){
                        sb.scrollTo(newIndex - viewportHeight + 1);
                    }
                }
                return newIndex;
            })
        }
    });

    return {
        showCommandMenu,
        commandQuery,
        selectedIndex,
        scrollRef,
        handleContentChange,
        resolveCommand,
        setSelectedIndex
    };
};