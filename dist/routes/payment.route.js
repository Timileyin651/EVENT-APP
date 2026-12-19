"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const { verifyPaymentController, getMyPaymentsController, webhookController } = require('../controllers/payment.controller');
const { ensureAuth } = require('../middleware/ensure-auth');
const paymentRouter = (0, express_1.Router)();
paymentRouter.get('/verify', verifyPaymentController);
paymentRouter.get('/history', ensureAuth, getMyPaymentsController);
paymentRouter.post('/webhook', webhookController);
module.exports = { paymentRouter };
//# sourceMappingURL=payment.route.js.map