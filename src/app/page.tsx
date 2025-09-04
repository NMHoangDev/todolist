"use client";
import { useEffect, useMemo, useState } from "react";

type Filter = "all" | "active" | "completed";

interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
}

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [text, setText] = useState<string>("");
  const [filter, setFilter] = useState<Filter>("all");

  // Load from localStorage once
  useEffect(() => {
    try {
      const raw = localStorage.getItem("todos-ts");
      if (raw) setTodos(JSON.parse(raw) as Todo[]);
    } catch {
      // ignore corrupt data
    }
  }, []);

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem("todos-ts", JSON.stringify(todos));
  }, [todos]);

  const addTodo = () => {
    const value = text.trim();
    if (!value) return;
    const t: Todo = {
      id: crypto.randomUUID(),
      text: value,
      completed: false,
      createdAt: Date.now(),
    };
    setTodos((prev) => [t, ...prev]);
    setText("");
  };

  const toggleTodo = (id: string) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const deleteTodo = (id: string) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  const clearCompleted = () => {
    setTodos((prev) => prev.filter((t) => !t.completed));
  };

  const remaining = useMemo(
    () => todos.filter((t) => !t.completed).length,
    [todos]
  );

  const filtered = useMemo(() => {
    switch (filter) {
      case "active":
        return todos.filter((t) => !t.completed);
      case "completed":
        return todos.filter((t) => t.completed);
      default:
        return todos;
    }
  }, [todos, filter]);

  const onKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (e) => {
    if (e.key === "Enter") addTodo();
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-500 to-pink-500 flex items-center justify-center p-6">
      <div className="w-full max-w-xl">
        <div className="bg-white/90 backdrop-blur rounded-2xl shadow-2xl p-6">
          <header className="flex items-center justify-between mb-5">
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-indigo-700">
              📝 Modern TodoList (TS)
            </h1>
            <span className="text-sm text-gray-600">
              {remaining} item{remaining !== 1 ? "s" : ""} left
            </span>
          </header>

          {/* Input */}
          <div className="flex gap-2 mb-4">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="What needs to be done?"
              className="flex-1 rounded-xl border border-gray-300 px-4 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              onClick={addTodo}
              className="rounded-xl px-4 py-2 bg-indigo-600 text-white font-medium hover:bg-indigo-700 active:scale-[0.99] transition"
            >
              Add
            </button>
          </div>

          {/* Filters */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex gap-2">
              {(["all", "active", "completed"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={[
                    "px-3 py-1 rounded-full text-sm transition",
                    filter === f
                      ? "bg-indigo-600 text-white"
                      : "bg-gray-200 hover:bg-gray-300",
                  ].join(" ")}
                >
                  {f[0].toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
            <button
              onClick={clearCompleted}
              className="text-sm text-gray-600 hover:text-red-600"
            >
              Clear completed
            </button>
          </div>

          {/* List */}
          <ul className="space-y-2">
            {filtered.map((t) => (
              <li
                key={t.id}
                className="group flex items-center justify-between bg-gray-50 rounded-xl px-3 py-2 shadow-sm border border-gray-100"
              >
                <button
                  onClick={() => toggleTodo(t.id)}
                  className="flex items-center gap-3 flex-1 text-left"
                >
                  <span
                    className={[
                      "inline-flex h-5 w-5 items-center justify-center rounded-full border transition",
                      t.completed
                        ? "bg-emerald-500 border-emerald-500 text-white"
                        : "border-gray-300",
                    ].join(" ")}
                    aria-label={t.completed ? "Completed" : "Active"}
                  >
                    {t.completed ? "✓" : ""}
                  </span>
                  <span
                    className={[
                      "break-words",
                      t.completed
                        ? "line-through text-gray-400"
                        : "text-gray-800",
                    ].join(" ")}
                  >
                    {t.text}
                  </span>
                </button>

                <button
                  onClick={() => deleteTodo(t.id)}
                  className="opacity-70 text-red-500 hover:opacity-100 ml-3"
                  aria-label="Delete"
                  title="Delete"
                >
                  ✕
                </button>
              </li>
            ))}

            {filtered.length === 0 && (
              <li className="text-center text-gray-500 py-6">
                ✨ Nothing here. Add your first task!
              </li>
            )}
          </ul>
        </div>

        {/* Footer / Hint */}
        <p className="text-xs text-white/80 text-center mt-3">
          Tip: Press{" "}
          <kbd className="px-1.5 py-0.5 bg-white/20 rounded">Enter</kbd> to add.
        </p>
      </div>
    </main>
  );
}
