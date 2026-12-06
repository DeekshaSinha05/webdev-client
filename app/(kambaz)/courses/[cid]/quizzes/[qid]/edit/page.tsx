"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAccountContext } from "../../../../../account/AccountContext";
import * as client from "../../client";
import RichTextEditor from "./RichTextEditor";
import QuestionsEditor from "./QuestionsEditor";

const inputClass = "rounded border border-gray-300 px-3 py-2";
function localDate(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export default function QuizEditor() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const [quiz, setQuiz] = useState<client.Quiz | null>(null);
  const [tab, setTab] = useState("Details");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const base = `/courses/${cid}/quizzes`;
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("tab") === "questions") setTab("Questions");
  }, []);
  useEffect(() => {
    if (currentUser?.role !== "FACULTY") return;
    client.findQuizById(qid).then(q => {
      if (q.course === cid) setQuiz(q);
      else setError("Quiz not found in this course");
    }).catch(() => setError("Unable to load quiz"));
  }, [cid, qid, currentUser?._id, currentUser?.role]);
  if (currentUser?.role !== "FACULTY") return <p>Faculty access required.</p>;
  if (!quiz) return <p>{error || "Loading..."}</p>;
  const update = <K extends keyof client.Quiz,>(key: K, value: client.Quiz[K]) => setQuiz(old => old ? { ...old, [key]: value } : old);
  const points = quiz.questions.reduce((sum, q) => sum + q.points, 0);
  const save = async (publish: boolean) => {
    if (!quiz.title.trim()) { setError("Enter a quiz title"); return; }
    if (quiz.availableDate && quiz.untilDate && new Date(quiz.availableDate) > new Date(quiz.untilDate)) { setError("Until date must be after available date"); return; }
    setSaving(true); setError("");
    try {
      await client.updateQuiz(qid, { title: quiz.title, description: quiz.description, quizType: quiz.quizType, assignmentGroup: quiz.assignmentGroup, shuffleAnswers: quiz.shuffleAnswers, timeLimit: quiz.timeLimit, multipleAttempts: quiz.multipleAttempts, howManyAttempts: quiz.multipleAttempts ? quiz.howManyAttempts : 1, showCorrectAnswers: quiz.showCorrectAnswers, accessCode: quiz.accessCode || "", oneQuestionAtATime: quiz.oneQuestionAtATime, webcamRequired: quiz.webcamRequired, lockQuestionsAfterAnswering: quiz.lockQuestionsAfterAnswering, dueDate: quiz.dueDate, availableDate: quiz.availableDate, untilDate: quiz.untilDate, questions: quiz.questions, published: publish || quiz.published });
      router.push(publish ? base : `${base}/${qid}`);
    } catch { setError("Unable to save quiz"); } finally { setSaving(false); }
  };
  const checkbox = (key: "shuffleAnswers" | "multipleAttempts" | "showCorrectAnswers" | "oneQuestionAtATime" | "webcamRequired" | "lockQuestionsAfterAnswering", label: string) => <label className="flex items-center gap-2"><input type="checkbox" checked={quiz[key]} onChange={e => update(key, e.target.checked)}/>{label}</label>;
  return <div id="wd-quiz-editor" className="max-w-4xl space-y-4">
    <div className="flex justify-between"><h2 className="text-2xl font-semibold">Edit Quiz</h2><span>Points: {points}</span></div>
    <div className="flex border-b">{["Details", "Questions"].map(name => <button key={name} type="button" onClick={() => setTab(name)} className={`px-5 py-2 ${tab === name ? "border-b-2 border-red-700 font-semibold" : "text-gray-600"}`}>{name}</button>)}</div>
    {tab === "Details" ? <div className="space-y-4">
      <label className="block">Title<input className={`${inputClass} mt-1 block w-full`} value={quiz.title} onChange={e => update("title", e.target.value)}/></label>
      <div><label className="mb-1 block">Description</label><RichTextEditor value={quiz.description} onChange={value => update("description", value)}/></div>
      <label className="flex items-center gap-3">Quiz Type<select className={inputClass} value={quiz.quizType} onChange={e => update("quizType", e.target.value)}>{["Graded Quiz", "Practice Quiz", "Graded Survey", "Ungraded Survey"].map(value => <option key={value}>{value}</option>)}</select></label>
      <label className="flex items-center gap-3">Assignment Group<select className={inputClass} value={quiz.assignmentGroup} onChange={e => update("assignmentGroup", e.target.value)}>{["Quizzes", "Exams", "Assignments", "Project"].map(value => <option key={value}>{value}</option>)}</select></label>
      <fieldset className="space-y-3 rounded border p-4"><legend className="px-2 font-semibold">Options</legend>
        {checkbox("shuffleAnswers", "Shuffle Answers")}
        <label className="flex items-center gap-2">Time Limit<input type="number" min={1} className={`${inputClass} w-24`} value={quiz.timeLimit} onChange={e => update("timeLimit", Math.max(1, Math.floor(Number(e.target.value) || 1)))}/> Minutes</label>
        {checkbox("multipleAttempts", "Allow Multiple Attempts")}
        {quiz.multipleAttempts && <label className="flex items-center gap-2">How Many Attempts<input type="number" min={1} className={`${inputClass} w-24`} value={quiz.howManyAttempts} onChange={e => update("howManyAttempts", Math.max(1, Math.floor(Number(e.target.value) || 1)))}/></label>}
        {checkbox("showCorrectAnswers", "Show Correct Answers")}
        <label className="flex items-center gap-2">Access Code<input className={inputClass} value={quiz.accessCode || ""} onChange={e => update("accessCode", e.target.value)}/></label>
        {checkbox("oneQuestionAtATime", "One Question at a Time")}
        {checkbox("webcamRequired", "Webcam Required")}
        {checkbox("lockQuestionsAfterAnswering", "Lock Questions After Answering")}
      </fieldset>
      <fieldset className="grid gap-3 rounded border p-4 sm:grid-cols-3"><legend className="px-2 font-semibold">Dates</legend>{([["dueDate", "Due"], ["availableDate", "Available from"], ["untilDate", "Until"]] as const).map(([key, label]) => <label key={key}>{label}<input type="datetime-local" className={`${inputClass} block w-full`} value={localDate(quiz[key])} onChange={e => update(key, e.target.value ? new Date(e.target.value).toISOString() : null)}/></label>)}</fieldset>
    </div> : <QuestionsEditor questions={quiz.questions} onChange={questions => update("questions", questions)}/>}
    {error && <p className="text-red-700">{error}</p>}
    <div className="flex justify-end gap-2 border-t pt-4"><button disabled={saving} className="rounded border bg-gray-100 px-4 py-2" onClick={() => router.push(base)}>Cancel</button><button disabled={saving} className="rounded border px-4 py-2" onClick={() => save(false)}>Save</button><button disabled={saving} className="rounded bg-red-700 px-4 py-2 text-white" onClick={() => save(true)}>Save and Publish</button></div>
  </div>;
}
