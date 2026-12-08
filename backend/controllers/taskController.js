
const db = require("../config/db");

// GET: Fetch all tasks
const getTasks = async (req, res) => {
  try {
    const [tasks] = await db.query(
      `SELECT tasks.*, target_companies.company_name
       FROM tasks
       LEFT JOIN target_companies
       ON tasks.target_company_id = target_companies.id
       ORDER BY tasks.created_at DESC`
    );

    res.status(200).json(tasks);
  } catch (error) {
    console.error("Error fetching tasks:", error.message);
    res.status(500).json({ message: "Failed to fetch tasks." });
  }
};

// POST: Add a new task
const addTask = async (req, res) => {
  try {
    const {
      title,
      category,
      due_date,
      target_company_id,
    } = req.body;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof category !== "string" ||
      !category.trim()
    ) {
      return res.status(400).json({
        message: "Task title and category are required.",
      });
    }

    let companyId = null;

    if (
      target_company_id !== undefined &&
      target_company_id !== null &&
      target_company_id !== ""
    ) {
      companyId = Number(target_company_id);

      if (!Number.isInteger(companyId) || companyId < 1) {
        return res.status(400).json({
          message: "Invalid target company ID.",
        });
      }

      const [companies] = await db.query(
        "SELECT id FROM target_companies WHERE id = ?",
        [companyId]
      );

      if (companies.length === 0) {
        return res.status(400).json({
          message: "Target company not found.",
        });
      }
    }

    const [result] = await db.query(
      `INSERT INTO tasks
       (title, category, due_date, target_company_id)
       VALUES (?, ?, ?, ?)`,
      [
        title.trim(),
        category.trim(),
        due_date || null,
        companyId,
      ]
    );

    const [newTasks] = await db.query(
      "SELECT * FROM tasks WHERE id = ?",
      [result.insertId]
    );

    res.status(201).json({
      message: "Task added successfully.",
      task: newTasks[0],
    });
  } catch (error) {
    console.error("Error adding task:", error.message);
    res.status(500).json({ message: "Failed to add task." });
  }
};

// PUT: Update an existing task
const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      category,
      due_date,
      is_completed,
      target_company_id,
    } = req.body;

    if (
      !/^\d+$/.test(id) ||
      Number(id) < 1 ||
      typeof title !== "string" ||
      !title.trim() ||
      typeof category !== "string" ||
      !category.trim() ||
      typeof is_completed !== "boolean"
    ) {
      return res.status(400).json({
        message: "Valid task details and completion status are required.",
      });
    }

    // Preserve the existing company assignment when the
    // frontend does not send target_company_id.
    let companyId = target_company_id;

    if (target_company_id !== undefined) {
      if (
        target_company_id === null ||
        target_company_id === ""
      ) {
        companyId = null;
      } else {
        companyId = Number(target_company_id);

        if (!Number.isInteger(companyId) || companyId < 1) {
          return res.status(400).json({
            message: "Invalid target company ID.",
          });
        }

        const [companies] = await db.query(
          "SELECT id FROM target_companies WHERE id = ?",
          [companyId]
        );

        if (companies.length === 0) {
          return res.status(400).json({
            message: "Target company not found.",
          });
        }
      }
    }

    const [existingTasks] = await db.query(
      "SELECT id FROM tasks WHERE id = ?",
      [id]
    );

    if (existingTasks.length === 0) {
      return res.status(404).json({
        message: "Task not found.",
      });
    }

    let result;

    if (target_company_id === undefined) {
      // Existing frontend requests remain compatible.
      [result] = await db.query(
        `UPDATE tasks
         SET title = ?, category = ?, due_date = ?, is_completed = ?
         WHERE id = ?`,
        [
          title.trim(),
          category.trim(),
          due_date || null,
          is_completed ? 1 : 0,
          Number(id),
        ]
      );
    } else {
      [result] = await db.query(
        `UPDATE tasks
         SET title = ?, category = ?, due_date = ?,
             is_completed = ?, target_company_id = ?
         WHERE id = ?`,
        [
          title.trim(),
          category.trim(),
          due_date || null,
          is_completed ? 1 : 0,
          companyId,
          Number(id),
        ]
      );
    }

    const [updatedTasks] = await db.query(
      "SELECT * FROM tasks WHERE id = ?",
      [Number(id)]
    );

    res.status(200).json({
      message: "Task updated successfully.",
      task: updatedTasks[0],
    });
  } catch (error) {
    console.error("Error updating task:", error.message);
    res.status(500).json({ message: "Failed to update task." });
  }
};

// DELETE: Remove a task
const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query(
      "DELETE FROM tasks WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Task not found.",
      });
    }

    res.status(200).json({
      message: "Task deleted successfully.",
    });
  } catch (error) {
    console.error("Error deleting task:", error.message);
    res.status(500).json({ message: "Failed to delete task." });
  }
};

module.exports = {
  getTasks,
  addTask,
  updateTask,
  deleteTask,
};
