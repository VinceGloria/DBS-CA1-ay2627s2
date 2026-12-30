const reviewModel = require("../models/reviewModel");

// Create a review
const createReview = async (req, res) => {
    try {
        const memberId = req.user.id;
        const { productId, rating, reviewText } = req.body;

        await reviewModel.createReview(
            memberId,
            productId,
            rating,
            reviewText
        );

        res.status(201).json({
            success: true,
            message: "Review created successfully."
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

// Retrieve the logged-in member's reviews
const getReviews = async (req, res) => {
    try {
        const memberId = req.user.id;
        const reviews = await reviewModel.getReviews(memberId);

        res.json({
            success: true,
            reviews
        });

    } catch (err) {
        console.error(err);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve reviews."
        });
    }
};

// Update the logged-in member's review
const updateReview = async (req, res) => {
    try {
        const memberId = req.user.id;
        const { id } = req.params;
        const { rating, reviewText } = req.body;

        await reviewModel.updateReview(
            id,
            memberId,
            rating,
            reviewText
        );

        res.json({
            success: true,
            message: "Review updated successfully."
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

// Delete the logged-in member's review
const deleteReview = async (req, res) => {
    try {
        const memberId = req.user.id;
        const reviewId = Number(req.params.id);

        if (!Number.isInteger(reviewId) || reviewId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid review ID."
            });
        }

        await reviewModel.deleteReview(
            reviewId,
            memberId
        );

        res.status(200).json({
            success: true,
            message: "Review deleted successfully."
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
            message: "Failed to delete review."
        });
    }
};

module.exports = {
    createReview,
    getReviews,
    updateReview,
    deleteReview
};