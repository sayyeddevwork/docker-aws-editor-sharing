import { useEffect, useRef } from "react";
import { Editor } from "@monaco-editor/react";
import { MonacoBinding } from "y-monaco";

/**
 * EditorPanel
 *
 * Props:
 *   ytext    — Y.Text shared type (from parent's Y.Doc)
 *   awareness — provider.awareness (from parent's SocketIOProvider)
 */
export default function EditorPanel({ ytext, awareness }) {
  const editorRef = useRef(null);
  const bindingRef = useRef(null);

  const handleMount = (editor) => {
    editorRef.current = editor;

    // Create the binding once the editor is ready.
    // awareness may already be set here; if not, it's set via prop update.
    bindingRef.current = new MonacoBinding(
      ytext,
      editor.getModel(),
      new Set([editor]),
      awareness
    );
  };

  // Destroy binding when unmounting to avoid memory leaks.
  useEffect(() => {
    return () => {
      bindingRef.current?.destroy();
    };
  }, []);

  return (
    <section className="h-full w-3/4 bg-amber-50 p-4 rounded-lg overflow-hidden">
      <Editor
        height="100%"
        defaultLanguage="javascript"
        defaultValue="// Start collaborating…"
        theme="vs-dark"
        onMount={handleMount}
        options={{
          fontSize: 14,
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
        }}
      />
    </section>
  );
}
