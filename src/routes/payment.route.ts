import { Router } from "express";

const {verifyPaymentController,getMyPaymentsController,webhookController} = require('../controllers/payment.controller')

const { ensureAuth} = require('../middleware/ensure-auth');

const paymentRouter = Router();

paymentRouter.get('/verify', verifyPaymentController);
paymentRouter.get('/history', ensureAuth, getMyPaymentsController);
paymentRouter.post('/webhook', webhookController);

module.exports = { paymentRouter }

