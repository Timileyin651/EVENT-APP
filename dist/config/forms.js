"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const roles = [
    { value: "attendee", label: "Attendee", hint: "Register for events" },
    { value: "creator", label: "creator", hint: "Host events" },
];
const username = {
    name: "username",
    label: "Username",
    type: "text",
    autocomplete: "username",
    required: true,
};
const email = {
    name: "email",
    label: "Email address",
    type: "email",
    autocomplete: "email",
    required: true,
};
const password = {
    name: "password",
    label: "Password",
    type: "password",
    autocomplete: "current-password",
    required: true,
};
const role = {
    name: "role",
    label: "I’m joining as",
    type: "choice",
    options: roles,
    default: "attendee",
    required: true,
};
const forms = {
    signup: {
        action: "/auth/signup",
        success: "/dashboard",
        submit: "Create account",
        busyLabel: "Creating account…",
        fields: [
            username,
            email,
            { ...password, autocomplete: "new-password", minlength: 8, hint: "Use at least 8 characters." },
            role,
        ],
    },
    login: {
        action: "/auth/login",
        success: "/dashboard",
        submit: "Log in",
        busyLabel: "Logging in…",
        fields: [username, password],
        extraLink: { href: "/reset-password", label: "Reset password" },
    },
    reset: {
        action: "/auth/reset-password",
        success: "/login?reset=1",
        submit: "Reset password",
        busyLabel: "Resetting password…",
        fields: [
            username,
            { ...password, label: "Current password" },
            {
                name: "new_password",
                label: "New password",
                type: "password",
                autocomplete: "new-password",
                minlength: 8,
                required: true,
                hint: "Use at least 8 characters.",
            },
        ],
    },
};
module.exports = { forms, roles };
//# sourceMappingURL=forms.js.map