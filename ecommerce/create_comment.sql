CREATE OR REPLACE PROCEDURE public.create_comment(
    p_review_id INTEGER,
    p_member_id INTEGER,
    p_comment_text TEXT,
    p_parent_comment_id INTEGER DEFAULT NULL
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_review_owner INTEGER;
BEGIN
    -- Validate comment text
    IF p_comment_text IS NULL OR TRIM(p_comment_text) = '' THEN
        RAISE EXCEPTION 'Comment text cannot be empty';
    END IF;

    -- Check whether the review exists
    SELECT member_id INTO v_review_owner
    FROM public.review
    WHERE id = p_review_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Review does not exist';
    END IF;

    -- Validate member
    IF NOT EXISTS (
        SELECT 1 FROM public.member
        WHERE id = p_member_id
    ) THEN
        RAISE EXCEPTION 'Member does not exist';
    END IF;

    -- Prevent direct comments on own review
    IF p_parent_comment_id IS NULL THEN
        IF v_review_owner = p_member_id THEN
            RAISE EXCEPTION 'You cannot comment directly on your own review';
        END IF;
    ELSE
        -- Validate parent comment
        IF NOT EXISTS (
            SELECT 1 FROM public.comment
            WHERE id = p_parent_comment_id
              AND review_id = p_review_id
        ) THEN
            RAISE EXCEPTION 'Parent comment does not exist for this review';
        END IF;
    END IF;

    -- Insert comment or reply
    INSERT INTO public.comment (
        review_id,
        member_id,
        parent_comment_id,
        comment_text
    )
    VALUES (
        p_review_id,
        p_member_id,
        p_parent_comment_id,
        p_comment_text
    );
END;
$$;