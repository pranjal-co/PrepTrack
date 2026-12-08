
const db = require("../config/db");

// GET: Fetch all job applications
const getApplications = async (req, res) => {
  try {
    const [applications] = await db.query(
      "SELECT * FROM applications ORDER BY created_at DESC"
    );

    res.json(applications);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Failed to fetch applications" });
  }
};

// POST: Add a new job application
const addApplication = async (req, res) => {
  try {
    const {
      company_name,
      job_role,
      applied_date,
      status,
      interview_date,
    } = req.body;

    if (!company_name || !job_role) {
      return res.status(400).json({
        message: "Company name and job role are required",
      });
    }

    const [result] = await db.query(
      `INSERT INTO applications
       (company_name, job_role, applied_date, status, interview_date)
       VALUES (?, ?, ?, ?, ?)`,
      [
        company_name,
        job_role,
        applied_date || null,
        status || "Applied",
        interview_date || null,
      ]
    );

    res.status(201).json({
      message: "Application added successfully!",
      id: result.insertId,
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Failed to add application" });
  }
};


const deleteApplication = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query(
      "DELETE FROM applications WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Application not found",
      });
    }

    res.json({
      message: "Application deleted successfully!",
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({
      message: "Failed to delete application",
    });
  }
};


const updateApplication = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      company_name,
      job_role,
      applied_date,
      status,
      interview_date,
    } = req.body;

    if (!company_name || !job_role) {
      return res.status(400).json({
        message: "Company name and job role are required",
      });
    }

    const [result] = await db.query(
      `UPDATE applications
       SET company_name = ?,
           job_role = ?,
           applied_date = ?,
           status = ?,
           interview_date = ?
       WHERE id = ?`,
      [
        company_name,
        job_role,
        applied_date || null,
        status || "Applied",
        interview_date || null,
        id,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Application not found",
      });
    }

    res.json({
      message: "Application updated successfully!",
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({
      message: "Failed to update application",
    });
  }
};



module.exports = {
  getApplications,
  addApplication,
  deleteApplication,
  updateApplication,
};
