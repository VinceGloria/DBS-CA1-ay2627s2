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

// Retrieve comments and replies with member usernames
const getComments = async (reviewId) => {
    const result = await query(
        `SELECT c.*, m.username AS "memberUsername"
         FROM public.get_comments($1) c
         JOIN public.member m
         ON c.member_id = m.id
         ORDER BY c.created_at ASC, c.id ASC`,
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