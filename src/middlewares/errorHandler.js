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

  // details יופיע רק בשגיאות ולידציה — שלב 5
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      status: 'error',
      message: err.message,
    });
  }

  // שגיאה לא צפויה — 500 עם הודעה כללית, בלי stack ובלי פרטים פנימיים
  console.error(err);
  return res.status(500).json({
    status: 'error',
    message: 'Internal Server Error',
  });
}
