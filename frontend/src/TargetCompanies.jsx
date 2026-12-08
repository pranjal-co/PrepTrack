
import { useEffect, useState } from "react";
import axiosInstance from "./api/axiosInstance";


function TargetCompanies() {
  const [companies, setCompanies] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    company_name: "",
    job_role: "",
    target_date: "",
    daily_study_minutes: 120,
  });

  const fetchCompanies = async () => {
  try {
    setError("");

    const response = await axiosInstance.get("/targets");

    setCompanies(response.data);
  } catch (err) {
    console.error("Could not load target companies:", err);
    setError(
      err.response?.data?.message ||
        "Could not load target companies. Check the backend."
    );
  } finally {
    setLoading(false);
  }
};

const fetchTasks = async () => {
  try {
    const response = await axiosInstance.get("/tasks");

    setTasks(response.data);
  } catch (err) {
    console.error("Could not load preparation tasks:", err);
    setError(
      err.response?.data?.message ||
        "Could not load preparation progress. Check the backend."
    );
  }
};
  const refreshData = async () => {
    await Promise.all([fetchCompanies(), fetchTasks()]);
  };

  useEffect(() => {
    refreshData();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]:
        name === "daily_study_minutes" ? Number(value) : value,
    }));
  };

  const resetForm = () => {
    setForm({
      company_name: "",
      job_role: "",
      target_date: "",
      daily_study_minutes: 120,
    });
    setEditingId(null);
    setFormError("");
  };

  const handleSubmit = async (event) => {
  event.preventDefault();
  setFormError("");

  if (!form.company_name.trim() || !form.job_role.trim()) {
    setFormError("Company name and job role are required.");
    return;
  }

  try {
    const payload = {
      ...form,
      company_name: form.company_name.trim(),
      job_role: form.job_role.trim(),
      target_date: form.target_date || null,
    };

    if (editingId !== null) {
      await axiosInstance.put(`/targets/${editingId}`, payload);
    } else {
      await axiosInstance.post("/targets", payload);
    }

    resetForm();
    await fetchCompanies();
  } catch (err) {
    console.error("Error saving target company:", err);
    setFormError(
      err.response?.data?.message ||
        "Could not save the target company."
    );
  }
};

  const handleEdit = (company) => {
    setEditingId(company.id);

    setForm({
      company_name: company.company_name,
      job_role: company.job_role,
      target_date: company.target_date
        ? String(company.target_date).slice(0, 10)
        : "",
      daily_study_minutes: company.daily_study_minutes,
    });

    setFormError("");
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this target company?"
    );

    if (!confirmed) return;

    try {
     await axiosInstance.delete(`/targets/${id}`);
      if (editingId === id) {
        resetForm();
      }

      await refreshData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not delete the target company."
      );
    }
  };

  // Calculate preparation progress separately for each company.
  const getCompanyProgress = (companyId) => {
    const companyTasks = tasks.filter(
      (task) => Number(task.target_company_id) === Number(companyId)
    );

    const completedTasks = companyTasks.filter(
      (task) =>
        task.is_completed === true ||
        Number(task.is_completed) === 1
    ).length;

    const totalTasks = companyTasks.length;

    const percentage =
      totalTasks === 0
        ? 0
        : Math.round((completedTasks / totalTasks) * 100);

    return {
      totalTasks,
      completedTasks,
      percentage,
    };
  };

  return (
    <section className="target-companies">
      <div className="target-header">
        <div>
          <h2>Target Companies</h2>
          <p>Plan your preparation around your career goals.</p>
        </div>

        <span className="target-count">
          {companies.length}{" "}
          {companies.length === 1 ? "Company" : "Companies"}
        </span>
      </div>

      <form className="target-form" onSubmit={handleSubmit}>
        <h3>{editingId !== null ? "Edit Target" : "Add a Target"}</h3>

        <div className="target-form-grid">
          <label>
            Company Name *
            <input
              name="company_name"
              value={form.company_name}
              onChange={handleChange}
              placeholder="e.g. Infosys"
              required
            />
          </label>

          <label>
            Job Role *
            <input
              name="job_role"
              value={form.job_role}
              onChange={handleChange}
              placeholder="e.g. System Engineer"
              required
            />
          </label>

          <label>
            Target Date
            <input
              type="date"
              name="target_date"
              value={form.target_date}
              onChange={handleChange}
            />
          </label>

          <label>
            Daily Study Time (minutes)
            <input
              type="number"
              name="daily_study_minutes"
              min="1"
              max="1440"
              value={form.daily_study_minutes}
              onChange={handleChange}
              required
            />
          </label>
        </div>

        {formError && (
          <p className="target-error">{formError}</p>
        )}

        <div className="target-form-actions">
          <button type="submit" className="target-primary-btn">
            {editingId !== null ? "Update Target" : "Add Target"}
          </button>

          {editingId !== null && (
            <button
              type="button"
              className="target-secondary-btn"
              onClick={resetForm}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {error && <p className="target-error">{error}</p>}

      {loading ? (
        <p>Loading target companies...</p>
      ) : companies.length === 0 ? (
        <div className="target-empty">
          <h3>No target companies yet</h3>
          <p>Add your first company using the form above.</p>
        </div>
      ) : (
        <div className="target-list">
          {companies.map((company) => {
            const progress = getCompanyProgress(company.id);

            return (
              <article className="target-card" key={company.id}>
                <div className="target-card-top">
                  <div className="target-company-icon">
                    {company.company_name.charAt(0).toUpperCase()}
                  </div>

                  <div className="target-company-info">
                    <h3>{company.company_name}</h3>
                    <p>{company.job_role}</p>
                  </div>
                </div>

                <div className="target-details">
                  <div>
                    <span>Target date</span>
                    <strong>
                      {company.target_date
                        ? new Date(
                            String(company.target_date).slice(0, 10) +
                              "T12:00:00"
                          ).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })
                        : "Not set"}
                    </strong>
                  </div>

                  <div>
                    <span>Daily preparation</span>
                    <strong>
                      {Math.floor(company.daily_study_minutes / 60)}h{" "}
                      {company.daily_study_minutes % 60}m
                    </strong>
                  </div>
                </div>

                <div className="target-progress">
                  <div className="target-progress-heading">
                    <span>Preparation Progress</span>
                    <strong>{progress.percentage}%</strong>
                  </div>

                  <div
                    className="target-progress-track"
                    role="progressbar"
                    aria-label={`${company.company_name} preparation progress`}
                    aria-valuenow={progress.percentage}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className="target-progress-fill"
                      style={{ width: `${progress.percentage}%` }}
                    />
                  </div>

                  <p className="target-progress-caption">
                    {progress.completedTasks} of {progress.totalTasks} tasks
                    completed
                  </p>

                  {progress.totalTasks === 0 && (
                    <p className="target-progress-hint">
                      Add preparation tasks and assign them to this company
                      to track your progress.
                    </p>
                  )}
                </div>

                <div className="target-card-actions">
                  <button
                    type="button"
                    className="target-secondary-btn"
                    onClick={() => handleEdit(company)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="target-delete-btn"
                    onClick={() => handleDelete(company.id)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default TargetCompanies;
