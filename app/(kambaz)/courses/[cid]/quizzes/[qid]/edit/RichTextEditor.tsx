"use client";
import { useEffect, useRef } from "react";

export default function RichTextEditor({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const editor = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (editor.current && editor.current.innerHTML !== value) editor.current.innerHTML = value;
  }, [value]);
  const format = (command: string) => {
    editor.current?.focus();
    document.execCommand(command);
    onChange(editor.current?.innerHTML || "");
  };
  return <div className="rounded border border-gray-300">
    <div className="flex gap-2 border-b bg-gray-100 p-2">
      {[["bold", "Bold"], ["italic", "Italic"], ["underline", "Underline"], ["insertUnorderedList", "Bullets"], ["insertOrderedList", "Numbering"]].map(([command, label]) => <button key={command} type="button" className="rounded border bg-white px-2 py-1" onMouseDown={e => e.preventDefault()} onClick={() => format(command)}>{label}</button>)}
    </div>
    <div ref={editor} contentEditable suppressContentEditableWarning role="textbox" aria-label="Rich text" aria-multiline="true" className="min-h-32 p-3 outline-none [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-6 [&_ol]:pl-6" onInput={e => onChange(e.currentTarget.innerHTML)} onPaste={e => { e.preventDefault(); document.execCommand("insertText", false, e.clipboardData.getData("text/plain")); onChange(editor.current?.innerHTML || ""); }}/>
  </div>;
}
