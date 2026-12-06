import axios from "axios";
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const api = axios.create({
  baseURL: `${HTTP_SERVER}/lab6`,
  withCredentials: true,
});

export const getConnectionStatus = async () =>
  (await api.get("/connection")).data;

export const findAllTodos = async () =>
  (await api.get("/todos")).data;

export const findCompletedTodos = async () =>
  (await api.get("/todos?completed=true")).data;

export const findTodoById = async (id: string) =>
  (await api.get(`/todos/${id}`)).data;

export const createTodo = async (todo: object) =>
  (await api.post("/todos", todo)).data;

export const updateTodo = async (todo: { _id: string }) =>
  (await api.put(`/todos/${todo._id}`, todo)).data;

export const deleteTodo = async (id: string) =>
  (await api.delete(`/todos/${id}`)).data;