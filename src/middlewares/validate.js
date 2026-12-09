import { AppError } from '../errors/AppError.js';

/**
 * ממיר את path של Zod לשם שדה ברור ללקוח.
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
 */
function toDetail(issue) {
  if (issue.code === 'unrecognized_keys') {
    return { field: issue.keys.join(', '), message: issue.message };
  }
  return { field: toFieldName(issue.path), message: issue.message };
}

/**
 * Middleware ולידציה גנרי. מפעיל סכמת Zod על req.body.
 * בהצלחה — מחליף את req.body בנתונים המנוקים (כולל ברירות מחדל).
 * בכישלון — מעביר AppError(400) עם details בשדה/הודעה, לא מבנה Zod הגולמי.
 */
export function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const details = result.error.issues.map(toDetail);
      return next(new AppError('Validation failed', 400, details));
    }

    req.body = result.data;
    return next();
  };
}
