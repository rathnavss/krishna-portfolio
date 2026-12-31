/* DebateDesk bundled sample plugins.
   Use these as examples. Copy one, change the id and hotkeys, and load it
   from the Plugins window. Full docs: docs/plugins.html */

DebateDeskPlugins.register({
  id: "word-count",
  name: "Word count and read time",
  description: "Shows the word count and reading time for the open document.",
  version: "1.0.0",
  author: "DebateDesk",
  hotkeys: [
    {
      keys: "Mod+Alt+W",
      label: "Show word count and read time",
      run(api) {
        api.toast(api.getWordCount() + " words · " + api.getReadTime() + " at 150 words per minute");
      },
    },
  ],
});

DebateDeskPlugins.register({
  id: "insert-date",
  name: "Insert today's date",
  description: "Inserts today's date as plain text at the cursor.",
  version: "1.0.0",
  author: "DebateDesk",
  hotkeys: [
    {
      keys: "Mod+Alt+D",
      label: "Insert today's date",
      run(api) {
        if (!api.isEditorOpen()) {
          api.toast("Open a document first.", true);
          return;
        }
        const now = new Date();
        const text = now.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
        api.insertText(text);
        api.toast("Inserted " + text + ".");
      },
    },
  ],
});
