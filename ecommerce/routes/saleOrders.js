const express = require("express");
const router = express.Router();

const saleOrderController = require("../controllers/saleOrderController");
const { verifyToken, verifyAdmin } = require("../middleware/auth");

router.get(
    "/summary",
    verifyToken,
    verifyAdmin,
    saleOrderController.getSaleOrderSummary
);

module.exports = router;