"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { FaEllipsisV, FaCheckCircle, FaBan } from "react-icons/fa";
import { useAccountContext } from "../../../account/AccountContext";
import * as client from "./client";

export default function Quizzes() {
  const { cid } = useParams<{ cid: string }>();
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const faculty = currentUser?.role === "FACULTY";
  const [quizzes, setQuizzes] = useState<client.Quiz[]>([]);
  const [menu, setMenu] = useState("");
  const [sort, setSort] = useState("name");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const base = `/courses/${cid}/quizzes`;
  useEffect(() => {
    setLoading(true);
    setError("");
    setQuizzes([]);
    client.findQuizzesForCourse(cid).then(setQuizzes).catch(() => setError("Unable to load quizzes")).finally(() => setLoading(false));
  }, [cid, currentUser?._id]);
  const addQuiz = async () => {
    try { const quiz = await client.createQuiz(cid); router.push(`${base}/${quiz._id}`); }
    catch { setError("Unable to create quiz"); }
  };
  const publish = async (quiz: client.Quiz) => {
    try { const updated = await client.updateQuiz(quiz._id, { published: !quiz.published }); setQuizzes(old => old.map(q => q._id === updated._id ? updated : q)); setMenu(""); }
    catch { setError("Unable to update quiz"); }
  };
  const remove = async (quiz: client.Quiz) => {
    if (!confirm(`Delete ${quiz.title}?`)) return;
    try { await client.deleteQuiz(quiz._id); setQuizzes(old => old.filter(q => q._id !== quiz._id)); setMenu(""); }
    catch { setError("Unable to delete quiz"); }
  };
  const sorted = [...quizzes].sort((a,b) => sort === "name" ? a.title.localeCompare(b.title) : (a[sort as "dueDate" | "availableDate"] || "9999").localeCompare(b[sort as "dueDate" | "availableDate"] || "9999"));
  return <div id="wd-quizzes">
    <div className="mb-4 flex items-center justify-between">
      <h2 className="text-2xl font-semibold">Quizzes</h2>
      {faculty && <button onClick={addQuiz} className="rounded bg-red-700 px-4 py-2 text-white">+ Quiz</button>}
    </div>
    {error && <p className="mb-3 text-red-700">{error}</p>}
    <div className="border border-gray-300">
      <div className="bg-gray-200 p-3 font-semibold">Quizzes</div>
      {loading ? <p className="p-4">Loading...</p> : sorted.length === 0 ? <p className="p-4">{faculty ? "No quizzes yet. Click + Quiz to add a quiz." : "No quizzes available."}</p> : sorted.map(quiz => <div key={quiz._id} className="flex items-center gap-4 border-t border-gray-300 border-l-4 border-l-green-600 p-4">
        <div className="min-w-0 flex-1">
          <Link href={`${base}/${quiz._id}`} className="font-semibold hover:underline">{quiz.title}</Link>
          <div className="mt-1 text-sm text-gray-600">{client.availability(quiz)} | Due {client.formatDate(quiz.dueDate)} | {quiz.points} pts | {quiz.questions.length} Questions</div>
          {!faculty && quiz.lastScore != null && <div className="text-sm">Score: {quiz.lastScore} / {quiz.lastTotalPoints}</div>}
        </div>
        {faculty && <>
          <button onClick={() => publish(quiz)} title={quiz.published ? "Unpublish" : "Publish"}>{quiz.published ? <FaCheckCircle className="text-green-600"/> : <FaBan className="text-gray-500"/>}</button>
          <div className="relative">
            <button aria-label="Quiz options" onClick={() => setMenu(menu === quiz._id ? "" : quiz._id)}><FaEllipsisV/></button>
            {menu === quiz._id && <div className="absolute right-0 z-10 w-48 border bg-white p-2 shadow">
              <Link className="block p-2 hover:bg-gray-100" href={`${base}/${quiz._id}`}>Edit</Link>
              <button className="block w-full p-2 text-left hover:bg-gray-100" onClick={() => remove(quiz)}>Delete</button>
              <button className="block w-full p-2 text-left hover:bg-gray-100" onClick={() => publish(quiz)}>{quiz.published ? "Unpublish" : "Publish"}</button>
              <label className="block p-2">Sort<select className="mt-1 w-full border p-1" value={sort} onChange={e => { setSort(e.target.value); setMenu(""); }}><option value="name">Name</option><option value="dueDate">Due date</option><option value="availableDate">Available date</option></select></label>
            </div>}
          </div>
        </>}
      </div>)}
    </div>
  </div>;
}
