# DigiVahan Backend API Documentation

## Overview

This is the backend API for DigiVahan, a vehicle management system. The API provides user registration with OTP verification, user management, and vehicle tracking features.

## Base URL

```
http://localhost:3000
```

## Authentication Flow

### 1. Sign In

**Endpoint:** `POST /api/auth/sign-in`

**Description:** Authenticate user with email/phone and password.

**Request Body:**

```json
{
  "login_type": "email",
  "login_value": "example@gmail.com",
  "password": "User@12345"
}
```

**Response (Success):**

```json
{
  "status": true,
  "message": "Login successful",
  "user": {
    "basic_details": {
      "profile_pic_url": "",
      "first_name": "",
      "last_name": "",
      "phone_number": "",
      "phone_number_verified": true,
      "is_phone_number_primary": true,
      "email": "",
      "is_email_verified": false,
      "is_email_primary": true,
      "password": "",
      "occupation": "",
      "profile_completion_percent": 0
    },
    "public_details": {
      "nick_name": "",
      "address": "",
      "age": 0,
      "gender": ""
    },
    "old_passwords": {
      "previous_password1": "",
      "previous_password2": "",
      "previous_password3": "",
      "previous_password4": ""
    },
    "live_tracking": {
      "is_tracking_on": false
    },
    "notifications": [],
    "my_orders": [],
    "address_book": [],
    "chat_box": [],
    "emergency_contacts": [],
    "garage": {
      "security_code": "",
      "vehicles": []
    }
  },
  "token": "jwt_token_here"
}
```

**Response (Error - Invalid Credentials):**

```json
{
  "status": false,
  "message": "Invalid email/phone or password"
}
```

**Response (Error - Account Not Verified):**

```json
{
  "status": false,
  "message": "Please verify your account before login"
}
```

### 2. OTP Based Login

**Endpoint:** `POST /api/auth/otp-based-login`

**Description:** Send OTP for login authentication.

**Request Body:**

```json
{
  "login_via": "email",
  "value": "abc@gmail.com"
}
```

**Response (Success):**

```json
{
  "success": true,
  "message": "OTP sent successfully",
  "otp_valid_till": "2025-08-06T18:35:00Z",
  "attempts_left": 2,
  "verify_otp_url": "/api/auth/verify-login-otp"
}
```

**Response (Error - User Not Found):**

```json
{
  "success": false,
  "message": "User not found with this email/phone"
}
```

**Response (Error - Daily Limit Reached):**

```json
{
  "success": false,
  "message": "OTP limit reached for today. Try again tomorrow."
}
```

### 3. Verify Login OTP

**Endpoint:** `POST /api/auth/verify-login-otp`

**Description:** Verify OTP for login authentication.

**Request Body:**

```json
{
  "login_via": "email",
  "value": "abc@gmail.com",
  "otp": "123456"
}
```

**Response (Success):**

```json
{
  "status": "success",
  "message": "OTP verified successfully",
  "user": {
    "basic_details": {
      "profile_pic_url": "",
      "first_name": "",
      "last_name": "",
      "phone_number": "",
      "phone_number_verified": true,
      "is_phone_number_primary": true,
      "email": "",
      "is_email_verified": false,
      "is_email_primary": true,
      "password": "",
      "occupation": "",
      "profile_completion_percent": 0
    },
    "public_details": {
      "nick_name": "",
      "address": "",
      "age": 0,
      "gender": ""
    },
    "old_passwords": {
      "previous_password1": "",
      "previous_password2": "",
      "previous_password3": "",
      "previous_password4": ""
    },
    "live_tracking": {
      "is_tracking_on": false
    },
    "notifications": [],
    "my_orders": [],
    "address_book": [],
    "chat_box": [],
    "emergency_contacts": [],
    "garage": {
      "security_code": "",
      "vehicles": []
    }
  },
  "token": "jwt_token_here"
}
```

**Response (Error - Invalid OTP):**

```json
{
  "status": "error",
  "message": "Invalid or expired OTP"
}
```

### 4. Request Reset Password

**Endpoint:** `POST /api/auth/request-reset-password`

**Description:** Send OTP for password reset authentication.

**Request Body:**

```json
{
  "identifier": "abc@gmail.com",
  "otp_channel": "email"
}
```

**Note:** `otp_channel` accepts both "email"/"EMAIL" and "phone"/"PHONE" (case-insensitive).

**Response (Success):**

```json
{
  "success": true,
  "message": "OTP sent successfully",
  "otp_valid_till": "2025-08-06T18:35:00Z",
  "attempts_left": 2,
  "verify_otp_url": "/api/auth/verify-reset-otp"
}
```

**Response (Error - User Not Found):**

```json
{
  "success": false,
  "message": "User not found with this email/phone"
}
```

**Response (Error - Daily Limit Reached):**

```json
{
  "success": false,
  "message": "OTP limit reached for today. Try again tomorrow."
}
```

### 5. Verify Reset OTP and Change Password

**Endpoint:** `POST /api/auth/verify-reset-otp`

**Description:** Verify OTP and set new password for password reset.

**Request Body:**

```json
{
  "identifier": "abc@gmail.com",
  "otp_channel": "email",
  "otp": "123456",
  "new_password": "NewPassword123"
}
```

**Note:** `otp_channel` accepts both "email"/"EMAIL" and "phone"/"PHONE" (case-insensitive).

**Response (Success):**

```json
{
  "success": true,
  "message": "Password reset successful",
  "login": true,
  "token": "JWT_TOKEN_STRING",
  "user": {
    "basic_details": {
      "profile_pic_url": "",
      "first_name": "",
      "last_name": "",
      "phone_number": "",
      "phone_number_verified": true,
      "is_phone_number_primary": true,
      "email": "",
      "is_email_verified": false,
      "is_email_primary": true,
      "password": "",
      "occupation": "",
      "profile_completion_percent": 0
    },
    "public_details": {
      "nick_name": "",
      "address": "",
      "age": 0,
      "gender": ""
    },
    "old_passwords": {
      "previous_password1": "",
      "previous_password2": "",
      "previous_password3": "",
      "previous_password4": ""
    },
    "live_tracking": {
      "is_tracking_on": false
    },
    "notifications": [],
    "my_orders": [],
    "address_book": [],
    "chat_box": [],
    "emergency_contacts": [],
    "garage": {
      "security_code": "",
      "vehicles": []
    }
  }
}
```

**Response (Error - Invalid OTP):**

```json
{
  "success": false,
  "message": "Invalid or expired OTP"
}
```

**Response (Error - Same Password):**

```json
{
  "success": false,
  "message": "New password must be different from current password"
}
```

**Response (Error - Old Password Reuse):**

```json
{
  "success": false,
  "message": "New password cannot be one of your last 4 passwords"
}
```

### 6. User Registration Init

**Endpoint:** `POST /api/auth/register/init`

**Description:** Step 1 of user registration. Collects user details and sends OTP via selected channel.

**Request Body:**

```json
{
  "first_name": "Mustafa",
  "last_name": "Hasan",
  "email": "mustafa@email.com",
  "phone": "9876543210",
  "password": "StrongPass123",
  "otp_channel": "phone",
  "api_hit_type": "check_user_exists"
}
```

**Note:** `api_hit_type` is optional. When set to "check_user_exists", the API will only check if user exists without proceeding with registration.

**Note:** `otp_channel` accepts both "email"/"EMAIL" and "phone"/"PHONE" (case-insensitive).

**Response (Success):**

```json
{
  "status": true,
  "message": "OTP sent via phone.",
  "valid_until": "2025-08-06T17:21:00Z",
  "attempts_today": 1,
  "otp_verify_endpoint": "/api/auth/register/verify-otp",
  "temp_user_id": "abc123xyz"
}
```

**Response (Error - User Already Exists):**

```json
{
  "status": false,
  "message": "User already exists with this email or phone number"
}
```

**Response (Error - Daily Limit Reached):**

```json
{
  "status": false,
  "message": "OTP limit reached for today. Try again tomorrow."
}
```

### 2. OTP Verification

**Endpoint:** `POST /api/auth/register/verify-otp`

**Description:** Step 2 of user registration. Verifies OTP and creates user account.

**Request Body:**

```json
{
  "temp_user_id": "abc123xyz",
  "otp": "123456"
}
```

**Response (Success):**

```json
{
  "status": true,
  "message": "OTP verified. Account created successfully.",
  "user": {
    "basic_details": {
      "profile_pic_url": "",
      "first_name": "Mustafa",
      "last_name": "Hasan",
      "phone_number": "9876543210",
      "phone_number_verified": true,
      "is_phone_number_primary": true,
      "email": "mustafa@email.com",
      "is_email_verified": false,
      "is_email_primary": false,
      "password": "",
      "occupation": "",
      "profile_completion_percent": 20
    },
    "public_details": {
      "nick_name": "",
      "address": "",
      "age": 0,
      "gender": ""
    },
    "old_passwords": {
      "previous_password1": "",
      "previous_password2": "",
      "previous_password3": "",
      "previous_password4": ""
    },
    "live_tracking": {
      "is_tracking_on": false
    },
    "notifications": [],
    "my_orders": [],
    "address_book": [],
    "chat_box": [],
    "emergency_contacts": [],
    "garage": {
      "security_code": "",
      "vehicles": []
    }
  },
  "token": "jwt_token_here"
}
```

**Response (Error):**

```json
{
  "status": false,
  "message": "Invalid or expired OTP. Please try again."
}
```

### 3. Resend OTP

**Endpoint:** `POST /api/auth/register/resend-otp`

**Description:** Resends OTP to the user's registered contact method.

**Request Body:**

```json
{
  "temp_user_id": "abc123xyz"
}
```

**Response (Success):**

```json
{
  "status": true,
  "message": "OTP resent via phone.",
  "valid_until": "2025-08-06T17:31:00Z",
  "attempts_today": 2,
  "otp_verify_endpoint": "/api/auth/register/verify-otp"
}
```

### 7. User Verification Request

**Endpoint:** `POST /api/auth/user/verify/request`

**Description:** Send OTP for user verification (email or phone verification).

**Request Body:**

```json
{
  "medium": "email",
  "value": "abc@gmail.com"
}
```

**Response (Success):**

```json
{
  "message": "OTP sent successfully",
  "otp_verification_endpoint": "https://digivahan.in/api/auth/user/verify/confirm/abc123xyz",
  "otp_valid_till": "2025-08-06T18:35:00Z"
}
```

**Response (Error - User Not Found):**

```json
{
  "message": "User not found with this email/phone",
  "error": "VERIFY_404"
}
```

**Response (Error - Already Verified):**

```json
{
  "message": "Email is already verified",
  "error": "VERIFY_400"
}
```

**Response (Error - Daily Limit Reached):**

```json
{
  "message": "OTP limit reached for today. Try again tomorrow.",
  "error": "VERIFY_429"
}
```

### 8. User Verification Confirm

**Endpoint:** `POST /api/auth/user/verify/confirm/:verificationId`

**Description:** Verify OTP for user verification.

**Request Body:**

```json
{
  "otp": "123456"
}
```

**Response (Success):**

```json
{
  "message": "Email verified successfully",
  "verified_medium": "email",
  "timestamp": "2025-08-06T18:35:00Z"
}
```

**Response (Error - Invalid OTP):**

```json
{
  "message": "OTP is incorrect or expired",
  "error": "OTP_INVALID"
}
```

## Device Management APIs

### 1. App Keys

**Endpoint:** `POST /api/device/app_keys`

**Description:** Get or update app configuration data including OneSignal ID and app version.

**Authentication:** No Authentication Required

**Request Body (Server hitting):**

```json
{
  "hit_by": "server",
  "one_signal_id": "sdsdscdsdcccsdce",
  "app_version": "1.0.1"
}
```

**Request Body (User hitting):**

```json
{
  "hit_by": "user"
}
```

**Response (Success - Server):**

```json
{
  "status": true,
  "success_type": "server",
  "message": "keys updated success fully"
}
```

**Response (Success - User):**

```json
{
  "status": true,
  "success_type": "user",
  "data": {
    "one_signal_id": "sdsdscdsdcccsdce",
    "app_version": "1.0.1",
    "last_updated": "12/08/2025"
  }
}
```

**Response (Error - Data Not Found):**

```json
{
  "status": false,
  "error_type": "user",
  "message": "Data Not found"
}
```

**Response (Error - Data Not Updated):**

```json
{
  "status": false,
  "error_type": "server",
  "message": "Data not updated."
}
```

### 2. Device Data

**Endpoint:** `POST /api/device/device_data`

**Description:** Add or remove user device information for better user experience.

**Authentication:** No Authentication Required

**Request Body (Add Device):**

```json
{
  "hit_type": "add",
  "user_id": "sddfdsds",
  "device_name": "Oppo",
  "device_version": "Android 14",
  "device_model": "OPPO F1 S",
  "app_version": "0.1",
  "player_id": "StrongPass123",
  "uuid": "dffdssdcdsdfdscs"
}
```

**Request Body (Remove Device):**

```json
{
  "hit_type": "remove",
  "user_id": "sddfdsds",
  "uuid": "dffdssdcdsdfdscs"
}
```

**Response (Success - Add Device):**

```json
{
  "status": true,
  "message": "Device is add in the device list"
}
```

**Response (Success - Remove Device):**

```json
{
  "status": true,
  "message": "Device is removed from the device list"
}
```

**Response (Error - UUID Not Found):**

```json
{
  "status": false,
  "error_type": "other",
  "message": "uudi not found in the list"
}
```

**Response (Error - Invalid Parameter):**

```json
{
  "status": false,
  "error_type": "other",
  "message": "You have entered invalid parameter"
}
```

## Other Endpoints

### Health Check

**Endpoint:** `GET /health`

**Description:** Check if the server is running and database is connected.

**Response:**

```json
{
  "status": "OK",
  "database": "Connected",
  "timestamp": "2025-01-27T10:30:00.000Z"
}
```

### API Status

**Endpoint:** `GET /`

**Description:** Get API status and information.

**Response:**

```json
{
  "message": "DigiVahan Backend API",
  "status": "Server is running",
  "timestamp": "2025-01-27T10:30:00.000Z"
}
```

## Error Handling

All endpoints return consistent error responses:

```json
{
  "status": false,
  "message": "Error description",
  "errors": [
    {
      "field": "field_name",
      "message": "Validation error message",
      "value": "invalid_value"
    }
  ]
}
```

## Validation Rules

### User Registration

- **first_name**: 2-50 characters, letters and spaces only
- **last_name**: 2-50 characters, letters and spaces only
- **email**: Valid email format
- **phone**: Valid mobile phone number
- **password**: Minimum 6 characters, must contain uppercase, lowercase, and number
- **otp_channel**: Must be "EMAIL" or "PHONE" (case-insensitive)
- **api_hit_type**: Optional, when set to "check_user_exists" only checks user existence

### OTP Verification

- **temp_user_id**: 10-50 characters, required
- **otp**: 4-8 numeric characters

### Login

- **login_type**: Must be "email" or "phone"
- **login_value**: Valid email or phone number
- **password**: Minimum 6 characters
- **login_via**: Must be "email" or "phone"
- **value**: Valid email or phone number

### Password Reset

- **identifier**: Valid email or phone number
- **otp_channel**: Must be "email" or "phone" (case-insensitive)
- **new_password**: Minimum 6 characters, must contain uppercase, lowercase, and number

### User Verification

- **medium**: Must be "email" or "phone"
- **value**: Valid email or phone number
- **verificationId**: 6-20 characters (URL parameter)
- **otp**: 4-8 numeric characters

### App Keys

- **hit_by**: Must be "user" or "server"
- **one_signal_id**: 1-100 characters (optional for server)
- **app_version**: 1-20 characters (optional for server)

### Device Data

- **hit_type**: Must be "add" or "remove"
- **user_id**: 1-100 characters, required
- **uuid**: 10-100 characters, required
- **device_name**: 1-100 characters (optional for add)
- **device_version**: 1-50 characters (optional for add)
- **device_model**: 1-100 characters (optional for add)
- **app_version**: 1-20 characters (optional for add)
- **player_id**: 1-100 characters (optional for add)

## Security Features

1. **Password Hashing**: All passwords are hashed using bcrypt
2. **OTP Expiry**: OTPs expire after 10 minutes
3. **Rate Limiting**: Maximum 3 OTP attempts per day per contact
4. **JWT Tokens**: Secure authentication tokens
5. **Input Validation**: Comprehensive validation on all inputs
6. **Data Sanitization**: All inputs are trimmed and sanitized

## Database Models

### User Model

Complete user profile with:

- Basic details (name, email, phone, password)
- Public details (nickname, address, age, gender)
- Password history
- Live tracking settings
- Notifications
- Orders
- Address book
- Emergency contacts
- Garage with vehicles

### TempUser Model

Temporary user data during OTP verification:

- User details
- OTP information
- Verification status
- Expiry tracking

### OTP Model

OTP tracking and rate limiting:

- Contact information
- OTP code
- Attempt counting
- Daily limits
- Expiry management

### AppKeys Model

App configuration data:

- OneSignal ID for push notifications
- App version information
- Last updated timestamp
- Automatic timestamp management

### DeviceData Model

User device information:

- User ID association
- Device details (name, version, model)
- App version and player ID
- Unique device UUID
- Timestamp tracking

## Environment Variables

Create a `.env` file with:

```env
# Database Configuration
DB_URL=mongodb://localhost:27017/digivahan

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here

# Server Configuration
PORT=3000
NODE_ENV=development

# Vercel Configuration (for deployment)
VERCEL=0

# Email Configuration (for OTP sending)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# SMS Configuration (for OTP sending)
TWILIO_ACCOUNT_SID=your-twilio-account-sid
TWILIO_AUTH_TOKEN=your-twilio-auth-token
TWILIO_PHONE_NUMBER=your-twilio-phone-number

# Redis Configuration (optional, for caching)
REDIS_URL=redis://localhost:6379
```

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Set up environment variables:

```bash
cp .env.example .env
# Edit .env with your configuration
```

3. Start the server:

```bash
npm run dev
```

4. Test the API:

```bash
# Test health check
curl http://localhost:3000/health

# Test registration init
curl -X POST http://localhost:3000/api/auth/register/init \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "Mustafa",
    "last_name": "Hasan",
    "email": "mustafa@email.com",
    "phone": "9876543210",
    "password": "StrongPass123",
    "otp_channel": "phone"
  }'
```

## Deployment

### Vercel Deployment

This project is configured for Vercel serverless deployment:

1. **Install Vercel CLI:**

   ```bash
   npm i -g vercel
   ```

2. **Deploy to Vercel:**

   ```bash
   vercel
   ```

3. **Environment Variables:**
   Set the following environment variables in your Vercel dashboard:

   - `DB_URL`: Your MongoDB connection string
   - `JWT_SECRET`: Your JWT secret key
   - `EMAIL_HOST`, `EMAIL_USER`, `EMAIL_PASS`: Email configuration
   - `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER`: SMS configuration

4. **Production URL:**
   Your API will be available at: `https://your-project.vercel.app`

### Local Development vs Production

- **Local**: Uses `npm run dev` with nodemon for auto-restart
- **Production**: Uses `npm start` with Node.js
- **Vercel**: Automatically detects and uses the serverless function format

## Dependencies

The project uses the following key dependencies:

```json
{
  "dependencies": {
    "axios": "^1.12.2",
    "bcryptjs": "^3.0.2",
    "cors": "^2.8.5",
    "dotenv": "^17.2.2",
    "express": "^5.1.0",
    "express-validator": "^7.2.1",
    "jsonwebtoken": "^9.0.2",
    "mongoose": "^8.18.1",
    "nodemailer": "^7.0.6",
    "nodemon": "^3.1.10",
    "redis": "^5.8.2",
    "twilio": "^5.10.0"
  }
}
```

### Key Features

- **Express.js**: Web framework for Node.js
- **Mongoose**: MongoDB object modeling
- **JWT**: JSON Web Token authentication
- **bcryptjs**: Password hashing
- **express-validator**: Input validation middleware
- **nodemailer**: Email sending capabilities
- **twilio**: SMS sending capabilities
- **redis**: Caching and session storage
- **cors**: Cross-origin resource sharing

## Notes

- OTPs are currently logged to console (mock implementation)
- In production, integrate with actual SMS/Email services using Twilio and Nodemailer
- All timestamps are in ISO format
- User passwords are never returned in API responses
- JWT tokens expire after 7 days
- The application supports both local development and Vercel serverless deployment
- Database connection is handled gracefully for serverless environments
