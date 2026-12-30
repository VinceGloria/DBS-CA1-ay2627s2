const express = require("express");
const router = express.Router();
const reviewController = require("../controllers/reviewController");
const { verifyToken } = require("../middleware/auth");

// Create a review
router.post("/create", verifyToken, reviewController.createReview);

module.exports = router;