import { ZodError } from 'zod';

/**
 * Validates req.body, req.query, and/or req.params against Zod schemas.
 * Replaces validated segments with parsed output (applying trims/defaults/coercion).
 */
export function validateRequest({ body, query, params } = {}) {
  return (req, _res, next) => {
    try {
      if (params) {
        req.params = params.parse(req.params);
      }
      if (query) {
        req.query = query.parse(req.query);
      }
      if (body) {
        req.body = body.parse(req.body);
      }
      return next();
    } catch (err) {
      if (err instanceof ZodError) {
        return next(err);
      }
      return next(err);
    }
  };
}
