const { query } = require("../config/database");

const getSaleOrderSummary = async (
    gender = null,
    productType = null,
    startDate = null,
    endDate = null,
    sortBy = "quantity"
) => {
    const result = await query(
        "SELECT * FROM public.get_sale_order_summary($1, $2, $3, $4, $5)",
        [gender, productType, startDate, endDate, sortBy]
    );

    return result.rows;
};

module.exports = { getSaleOrderSummary };