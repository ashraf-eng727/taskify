import React, { useEffect, useRef, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";

export default function TodoApp() {
  const LOCAL_KEY = "todo.tasks.v1";

  const [tasks, setTasks] = useState(() => {
    try {
      const raw = localStorage.getItem(LOCAL_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.error("Failed to read tasks from localStorage", e);
      return [];
    }
  });

  const [filter, setFilter] = useState("all"); 
  const [text, setText] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState("");

  
  const inputRef = useRef(null);
  const editingRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_KEY, JSON.stringify(tasks));
    } catch (e) {
      console.error("Failed to write tasks to localStorage", e);
    }
  }, [tasks]);

  function createTaskObject(text) {
    return {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      text: text.trim(),
      completed: false,
      createdAt: new Date().toISOString(),
    };
  }

  function handleAdd(e) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    setTasks((prev) => [createTaskObject(trimmed), ...prev]);
    setText("");
    inputRef.current?.focus();
  }

  function handleDelete(id) {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }

  function handleToggle(id) {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  }

  function beginEdit(task) {
    setEditingId(task.id);
    editingRef.current = task.id;
    setEditingText(task.text);
  }

  function cancelEdit() {
    setEditingId(null);
    editingRef.current = null;
    setEditingText("");
  }

  function saveEdit(e) {
    e.preventDefault();
    const trimmed = editingText.trim();
    if (!trimmed) {
      cancelEdit();
      return;
    }
    setTasks((prev) =>
      prev.map((t) => (t.id === editingId ? { ...t, text: trimmed } : t))
    );
    cancelEdit();
  }

  const filteredTasks = tasks.filter((t) => {
    if (filter === "all") return true;
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });

  const total = tasks.length;
  const completedCount = tasks.filter((t) => t.completed).length;

  return (
    <div className="container py-4">
      <header className="d-flex align-items-center mb-4">
        <img
          src="/images/logo.png"
          alt="App Logo"
          style={{ width: "80px", height: "80px", marginRight: "10px" }}
        />
        <h2 className="m-0">Taskify</h2>
      </header>

      <div className="row justify-content-center">
        <div className="col-12 col-md-10 col-lg-8">
          <div className="card shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h3 className="h5 mb-0">Your Tasks</h3>
                <small className="text-muted">
                  {completedCount}/{total} done
                </small>
              </div>

              <form onSubmit={handleAdd} className="mb-3">
                <div className="input-group">
                  <input
                    ref={inputRef}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Add a new task..."
                    className="form-control"
                    aria-label="Add task"
                  />
                  <button
                    className="btn btn-primary"
                    type="submit"
                    disabled={!text.trim()}
                  >
                    Add
                  </button>
                </div>
              </form>

              <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center mb-3 gap-2">
                <div className="btn-group" role="group" aria-label="Filter tasks">
                  <button
                    type="button"
                    className={`btn btn-outline-secondary ${
                      filter === "all" ? "active" : ""
                    }`}
                    onClick={() => setFilter("all")}
                  >
                    All
                  </button>
                  <button
                    type="button"
                    className={`btn btn-outline-secondary ${
                      filter === "active" ? "active" : ""
                    }`}
                    onClick={() => setFilter("active")}
                  >
                    Active
                  </button>
                  <button
                    type="button"
                    className={`btn btn-outline-secondary ${
                      filter === "completed" ? "active" : ""
                    }`}
                    onClick={() => setFilter("completed")}
                  >
                    Completed
                  </button>
                </div>

                <div className="text-muted">
                  Showing {filteredTasks.length} task(s)
                </div>
              </div>

              <ul className="list-group">
                {filteredTasks.length === 0 ? (
                  <li className="list-group-item text-center text-muted">
                    No tasks to show
                  </li>
                ) : (
                  filteredTasks.map((task) => (
                    <li
                      key={task.id}
                      className="list-group-item d-flex flex-column flex-md-row align-items-start align-items-md-center gap-2 gap-md-3"
                    >
                      <div className="d-flex align-items-center w-100">
                        <input
                          type="checkbox"
                          className="form-check-input me-2"
                          checked={task.completed}
                          onChange={() => handleToggle(task.id)}
                          aria-label={`Mark ${task.text} as ${
                            task.completed ? "incomplete" : "complete"
                          }`}
                        />

                        {editingId === task.id ? (
                          <form
                            onSubmit={saveEdit}
                            className="d-flex gap-2 w-100"
                          >
                            <input
                              autoFocus
                              value={editingText}
                              onChange={(e) => setEditingText(e.target.value)}
                              className="form-control"
                              aria-label="Edit task"
                            />
                            <button
                              type="submit"
                              className="btn btn-success btn-sm"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={cancelEdit}
                              className="btn btn-secondary btn-sm"
                            >
                              Cancel
                            </button>
                          </form>
                        ) : (
                          <>
                            <div
                              className={`flex-grow-1 ${
                                task.completed
                                  ? "text-decoration-line-through text-muted"
                                  : ""
                              }`}
                            >
                              {task.text}
                            </div>

                            <div className="ms-2 d-flex gap-1">
                              <button
                                className="btn btn-outline-secondary btn-sm"
                                onClick={() => beginEdit(task)}
                                aria-label={`Edit ${task.text}`}
                              >
                                Edit
                              </button>
                              <button
                                className="btn btn-outline-danger btn-sm"
                                onClick={() => handleDelete(task.id)}
                                aria-label={`Delete ${task.text}`}
                              >
                                Delete
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </li>
                  ))
                )}
              </ul>

              <div className="d-flex justify-content-between align-items-center mt-3 gap-2">
                <button
                  className="btn btn-sm btn-danger"
                  onClick={() => setTasks([])}
                >
                  Clear All
                </button>

                <div>
                  <button
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() =>
                      setTasks((prev) =>
                        prev.map((t) => ({ ...t, completed: false }))
                      )
                    }
                  >
                    Mark all incomplete
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
