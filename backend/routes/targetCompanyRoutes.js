
const express = require("express");
const router = express.Router();

const {
  getTargetCompanies,
  createTargetCompany,
  updateTargetCompany,
  deleteTargetCompany,
} = require("../controllers/targetCompanyController");

// GET /api/targets - Fetch all target companies
router.get("/", getTargetCompanies);

// POST /api/targets - Add a target company
router.post("/", createTargetCompany);

// PUT /api/targets/:id - Update a target company
router.put("/:id", updateTargetCompany);

// DELETE /api/targets/:id - Delete a target company
router.delete("/:id", deleteTargetCompany);

module.exports = router;
