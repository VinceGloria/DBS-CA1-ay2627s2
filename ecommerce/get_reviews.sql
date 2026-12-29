CREATE OR REPLACE FUNCTION public.get_reviews(
    p_member_id INTEGER
)
RETURNS SETOF public.review
LANGUAGE plpgsql
AS $$
BEGIN
    -- Validate member
    IF NOT EXISTS (
        SELECT 1
        FROM public.member
        WHERE id = p_member_id
    ) THEN
        RAISE EXCEPTION 'Member does not exist';
    END IF;

    -- Retrieve all reviews belonging to the member
    RETURN QUERY
    SELECT r.*
    FROM public.review r
    WHERE r.member_id = p_member_id
    ORDER BY r.created_at DESC;
END;
$$;