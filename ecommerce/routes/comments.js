const express = require("express");
const router = express.Router();
const commentController = require("../controllers/commentController");
const { verifyToken } = require("../middleware/auth");

// Create a comment or reply
router.post("/create", verifyToken, commentController.createComment);

// Retrieve comments and replies for a review
router.get("/retrieve/:reviewId", verifyToken, commentController.getComments);

// Delete a comment
router.delete("/delete/:commentId", verifyToken, commentController.deleteComment);

module.exports = router;