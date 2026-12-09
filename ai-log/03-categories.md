# שלב 3 — שכבות categories: repository, service, controller, routes

**תאריך:** 2026-12-09

## מה בוצע בפועל

1. **`src/repositories/categories.repository.js`** — המערך ההתחלתי (שתי קטגוריות עם `id`, `name`,
   `description`) נמצא כאן בלבד. הפונקציות:
   - `findAll()` — מחזיר את המערך.
   - `findById(id)` — מחזיר את האובייקט או `null`.
   - `create({ name, description })` — יוצר `id` ממונה פנימי (`nextId`); לא מתקבל מהלקוח.
   - `update(id, changes)` — מחזיר את האובייקט או `null`. כותב רק שדות שב-`UPDATABLE_FIELDS`
     (`name`, `description`) ומדלג על ערכי `undefined`. `id` אינו ניתן לשינוי.
   - `remove(id)` — מחזיר `true`/`false`.
   - אין זריקת שגיאות, אין ולידציה עסקית ואין לוגיקה עסקית.

2. **`src/services/categories.service.js`** — קורא ל-repository בלבד, ללא `try/catch`.
   - `getAll`, `create` — מעבירים הלאה.
   - `getById`, `update` — אם לא נמצא, זורקים `AppError(..., 404)`.
   - `remove` — בודק קיום (404 אם לא נמצא); מקום בדיקת הפניות המשויכות מסומן בהערה
     "בדיקת פניות משויכות מול tickets.repository — תיווסף בשלב 4", ללא מימוש מדומה.

3. **`src/controllers/categories.controller.js`** — חמישה handlers אסינכרוניים, ללא `try/catch`
   וללא בדיקות: `getAll` 200, `getById` 200, `create` 201, `update` 200, `remove` 204 ללא גוף.

4. **`src/routes/categories.routes.js`** — Router עם `GET /`, `GET /:id`, `POST /`, `PUT /:id`,
   `DELETE /:id` בלבד; ללא ולידציה וללא לוגיקה.

5. **`src/app.js`** — נוסף `app.use('/categories', categoriesRoutes)` אחרי `express.json()`
   ולפני ה-404 הכללי. ה-404, ה-`errorHandler` והייצוא לא שונו.

## תוצאות הבדיקות (הרצה בפועל)

### 1. `npm start`
```
Server is running on http://localhost:3000
```
✅ עלה ללא שגיאה.

### 2. `GET /categories`
```
HTTP/1.1 200 OK
[{"id":"1","name":"קטגוריה 1","description":"טקסט לדוגמה"},{"id":"2","name":"קטגוריה 2","description":"טקסט לדוגמה"}]
```
✅ 200 עם שתי הקטגוריות ההתחלתיות.

### 3. `POST /categories`
```
HTTP/1.1 201 Created
{"id":"3","name":"...","description":"..."}
```
✅ 201 עם `id` שנוצר בשרת. (בפלט ה-curl בטרמינל העברית הוצגה כ-`?` — בעיית קידוד תצוגה בלבד;
בבדיקות קריאה העברית מוחזרת תקין.)

### 4. `GET /categories/999`
```
HTTP/1.1 404 Not Found
{"status":"error","message":"Category with id '999' not found"}
```
✅ 404 במבנה השגיאה האחיד.

### 5. `DELETE /categories/3` ואחריו `GET /categories/3`
```
DELETE → HTTP/1.1 204 No Content   (ללא גוף)
GET    → HTTP/1.1 404 Not Found
         {"status":"error","message":"Category with id '3' not found"}
```
✅ 204 ואז 404.

### בדיקה נוספת — PUT עם `id` בגוף הבקשה
```
PUT /categories/1  {"id":"999","description":"updated"}
→ 200 {"id":"1","name":"קטגוריה 1","description":"updated"}

GET /categories/1   → 200 (id נשאר "1")
GET /categories/999 → 404
```
✅ ה-`id` לא נדרס דרך גוף הבקשה; `description` עודכן. (הגנת `UPDATABLE_FIELDS` ב-repository.)

### 6. עצירת השרת
השרת הופסק; התהליך הסתיים בקוד 4 (הריגה מהצד), ללא שגיאה בקוד.

## מה לא בוצע (במכוון)

- אין קבצי `tickets.*` (שלב 4).
- אין `schemas/`, אין `validate.js` ואין ענף Zod ב-`errorHandler` (שלב 5).
- אין `openapi.json` ואין swagger (שלב 6).

## מה נשאר לאימות

- בדיקת פניות משויכות לפני מחיקת קטגוריה (409) — תיבדק בשלב 4.
- אכיפת אורכי השדות וחובה (400) — תיבדק בשלב 5 עם Zod.
