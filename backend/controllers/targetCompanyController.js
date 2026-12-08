
const db = require("../config/db");

// GET: Fetch all target companies
const getTargetCompanies = async (req, res) => {
  try {
    const [companies] = await db.execute(
      "SELECT * FROM target_companies ORDER BY id DESC"
    );

    res.status(200).json(companies);
  } catch (error) {
    console.error("Error fetching target companies:", error.message);
    res.status(500).json({
      message: "Failed to fetch target companies",
    });
  }
};

// POST: Add a new target company
const createTargetCompany = async (req, res) => {
  try {
    const {
      company_name,
      job_role,
      target_date,
      daily_study_minutes,
    } = req.body;

    // Validate required fields
    if (
      typeof company_name !== "string" ||
      !company_name.trim() ||
      typeof job_role !== "string" ||
      !job_role.trim()
    ) {
      return res.status(400).json({
        message: "Company name and job role are required",
      });
    }

    const studyMinutes =
      daily_study_minutes === undefined
        ? 120
        : daily_study_minutes;

    if (
      !Number.isInteger(studyMinutes) ||
      studyMinutes < 1 ||
      studyMinutes > 1440
    ) {
      return res.status(400).json({
        message: "Daily study time must be between 1 and 1440 minutes",
      });
    }

    const validDate =
      target_date === undefined ||
      target_date === null ||
      target_date === "";

    if (!validDate && !/^\d{4}-\d{2}-\d{2}$/.test(target_date)) {
      return res.status(400).json({
        message: "Target date must use YYYY-MM-DD format",
      });
    }

    const [result] = await db.execute(
      `INSERT INTO target_companies
       (company_name, job_role, target_date, daily_study_minutes)
       VALUES (?, ?, ?, ?)`,
      [
        company_name.trim(),
        job_role.trim(),
        validDate ? null : target_date,
        studyMinutes,
      ]
    );

    res.status(201).json({
      message: "Target company added successfully",
      id: result.insertId,
    });
  } catch (error) {
    console.error("Error creating target company:", error.message);
    res.status(500).json({
      message: "Failed to add target company",
    });
  }
};

// PUT: Update an existing target company
const updateTargetCompany = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      company_name,
      job_role,
      target_date,
      daily_study_minutes,
    } = req.body;

    if (!/^\d+$/.test(id) || Number(id) < 1) {
      return res.status(400).json({
        message: "Invalid target company ID",
      });
    }

    if (
      typeof company_name !== "string" ||
      !company_name.trim() ||
      typeof job_role !== "string" ||
      !job_role.trim()
    ) {
      return res.status(400).json({
        message: "Company name and job role are required",
      });
    }

    if (
      daily_study_minutes !== undefined &&
      (!Number.isInteger(daily_study_minutes) ||
        daily_study_minutes < 1 ||
        daily_study_minutes > 1440)
    ) {
      return res.status(400).json({
        message: "Daily study time must be between 1 and 1440 minutes",
      });
    }

    const dateIsEmpty =
      target_date === undefined ||
      target_date === null ||
      target_date === "";

    if (!dateIsEmpty && !/^\d{4}-\d{2}-\d{2}$/.test(target_date)) {
      return res.status(400).json({
        message: "Target date must use YYYY-MM-DD format",
      });
    }

    const studyMinutes = daily_study_minutes ?? 120;

    const [result] = await db.execute(
      `UPDATE target_companies
       SET company_name = ?,
           job_role = ?,
           target_date = ?,
           daily_study_minutes = ?
       WHERE id = ?`,
      [
        company_name.trim(),
        job_role.trim(),
        dateIsEmpty ? null : target_date,
        studyMinutes,
        Number(id),
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Target company not found",
      });
    }

    res.status(200).json({
      message: "Target company updated successfully",
    });
  } catch (error) {
    console.error("Error updating target company:", error.message);
    res.status(500).json({
      message: "Failed to update target company",
    });
  }
};

// DELETE: Remove a target company
const deleteTargetCompany = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id) || Number(id) < 1) {
      return res.status(400).json({
        message: "Invalid target company ID",
      });
    }

    const [result] = await db.execute(
      "DELETE FROM target_companies WHERE id = ?",
      [Number(id)]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Target company not found",
      });
    }

    res.status(200).json({
      message: "Target company deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting target company:", error.message);
    res.status(500).json({
      message: "Failed to delete target company",
    });
  }
};

module.exports = {
  getTargetCompanies,
  createTargetCompany,
  updateTargetCompany,
  deleteTargetCompany,
};
