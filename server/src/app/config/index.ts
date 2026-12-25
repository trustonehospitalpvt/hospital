import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(process.cwd(), '.env') });
dotenv.config({ path: path.join(process.cwd(), 'server', '.env') });

const mongoProdUri =
  process.env.MONGO_URI_PROD ||
  process.env.MONGO_URI ||
  process.env.DATABASE_URL ||
  process.env.MONGODB_URI;

const mongoDevUri =
  process.env.MONGO_URI_DEV ||
  mongoProdUri ||
  'mongodb://127.0.0.1:27017/hospil';

export default {
  node_env: process.env.NODE_ENV || 'development',
  mongo_prod: process.env.MONGO_PROD || 'false',
  port: Number(process.env.PORT || 5000),
  wel_come_message:
    process.env.WELCOME_MESSAGE || 'Welcome to Trust One Hospital (Pvt.) API!',
  mongo_uri_dev: mongoDevUri,
  mongo_uri_prod: mongoProdUri,
  bcrypt_salt_rounds: Number(process.env.BCRYPT_SALT_ROUNDS || 12),
  jwt_access_secret:
    process.env.JWT_ACCESS_SECRET || 'hospil_default_access_secret',
  jwt_refresh_secret:
    process.env.JWT_REFRESH_SECRET || 'hospil_default_refresh_secret',
  client_url: process.env.CLIENT_URL || 'http://localhost:5173',
  server_url: process.env.SERVER_URL || 'http://localhost:5000',

  // Super Admin Credentials from .env
  admin_name: process.env.ADMIN_NAME || 'Hospil Super Admin',
  admin_email: process.env.ADMIN_EMAIL || '',
  admin_password: process.env.ADMIN_PASSWORD || '',
  admin_phone: process.env.ADMIN_PHONE || '+8801700000000',

  // Cloudinary Config
  cloudinary_cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  cloudinary_api_key: process.env.CLOUDINARY_API_KEY,
  cloudinary_api_secret: process.env.CLOUDINARY_API_SECRET,

  // BulkSMSBD Config
  bulksmsbd_api_key: process.env.BULKSMSBD_API_KEY,
  bulksmsbd_api_url:
    process.env.BULKSMSBD_API_URL || 'https://bulksmsbd.net/api/smsapi',
  bulksmsbd_sender_id: process.env.BULKSMSBD_SENDER_ID,
  sms_admin_phone: process.env.SMS_ADMIN_PHONE,

  // Gemini AI Config
  gemini_api_key: process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY,
  gemini_model: process.env.GEMINI_MODEL,

  // Meta Config
  meta_webhook_verify_token:
    process.env.META_WEBHOOK_VERIFY_TOKEN ||
    process.env.FACEBOOK_VERIFY_TOKEN ||
    process.env.WHATSAPP_VERIFY_TOKEN,
  facebook_app_id: process.env.FACEBOOK_APP_ID,
  facebook_app_secret: process.env.FACEBOOK_APP_SECRET,
  facebook_page_id: process.env.FACEBOOK_PAGE_ID,
  facebook_page_access_token: process.env.FACEBOOK_PAGE_ACCESS_TOKEN,
  whatsapp_phone_number_id: process.env.WHATSAPP_PHONE_NUMBER_ID,
  whatsapp_access_token: process.env.WHATSAPP_ACCESS_TOKEN,
};
