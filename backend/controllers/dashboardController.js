
const db = require("../config/db");

const getDashboard = async (req, res) => {
  try {
    // 1. Get application statistics from MySQL
    const [applicationStats] = await db.query(`
      SELECT
        COUNT(*) AS totalApplications,
        SUM(status = 'Applied') AS applied,
        SUM(status = 'Assessment') AS assessments,
        SUM(status = 'Interview') AS interviews,
        SUM(status = 'Offer') AS offers,
        SUM(status = 'Rejected') AS rejected
      FROM applications
    `);

    // 2. Get preparation task statistics
    const [taskStats] = await db.query(`
      SELECT
        COUNT(*) AS totalTasks,
        COALESCE(SUM(is_completed = 1), 0) AS completedTasks,
        COALESCE(
          SUM(is_completed = 0 OR is_completed IS NULL),
          0
        ) AS pendingTasks
      FROM tasks
    `);

    // Combine the results
    const stats = {
      ...applicationStats[0],
      ...taskStats[0],
    };

    // Convert MySQL aggregate values to JavaScript numbers
    const numericFields = [
      "totalApplications",
      "applied",
      "assessments",
      "interviews",
      "offers",
      "rejected",
      "totalTasks",
      "completedTasks",
      "pendingTasks",
    ];

    for (const field of numericFields) {
      stats[field] = Number(stats[field]) || 0;
    }

    // 3. Calculate preparation progress
    stats.preparationProgress =
      stats.totalTasks === 0
        ? 0
        : Math.round(
            (stats.completedTasks / stats.totalTasks) * 100
          );

    // 4. Get the five most recent applications
    const [recentApplications] = await db.query(`
      SELECT
        id,
        company_name,
        job_role,
        status,
        applied_date,
        interview_date
      FROM applications
      ORDER BY created_at DESC
      LIMIT 5
    `);

    // 5. Get the next five scheduled interviews
    const [upcomingInterviews] = await db.query(`
      SELECT
        id,
        company_name,
        job_role,
        interview_date,
        status
      FROM applications
      WHERE status = 'Interview'
        AND interview_date >= CURDATE()
      ORDER BY interview_date ASC
      LIMIT 5
    `);

    // 6. Get up to five pending preparation tasks
    const [pendingTasks] = await db.query(`
      SELECT
        id,
        title,
        category,
        due_date,
        is_completed
      FROM tasks
      WHERE is_completed = 0
         OR is_completed IS NULL
      ORDER BY
        due_date IS NULL ASC,
        due_date ASC,
        created_at DESC
      LIMIT 5
    `);

    // 7. Send all dashboard data to React
    res.status(200).json({
      stats,
      recentApplications,
      upcomingInterviews,
      pendingTasks,
    });
  } catch (error) {
    console.error("Dashboard error:", error.message);

    res.status(500).json({
      message: "Failed to load dashboard data.",
    });
  }
};

module.exports = { getDashboard };
