type InputBarProps = {
  onSubmit: () => void;
};

export function InputBar({ onSubmit }: InputBarProps) {
  const handleSubmit = () => {
    onSubmit();
  };

  return (
    <textarea
      placeholder={'Ask anything... "Fix a bug in the database"'}
      height={3}
      keyBindings={[
        { name: "return", action: "submit" },
        { name: "return", shift:true,  action: "newline" },
      ]}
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
  );
}