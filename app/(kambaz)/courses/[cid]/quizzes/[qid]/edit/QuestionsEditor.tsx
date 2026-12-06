"use client";
import { useState } from "react";
import type { Question } from "../../client";
import RichTextEditor from "./RichTextEditor";

const inputClass = "rounded border border-gray-300 px-3 py-2";
const buttonClass = "rounded border px-3 py-2";
const types = { MULTIPLE_CHOICE: "Multiple Choice", TRUE_FALSE: "True/False", FILL_IN_THE_BLANK: "Fill in the Blank" };

export default function QuestionsEditor({ questions, onChange }: { questions: Question[]; onChange: (questions: Question[]) => void }) {
  const [draft, setDraft] = useState<Question | null>(null);
  const [error, setError] = useState("");
  const update = (values: Partial<Question>) => setDraft(old => old ? { ...old, ...values } : old);
  const add = () => {
    setError("");
    setDraft({ _id: crypto.randomUUID(), title: "Question", type: "MULTIPLE_CHOICE", points: 1, question: "", choices: ["", ""], correctChoice: 0, correctAnswer: true, correctAnswers: [""] });
  };
  const save = () => {
    if (!draft) return;
    if (!draft.title.trim() || !Number.isFinite(draft.points) || draft.points < 0) { setError("Enter a title and valid points."); return; }
    if (draft.type === "MULTIPLE_CHOICE" && (!draft.choices.length || draft.choices.some(c => !c.trim()) || (draft.correctChoice ?? -1) < 0 || (draft.correctChoice ?? -1) >= draft.choices.length)) { setError("Enter choices and select the correct answer."); return; }
    if (draft.type === "FILL_IN_THE_BLANK" && (!draft.correctAnswers?.length || draft.correctAnswers.some(a => !a.trim()))) { setError("Enter possible correct answers."); return; }
    onChange(questions.some(q => q._id === draft._id) ? questions.map(q => q._id === draft._id ? draft : q) : [...questions, draft]);
    setDraft(null); setError("");
  };
  const editor = draft && <div className="space-y-4 rounded border p-4">
    <div className="flex flex-wrap gap-3">
      <label>Title <input className={inputClass} value={draft.title} onChange={e => update({ title: e.target.value })}/></label>
      <select className={inputClass} value={draft.type} onChange={e => update({ type: e.target.value as Question["type"] })}>{Object.entries(types).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
      <label>Points <input type="number" min={0} className={`${inputClass} w-24`} value={draft.points} onChange={e => update({ points: Number(e.target.value) })}/></label>
    </div>
    <RichTextEditor key={draft._id} value={draft.question} onChange={question => update({ question })}/>
    {draft.type === "MULTIPLE_CHOICE" && <div className="space-y-2"><h4 className="font-semibold">Answers</h4>{draft.choices.map((choice, i) => <div key={i} className="flex items-center gap-2"><input type="radio" name="correct-choice" aria-label={`Correct choice ${i+1}`} checked={draft.correctChoice === i} onChange={() => update({ correctChoice: i })}/><textarea className={`${inputClass} flex-1`} value={choice} onChange={e => update({ choices: draft.choices.map((c,j) => j === i ? e.target.value : c) })}/><button type="button" className={buttonClass} onClick={() => { const selected = draft.correctChoice ?? 0; update({ choices: draft.choices.filter((_,j) => j !== i), correctChoice: selected === i ? 0 : selected > i ? selected - 1 : selected }); }}>Remove</button></div>)}<button type="button" className={buttonClass} onClick={() => update({ choices: [...draft.choices, ""] })}>+ Add Answer</button></div>}
    {draft.type === "TRUE_FALSE" && <div className="space-y-2"><h4 className="font-semibold">Correct Answer</h4>{[true,false].map(value => <label key={String(value)} className="flex gap-2"><input type="radio" name="true-false" checked={draft.correctAnswer === value} onChange={() => update({ correctAnswer: value })}/>{value ? "True" : "False"}</label>)}</div>}
    {draft.type === "FILL_IN_THE_BLANK" && <div className="space-y-2"><h4 className="font-semibold">Possible Correct Answers</h4>{(draft.correctAnswers || []).map((answer,i) => <div key={i} className="flex gap-2"><input className={`${inputClass} flex-1`} value={answer} onChange={e => update({ correctAnswers: (draft.correctAnswers || []).map((a,j) => j === i ? e.target.value : a) })}/><button type="button" className={buttonClass} onClick={() => update({ correctAnswers: (draft.correctAnswers || []).filter((_,j) => j !== i) })}>Remove</button></div>)}<button type="button" className={buttonClass} onClick={() => update({ correctAnswers: [...(draft.correctAnswers || []), ""] })}>+ Add Answer</button><p className="text-sm text-gray-600">Answers are case insensitive.</p></div>}
    {error && <p className="text-red-700">{error}</p>}
    <div className="flex justify-end gap-2"><button type="button" className={buttonClass} onClick={() => { setDraft(null); setError(""); }}>Cancel</button><button type="button" className="rounded bg-red-700 px-4 py-2 text-white" onClick={save}>Update Question</button></div>
  </div>;
  return <div className="space-y-4">
    {questions.length === 0 && !draft && <p>No questions yet. Click New Question to add one.</p>}
    {questions.map(q => draft?._id === q._id ? <div key={q._id}>{editor}</div> : <div key={q._id} className="rounded border"><div className="flex items-center justify-between bg-gray-100 p-3"><strong>{q.title}</strong><span>{q.points} pts</span></div><div className="space-y-2 p-4"><p className="text-sm text-gray-600">{types[q.type]}</p><div dangerouslySetInnerHTML={{ __html: q.question }}/>{q.type === "MULTIPLE_CHOICE" && q.choices.map((choice,i) => <p key={i}>{q.correctChoice === i ? "✓ " : "○ "}{choice}</p>)}{q.type === "TRUE_FALSE" && <p>Correct answer: {q.correctAnswer ? "True" : "False"}</p>}{q.type === "FILL_IN_THE_BLANK" && <p>Correct answers: {q.correctAnswers?.join(", ")}</p>}<div className="flex gap-2"><button type="button" disabled={!!draft} className={buttonClass} onClick={() => { setDraft({ ...q }); setError(""); }}>Edit</button><button type="button" disabled={!!draft} className={buttonClass} onClick={() => onChange(questions.filter(item => item._id !== q._id))}>Delete</button></div></div></div>)}
    {draft && !questions.some(q => q._id === draft._id) && editor}
    <button type="button" disabled={!!draft} className={`${buttonClass} disabled:opacity-50`} onClick={add}>+ New Question</button>
  </div>;
}
