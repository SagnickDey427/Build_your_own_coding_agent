export function StatusBar() {
  return (
    <box
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 2,
        height: 1,
      }}
    >
      <text fg="#35D9D0">Build</text>

      <text fg="#666570">›</text>

      <text fg="#A1A1AA">Qwen 2.5 Coder 1.5B</text>
    </box>
  );
}