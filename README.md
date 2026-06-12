# Telegram Registration Form

نموذج تسجيل بسيط وسريع لـ Telegram Bot متصل بـ Neex.

## المميزات

- ✅ نموذج تسجيل سهل وسريع
- ✅ اختيار الدول من قائمة
- ✅ التحقق من صحة البيانات
- ✅ متصل بقاعدة البيانات
- ✅ واجهة عربية جميلة

## التثبيت المحلي

```bash
# تثبيت المكتبات
npm install

# إنشاء ملف .env
cp .env.example .env

# تعديل بيانات قاعدة البيانات في .env
# DB_HOST=...
# DB_USER=...
# DB_PASSWORD=...
# DB_NAME=...

# تشغيل السيرفر
npm start
```

السيرفر سيعمل على `http://localhost:3001`

## الرفع على Railway

### الخطوة 1: إنشاء حساب على Railway
1. اذهب إلى [railway.app](https://railway.app)
2. سجل دخول أو أنشئ حساب جديد

### الخطوة 2: ربط مع GitHub
1. اضغط على "New Project"
2. اختر "Deploy from GitHub"
3. اختر هذا المستودع

### الخطوة 3: إضافة متغيرات البيئة
في لوحة تحكم Railway:
1. اذهب إلى "Variables"
2. أضف المتغيرات التالية:
   - `DB_HOST` - عنوان قاعدة البيانات
   - `DB_USER` - اسم المستخدم
   - `DB_PASSWORD` - كلمة المرور
   - `DB_NAME` - اسم قاعدة البيانات
   - `PORT` - 3001 (اختياري)

### الخطوة 4: النشر
Railway سيقوم بالنشر تلقائياً عند كل push إلى GitHub.

## الاستخدام مع Telegram Bot

في ملف `telegramBotPoller.ts`، أرسل رابط النموذج:

```javascript
const formUrl = `https://your-railway-app.up.railway.app?chat_id=${chatId}`;
await sendTelegramMessage(chatId, `اضغط هنا للتسجيل: ${formUrl}`);
```

## API Endpoints

### GET /api/countries
الحصول على قائمة الدول

**Response:**
```json
[
  { "name": "فلسطين", "code": "+970" },
  { "name": "الأردن", "code": "+962" },
  ...
]
```

### POST /api/register
تسجيل مستخدم جديد

**Request:**
```json
{
  "name": "أحمد محمد",
  "email": "ahmed@example.com",
  "phone": "123456789",
  "countryCode": "+970",
  "chatId": "123456"
}
```

**Response:**
```json
{
  "success": true,
  "message": "تم التسجيل بنجاح!",
  "leadId": 1
}
```

## الترخيص

ISC
