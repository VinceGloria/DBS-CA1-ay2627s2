CREATE OR REPLACE PROCEDURE public.delete_review(
    p_review_id INTEGER,
    p_member_id INTEGER
)
LANGUAGE plpgsql
AS $$
BEGIN
    -- Delete only the member's own review
    DELETE FROM public.review
    WHERE id = p_review_id
      AND member_id = p_member_id;

    -- Check whether a review was deleted
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Review does not exist or you do not own this review';
    END IF;
END;
$$;