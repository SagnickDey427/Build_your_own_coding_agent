# OpenTUI Input Bar & Command Menu --- Concepts to Understand

These notes summarize the concepts behind the tutorial's `InputBar` and
`useCommandMenu` implementation. The goal is not to memorize every line
of code. You should be able to explain **what each part is responsible
for, how data moves through the components, and why the implementation
is structured this way**.

------------------------------------------------------------------------

## 1. Overall architecture

The feature is made of three main parts:

1.  **`InputBar` component** --- renders the textarea and command menu,
    connects UI events to the logic, and decides whether Enter should
    execute a command or submit a prompt.
2.  **`useCommandMenu` custom hook** --- manages command-menu state,
    filters commands, tracks the highlighted command, and handles
    keyboard navigation.
3.  **`CommandMenu` component** --- displays the filtered commands and
    reports selection or execution events back to `InputBar`.

A useful way to think about the separation:

  Part               Main responsibility
  ------------------ ---------------------------------------------------
  `InputBar`         Connect the input UI to application behavior
  `useCommandMenu`   Manage command-menu logic and state
  `CommandMenu`      Display the available commands and user selection

The hook does not render UI. The component does not need to implement
all the filtering and navigation logic itself.

## 2. The complete user workflow

Imagine the user types `/model` into the textarea.

1.  The user types into the OpenTUI textarea.
2.  The textarea's `onContentChange` event runs.
3.  `handleTextareaContentChange` reads the current text from
    `textareaRef.current.plainText`.
4.  It passes that text to `handleContentChange` from `useCommandMenu`.
5.  The hook updates `textValue`, resets the selected index, and checks
    whether the text looks like a slash command.
6.  The hook derives `commandQuery` by removing the leading `/`.
7.  `getFilteredCommands(commandQuery)` produces the matching commands.
8.  `InputBar` sees `showCommandMenu === true` and renders
    `CommandMenu`.
9.  The user moves through the list with the arrow keys or selects an
    item with the mouse.
10. When the user presses Enter while the menu is open, the selected
    command is resolved and handled.
11. A command may either run an action immediately or insert command
    text into the textarea for the user to complete.
12. If the menu is not open, Enter follows the normal prompt-submission
    path.

The key idea: **Enter has two possible meanings**. It executes the
highlighted slash command when the command menu is open; otherwise, it
submits the user's prompt.

------------------------------------------------------------------------

## 3. React state: `useState`

The custom hook uses three pieces of state:

``` tsx
const [textValue, setTextValue] = useState("");
const [selectedIndex, setSelectedIndex] = useState(0);
const [showCommandMenu, setShowCommandMenu] = useState(false);
```

### `textValue`

Stores the latest text read from the textarea. The hook uses it to
determine the slash-command query.

### `selectedIndex`

Stores the index of the currently highlighted command in the filtered
command list.

For example, if the filtered list is:

``` text
0  /help
1  /model
2  /clear
```

and `selectedIndex` is `1`, `/model` is highlighted.

### `showCommandMenu`

Controls whether the command menu should be displayed.

When state changes, React re-renders the component using the updated
values.

Be able to explain: - What state each variable represents. - Why the
selected index resets when the query changes. - Why the menu's
visibility is state rather than a normal local variable.

------------------------------------------------------------------------

## 4. Refs: `useRef` and imperative access

The hook has:

``` tsx
const scrollRef = useRef<ScrollBoxRenderable>(null);
```

The input component has:

``` tsx
const textareaRef = useRef<TextareaRenderable>(null);
```

A ref provides a persistent object whose `.current` property can point
to an underlying UI object.

Unlike state, changing `.current` does **not** cause a React re-render.

### `textareaRef`

This gives the component direct access to the OpenTUI textarea
renderable. The code uses it to:

-   Read the current text with `textarea.plainText`.
-   Clear the input with `textarea.setText("")`.
-   Insert text with `textarea.insertText(...)`.
-   Assign or access the textarea's submit behavior.

### `scrollRef`

This points to the command menu's scrollbox. The hook uses it to:

-   Read `scrollTop`.
-   Read the visible viewport height.
-   Scroll to a particular list position.

### Why use refs here?

React state is useful for values that affect what should render. Refs
are useful when code needs to interact with an imperative object, such
as a textarea or scrollbox.

A ref starts as `null` because the UI object does not exist until the
component has mounted and the ref has been attached.

Be able to explain the difference:

  -----------------------------------------------------------------------
  `useState`                          `useRef`
  ----------------------------------- -----------------------------------
  Stores render-related state         Stores a persistent mutable
                                      reference

  Updating it triggers a re-render    Updating `.current` does not
                                      trigger a re-render

  Used for menu visibility and        Used for textarea and scrollbox
  selection                           instances
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 5. Derived values: `commandQuery`

The hook calculates:

``` tsx
const commandQuery =
  showCommandMenu && textValue.startsWith("/")
    ? textValue.slice(1)
    : "";
```

This is a **derived value**: it is calculated from existing state rather
than stored separately.

-   `startsWith("/")` checks whether the text begins with a slash.
-   `slice(1)` returns the text after the first character, removing `/`.
-   If the menu is not open or the text does not start with `/`, the
    query becomes an empty string.

Examples:

  Text in textarea   `commandQuery` when menu is open
  ------------------ ----------------------------------
  `/`                `""`
  `/model`           `"model"`
  `/help`            `"help"`

The slash is the command trigger; the remaining text is the search
query.

------------------------------------------------------------------------

## 6. `useMemo` and filtering commands

``` tsx
const filteredCommands = useMemo(
  () => getFilteredCommands(commandQuery),
  [commandQuery]
);
```

`getFilteredCommands` is responsible for finding commands that match the
query.

`useMemo` caches the result and recalculates it when `commandQuery`
changes.

Why use it? - Filtering does not need to run again if the query has not
changed. - It makes the dependency of the filtered list explicit. - It
can avoid unnecessary work if filtering becomes more expensive.

Important: `useMemo` is a performance optimization, not a replacement
for state. The filtered list is derived from the query; it is not
independently managed state.

Be able to explain what the dependency array `[commandQuery]` means.

------------------------------------------------------------------------

## 7. Detecting slash commands: `handleContentChange`

The hook's content-change handler performs several jobs:

1.  Saves the latest textarea content in `textValue`.
2.  Resets `selectedIndex` to `0`, so a new query starts at the first
    result.
3.  Resets the scrollbox to the top if it exists.
4.  Checks whether the text starts with `/`.
5.  Opens the menu if the text starts with `/` and the part after the
    slash does not contain a space; otherwise, it closes the menu.

The key check is:

``` tsx
const prefix = text.startsWith("/") ? text.slice(1) : null;

if (prefix !== null && !prefix.includes(" ")) {
  setShowCommandMenu(true);
} else {
  setShowCommandMenu(false);
}
```

This is a simple command-input rule: - `/help` can show the command
menu. - `/model` can show the command menu. - `hello` does not show
it. - `/model something` closes it because the command name has moved
into an argument-entry phase.

### A small logic/comment mismatch

The tutorial comment says that typing only `/` should not show the
scrollbox. However, with the condition above, `prefix` is an empty
string, which is not `null` and does not contain a space. Therefore, the
menu **will** be shown for `/`.

If the intended behavior is to hide the menu for a slash alone, the
condition also needs to check that `prefix.length > 0`.

------------------------------------------------------------------------

## 8. Resolving a command is not the same as executing it

The hook defines:

``` tsx
const resolveCommand = (index: number): Command | undefined => {
  const command = filteredCommands[index];

  if (command) {
    setShowCommandMenu(false);
  }

  return command;
};
```

This function: 1. Looks up a command at the supplied index. 2. Hides the
menu if a valid command exists. 3. Returns the command object, or
`undefined` if no command exists.

It does **not** execute the command.

This separation is important: - `resolveCommand` belongs to the
command-menu logic. - `handleCommand` belongs to the input component and
decides what to do with the selected command.

The returned `Command` object may contain fields such as `value` or
`action`, depending on the project's `Command` type.

------------------------------------------------------------------------

## 9. Keyboard navigation with `useKeyboard`

The hook listens for keyboard input:

``` tsx
useKeyboard((key) => {
  if (!showCommandMenu) return;

  // Handle up and down arrows
});
```

The early return means arrow-key navigation is handled only while the
command menu is open.

### Up arrow

The code: 1. Calls `key.preventDefault()` so the key does not perform
its normal behavior. 2. Decreases the selected index by one. 3. Uses
`Math.max(0, i - 1)` to prevent the index from going below zero. 4.
Checks whether the new selection is above the visible scroll area. 5.
Scrolls upward if necessary.

### Down arrow

The code: 1. Prevents the default key behavior. 2. Keeps the index at
`0` if there are no filtered commands. 3. Increases the index by one. 4.
Uses `Math.min(filteredCommands.length - 1, i + 1)` to prevent selecting
beyond the last command. 5. Checks whether the new selection is below
the visible area. 6. Scrolls down if necessary.

### Important JavaScript concept: functional state updates

The code uses:

``` tsx
setSelectedIndex((i) => i + 1);
```

This form receives the previous state value (`i`) and calculates the
next value from it.

It is useful when the new state depends on the previous state. It avoids
relying on a potentially outdated value captured by a closure.

### Important scrolling concepts

-   `scrollTop`: the current top position of the scrollbox.
-   `viewport.height`: how many rows are visible.
-   `visibleEnd`: the last visible row index, calculated as
    `scrollTop + viewportHeight - 1`.

The hook scrolls only when the highlighted item would move outside the
visible viewport. This keeps the selected command visible while the user
navigates.

------------------------------------------------------------------------

## 10. The `InputBar` component and its props

The component receives:

``` tsx
type InputBarProps = {
  onSubmit: (text?: string) => void;
  disabled?: boolean;
};
```

-   `onSubmit` is a callback supplied by the parent component.
-   `disabled` optionally prevents the input from being submitted or
    commands from being handled.
-   `disabled = false` supplies a default value when the parent does not
    pass the prop.

The component does not decide what the application does with a submitted
prompt. It calls the parent's `onSubmit` callback and lets the parent
handle the next step.

If the component always submits a string, a stricter type such as
`(text: string) => void` may better represent the actual behavior.

------------------------------------------------------------------------

## 11. `useCallback`: memoizing event handlers

The component uses `useCallback` for functions such as:

-   `handleCommandExecute`
-   `handleTextareaContentChange`
-   `handleCommand`
-   `handleSubmit`

`useCallback` returns a memoized function and recreates it when one of
its dependencies changes.

Why use it? - It can keep a callback reference stable between renders. -
This can be useful when passing callbacks to child components or APIs
that depend on callback identity.

The dependency array matters. A callback that reads values or functions
from the component must account for those dependencies; otherwise, it
can keep using old values. This is commonly called a **stale closure**
problem.

Do not memorize "always use `useCallback`." Use it when stable function
identity is useful or required. It does not automatically make a
function faster.

### A dependency issue in the supplied code

The tutorial code declares `handleCommandExecute` before
`handleCommand`:

``` tsx
const handleCommandExecute = useCallback((index: number) => {
  const command = resolveCommand(index);
  handleCommand(command);
}, []);
```

The empty dependency array means the callback can retain the first
`resolveCommand` and `handleCommand` references. That can cause stale
behavior.

A correction must also respect JavaScript declaration order: simply
adding `handleCommand` to the dependency array here would read
`handleCommand` before its `const` declaration has initialized. A clean
fix is to declare `handleCommand` first, then declare
`handleCommandExecute` with the appropriate dependencies.

------------------------------------------------------------------------

## 12. Reading textarea content

The component defines:

``` tsx
const handleTextareaContentChange = useCallback(() => {
  const textarea = textareaRef.current;
  if (!textarea) return;

  handleContentChange(textarea.plainText);
}, []);
```

The sequence is:

1.  Get the textarea instance from the ref.
2.  Exit if the ref is not ready.
3.  Read its current text using `plainText`.
4.  Pass the text to the custom hook.

This is how the OpenTUI textarea's current content reaches the React
command-menu logic.

The `onContentChange` prop connects the textarea event to this handler.

------------------------------------------------------------------------

## 13. Executing or inserting a command: `handleCommand`

``` tsx
const handleCommand = useCallback((command: Command | undefined) => {
  const textarea = textareaRef.current;
  if (!textarea || !command) return;

  textarea.setText("");

  if (command.action) {
    command.action({
      exit: () => renderer.destroy(),
    });
  } else {
    textarea.insertText(command.value + " ");
  }
}, [renderer]);
```

This is the point where the selected command's behavior is decided.

### First: validate the inputs

If the textarea is not available or the command is undefined, the
function exits.

### Second: clear the textarea

`textarea.setText("")` clears the current input.

### Third: choose the command behavior

There are two possible command types:

**A. Command with an `action`**

The action is called immediately. It receives a context object
containing:

``` tsx
{
  exit: () => renderer.destroy()
}
```

The `exit` function gives the command a way to destroy the OpenTUI
renderer. The command itself decides whether it needs to call it.

**B. Command without an `action`**

The command's `value` is inserted into the textarea, followed by a
space.

For example, selecting `/model` might insert:

``` text
/model 
```

The user can then type an argument or choose a model.

### Key distinction

-   `command.action` means execute behavior now.
-   `command.value` without an action means insert command text so the
    user can continue editing.

------------------------------------------------------------------------

## 14. Submitting a normal prompt: `handleSubmit`

``` tsx
const handleSubmit = useCallback(() => {
  if (disabled) return;

  const textarea = textareaRef.current;
  if (!textarea) return;

  const text = textarea.plainText.trim();
  if (text.length === 0) return;

  onSubmit(text);
}, [disabled, onSubmit]);
```

This handler: 1. Prevents submission when disabled. 2. Gets the textarea
instance. 3. Reads its current text. 4. Calls `trim()` to remove
whitespace from the beginning and end. 5. Ignores empty input. 6. Calls
the parent's `onSubmit` with the prompt.

`trim()` does not remove all internal spaces. For example,
`"fix   this bug"` remains `"fix   this bug"`; only leading and trailing
whitespace is removed.

This component delegates the actual prompt processing to its parent.

------------------------------------------------------------------------

## 15. `useEffect`, event handlers, and stale values

The tutorial uses:

``` tsx
const onsubmitRef = useRef<() => void>(() => {});

useEffect(() => {
  const textarea = textareaRef.current;
  if (!textarea) return;

  textarea.onSubmit = () => {
    onsubmitRef.current();
  };
}, []);
```

Then, during each render, it updates:

``` tsx
onsubmitRef.current = () => {
  if (disabled) return;

  if (showCommandMenu) {
    const command = resolveCommand(selectedIndex);
    handleCommand(command);
    return;
  }

  handleSubmit();
};
```

### What problem is this solving?

The textarea's submit callback needs to use the latest values of: -
`disabled` - `showCommandMenu` - `selectedIndex` - `resolveCommand` -
`handleCommand` - `handleSubmit`

If an event listener is registered once and keeps an old function
closure, it may use outdated values. This is the stale-closure problem.

### How the ref pattern works

1.  `useEffect` runs after the component mounts.
2.  It assigns one submit callback to the textarea.
3.  That callback does not contain the changing decision logic itself.
    It calls `onsubmitRef.current()`.
4.  On each render, `onsubmitRef.current` is updated to a function that
    sees the latest render's values.
5.  When the user submits, the stable textarea callback calls the latest
    function stored in the ref.

In short:

**Stable event callback → mutable ref → latest submit logic.**

This is a common pattern when an external or imperative API stores an
event callback but the logic needs current React values.

### A detail to review in the supplied component

The JSX also passes:

``` tsx
onSubmit={handleSubmit}
```

But the effect assigns a new function to `textarea.onSubmit`. Depending
on the OpenTUI API's event-prop behavior, this may be redundant or may
overwrite the JSX handler. The component should use one clearly defined
submit-handler path. Verify the exact behavior against the OpenTUI
version being used rather than assuming both handlers are combined.

------------------------------------------------------------------------

## 16. Conditional rendering of the command menu

The component contains:

``` tsx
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
```

This is conditional rendering.

-   If `showCommandMenu` is `true`, React renders the menu.
-   If it is `false`, the menu is not rendered.

The parent passes the information and callbacks the menu needs: -
`query`: current search query. - `selectedIndex`: highlighted item. -
`scrollRef`: reference to the scrollbox. - `onSelect`: callback for
changing the highlighted item. - `onExecute`: callback for executing the
chosen item.

The menu is therefore a child UI component that communicates with its
parent through props and callbacks.

------------------------------------------------------------------------

## 17. Enter and Shift+Enter keybindings

The textarea is configured with:

``` tsx
keyBindings={[
  { name: "return", action: "submit" },
  { name: "return", shift: true, action: "newline" },
]}
```

The intended interaction is:

-   **Enter**: submit the textarea.
-   **Shift+Enter**: insert a newline.

The textarea's submit event then reaches the submit logic described
above. That logic decides whether to execute a selected command or
submit the prompt.

Keybinding configuration is library-specific. If the keys do not behave
as expected, check the installed OpenTUI version and its keybinding API
rather than assuming syntax from another version.

------------------------------------------------------------------------

## 18. Important TypeScript concepts in this code

You should be comfortable explaining these types and syntax patterns:

### Optional property

``` tsx
disabled?: boolean;
```

The property may be omitted.

### Default parameter value

``` tsx
function InputBar({ disabled = false }: InputBarProps) {}
```

If no value is passed, `disabled` defaults to `false`.

### Function type

``` tsx
onSubmit: (text?: string) => void;
```

A callback that accepts an optional string and returns no meaningful
value.

### Union with `undefined`

``` tsx
Command | undefined
```

The value may be a `Command` or may be missing.

### Generic type argument

``` tsx
useRef<TextareaRenderable>(null);
```

The generic describes the type expected in the ref.

### Optional chaining / null checks

The tutorial often checks a ref before using it:

``` tsx
if (!textarea) return;
```

This prevents trying to access properties on `null` or `undefined`.

### Arrow functions

``` tsx
() => renderer.destroy()
```

This creates a function that calls `renderer.destroy()` when invoked. It
does not call `destroy()` immediately.

------------------------------------------------------------------------

## 19. The full Enter-key decision flow

This is the central piece of behavior to be able to explain:

``` text
User presses Enter
        |
        v
Textarea submit event
        |
        v
Call the latest function in onsubmitRef.current
        |
        v
Is the input disabled?
   | Yes                 | No
   v                     v
Return             Is command menu open?
                       | Yes              | No
                       v                  v
                Resolve selected       Submit normal
                command                prompt
                       |
                       v
                Handle command
                       |
              +--------+---------+
              |                  |
         Has action?          No action
              |                  |
              v                  v
        Execute action      Insert command
        immediately         text into textarea
```

------------------------------------------------------------------------

## 20. Potential implementation issues to recognize

These are useful code-review observations. They do not change the
overall architecture, but you should understand them.

1.  **Unused import:** `RefObject` is imported in the hook but is not
    used in the supplied code. Remove unused imports.
2.  **Slash-only comment mismatch:** the code currently opens the menu
    for `/`, despite the comment saying it should not.
3.  **Stale callback risk:** `handleCommandExecute` uses an empty
    dependency array while referencing functions that can change between
    renders.
4.  **Declaration order:** if adding `handleCommand` to that callback's
    dependencies, declare `handleCommand` first to avoid accessing it
    before its `const` initialization.
5.  **Submit handler duplication:** `onSubmit={handleSubmit}` and the
    imperative `textarea.onSubmit = ...` assignment may conflict or be
    redundant. Verify the library behavior and keep one clear path.
6.  **Callback dependencies:** `handleTextareaContentChange` has an
    empty dependency array while referencing `handleContentChange`.
    Review whether that function should be included in the dependencies
    or memoized by the custom hook.
7.  **Optional submit text:** the prop type permits `undefined`, but the
    current `handleSubmit` only calls `onSubmit` with a non-empty
    string. Consider whether the type should require `string`.

Do not blindly change code just to remove every warning. First
understand what value a callback captures and when that callback is
invoked.

------------------------------------------------------------------------

## 21. Questions you should be able to answer without looking at the code

### Architecture

-   What are the responsibilities of `InputBar`, `useCommandMenu`, and
    `CommandMenu`?
-   Why is command-menu logic placed in a custom hook?
-   Why does the hook return values and functions instead of rendering
    the menu?

### State and refs

-   What does each of the three state variables represent?
-   Why is `selectedIndex` reset when the input changes?
-   What is the difference between `useState` and `useRef`?
-   Why does the textarea need a ref?
-   Why does the scrollbox need a ref?

### Filtering and navigation

-   How does typing `/model` produce the query `model`?
-   What does `useMemo` do here?
-   How are matching commands obtained?
-   How do the up and down arrows update the selected index?
-   How does the code prevent selection from going outside the list?
-   How does the scrollbox keep the selected item visible?

### Command execution

-   What is the difference between resolving a command and executing it?
-   What happens when a command has an `action`?
-   What happens when it only has a `value`?
-   Why is the textarea cleared before handling the command?

### Submission and React behavior

-   What happens when Enter is pressed while the command menu is open?
-   What happens when Enter is pressed while the menu is closed?
-   Why is `trim()` used?
-   Why is `onSubmit` passed from the parent?
-   What is a stale closure?
-   How does `onsubmitRef` help the textarea use the latest submit
    logic?
-   What does the `useEffect` do, and why does it have an empty
    dependency array?

### TypeScript

-   What does `Command | undefined` mean?
-   What does `disabled?: boolean` mean?
-   What does `useRef<TextareaRenderable>(null)` mean?
-   Why does `() => renderer.destroy()` not execute immediately?

------------------------------------------------------------------------

## 22. Suggested learning order

Study the implementation in this order:

1.  **Component architecture** --- understand which file owns UI, state,
    and behavior.
2.  **Basic React state** --- understand `useState` and re-rendering.
3.  **Refs** --- understand how React code accesses OpenTUI renderable
    instances.
4.  **Input change flow** --- trace text from the textarea into the
    hook.
5.  **Derived query and filtering** --- understand `startsWith`,
    `slice`, `useMemo`, and `getFilteredCommands`.
6.  **Menu rendering** --- understand conditional rendering and props.
7.  **Keyboard navigation** --- understand functional state updates and
    scroll calculations.
8.  **Command handling** --- understand the difference between actions
    and inserted command text.
9.  **Prompt submission** --- understand validation and the parent
    callback.
10. **Stale closures and the submit ref** --- understand why the latest
    callback is needed.
11. **Code review** --- identify the implementation issues listed above.

## Final learning target

You do not need to memorize every OpenTUI property or React hook
signature.

You should be able to:

-   Draw the architecture from memory.
-   Explain the full path from typing a character to updating the
    command menu.
-   Explain the full path from pressing Enter to either executing a
    command or submitting a prompt.
-   Explain why state is used for visible UI data and refs are used for
    imperative renderable objects.
-   Explain how filtering, selection, keyboard navigation, and scrolling
    work together.
-   Explain how the component communicates with its parent through props
    and callbacks.
-   Identify stale-closure risks and understand why dependency arrays
    matter.
-   Read the TypeScript types and understand what values each function
    accepts and returns.

If you can explain those ideas in your own words and make a small change
to the behavior without copying a solution, you understand the
implementation.
