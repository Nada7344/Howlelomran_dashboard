export const successResponse = ({ res, status = 200, message = "Done", data } = {}) =>
    res.status(status).json({ status, message, data });
