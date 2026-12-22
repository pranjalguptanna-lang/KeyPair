/**
 * Wraps an async Express route handler so rejected promises
 * forward cleanly to the central error handler.
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
