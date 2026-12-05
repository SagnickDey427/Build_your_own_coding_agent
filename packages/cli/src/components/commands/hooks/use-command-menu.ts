import {useRef, useState, useMemo, type RefObject} from "react";
import { ScrollBoxRenderable } from "@opentui/core";
import { useKeyboard } from "@opentui/react";
import { getFilteredCommands } from "../filter-commands";
import type {Command, UseCommandMenuReturn} from "../types";

//Left to implement , start from 46:34
/*export function useCommandMenu() : UseCommandMenuReturn {
    const [textValue, setTextValue] = useState("");
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [showCommandMenu, setShowCommandMenu] = useState(false);
    const scrollRef = useRef<ScrollBoxRenderable>(null);
    const commandQuery = showCommandMenu && textValue.startsWith("/") ? textValue.slice(1) : "";
    const filteredCommands = useMemo(()=>getFilteredCommands(commandQuery),[commandQuery]);


}*/