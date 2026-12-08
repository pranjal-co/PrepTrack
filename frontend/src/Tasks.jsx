
import { useEffect, useState } from "react";
import axiosInstance from "./api/axiosInstance";
import "./App.css";

const API_URL = "http://localhost:5000/api/tasks";
const TARGETS_URL = "http://localhost:5000/api/targets";

const initialForm = {
  title: "",
  category: "DSA",
  due_date: "",
  target_company_id: "",
};

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [formData, setFormData] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All");

 const fetchTasks = async () => {
  try {
    const response = await axiosInstance.get("/tasks");

    setTasks(response.data);
    setError("");
  } catch (err) {
    console.error("Error fetching tasks:", err);
    setError("Unable to load tasks. Please check your backend server.");
  } finally {
    setLoading(false);
  }
};

const fetchCompanies = async () => {
  try {
    const response = await axiosInstance.get("/targets");

    setCompanies(response.data);
  } catch (err) {
    console.error(
      "Error fetching target companies:",
      err.response?.data || err.message
    );
    setError("Unable to load target companies.");
  }
};
  useEffect(() => {
    fetchTasks();
    fetchCompanies();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
  event.preventDefault();
  setSaving(true);
  setError("");

  try {
    const payload = {
      title: formData.title.trim(),
      category: formData.category,
      due_date: formData.due_date || null,
      target_company_id: formData.target_company_id
        ? Number(formData.target_company_id)
        : null,
    };

    const response = await axiosInstance.post("/tasks", payload);

    setTasks((previous) => [
      {
        ...response.data.task,
        company_name:
          companies.find(
            (company) =>
              Number(company.id) === payload.target_company_id
          )?.company_name || null,
      },
      ...previous,
    ]);

    setFormData(initialForm);
  } catch (err) {
    console.error("Error adding task:", err);
    setError(
      err.response?.data?.message ||
        "Unable to add task. Please try again."
    );
  } finally {
    setSaving(false);
  }
};

  const toggleTask = async (task) => {
    setError("");

    try {
      const response = await axios.put(`${API_URL}/${task.id}`, {
        title: task.title,
        category: task.category,
        due_date: task.due_date
          ? String(task.due_date).slice(0, 10)
          : null,
        is_completed: !Boolean(task.is_completed),
        target_company_id: task.target_company_id ?? null,
      });

      setTasks((previous) =>
        previous.map((item) =>
          item.id === task.id
            ? {
                ...response.data.task,
                company_name: task.company_name,
              }
            : item
        )
      );
    } catch (err) {
      console.error("Error updating task:", err);
      setError(
        err.response?.data?.message ||
          "Unable to update task. Please try again."
      );
    }
  };

  const deleteTask = async (task) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${task.title}"?`
    );

    if (!confirmed) return;

    setError("");

    try {
      await axios.delete(`${API_URL}/${task.id}`);

      setTasks((previous) =>
        previous.filter((item) => item.id !== task.id)
      );
    } catch (err) {
      console.error("Error deleting task:", err);
      setError(
        err.response?.data?.message ||
          "Unable to delete task. Please try again."
      );
    }
  };

  const filteredTasks = tasks.filter((task) => {
    if (filter === "Completed") {
      return Boolean(task.is_completed);
    }

    if (filter === "Pending") {
      return !Boolean(task.is_completed);
    }

    return true;
  });

  const completedCount = tasks.filter(
    (task) => Boolean(task.is_completed)
  ).length;

  const pendingCount = tasks.length - completedCount;

  const progress =
    tasks.length === 0
      ? 0
      : Math.round((completedCount / tasks.length) * 100);

  // Calculate preparation progress separately for each company.
  const companyProgress = companies.map((company) => {
    const companyTasks = tasks.filter(
      (task) =>
        Number(task.target_company_id) === Number(company.id)
    );

    const completed = companyTasks.filter(
      (task) => Boolean(task.is_completed)
    ).length;

    const total = companyTasks.length;

    return {
      ...company,
      total,
      completed,
      progress:
        total === 0 ? 0 : Math.round((completed / total) * 100),
    };
  });

  return (
    <section className="tasks-page">
      <header className="tasks-header">
        <div>
          <h2>Preparation Tasks</h2>
          <p>
            Plan your preparation, meet your deadlines, and track your progress.
          </p>
        </div>
      </header>

      <section className="task-stats">
        <div className="task-stat-card">
          <span>Total Tasks</span>
          <h3>{tasks.length}</h3>
        </div>

        <div className="task-stat-card">
          <span>Completed</span>
          <h3>{completedCount}</h3>
        </div>

        <div className="task-stat-card">
          <span>Pending</span>
          <h3>{pendingCount}</h3>
        </div>

        <div className="task-stat-card">
          <span>Progress</span>
          <h3>{progress}%</h3>
        </div>
      </section>

      {error && (
        <div className="task-error" role="alert">
          {error}
        </div>
      )}

      <div className="task-layout">
        <form className="task-form" onSubmit={handleSubmit}>
          <h3>Add a New Task</h3>

          <label>
            Task title *
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. Solve 3 Two Sum problems"
              maxLength={150}
              required
            />
          </label>

          <label>
            Category *
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
            >
              <option value="DSA">DSA</option>
              <option value="SQL">SQL</option>
              <option value="DBMS">DBMS</option>
              <option value="Aptitude">Aptitude</option>
              <option value="Interview">Interview Preparation</option>
              <option value="Projects">Projects</option>
              <option value="Other">Other</option>
            </select>
          </label>

          <label>
            Target company
            <select
              name="target_company_id"
              value={formData.target_company_id}
              onChange={handleChange}
            >
              <option value="">General preparation (no company)</option>
              {companies.map((company) => (
                <option key={company.id} value={company.id}>
                  {company.company_name} — {company.job_role}
                </option>
              ))}
            </select>
          </label>

          <label>
            Due date
            <input
              type="date"
              name="due_date"
              value={formData.due_date}
              onChange={handleChange}
            />
          </label>

          <button type="submit" disabled={saving}>
            {saving ? "Adding Task..." : "+ Add Task"}
          </button>
        </form>

        <section className="task-list-panel">
          <div className="task-list-heading">
            <h3>Your Tasks</h3>

            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              aria-label="Filter tasks"
            >
              <option value="All">All Tasks</option>
              <option value="Pending">Pending</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div className="task-progress">
            <div className="task-progress-label">
              <span>Overall completion</span>
              <strong>{progress}%</strong>
            </div>

            <div
              className="task-progress-track"
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="task-progress-fill"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {loading ? (
            <p>Loading tasks...</p>
          ) : filteredTasks.length === 0 ? (
            <p className="empty-tasks">
              {tasks.length === 0
                ? "No tasks yet. Add your first preparation task!"
                : "No tasks match the selected filter."}
            </p>
          ) : (
            <div className="task-list">
              {filteredTasks.map((task) => {
                const isCompleted = Boolean(task.is_completed);

                return (
                  <article
                    className={`task-item ${
                      isCompleted ? "task-done" : ""
                    }`}
                    key={task.id}
                  >
                    <input
                      type="checkbox"
                      checked={isCompleted}
                      onChange={() => toggleTask(task)}
                      aria-label={`Mark ${task.title} ${
                        isCompleted ? "pending" : "completed"
                      }`}
                    />

                    <div className="task-details">
                      <strong>{task.title}</strong>

                      <div className="task-meta">
                        <span className="task-category">
                          {task.category}
                        </span>

                        {task.company_name && (
                          <span>
                            Company: {task.company_name}
                          </span>
                        )}

                        {task.due_date && (
                          <span>
                            Due: {String(task.due_date).slice(0, 10)}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      className="task-delete-button"
                      onClick={() => deleteTask(task)}
                    >
                      Delete
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <section className="task-list-panel" style={{ marginTop: "24px" }}>
        <h3>Company-wise Preparation Progress</h3>
        <p>Complete tasks assigned to a company to increase its progress.</p>

        {companyProgress.length === 0 ? (
          <p className="empty-tasks">
            Add a target company first to track its preparation.
          </p>
        ) : (
          <div className="task-list">
            {companyProgress.map((company) => (
              <article className="task-item" key={company.id}>
                <div className="task-details">
                  <strong>{company.company_name}</strong>
                  <div className="task-meta">
                    <span>{company.job_role}</span>
                    <span>
                      {company.completed} of {company.total} tasks completed
                    </span>
                  </div>

                  <div
                    className="task-progress-track"
                    role="progressbar"
                    aria-label={`${company.company_name} preparation progress`}
                    aria-valuenow={company.progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className="task-progress-fill"
                      style={{ width: `${company.progress}%` }}
                    />
                  </div>
                </div>

                <strong>{company.progress}%</strong>
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}

export default Tasks;
