import { AppError } from '../errors/AppError.js';

/**
 * Middleware ולידציה גנרי. מפעיל סכמת Zod על req.body.
 * בהצלחה — מחליף את req.body בנתונים המנוקים (כולל ברירות מחדל).
 * בכישלון — מעביר AppError(400) עם details בשדה/הודעה, לא מבנה Zod הגולמי.
 */
export function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      return next(new AppError('Validation failed', 400, details));
    }

    req.body = result.data;
    return next();
  };
}
