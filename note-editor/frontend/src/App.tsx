import { useEffect, useState } from "react";

export default function App() {
  const [text, setText] = useState("");
  const [saveMessage, setSaveMessage] = useState("");

  useEffect(() => {
    async function loadNote() {
      const response = await fetch("/api/note");
      if (!response.ok) {
        console.error("Could not load note:", response.status);
        return;
      }

      const note = await response.json();
      setText(note.text);
    }

    loadNote().catch(console.error);
  }, []);

  async function handleSave() {
    const response = await fetch("/api/note", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });

    if (response.ok) {
      setSaveMessage("Note saved.");
    } else {
      setSaveMessage(`Save failed (HTTP ${response.status}).`);
    }
  }
  return (
    <main>
      <h1>My note</h1>
      <label htmlFor="note">Note text</label>
      <textarea
        id="note"
        value={text}
        onChange={(event) => {
          setText(event.currentTarget.value);
          setSaveMessage("Unsaved changes.");
        }}
      />
      <p>Characters: {text.length}</p>
      <button type="button" onClick={handleSave}>
        Save
      </button>
      <output>{saveMessage}</output>
    </main>
  );
}
