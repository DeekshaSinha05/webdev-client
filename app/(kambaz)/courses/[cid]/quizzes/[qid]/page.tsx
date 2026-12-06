"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useAccountContext } from "../../../../account/AccountContext";
import * as client from "../client";

export default function QuizDetails() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const { currentUser } = useAccountContext();
  const faculty = currentUser?.role === "FACULTY";
  const [quiz, setQuiz] = useState<client.Quiz | null>(null);
  const [error, setError] = useState("");
  const base = `/courses/${cid}/quizzes/${qid}`;
  useEffect(() => {
    setQuiz(null); setError("");
    client.findQuizById(qid).then(q => { if (q.course === cid) setQuiz(q); else setError("Quiz not found in this course"); }).catch(() => setError("Unable to load quiz"));
  }, [cid, qid, currentUser?._id]);
  if (error) return <p className="text-red-700">{error}</p>;
  if (!quiz) return <p>Loading...</p>;
  const yesNo = (value: boolean) => value ? "Yes" : "No";
  const fields = [
    ["Quiz Type", quiz.quizType], ["Points", quiz.points], ["Assignment Group", quiz.assignmentGroup],
    ["Shuffle Answers", yesNo(quiz.shuffleAnswers)], ["Time Limit", `${quiz.timeLimit} Minutes`],
    ["Multiple Attempts", yesNo(quiz.multipleAttempts)], ["How Many Attempts", quiz.multipleAttempts ? quiz.howManyAttempts : 1],
    ["Show Correct Answers", yesNo(quiz.showCorrectAnswers)], ["Access Code", quiz.accessCode || "None"],
    ["One Question at a Time", yesNo(quiz.oneQuestionAtATime)], ["Webcam Required", yesNo(quiz.webcamRequired)],
    ["Lock Questions After Answering", yesNo(quiz.lockQuestionsAfterAnswering)],
    ["Due", client.formatDate(quiz.dueDate)], ["Available", client.formatDate(quiz.availableDate)], ["Until", client.formatDate(quiz.untilDate)]
  ];
  return <div id="wd-quiz-details">
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-2xl font-semibold">{quiz.title}</h2>
      {faculty && <div className="flex items-center gap-2"><span className={quiz.published ? "text-green-700" : "text-gray-500"}>{quiz.published ? "Published" : "Unpublished"}</span><Link className="rounded border bg-gray-100 px-4 py-2" href={`${base}/preview`}>Preview</Link><Link className="rounded bg-red-700 px-4 py-2 text-white" href={`${base}/edit`}>Edit</Link></div>}
    </div>
    <hr className="mb-4 border-gray-300"/>
    <p className="mb-4 whitespace-pre-wrap">{quiz.description.replace(/<[^>]*>/g, "")}</p>
    {faculty ? <table className="w-full max-w-2xl"><tbody>{fields.map(([label,value]) => <tr key={label} className="border-b border-gray-200"><th className="p-2 text-left font-semibold">{label}</th><td className="p-2">{value}</td></tr>)}</tbody></table> : <div className="space-y-3">
      <p>{client.availability(quiz)}</p><p>Points: {quiz.points} | Questions: {quiz.questions.length} | Time Limit: {quiz.timeLimit} Minutes</p>
      <p>Attempts: {quiz.attemptsUsed} / {quiz.maxAttempts}</p>
      {quiz.lastAttempt && <div className="border p-3"><p>Last attempt: {client.formatDate(quiz.lastAttempt.submittedAt)}</p><p>Score: {quiz.lastAttempt.score} / {quiz.lastAttempt.totalPoints}</p><Link className="text-red-700 underline" href={`${base}/results`}>View Results</Link></div>}
      {quiz.canTake ? <Link className="inline-block rounded bg-red-700 px-4 py-2 text-white" href={`${base}/take`}>Take the Quiz</Link> : <p className="text-gray-600">No attempts available.</p>}
    </div>}
    <Link className="mt-6 inline-block text-red-700 underline" href={`/courses/${cid}/quizzes`}>Back to Quizzes</Link>
  </div>;
}
