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

module.exports = { createReview };