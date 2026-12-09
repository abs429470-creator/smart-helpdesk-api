import { AppError } from '../errors/AppError.js';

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

  // שגיאה לא צפויה — 500 עם הודעה כללית, בלי stack ובלי פרטים פנימיים
  console.error(err);
  return res.status(500).json({
    status: 500,
    message: 'Internal Server Error',
  });
}
