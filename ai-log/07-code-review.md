# שלב 7 — ביקורת קוד מסכמת

**תאריך:** 2026-12-09
**היקף:** הפרויקט כולו. הביקורת לא שינתה קוד — ממצאים בלבד, עד לאישור.

---

## שאלה 1 — האם קיים חוסר התאמה בין חוקי ה-Zod ל-`openapi.json`?

### שיטה

השוויתי את ארבע הסכמות ב-`src/schemas/*.schema.js` מול הרכיבים ב-
`src/docs/openapi.json`, את חמשת ה-routes מול `paths`, ואת קודי הסטטוס שהקוד
מחזיר מול `responses`. בנוסף הרצתי בדיקות `safeParse` בפועל על סכמות ה-Zod
כדי לאמת את ההתנהגות האמיתית (כולל השוואת `null` וגוף ריק).

### טבלת השוואה שדה אחר שדה

| סכמה / רכיב | שדה | בקוד (Zod) | ב-openapi.json | תואם? |
|---|---|---|---|---|
| `CategoryInput` | `name` | חובה, 2–50 | required, minLength 2, maxLength 50 | ✅ |
| `CategoryInput` | `description` | אופציונלי, ≤200 | לא ב-required, maxLength 200 | ✅ |
| `CategoryInput` | — | `strictObject` | `additionalProperties: false` | ✅ |
| `CategoryUpdate` | `name` / `description` | אופציונליים, 2–50 / ≤200 | ללא required, אותם אילוצים | ✅ |
| `CategoryUpdate` | — | `strictObject` + `.refine` (לפחות שדה אחד) | `additionalProperties: false`, **ללא `minProperties`** | ❌ ממצא 1 |
| `TicketInput` | `title` | חובה, ≥3 | required, minLength 3 | ✅ |
| `TicketInput` | `description` | חובה, ≥10 | required, minLength 10 | ✅ |
| `TicketInput` | `categoryId` | חובה, ≥1 | required, minLength 1 | ✅ |
| `TicketInput` | `priority` | enum low/medium/high, default `medium` | enum + `default: medium`, לא ב-required | ✅ |
| `TicketInput` | `status` | נדחה (`strictObject`) | אינו מופיע ב-`TicketInput` | ✅ |
| `TicketUpdate` | `title` / `description` / `categoryId` / `priority` | אופציונליים, אותם אילוצים / enum | התאמה מלאה | ✅ |
| `TicketUpdate` | `status` | enum open/in_progress/resolved, אופציונלי | enum זהה, אופציונלי | ✅ |
| `TicketUpdate` | — | `strictObject` + `.refine` | `additionalProperties: false`, **ללא `minProperties`** | ❌ ממצא 1 |
| `Ticket` (רפלקציה של הפלט) | שבעת השדות | `id`, `title`, `description`, `categoryId`, `priority`, `status`, `createdAt` | required: שבעת השדות, enum זהה, `createdAt` `date-time` | ✅ |
| `Error` | `status` / `message` / `details` | `errorHandler` מחזיר `{status, message, details?}` | required `status`, `message`; `details` אופציונלי עם `{field, message}` | ✅ |
| — | `reporterEmail` | **אינו קיים בקוד** | **אינו קיים ב-JSON** | ✅ (חוסר אחיד) |

### paths מול routes

| Route בקוד | Path במפרט | תואם? |
|---|---|---|
| `GET`, `POST` /categories | `/categories` | ✅ |
| `GET`, `PUT`, `DELETE` /categories/:id | `/categories/{id}` | ✅ |
| `GET`, `POST` /tickets | `/tickets` | ✅ |
| `GET`, `PUT`, `DELETE` /tickets/:id | `/tickets/{id}` | ✅ |

### קודי סטטוס שהקוד מחזיר מול המפרט

| בפעולה | בקוד | במפרט | תואם? |
|---|---|---|---|
| POST /categories | 201, 400 | 201, 400 | ✅ |
| PUT /categories/:id | 200, 400, 404 | 200, 400, 404 | ✅ |
| DELETE /categories/:id | 204, 404, 409 | 204, 404, 409 | ✅ |
| POST /tickets | 201, 400, 404 | 201, 400, 404 | ✅ |
| PUT /tickets/:id | 200, 400, 404 | 200, 400, 404 | ✅ |
| GET /categories, GET /tickets | 200 | 200 | ✅ |
| GET /:id (שתי הישויות) | 200, 404 | 200, 404 | ✅ |
| DELETE /tickets/:id | 204, 404 | 204, 404 | ✅ |

> הערה: `tickets.service` זורק **404** כאשר `categoryId` אינו קיים
> (`src/services/tickets.service.js:12`), ולא 409 כפי שנכתב ב-
> `CLAUDE.md` סעיף 5. ה-`openapi.json` תואם לקוד (404), ולכן אין אי-התאמה
> בין הקוד ל-JSON — ראו ממצא 4.

### ממצאים — שאלה 1

1. **`CategoryUpdate` ו-`TicketUpdate` — חסר `minProperties: 1` ב-JSON.**
   - מה כתוב בקוד: `.refine((data) => Object.keys(data).length > 0)` —
     `src/schemas/categories.schema.js:31-33` ו-`src/schemas/tickets.schema.js:53-55`.
     גוף `{}` נדחה ב-400 (אומת בהרצה בפועל).
   - מה כתוב ב-JSON: כל השדות אופציונליים, בלי `minProperties` —
     `src/docs/openapi.json:343` (`CategoryUpdate`) ו-`src/docs/openapi.json:393` (`TicketUpdate`).
     לפי המפרט, גוף ריק לכאורה תקין.
   - מה לתקן: להוסיף `"minProperties": 1` לשני הרכיבים ב-`src/docs/openapi.json`.
2. **`priority` — ברירת המחדל תואמת.** `src/schemas/tickets.schema.js:37`
   (`.default('medium')`) מול `src/docs/openapi.json:389` (`"default": "medium"`).
   אומת בהרצה: POST ללא `priority` מחזיר `medium`. ✅ אין ממצא.
3. **`null` בשדות מחרוזת אופציונליים — תואם.** Zod דוחה `null` ב-`description`
   (קטגוריה) וב-`title` ב-PUT עם `invalid_type`; ה-JSON מגדיר `type: "string"`.
   אומת בהרצה. ✅ אין ממצא.
4. **`TicketInput` — אין טעם ב-`minProperties`.** שלושת השדות הראשונים
   נדרשים ו-`priority` מקבל ברירת מחדל, ולכן גוף ריק ממילא נדחה.
   ✅ אין ממצא.

**מסקנה לשאלה 1:** ממצא אחד אמיתי — היעדר `minProperties: 1` בשני רכיבי ה-Update
ב-`openapi.json`, בעוד שהקוד מסרב לגוף ריק. אין פערי התנהגות אחרים. השדה
`reporterEmail` אינו קיים לא בקוד ולא ב-JSON — חוסר אחיד, לא חוסר התאמה.

---

## שאלה 2 — האם נשארה לוגיקה עסקית בקונטרולרים או ולידציית מבנה ב-Services?

### סריקת השכבות

| קובץ | שורות | מה נעשה | תקין? |
|---|---|---|---|
| `src/controllers/categories.controller.js` | 8–31 | תרגום בקשה/תשובה בלבד (200/201/204) | ✅ |
| `src/controllers/tickets.controller.js` | 8–31 | תרגום בקשה/תשובה בלבד | ✅ |
| `src/services/categories.service.js` | 14–20 | בדיקת קיום (404) — לוגיקה עסקית לגיטימית | ✅ |
| `src/services/categories.service.js` | 26–32 | בדיקת קיום בעדכון (404) — לוגיקה עסקית לגיטימית | ✅ |
| `src/services/categories.service.js` | 34–48 | קיום + פניות משויכות (404/409) — לוגיקה עסקית לגיטימית | ✅ |
| `src/services/tickets.service.js` | 10–14, 30, 48–50 | בדיקת קיום קטגוריה (404) — לוגיקה עסקית לגיטימית | ✅ |
| `src/services/tickets.service.js` | 20–26, 42–46, 55–60 | בדיקת קיום פנייה (404) — לוגיקה עסקית לגיטימית | ✅ |
| `src/middlewares/validate.js` | 29–41 | הרצת סכמה והעברת שליטה — מבנה בסכמה | ✅ |

### ממצאים — שאלה 2

- **אין לוגיקה עסקית בקונטרולרים.** שני הקונטרולרים מעבירים פרמטרים ל-Service
  ומחזירים קוד סטטוס + JSON. אין `try/catch`, אין בדיקות קיום, אין פענוח קלט.
- **אין ולידציית מבנה ב-Services.** ה-Services אינם בודקים טיפוסים, אורכים או
  ערכי enum. `src/services/tickets.service.js:29` ו-`:47` מציינים במפורש
  שהשדות נאכפים ב-Zod לפני הקונטרולר.
- **הבדיקות שנשארו ב-Service הן עסקיות לגיטימיות:** קיום קטגוריה
  (`src/services/tickets.service.js:10-14`), קיום פנייה/קטגוריה
  (`src/services/categories.service.js:14-20`, `src/services/tickets.service.js:20-26`),
  חסימת מחיקה כשקיימת פניות (`src/services/categories.service.js:40-45`).
- **אין ממצאים בשאלה 2.** לא נמצאה ולידציית מבנה שנשארה בטעות ב-Service
  ולא לוגיקה עסקית בקונטרולר.

---

## סיכום ממצאים

| # | תיאור | קובץ:שורה | סוג |
|---|---|---|---|
| 1 | `CategoryUpdate` — אין `minProperties: 1` למרות `.refine` "לפחות שדה אחד" בקוד | `src/docs/openapi.json:343` (מול `src/schemas/categories.schema.js:31`) | חוסר התאמה Zod↔JSON |
| 2 | `TicketUpdate` — אין `minProperties: 1` למרות `.refine` בקוד | `src/docs/openapi.json:393` (מול `src/schemas/tickets.schema.js:53`) | חוסר התאמה Zod↔JSON |
| 3 | מסמך התיעוד `CLAUDE.md` סעיף 5 אומר 409 ל-`categoryId` לא קיים; הקוד והמפרט אומרים 404 — הקוד והמפרט עקביים ביניהם | `src/services/tickets.service.js:12`, `src/docs/openapi.json:221` | פער מול התיעוד |
| 4 | לוגיקה עסקית בקונטרולרים / ולידציית מבנה ב-Services | — | אין ממצא |

---

## תיקונים שאושרו ובוצעו

| ממצא | שינוי | קובץ |
|---|---|---|
| 1, 2 | נוסף `"minProperties": 1` ל-`CategoryUpdate` ול-`TicketUpdate` | `src/docs/openapi.json` |
| 3 | `categoryId` שלא מצביע על קטגוריה קיימת מחזיר כעת **422** (במקום 404) ביצירה ובעדכון, לפי RFC 9110 (הגוף תקין תחבירית, הסמנטיקה שגויה) | `src/services/tickets.service.js` (`assertCategoryExists`) |
| 3 | נתיבי POST /tickets ו-PUT /tickets/:id — `404` (קטגוריה) הוחלף ב-`422`; ב-PUT `/tickets/:id` נשאר `404` לפנייה עצמה | `src/docs/openapi.json` |
| 3 | סעיף 5 נוסח מחדש ככלל בחירת קוד סטטוס לפי התקן (400 / 404 / 422 / 409), כולל הנחיה לתעד כל קוד חדש; סעיף 6 הותאם לכלל | `CLAUDE.md` |

### אימות בהרצה (`PORT=4321`)

| בקשה | תוצאה |
|---|---|
| POST /tickets `categoryId: "999"` | 422 |
| PUT /tickets/1 `{ categoryId: "999" }` | 422 |
| PUT /tickets/999 | 404 |
| PUT /tickets/1 `{}` | 400 (`field: "body"`) |
| PUT /categories/1 `{}` | 400 (`field: "body"`) |
| POST /tickets תקין | 201, `priority: medium`, `status: open` |
| DELETE /categories/1 (יש פניות) | 409 |
| POST /tickets עם `status` | 400 (`field: "status"`) |
| `openapi.json` — פענוח JSON | תקין |

**לאימות יחיד שנותר:** אין — כל הקודים אומתו מול השרת בפועל.
