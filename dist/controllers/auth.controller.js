"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv").config();
const jwt = require("jsonwebtoken");
const userModel = require("../models/users.model");
const logger = require("../utils/logger");
const JWT_SECRET = process.env.JWT_SECRET;
async function registerUser(req, res) {
    try {
        const { username, email, password, role } = req.body ?? {};
        if (!username || !email || !password || !role) {
            logger.error("registerUser: All fields are required");
            res.status(400).json({
                message: 'All fields are required'
            });
            return;
        }
        ;
        const user = await userModel.register(new userModel({ username, email, role }), password);
        req.login(user, (error) => {
            if (error) {
                logger.error("Unable to sign in", error);
                return res.status(500).render("signup", {
                    error: "Registration successful, but automatic login failed. Please log in.",
                });
            }
            const token = jwt.sign({
                userId: user._id.toString(),
                username: user.username,
            }, JWT_SECRET, {
                expiresIn: "5m",
            });
            res.cookie("token", token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "strict",
                maxAge: 5 * 60 * 1000,
                path: "/",
            });
            logger.info(`registerUser: User: ${user.email} signed in`);
            return res.render("dashboard", { user: req.user });
        });
    }
    catch (error) {
        logger.error("Registration controller error", {
            message: error instanceof Error ? error.message : String(error),
            stack: error instanceof Error ? error.stack : undefined,
        });
        if (error.code === 11000) {
            res.status(409).json({
                error: "Username or email already registered",
            });
            return;
        }
        res.status(400).json({
            error: error.message,
        });
    }
}
async function resetPassword(req, res) {
    const { username, password, new_password } = req.body;
    try {
        const user = await userModel.findOne({ username });
        if (!user) {
            logger.error("resetPassword:user not found");
            return res.status(404).json({
                error: "User not found",
            });
        }
        await user.changePassword(password, new_password);
        logger.info(`resetPassword: ${user.email}:Password successfully changed`);
        return res.render("reset-password", { user: req.user });
    }
    catch (error) {
        logger.error("Password Reset", {
            message: error instanceof Error ? error.message : String(error),
            stack: error instanceof Error ? error.stack : undefined,
        });
        return res.status(400).json({
            error: error.message,
        });
    }
}
async function userLogin(req, res) {
    const user = req.user;
    if (!user) {
        logger.info("userLogin: user authentication failed");
        res.status(400).json({
            message: "user authentication failed",
        });
    }
    const token = jwt.sign({
        userId: user._id.toString(),
        username: user.username,
    }, JWT_SECRET, {
        expiresIn: "5m",
    });
    res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 5 * 60 * 1000,
        path: "/",
    });
    logger.info(`userLogin: user:${user.username} signed in successfully`);
    return res.render("dashboard", { user: req.user });
}
async function userLogout(req, res, next) {
    req.logout((error) => {
        if (error) {
            logger.error('userLogout: failed to log user out');
            next(error);
            return;
        }
        req.session.destroy((error) => {
            if (error) {
                next(error);
                return;
            }
        });
        res.clearCookie("token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            path: "/",
        });
        res.clearCookie("connect.sid", {
            path: "/",
        });
        logger.info('userLogout: user logged out successfully');
        return res.render("login");
        return;
    });
}
module.exports = {
    registerUser, userLogin, userLogout, resetPassword
};
//# sourceMappingURL=auth.controller.js.map