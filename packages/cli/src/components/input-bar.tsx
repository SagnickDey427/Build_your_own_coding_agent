import { TextareaRenderable } from "@opentui/core";
import { useRenderer } from "@opentui/react";
import { useCallback, useEffect, useRef } from "react";
import { useCommandMenu } from "./commands/hooks/use-command-menu";
import type { Command } from "./commands/types";
import { CommandMenu } from "./commands";

type InputBarProps = {
  onSubmit: (text?:string) => void;
  disabled?: boolean;
};

export function InputBar({ onSubmit, disabled = false }: InputBarProps) {
  const textareaRef = useRef<TextareaRenderable>(null);
  const onsubmitRef = useRef<() => void>(() => { });
  const renderer = useRenderer();


  const {
    showCommandMenu,
    commandQuery,
    selectedIndex,
    scrollRef,
    handleContentChange,
    resolveCommand,
    setSelectedIndex
  } = useCommandMenu();

  const handleCommandExecute = useCallback((index:number)=>{
    const command = resolveCommand(index);
    handleCommand(command);
  },[]);

  const handleTextareaContentChange = useCallback(()=>{
    const textarea = textareaRef.current;
    if(!textarea) return;

    handleContentChange(textarea.plainText);
  },[]);

  const handleCommand = useCallback((command:Command | undefined)=>{
    const textarea = textareaRef.current;
    if(!textarea || !command) return;

    textarea.setText("");
    if(command.action){  //If the command has an action then execute it.
      command.action({  // it is the context that action needs 
        exit: ()=> renderer.destroy(),
      });
    } else {
      textarea.insertText(command.value + " ");
    }
  },[renderer]);

  const handleSubmit = useCallback(()=>{
    if(disabled) return;
    const textarea = textareaRef.current;
    if(!textarea) return;

    const text = textarea.plainText.trim();
    if(text.length === 0) return;

    onSubmit(text);
  },[disabled,onSubmit]);

  // Wire up textarea submit handler so it always reads the latest state. T fix the error : Couldn't get the latest value every time i submit.
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.onSubmit = () => {
      onsubmitRef.current();
    }
  }, []);

  // Onsubmit executes the command instead of submitting if there is a command , else just submits it.
  onsubmitRef.current = () => {
    if (disabled) return;
    if (showCommandMenu) {
      const command = resolveCommand(selectedIndex);
      handleCommand(command);
      return;
    }

    handleSubmit();
  }



  return (
    <>
      {showCommandMenu && (
        <box>
          <CommandMenu
            query={commandQuery}
            selectedIndex={selectedIndex}
            scrollRef={scrollRef}
            onSelect={setSelectedIndex}
            onExecute={handleCommandExecute}
          />
        </box>
      )}
      <textarea
        placeholder={'Ask anything... "Fix a bug in the database"'}
        height={3}
        keyBindings={[
          { name: "return", action: "submit" },
          { name: "return", shift: true, action: "newline" },
        ]}
        ref={textareaRef}
        onContentChange={handleTextareaContentChange}
        onSubmit={handleSubmit}
        style={{
          width: "100%",
          backgroundColor: "#1B1A24",
          focusedBackgroundColor: "#1B1A24",
          textColor: "#D4D4D8",
          focusedTextColor: "#FFFFFF",
          placeholderColor: "#777681",
          wrapMode: "word",
        }}
      />
    </>
  );
}