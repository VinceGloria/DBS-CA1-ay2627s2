const { query } = require("../config/database");

// Create a review using the stored procedure
const createReview = async (memberId, productId, rating, reviewText) => {
    await query(
        "CALL public.create_review($1, $2, $3, $4)",
        [memberId, productId, rating, reviewText]
    );
};

module.exports = { createReview };