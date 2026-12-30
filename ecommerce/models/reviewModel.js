const { query } = require("../config/database");

// Create a review using the stored procedure
const createReview = async (memberId, productId, rating, reviewText) => {
    await query(
        "CALL public.create_review($1, $2, $3, $4)",
        [memberId, productId, rating, reviewText]
    );
};

// Retrieve all reviews belonging to the member
const getReviews = async (memberId) => {
    const result = await query(
        "SELECT * FROM public.get_reviews($1)",
        [memberId]
    );

    return result.rows;
};

module.exports = { createReview, getReviews };