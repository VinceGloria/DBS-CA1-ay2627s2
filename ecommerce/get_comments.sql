CREATE OR REPLACE FUNCTION public.get_comments(
    p_review_id INTEGER
)
RETURNS SETOF public.comment
LANGUAGE plpgsql
AS $$
BEGIN
    -- Validate review
    IF NOT EXISTS (
        SELECT 1
        FROM public.review
        WHERE id = p_review_id
    ) THEN
        RAISE EXCEPTION 'Review does not exist';
    END IF;

    -- Retrieve comments and replies
    RETURN QUERY
    SELECT c.*
    FROM public.comment c
    WHERE c.review_id = p_review_id
    ORDER BY c.created_at ASC, c.id ASC;
END;
$$;