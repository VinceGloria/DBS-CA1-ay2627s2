CREATE OR REPLACE PROCEDURE public.delete_comment(
    p_comment_id INTEGER,
    p_member_id INTEGER
)
LANGUAGE plpgsql
AS $$
BEGIN
    -- Delete only the member's own comment
    DELETE FROM public.comment
    WHERE id = p_comment_id
      AND member_id = p_member_id;

    -- Check whether a comment was deleted
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Comment does not exist or you do not own this comment';
    END IF;
END;
$$;