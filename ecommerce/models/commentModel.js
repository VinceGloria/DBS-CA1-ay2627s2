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

// Retrieve comments and replies for a review
const getComments = async (reviewId) => {
    const result = await query(
        "SELECT * FROM public.get_comments($1)",
        [reviewId]
    );

    return result.rows;
};

// Delete a comment
const deleteComment = async (commentId, memberId) => {
    await query(
        "CALL public.delete_comment($1, $2)",
        [commentId, memberId]
    );
};

module.exports = { createComment, getComments, deleteComment };