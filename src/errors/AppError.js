/**
 * שגיאת אפליקציה עם קוד סטטוס HTTP.
 * שכבת ה-Service זורקת אותה עבור שגיאות עסקיות (למשל 404, 409),
 * ו-errorHandler הוא המקום היחיד שמתרגם אותה לתשובת JSON.
 */
export class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
  }
}
