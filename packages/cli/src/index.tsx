import { createCliRenderer, TextAttributes } from "@opentui/core";
import { createRoot } from "@opentui/react";
import { Header } from "./components/header";
import { PromptInput } from "./components/prompt-input";
import { ToastProvider } from "./providers/toast";

function App() {
  return (
    <ToastProvider>
      <box alignItems="center" justifyContent="center" gap={1.5} width="100%" height="100%" backgroundColor="#0D0D12">
        <Header />
        <PromptInput />
      </box>
    </ToastProvider>
  );
}

const renderer = await createCliRenderer();
createRoot(renderer).render(<App />);
