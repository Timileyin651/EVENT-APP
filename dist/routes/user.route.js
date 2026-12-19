"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express = require('express');
const userRouter = express.Router();
const { registerUser, resetPassword, userLogin, userLogout } = require('../controllers/auth.controller');
const passport = require('passport');
userRouter.post("/signup", registerUser);
userRouter.post("/login", passport.authenticate('local'), userLogin);
userRouter.post("/reset-password", resetPassword);
userRouter.post("/logout", userLogout);
module.exports = { userRouter };
//# sourceMappingURL=user.route.js.map