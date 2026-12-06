"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useAccountContext } from "../../../../account/AccountContext";
import * as client from "../client";

type Result = { score: number; totalPoints: number; submittedAt?: string; answers: { questionId: string; title: string; question: string; type: string; answer: unknown; correctAnswer?: unknown; choices?: string[]; correct: boolean; points: number; earnedPoints: number }[] };
const plain = (html: string) => html.replace(/<[^>]*>/g, "");
export default function AttemptView({ mode }: { mode: "preview" | "take" | "results" }) {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const { currentUser } = useAccountContext();
  const [quiz, setQuiz] = useState<client.Quiz | null>(null);
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [started, setStarted] = useState(false);
  const [code, setCode] = useState("");
  const [index, setIndex] = useState(0);
  const [remaining, setRemaining] = useState(0);
  const [busy, setBusy] = useState(false);
  const [orders, setOrders] = useState<Record<string, number[]>>({});
  const base = `/courses/${cid}/quizzes/${qid}`;
  const preview = mode === "preview";
  useEffect(() => {
    if (!currentUser) return;
    if (currentUser.role !== (preview ? "FACULTY" : "STUDENT")) { setError("Access denied"); return; }
    client.findQuizById(qid).then(q => {
      if (q.course !== cid) { setError("Quiz not found in this course"); return; }
      setQuiz(q);
      setRemaining(q.timeLimit * 60);
      setOrders(Object.fromEntries(q.questions.map(question => {
        const order = question.choices.map((_, i) => i);
        if (q.shuffleAnswers) for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
        return [question._id, order];
      })));
      if (mode === "results") client.findLastAttempt(qid).then(r => { if (r) setResult(r); else setError("No submitted attempts"); }).catch(() => setError("Unable to load results"));
      else if (!preview && !q.canTake) setError("No attempts available");
      else if (preview || !q.requiresAccessCode) setStarted(true);
    }).catch(() => setError("Unable to load quiz"));
  }, [cid, qid, currentUser?._id, mode, preview]);
  const submit = async () => {
    if (busy || result) return;
    setBusy(true); setError("");
    try { setResult(preview ? await client.previewQuiz(qid, answers) : await client.submitQuiz(qid, answers, code)); }
    catch (e: any) { setError(e.response?.data?.message || "Unable to submit quiz"); }
    finally { setBusy(false); }
  };
  useEffect(() => {
    if (!started || result || mode === "results" || remaining <= 0) return;
    const timer = window.setTimeout(() => setRemaining(r => Math.max(0, r - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [started, result, remaining, mode]);
  useEffect(() => { if (started && quiz && remaining === 0 && !result && !busy && !error && mode !== "results") void submit(); }, [remaining, started, quiz, result, busy, error, mode]);
  const button = "rounded bg-red-700 px-4 py-2 text-white disabled:opacity-50";
  const display = (value: unknown, type: string, choices: string[]) => value == null ? "Unanswered" : type === "MULTIPLE_CHOICE" ? choices[Number(value)] ?? String(value) : Array.isArray(value) ? value.join(", ") : String(value);
  return <div className="space-y-4">
    <h2 className="text-2xl font-semibold">{quiz?.title || "Quiz"}{preview ? " — Preview" : ""}</h2>
    {preview && <Link href={`${base}/edit?tab=questions`} className={button}>Edit Quiz</Link>}
    {error && <p className="text-red-700">{error}</p>}
    {result ? <div className="space-y-4"><h3 className="text-xl font-semibold">Score: {result.score} / {result.totalPoints}</h3>{result.submittedAt && <p>Submitted: {client.formatDate(result.submittedAt)}</p>}
      {result.answers.map(a => { const choices = a.choices || quiz?.questions.find(q => q._id === a.questionId)?.choices || []; return <div key={a.questionId} className={`rounded border p-4 ${a.correct ? "border-green-600" : "border-red-600"}`}><div className={a.correct ? "text-green-700" : "text-red-700"}>{a.correct ? "Correct" : "Incorrect"} — {a.earnedPoints} / {a.points} pts</div><h4 className="font-semibold">{a.title}</h4><p>{plain(a.question)}</p><p>Your answer: {display(a.answer, a.type, choices)}</p>{a.correctAnswer !== undefined && <p>Correct answer: {display(a.correctAnswer, a.type, choices)}</p>}</div>; })}</div>
    : quiz && mode !== "results" && (!error || started) && (preview || quiz.canTake) && (!started ? <div><label>Access Code <input type="password" className="rounded border p-2" value={code} onChange={e => setCode(e.target.value)}/></label><button className={button} disabled={!code} onClick={() => setStarted(true)}>Start Quiz</button></div> : <>
      <p>{Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, "0")} remaining</p>
      {(quiz.oneQuestionAtATime ? quiz.questions.slice(index, index + 1) : quiz.questions).map(q => <div key={q._id} className="rounded border p-4 space-y-3"><div className="flex justify-between"><h3 className="font-semibold">{q.title}</h3><span>{q.points} pts</span></div><p>{plain(q.question)}</p>
        {q.type === "MULTIPLE_CHOICE" ? (orders[q._id] || []).map(i => <label key={i} className="block"><input type="radio" name={q._id} checked={answers[q._id] === i} onChange={() => setAnswers(a => ({...a, [q._id]: i}))}/> {q.choices[i]}</label>) : q.type === "TRUE_FALSE" ? [true,false].map(v => <label key={String(v)} className="block"><input type="radio" name={q._id} checked={answers[q._id] === v} onChange={() => setAnswers(a => ({...a, [q._id]: v}))}/> {v ? "True" : "False"}</label>) : <input className="rounded border p-2" value={String(answers[q._id] ?? "")} onChange={e => setAnswers(a => ({...a, [q._id]: e.target.value}))}/>}
      </div>)}
      {quiz.oneQuestionAtATime && <div className="flex gap-2"><button className={button} disabled={index === 0 || quiz.lockQuestionsAfterAnswering} onClick={() => setIndex(i => i - 1)}>Previous</button><button className={button} disabled={index >= quiz.questions.length - 1} onClick={() => setIndex(i => i + 1)}>Next</button></div>}
      <button className={button} disabled={busy} onClick={submit}>Submit Quiz</button>
    </>)}
    <Link href={base} className="block text-red-700 underline">Back to Quiz</Link>
  </div>;
}
