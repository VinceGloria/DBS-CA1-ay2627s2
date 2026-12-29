CREATE OR REPLACE FUNCTION public.get_sale_order_summary(
    p_gender TEXT DEFAULT NULL,
    p_product_type TEXT DEFAULT NULL,
    p_start_date DATE DEFAULT NULL,
    p_end_date DATE DEFAULT NULL,
    p_sort_by TEXT DEFAULT 'quantity'
)
RETURNS TABLE (
    product_id INTEGER,
    product_name VARCHAR,
    product_type VARCHAR,
    total_orders BIGINT,
    total_quantity NUMERIC
)
LANGUAGE plpgsql
AS $$
BEGIN
    -- Validate date range
    IF p_start_date > p_end_date THEN
        RAISE EXCEPTION 'Invalid date range';
    END IF;

    -- Validate sorting option
    IF p_sort_by IS NULL OR
       p_sort_by NOT IN ('quantity', 'orders', 'name') THEN
        RAISE EXCEPTION 'Invalid sorting option';
    END IF;

    -- Retrieve summarized sales data
    RETURN QUERY
    SELECT
        p.id,
        p.name,
        p.product_type,
        COUNT(DISTINCT so.id),
        SUM(soi.quantity)
    FROM public.member m
    JOIN public.sale_order so
        ON m.id = so.member_id
    JOIN public.sale_order_item soi
        ON so.id = soi.sale_order_id
    JOIN public.product p
        ON soi.product_id = p.id
    WHERE so.status = 'COMPLETED'
        AND (p_gender IS NULL
             OR m.gender::TEXT = p_gender)
        AND (p_product_type IS NULL
             OR p.product_type = p_product_type)
        AND (p_start_date IS NULL
             OR so.order_datetime::DATE >= p_start_date)
        AND (p_end_date IS NULL
             OR so.order_datetime::DATE <= p_end_date)
    GROUP BY p.id, p.name, p.product_type
    ORDER BY
        CASE WHEN p_sort_by = 'quantity'
             THEN SUM(soi.quantity) END DESC,
        CASE WHEN p_sort_by = 'orders'
             THEN COUNT(DISTINCT so.id) END DESC,
        CASE WHEN p_sort_by = 'name'
             THEN p.name END ASC,
        p.id ASC;
END;
$$;