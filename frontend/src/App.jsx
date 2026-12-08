
import { useState, useEffect, useCallback } from "react";
import axiosInstance from "./api/axiosInstance";
import Tasks from "./Tasks";
import TargetCompanies from "./TargetCompanies";
import "./App.css";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import Auth from "./Auth";











const initialForm = {
  company_name: "",
  job_role: "",
  applied_date: "",
  status: "Applied",
  interview_date: "",
};

function formatDate(dateValue) {
  if (!dateValue) return "Date not set";

  const dateString = String(dateValue).slice(0, 10);
  const date = new Date(`${dateString}T00:00:00`);

  if (Number.isNaN(date.getTime())) return dateString;

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatDateForInput(dateValue) {
  return dateValue ? String(dateValue).slice(0, 10) : "";
}


  function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    Boolean(localStorage.getItem("token"))
  );

  const [applications, setApplications] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState(initialForm);
  const [error, setError] = useState("");
  const [activePage, setActivePage] = useState("Dashboard");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [targetCompanies, setTargetCompanies] = useState([]);
  const [preparationTasks, setPreparationTasks] = useState([]);
  const [companyProgressLoading, setCompanyProgressLoading] = useState(true);

  const applicationChartData = [
  {
    status: "Applied",
    count: applications.filter((app) => app.status === "Applied").length,
  },
  {
    status: "Assessment",
    count: applications.filter((app) => app.status === "Assessment").length,
  },
  {
    status: "Interview",
    count: applications.filter((app) => app.status === "Interview").length,
  },
  {
    status: "Offer",
    count: applications.filter((app) => app.status === "Offer").length,
  },
  {
    status: "Rejected",
    count: applications.filter((app) => app.status === "Rejected").length,
  },
];



const totalApplications = applications.length;

const offerCount = applications.filter(
  (app) => app.status === "Offer"
).length;

const interviewCount = applications.filter(
  (app) => app.status === "Interview"
).length;

const interviewStageCount = interviewCount + offerCount;

const offerRate =
  totalApplications === 0
    ? 0
    : Math.round((offerCount / totalApplications) * 100);

const interviewConversionRate =
  totalApplications === 0
    ? 0
    : Math.round((interviewStageCount / totalApplications) * 100);

const applicationSuccessRate = offerRate;


  const fetchApplications = useCallback(async () => {
  try {
    const response = await axiosInstance.get("/applications");
    setApplications(response.data);
  } catch (err) {
    console.error("Error fetching applications:", err);
    setError(
      "Could not load applications. Check that your backend is running."
    );
  } finally {
    setLoading(false);
  }
}, []);

  const fetchDashboard = useCallback(async () => {
  setDashboardLoading(true);

  try {
   const response = await axiosInstance.get("/dashboard");

    console.log("Dashboard data received:", response.data);

    setDashboard(response.data);
    setError("");
  } catch (err) {
    console.error(
      "Dashboard request failed:",
      err.response?.status,
      err.response?.data || err.message
    );

    setError(
      err.response?.data?.message ||
      "Could not load dashboard data. Please check your backend."
    );
  } finally {
    setDashboardLoading(false);
  }
}, []);
  


const fetchCompanyProgressData = useCallback(async () => {
  setCompanyProgressLoading(true);

  try {
    
const [companiesResponse, tasksResponse] = await Promise.all([
  axiosInstance.get("/targets"),
  axiosInstance.get("/tasks"),
]);
    

    setTargetCompanies(companiesResponse.data);
    setPreparationTasks(tasksResponse.data);

  } catch (err) {
    console.error(
      "Error fetching company progress:",
      err.response?.status,
      err.response?.data || err.message
    );
  } finally {
    setCompanyProgressLoading(false);
  }
}, []);



  const refreshData = async () => {
    await Promise.all([fetchApplications(), fetchDashboard(), fetchCompanyProgressData()]);
  };

  useEffect(() => {
  refreshData();
}, [fetchApplications, fetchDashboard, fetchCompanyProgressData]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setFormData(initialForm);
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (application) => {
    setFormData({
      company_name: application.company_name || "",
      job_role: application.job_role || "",
      applied_date: formatDateForInput(application.applied_date),
      status: application.status || "Applied",
      interview_date: formatDateForInput(application.interview_date),
    });

    setEditingId(application.id);
    setShowForm(true);
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    const isEditing = editingId !== null;

    const payload = {
      ...formData,
      applied_date: formData.applied_date || null,
      interview_date: formData.interview_date || null,
    };

    try {
  if (isEditing) {
    await axiosInstance.put(
      `/applications/${editingId}`,
      payload
    );
  } else {
    await axiosInstance.post("/applications", payload);
  }

  await refreshData();
  resetForm();

  window.alert(
    isEditing
      ? "Application updated successfully!"
      : "Application added successfully!"
  );
    } catch (err) {
      console.error("Error saving application:", err);

      setError(
        err.response?.data?.message ||
          "Could not save the application. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, companyName) => {
    if (!window.confirm(`Are you sure you want to delete ${companyName}?`)) {
      return;
    }

    setError("");

    try {
     await axiosInstance.delete(`/applications/${id}`);
      await refreshData();

      if (editingId === id) resetForm();
    } catch (err) {
      console.error("Error deleting application:", err);

      setError(
        err.response?.data?.message ||
          "Could not delete the application. Please try again."
      );
    }
  };

  const navigateTo = (page) => {
    setActivePage(page);
    setError("");

    if (page !== "Applications") {
      setShowForm(false);
      setEditingId(null);
      setFormData(initialForm);
    }
  };

  const filteredApplications = applications.filter((application) => {
    const search = searchTerm.toLowerCase().trim();
    const company = (application.company_name || "").toLowerCase();
    const role = (application.job_role || "").toLowerCase();

    const matchesSearch =
      company.includes(search) || role.includes(search);

    const matchesStatus =
      statusFilter === "All" || application.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  
const getCompanyProgress = (companyId) => {
  const companyTasks = preparationTasks.filter(
    (task) =>
      Number(task.target_company_id) === Number(companyId)
  );

  const completedTasks = companyTasks.filter(
    (task) =>
      task.is_completed === true ||
      Number(task.is_completed) === 1
  ).length;

  const totalTasks = companyTasks.length;

  return {
    completedTasks,
    totalTasks,
    percentage:
      totalTasks === 0
        ? 0
        : Math.round((completedTasks / totalTasks) * 100),
  };
};


  const renderApplications = (isDashboard = false) => {
    const visibleApplications = isDashboard
      ? (dashboard?.recentApplications || []).filter((application) => {
          const search = searchTerm.toLowerCase().trim();
          const company = (application.company_name || "").toLowerCase();
          const role = (application.job_role || "").toLowerCase();

          return (
            (company.includes(search) || role.includes(search)) &&
            (statusFilter === "All" || application.status === statusFilter)
          );
        })
      : filteredApplications;

    return (
      <section className="panel">
        <div className="panel-heading">
          <h2>{isDashboard ? "Recent Applications" : "Applications"}</h2>

          <button
            type="button"
            onClick={() => {
              if (showForm) {
                resetForm();
              } else {
                setFormData(initialForm);
                setEditingId(null);
                setShowForm(true);
                setError("");
              }
            }}
          >
            {showForm ? "Cancel" : "+ Add Application"}
          </button>
        </div>

        {showForm && !isDashboard && (
          <form onSubmit={handleSubmit} className="application-form">
            <h3>
              {editingId !== null ? "Edit Application" : "Add New Application"}
            </h3>

            <label>
              Company name *
              <input
                type="text"
                name="company_name"
                value={formData.company_name}
                onChange={handleChange}
                placeholder="e.g. Infosys"
                required
              />
            </label>

            <label>
              Job role *
              <input
                type="text"
                name="job_role"
                value={formData.job_role}
                onChange={handleChange}
                placeholder="e.g. Software Engineer"
                required
              />
            </label>

            <label>
              Applied date
              <input
                type="date"
                name="applied_date"
                value={formData.applied_date}
                onChange={handleChange}
              />
            </label>

            <label>
              Application status
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="Applied">Applied</option>
                <option value="Assessment">Assessment</option>
                <option value="Interview">Interview</option>
                <option value="Offer">Offer</option>
                <option value="Rejected">Rejected</option>
              </select>
            </label>

            <label>
              Interview date (optional)
              <input
                type="date"
                name="interview_date"
                value={formData.interview_date}
                onChange={handleChange}
              />
            </label>

            <button type="submit" disabled={saving}>
              {saving
                ? "Saving..."
                : editingId !== null
                  ? "Update Application"
                  : "Save Application"}
            </button>
          </form>
        )}

        <div className="application-filters">
          <input
            type="text"
            placeholder="Search company or job role..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter applications by status"
          >
            <option value="All">All Statuses</option>
            <option value="Applied">Applied</option>
            <option value="Assessment">Assessment</option>
            <option value="Interview">Interview</option>
            <option value="Offer">Offer</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

        {loading ? (
          <p>Loading applications...</p>
        ) : visibleApplications.length === 0 ? (
          <p>No matching applications found.</p>
        ) : (
          visibleApplications.map((application) => (
            <div className="application" key={application.id}>
              <div className="company-icon">
                {(application.company_name || "?").charAt(0).toUpperCase()}
              </div>

              <div className="company-info">
                <strong>{application.company_name}</strong>
                <p>{application.job_role}</p>
              </div>

              <span
                className={`status ${
                  application.status === "Interview" ? "interview" : ""
                }`}
              >
                {application.status}
              </span>

              {!isDashboard && (
                <>
                  <button
                    type="button"
                    className="edit-button"
                    onClick={() => handleEdit(application)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="delete-button"
                    onClick={() =>
                      handleDelete(application.id, application.company_name)
                    }
                  >
                    Delete
                  </button>
                </>
              )}
            </div>
          ))
        )}
      </section>
    );
  };

  const stats = dashboard?.stats || {};
  const upcomingInterviews = dashboard?.upcomingInterviews || [];
  const pendingTasks = dashboard?.pendingTasks || [];

 

if (!isAuthenticated) {
  return <Auth onLogin={() => setIsAuthenticated(true)} />;
}

return (
<div className="app">
      <aside className="sidebar">
        <h2>PrepTrack</h2>
        <p className="tagline">Your placement companion</p>

        <nav>
          <p
            className={activePage === "Dashboard" ? "active" : ""}
            onClick={() => navigateTo("Dashboard")}
          >
            Dashboard
          </p>

          <p
            className={activePage === "Applications" ? "active" : ""}
            onClick={() => navigateTo("Applications")}
          >
            Applications
          </p>

          <p
            className={activePage === "Target Companies" ? "active" : ""}
            onClick={() => navigateTo("Target Companies")}
          >
            Target Companies
          </p>

          <p
            className={activePage === "Preparation Tasks" ? "active" : ""}
            onClick={() => navigateTo("Preparation Tasks")}
          >
            Preparation Tasks
          </p>

          <p
            className={activePage === "Interviews" ? "active" : ""}
            onClick={() => navigateTo("Interviews")}
          >
            Interviews
          </p>

                    <p
            onClick={() => {
              localStorage.removeItem("token");
              localStorage.removeItem("user");
              window.location.reload();
            }}
            style={{ cursor: "pointer" }}
          >
            Logout
          </p>
        </nav>
      </aside>

      <main className="main-content">
        {activePage === "Target Companies" ? (
          <TargetCompanies />
        ) : activePage === "Preparation Tasks" ? (
          <Tasks />
        ) : activePage === "Interviews" ? (
          <section className="dashboard-page">
            <header className="topbar">
              <div>
                <h1>Upcoming Interviews</h1>
                <p>Keep track of your next interview opportunities.</p>
              </div>

              <div className="avatar">P</div>
            </header>

            {error && <div className="dashboard-error">{error}</div>}

            <section className="dashboard-widget">
              <h2>Scheduled Interviews</h2>

              {dashboardLoading ? (
                <p>Loading interviews...</p>
              ) : upcomingInterviews.length === 0 ? (
                <p>
                  No upcoming interviews with a scheduled date. Add an
                  interview date to an application with Interview status.
                </p>
              ) : (
                upcomingInterviews.map((interview) => (
                  <article className="dashboard-list-item" key={interview.id}>
                    <div>
                      <strong>{interview.company_name}</strong>
                      <p>{interview.job_role}</p>
                    </div>

                    <span>{formatDate(interview.interview_date)}</span>
                  </article>
                ))
              )}
            </section>
          </section>
        ) : (
          <>
            <header className="topbar">
              <div>
                <h1>
                  {activePage === "Applications" ? "Applications" : "Dashboard"}
                </h1>
                <p>Track your placement journey in one place.</p>
              </div>

              <div className="avatar">P</div>
            </header>

            {error && <div className="dashboard-error">{error}</div>}

            {activePage === "Dashboard" && (
              <>
                <section className="welcome">
                  <div>
                    <h2>Welcome back! 👋</h2>
                    <p>
                      Small steps every day bring you closer to your dream job.
                    </p>
                  </div>

                  <div className="welcome-icon">🎯</div>
                </section>

                <section className="stats">
                  <div className="stat-card">
                    <span>📨 Applications</span>
                    <h2>
                      {dashboardLoading
                        ? "..."
                        : Number(stats.totalApplications || 0)}
                    </h2>
                    <p>Companies tracked</p>
                  </div>

                  <div className="stat-card">
                    <span>💬 Interviews</span>
                    <h2>
                      {dashboardLoading ? "..." : Number(stats.interviews || 0)}
                    </h2>
                    <p>Applications in interview stage</p>
                  </div>

                  <div className="stat-card">
                    <span>🎉 Offers</span>
                    <h2>
                      {dashboardLoading ? "..." : Number(stats.offers || 0)}
                    </h2>
                    <p>Applications with offers</p>
                  </div>
                </section>

                
<section className="placement-insights">
  <div className="insight-card">
    <span className="insight-icon">🎉</span>
    <p>Offer Rate</p>
    <h2>{loading ? "..." : `${offerRate}%`}</h2>
    <small>
      {offerCount} offers from {totalApplications} applications
    </small>
  </div>

  <div className="insight-card">
    <span className="insight-icon">💬</span>
    <p>Interview Conversion</p>
    <h2>
      {loading ? "..." : `${interviewConversionRate}%`}
    </h2>
    <small>
      {interviewStageCount} applications reached interview stage or beyond
    </small>
  </div>

  <div className="insight-card">
    <span className="insight-icon">📈</span>
    <p>Application Success</p>
    <h2>
      {loading ? "..." : `${applicationSuccessRate}%`}
    </h2>
    <small>Applications resulting in offers</small>
  </div>
</section>


                <section className="dashboard-extra-grid">
                  <section className="dashboard-widget">
                    <div className="dashboard-widget-heading">
                      <h2>Preparation Progress</h2>
                      <strong>
                        {dashboardLoading
                          ? "..."
                          : `${stats.preparationProgress || 0}%`}
                      </strong>
                    </div>

                    <div
                      className="dashboard-progress-track"
                      role="progressbar"
                      aria-valuenow={Number(stats.preparationProgress || 0)}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <div
                        className="dashboard-progress-fill"
                        style={{
                          width: `${Number(
                            stats.preparationProgress || 0
                          )}%`,
                        }}
                      />
                    </div>

                    <p>
                      {dashboardLoading
                        ? "Loading task progress..."
                        : `${Number(stats.completedTasks || 0)} of ${Number(
                            stats.totalTasks || 0
                          )} tasks completed`}
                    </p>

                    <div className="dashboard-task-summary">
                      <span>Pending tasks</span>
                      <strong>
                        {dashboardLoading
                          ? "..."
                          : Number(stats.pendingTasks || 0)}
                      </strong>
                    </div>
                  </section>

                  <section className="dashboard-widget">
                    <h2>Upcoming Interviews</h2>

                    {dashboardLoading ? (
                      <p>Loading interviews...</p>
                    ) : upcomingInterviews.length === 0 ? (
                      <p className="dashboard-empty">
                        No upcoming interviews scheduled yet.
                      </p>
                    ) : (
                      upcomingInterviews.map((interview) => (
                        <article
                          className="dashboard-list-item"
                          key={interview.id}
                        >
                          <div>
                            <strong>{interview.company_name}</strong>
                            <p>{interview.job_role}</p>
                          </div>

                          <span>{formatDate(interview.interview_date)}</span>
                        </article>
                      ))
                    )}
                  </section>
                </section>



<section className="dashboard-widget analytics-widget">
  <h2>Placement Application Analytics</h2>
  <p className="analytics-subtitle">
    Track how your applications are progressing through each stage.
  </p>

  {loading ? (
    <p>Loading application analytics...</p>
  ) : (
    <div className="analytics-chart">
      <ResponsiveContainer width="100%" height={300}>
        <BarChart
          data={applicationChartData}
          margin={{ top: 10, right: 15, left: 0, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="status" tick={{ fontSize: 12 }} />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Bar
            dataKey="count"
            name="Applications"
            fill="#7655d9"
            radius={[6, 6, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )}
</section>

                
<section className="dashboard-widget">
  <h2>Company-wise Preparation Progress</h2>

  {companyProgressLoading ? (
    <p>Loading company progress...</p>
  ) : targetCompanies.length === 0 ? (
    <p className="dashboard-empty">
      No target companies yet. Add companies to track your preparation.
    </p>
  ) : (
    <div className="company-progress-list">
      {targetCompanies.map((company) => {
        const progress = getCompanyProgress(company.id);

        return (
          <div key={company.id} className="company-progress-item">
            <div className="company-progress-heading">
              <div>
                <strong>{company.company_name}</strong>
                <p>{company.job_role}</p>
              </div>

              <strong>{progress.percentage}%</strong>
            </div>

            <div
              className="dashboard-progress-track"
              role="progressbar"
              aria-label={`${company.company_name} preparation progress`}
              aria-valuenow={progress.percentage}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="dashboard-progress-fill"
                style={{ width: `${progress.percentage}%` }}
              />
            </div>

            <p className="company-progress-caption">
              {progress.completedTasks} of {progress.totalTasks} tasks completed
            </p>
          </div>
        );
      })}
    </div>
  )}
</section>


                <section className="dashboard-widget dashboard-pending-widget">
                  <h2>Pending Preparation Tasks</h2>

                  {dashboardLoading ? (
                    <p>Loading tasks...</p>
                  ) : pendingTasks.length === 0 ? (
                    <p className="dashboard-empty">
                      Great work! You have no pending tasks.
                    </p>
                  ) : (
                    pendingTasks.map((task) => (
                      <article className="dashboard-list-item" key={task.id}>
                        <div>
                          <strong>{task.title}</strong>
                          <p>{task.category}</p>
                        </div>

                        <span>
                          {task.due_date
                            ? `Due ${formatDate(task.due_date)}`
                            : "No due date"}
                        </span>
                      </article>
                    ))
                  )}
                </section>
              </>
            )}

            {activePage === "Applications" && renderApplications(false)}

            {activePage === "Dashboard" && (
              <div className="dashboard-recent-applications">
                {renderApplications(true)}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default App;
