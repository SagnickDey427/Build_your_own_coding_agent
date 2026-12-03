import { createCliRenderer, TextAttributes } from "@opentui/core";
import { createRoot } from "@opentui/react";
import { Header } from "./components/header";
import { PromptInput } from "./components/prompt-input";

function App() {
  return (
    <box alignItems="center" justifyContent="center" gap={1.5} width="100%" height="100%" backgroundColor="#0D0D12">
      <Header/>
      <PromptInput/>
    </box>
  );
}

const renderer = await createCliRenderer();
createRoot(renderer).render(<App />);
