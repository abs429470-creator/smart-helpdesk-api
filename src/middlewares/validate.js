import { AppError } from '../errors/AppError.js';

/**
 * ממיר path של Zod לשם שדה ברור ללקוח.
 * path הוא מערך: ['name'] → 'name'.
 * מערך ריק = שגיאה ברמת הגוף כולו → 'body'.
 */
function toFieldName(path) {
  return path.length > 0 ? path.join('.') : 'body';
}

/**
 * ממיר שגיאה בודדת של Zod לאיבר details.
 * unrecognized_keys: השדה הוא המפתחות המיותרים (מחוברים בפסיק),
 * וההודעה נשארת זו של הסכמה — כדי שהודעות מותאמות לא יידרסו.
 * מיוצא לשימוש גם ב-errorHandler עבור ZodError שנזרק ישירות.
 */
export function toDetail(issue) {
  if (issue.code === 'unrecognized_keys') {
    return { field: issue.keys.join(', '), message: issue.message };
  }
  return { field: toFieldName(issue.path), message: issue.message };
}

/**
 * Middleware ולידציה גנרי. מפעיל סכמת Zod על req.body.
 * גוף חסר (או ללא Content-Type) מפוענח כ-{} — ו-Zod מחזיר שגיאה ידידותית
 * על שדה "body" במקום "expected object, received undefined".
 * בהצלחה — מחליף את req.body בנתונים המנוקים (כולל ברירות מחדל).
 * בכישלון — מעביר AppError(400) עם details בשדה/הודעה, לא מבנה Zod הגולמי.
 */
export function validate(schema) {
  // eslint-disable-next-line no-unused-vars
  return (req, res, next) => {
    const body = req.body ?? {};
    const result = schema.safeParse(body);

    if (!result.success) {
      const details = result.error.issues.map(toDetail);
      return next(new AppError('Validation failed', 400, details));
    }

    req.body = result.data;
    return next();
  };
}
