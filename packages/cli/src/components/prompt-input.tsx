import { InputBar } from "./input-bar.tsx";
import { StatusBar } from "./status-bar.tsx";

export function PromptInput() {
    const handleSubmit = ()=> {};
  return (
    <box
      style={{
        width: "100%",
        flexDirection: "row",
        backgroundColor: "#1B1A24",
      }}
    >
      <box
        style={{
          width: 1,
          backgroundColor: "#35D9D0",
        }}
      />

      {/* Main input container */}
      <box
        style={{
          flexGrow: 1,
          flexDirection: "column",
          paddingLeft: 2,
          paddingRight: 2,
          paddingTop: 1,
          paddingBottom: 1,
          gap: 1,
        }}
      >
        <InputBar onSubmit={handleSubmit}/>
        <StatusBar />
      </box>
    </box>
  );
}