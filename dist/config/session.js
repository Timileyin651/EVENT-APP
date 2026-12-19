"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const session = require("express-session");
const MongoStore = require("connect-mongo").default;
const sessionMiddleware = session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
        mongoUrl: process.env.MONGODB_URI,
    }),
    cookie: {
        maxAge: 5 * 60 * 1000,
        httpOnly: true
    }
});
module.exports = sessionMiddleware;
//# sourceMappingURL=session.js.map