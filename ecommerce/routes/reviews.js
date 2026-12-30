const express = require("express");
const router = express.Router();
const reviewController = require("../controllers/reviewController");
const { verifyToken } = require("../middleware/auth");

// Create a review
router.post("/create", verifyToken, reviewController.createReview);

// Retrieve the member's reviews
router.get("/retrieve/all", verifyToken, reviewController.getReviews);

module.exports = router;