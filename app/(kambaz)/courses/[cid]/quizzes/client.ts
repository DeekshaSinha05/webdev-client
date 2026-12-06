import axios from "axios";
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const api = axios.create({ baseURL: `${HTTP_SERVER}/api`, withCredentials: true });

export type Question = {
  _id: string; title: string; type: "MULTIPLE_CHOICE" | "TRUE_FALSE" | "FILL_IN_THE_BLANK";
  points: number; question: string; choices: string[]; correctChoice?: number;
  correctAnswer?: boolean; correctAnswers?: string[];
};
export type Quiz = {
  _id: string; course: string; title: string; description: string; quizType: string;
  assignmentGroup: string; shuffleAnswers: boolean; timeLimit: number;
  multipleAttempts: boolean; howManyAttempts: number; showCorrectAnswers: boolean;
  accessCode?: string; requiresAccessCode?: boolean; oneQuestionAtATime: boolean;
  webcamRequired: boolean; lockQuestionsAfterAnswering: boolean;
  dueDate: string | null; availableDate: string | null; untilDate: string | null;
  published: boolean; questions: Question[]; points: number; lastScore?: number | null;
  lastTotalPoints?: number | null; attemptsUsed?: number; maxAttempts?: number;
  canTake?: boolean; lastAttempt?: { score: number; totalPoints: number; submittedAt: string } | null;
};
export const findQuizzesForCourse = async (cid: string): Promise<Quiz[]> => (await api.get(`/courses/${cid}/quizzes`)).data;
export const createQuiz = async (cid: string): Promise<Quiz> => (await api.post(`/courses/${cid}/quizzes`)).data;
export const findQuizById = async (qid: string): Promise<Quiz> => (await api.get(`/quizzes/${qid}`)).data;
export const updateQuiz = async (qid: string, quiz: Partial<Quiz>): Promise<Quiz> => (await api.put(`/quizzes/${qid}`, quiz)).data;
export const deleteQuiz = async (qid: string) => (await api.delete(`/quizzes/${qid}`)).data;
export const previewQuiz = async (qid: string, answers: Record<string, unknown>) => (await api.post(`/quizzes/${qid}/preview`, { answers })).data;
export const submitQuiz = async (qid: string, answers: Record<string, unknown>, accessCode: string) => (await api.post(`/quizzes/${qid}/attempts`, { answers, accessCode })).data;
export const findLastAttempt = async (qid: string) => (await api.get(`/quizzes/${qid}/attempts/latest`)).data;
export const formatDate = (date: string | null) => date ? new Date(date).toLocaleString() : "No date";
export function availability(quiz: Quiz) {
  const now = Date.now();
  if (quiz.untilDate && now > new Date(quiz.untilDate).getTime()) return "Closed";
  if (quiz.availableDate && now < new Date(quiz.availableDate).getTime()) return `Not available until ${formatDate(quiz.availableDate)}`;
  return "Available";
}
