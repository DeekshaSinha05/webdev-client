"use client";
import { useState } from "react";
import * as client from "./client";

type Todo = {
  _id: string;
  title: string;
  completed: boolean;
};

export default function Todos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState("Learn Mongoose");

  const findAllTodos = async () => {
    setTodos(await client.findAllTodos());
  };

  const findCompletedTodos = async () => {
    setTodos(await client.findCompletedTodos());
  };

  const createTodo = async () => {
    if (!title.trim()) return;
    await client.createTodo({
      title,
      completed: false,
    });
    await findAllTodos();
  };

  const updateTodo = async (todo: Todo) => {
    await client.updateTodo(todo);
    await findAllTodos();
  };

  const deleteTodo = async (id: string) => {
    await client.deleteTodo(id);
    await findAllTodos();
  };

  return (
    <div id="wd-lab6-todos" className="mb-4">
      <h3 className="text-xl font-bold">
        Lab 6 todos (Mongoose CRUD)
      </h3>

      <div className="my-2 flex flex-wrap gap-2">
        <button
          className="rounded bg-blue-600 px-3 py-2 text-white"
          onClick={findAllTodos}
        >
          Find all
        </button>
        <button
          className="rounded bg-blue-600 px-3 py-2 text-white"
          onClick={findCompletedTodos}
        >
          Find completed
        </button>
        <button
          className="rounded bg-green-600 px-3 py-2 text-white"
          onClick={createTodo}
        >
          Create
        </button>
      </div>

      <input
        className="mb-2 rounded border p-2"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <ul>
        {todos.map((todo) => (
          <li
            key={todo._id}
            className="flex items-center gap-2 border-b p-2"
          >
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={(e) =>
                updateTodo({
                  ...todo,
                  completed: e.target.checked,
                })
              }
            />
            <input
              className="flex-1 rounded border p-1"
              value={todo.title}
              onChange={(e) =>
                setTodos(
                  todos.map((t) =>
                    t._id === todo._id
                      ? { ...t, title: e.target.value }
                      : t
                  )
                )
              }
            />
            <button
              className="rounded bg-yellow-400 px-3 py-1"
              onClick={() => updateTodo(todo)}
            >
              Update
            </button>
            <button
              className="rounded bg-red-600 px-3 py-1 text-white"
              onClick={() => deleteTodo(todo._id)}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
      <hr />
    </div>
  );
}