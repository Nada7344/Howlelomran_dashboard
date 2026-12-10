import { isProduction } from "../../config/config.service.js";

export const globalErrorHandler = (err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    let statusCode = err.statusCode || err.status || 500;
    let message = err.message;
    let errors;

    // Mongoose validation (e.g. a required Arabic title left empty)
    if (err.name === "ValidationError" && err.errors) {
        statusCode = 400;
        message = "Validation error";
        errors = Object.values(err.errors).map(({ path, message: text }) => ({ path, message: text }));
    }

    // A value of the wrong type or an invalid id in the URL or body
    if (err.name === "CastError") {
        statusCode = 400;
        message = `Invalid value for ${err.path}`;
    }

    // Duplicate key (e.g. a slug already used by another page)
    if (err.code === 11000) {
        statusCode = 409;
        message = "This value already exists";
    }

    // body-parser errors
    if (err.type === "entity.too.large") {
        statusCode = 413;
        message = "Payload too large";
    }

    if (err.type === "entity.parse.failed") {
        statusCode = 400;
        message = "Invalid JSON";
    }

    const isClientError = statusCode >= 400 && statusCode < 500;

    if (!isClientError) {
        console.error(`ERROR | ${req.method} ${req.originalUrl}`, err);
    }

    return res.status(statusCode).json({
        status: isClientError ? "fail" : "error",
        message: isClientError ? message : "Something went wrong",
        ...(errors ? { errors } : {}),
        ...(!isProduction && !isClientError ? { stack: err.stack } : {}),
    });
};
