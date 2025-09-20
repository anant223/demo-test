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
  "verify_otp_url": "/api/v1/auth/verify-login-otp"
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

**Response (Success):**

```json
{
  "success": true,
  "message": "OTP sent successfully",
  "otp_valid_till": "2025-08-06T18:35:00Z",
  "attempts_left": 2,
  "verify_otp_url": "/api/v1/auth/verify-reset-otp"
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
  "otp_channel": "phone"
}
```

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
- **password**: Minimum 8 characters, must contain uppercase, lowercase, and number
- **otp_channel**: Must be "EMAIL" or "PHONE"

### OTP Verification

- **temp_user_id**: 10-50 characters, required
- **otp**: 4-8 numeric characters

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

## Environment Variables

Create a `.env` file with:

```env
DB_URL=mongodb://localhost:27017/digivahan
JWT_SECRET=your-super-secret-jwt-key-here
PORT=3000
NODE_ENV=development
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

## Notes

- OTPs are currently logged to console (mock implementation)
- In production, integrate with actual SMS/Email services
- All timestamps are in ISO format
- User passwords are never returned in API responses
- JWT tokens expire after 7 days
