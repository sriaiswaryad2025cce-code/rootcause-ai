import { AppError } from '../utils/AppError.js';

/**
 * Validates req.body against a zod schema and replaces it with the parsed
 * (trimmed, type-checked, unknown-keys-stripped) result.
 */
export const validateBody = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const details = result.error.issues.map((i) => ({
      field: i.path.join('.'),
      message: i.message,
    }));
    return next(new AppError(details[0]?.message || 'Invalid input', 400, details));
  }
  req.body = result.data;
  next();
};
