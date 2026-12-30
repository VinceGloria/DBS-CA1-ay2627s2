const commentModel = require("../models/commentModel");

// Create a comment or reply
const createComment = async (req, res) => {
    try {
        const memberId = req.user.id;
        const { reviewId, commentText, parentCommentId } = req.body;

        await commentModel.createComment(
            reviewId,
            memberId,
            commentText,
            parentCommentId
        );

        res.status(201).json({
            success: true,
            message: "Comment created successfully."
        });

    } catch (err) {
        console.error(err);

        if (err.code === "P0001") {
            return res.status(400).json({
                success: false,
                message: err.message
            });
        }

        res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};

// Retrieve comments and replies for a review
const getComments = async (req, res) => {
    try {
        const { reviewId } = req.params;

        const comments = await commentModel.getComments(reviewId);

        res.json({
            success: true,
            comments
        });

    } catch (err) {
        console.error(err);

        if (err.code === "P0001") {
            return res.status(400).json({
                success: false,
                message: err.message
            });
        }

        res.status(500).json({
            success: false,
            message: "Failed to retrieve comments."
        });
    }
};

// Delete a comment
const deleteComment = async (req, res) => {
    try {
        const memberId = req.user.id;
        const { commentId } = req.params;

        await commentModel.deleteComment(commentId, memberId);

        res.status(200).json({
            success: true,
            message: "Comment deleted successfully."
        });

    } catch (err) {
        console.error(err);

        if (err.code === "P0001") {
            return res.status(400).json({
                success: false,
                message: err.message
            });
        }

        res.status(500).json({
            success: false,
            message: "Failed to delete comment."
        });
    }
};

module.exports = { createComment, getComments, deleteComment };