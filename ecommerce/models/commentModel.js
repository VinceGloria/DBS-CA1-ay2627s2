const { query } = require("../config/database");

// Create a comment or reply
const createComment = async (
    reviewId,
    memberId,
    commentText,
    parentCommentId = null
) => {
    await query(
        "CALL public.create_comment($1, $2, $3, $4)",
        [reviewId, memberId, commentText, parentCommentId]
    );
};

module.exports = { createComment };