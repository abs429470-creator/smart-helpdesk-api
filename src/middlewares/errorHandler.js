import { ZodError } from 'zod';
import { AppError } from '../errors/AppError.js';
import { toDetail } from './validate.js';

/**
 * Global Error Middleware — המקום היחיד שמנסח תשובת שגיאה.
 * חייב להיות רשום אחרון בשרשרת, ולכן החתימה בעלת ארבעה פרמטרים.
 */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  // אם התשובה כבר נשלחה — לא מנסים לשלוח תשובה שנייה
  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof AppError) {
    const body = {
      status: err.statusCode,
      message: err.message,
    };

    // details מופיע רק כאשר נשלחו — כלומר בשגיאות ולידציה
    if (err.details) {
      body.details = err.details;
    }

    return res.status(err.statusCode).json(body);
  }

  // ZodError שנזרק ישירות (parse ולא safeParse) — נקלט כאן כדי שלא ייפול ל-500
  if (err instanceof ZodError) {
    const details = err.issues.map(toDetail);
    return res.status(400).json({
      status: 400,
      message: 'Validation failed',
      details,
    });
  }

  // שגיאת פרסור גוף הבקשה מ-express.json() — קלט לא תקין, 400
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      status: 400,
      message: 'Malformed JSON body',
    });
  }

  // שגיאה לא צפויה — 500 עם הודעה כללית, בלי stack ובלי פרטים פנימיים
  console.error(err);
  return res.status(500).json({
    status: 500,
    message: 'Internal Server Error',
  });
}
