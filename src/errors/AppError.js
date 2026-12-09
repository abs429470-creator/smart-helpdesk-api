/**
 * שגיאת אפליקציה עם קוד סטטוס HTTP.
 * שכבת ה-Service זורקת אותה עבור שגיאות עסקיות (למשל 404, 409),
 * ו-errorHandler הוא המקום היחיד שמתרגם אותה לתשובת JSON.
 */
export class AppError extends Error {
  /**
   * @param {string} message
   * @param {number} statusCode
   * @param {Array<{ field: string, message: string }>=} details פרטי שגיאות ולידציה בלבד
   */
  constructor(message, statusCode, details) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.details = details;
  }
}
