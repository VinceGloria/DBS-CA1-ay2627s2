const saleOrderModel = require("../models/saleOrderModel");

const getSaleOrderSummary = async (req, res) => {
    try {
        const {
            gender,
            productType,
            startDate,
            endDate,
            sortBy
        } = req.query;

        const summary = await saleOrderModel.getSaleOrderSummary(
            gender || null,
            productType || null,
            startDate || null,
            endDate || null,
            sortBy || "quantity"
        );

        return res.status(200).json({
            success: true,
            summary
        });

    } catch (err) {
        if (err.code === "P0001" || err.code === "22007" || err.code === "22008") {
            return res.status(400).json({
                success: false,
                message: err.message
            });
        }

        console.error(err);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve sales order summary."
        });
    }
};

module.exports = { getSaleOrderSummary };