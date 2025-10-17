/**
 * Message Constants
 * Centralized definition of all messages used throughout the application
 */

const SUCCESS_MESSAGES = {
  // Registration messages
  OTP_SENT: "OTP sent successfully",
  OTP_SENT_EMAIL: "OTP sent via email.",
  OTP_SENT_PHONE: "OTP sent via phone.",
  OTP_VERIFIED: "OTP verified successfully",
  ACCOUNT_CREATED: "OTP verified. Account created successfully.",
  OTP_RESENT: "OTP resent successfully",

  // Login messages
  LOGIN_SUCCESS: "Login successful",
  OTP_VERIFIED_LOGIN: "OTP verified successfully",

  // Password reset messages
  PASSWORD_RESET_SUCCESS: "Password reset successful",

  // User verification messages
  VERIFICATION_OTP_SENT: "OTP sent successfully",
  EMAIL_VERIFIED: "Email verified successfully",
  PHONE_VERIFIED: "Phone number verified successfully",

  // General messages
  SERVER_RUNNING: "Server is running",
  DATABASE_CONNECTED: "Connected",
  HEALTH_OK: "OK",

  // App Keys messages
  KEYS_UPDATED_SUCCESSFULLY: "keys updated success fully",
  DATA_NOT_FOUND: "Data Not found",
  DATA_NOT_UPDATED: "Data not updated.",

  // Device Data messages
  DEVICE_ADDED_SUCCESSFULLY: "Device is add in the device list",
  DEVICE_REMOVED_SUCCESSFULLY: "Device is removed from the device list",
  UUID_NOT_FOUND: "uudi not found in the list",

  // User suspension messages
  USER_SUSPENDED_SUCCESSFULLY: "User suspended successfully",
  USER_ALREADY_SUSPENDED: "User is already suspended",
  USER_NOT_SUSPENDED: "User is not suspended",
  USER_SUSPENDED_UNTIL: "User is suspended until",
  SUSPENSION_EXPIRED: "Suspension has expired",
  USER_ACTIVATED_SUCCESSFULLY: "User activated successfully",

  // Email messages
  EMAIL_SENT_SUCCESSFULLY: "Email sent successfully.",
  EMAIL_TEMPLATE_NOT_FOUND: "Email template not found",
  EMAIL_SENDER_NOT_FOUND: "Invalid sender email or missing template",

  // Policies messages
  POLICIES_RETRIEVED_SUCCESSFULLY: "Policies retrieved successfully",

  // QR Code messages
  QR_GENERATED_SUCCESSFULLY: "QR Generated Successfully",
  QR_ASSIGNED_SUCCESSFULLY: "QR assigned successfully",

  // Fuel Price messages
  FUEL_PRICE_UPDATED: "Fuel price has been updated for the selected state",
  FUEL_PRICE_RETRIEVED: "Fuel price retrieved successfully",
  FUEL_PRICE_LIST_RETRIEVED: "Here is the complete node of fuels list",
  NO_FUEL_PRICE_DATA: "No fuel price data available",
};

const ERROR_MESSAGES = {
  // Validation errors
  VALIDATION_FAILED: "Validation failed",
  REQUIRED_FIELD: "This field is required",
  INVALID_EMAIL: "Please provide a valid email address",
  INVALID_PHONE: "Please provide a valid phone number",
  INVALID_PASSWORD:
    "Password must contain at least one uppercase letter, one lowercase letter, and one number",
  INVALID_OTP: "Invalid or expired OTP",
  INVALID_LOGIN_TYPE: "Login type must be either 'email' or 'phone'",
  INVALID_LOGIN_VIA: "Login via must be either 'email' or 'phone'",
  INVALID_OTP_CHANNEL: "OTP channel must be either 'email' or 'phone'",
  INVALID_HIT_TYPE: "Hit type must be either 'check' or 'register'",
  INVALID_PARAMETER: "You have entered invalid parameter",

  // Authentication errors
  USER_NOT_FOUND: "User not found with this email/phone",
  INVALID_CREDENTIALS: "Invalid email/phone or password",
  ACCOUNT_NOT_VERIFIED: "Please verify your account before login",
  ACCOUNT_DEACTIVATED: "Account is deactivated. Please contact support.",
  USER_ALREADY_EXISTS: "User already exists with this email or phone number",
  INVALID_TEMP_USER_ID: "Invalid or expired temporary user ID",
  INVALID_USER_REGISTER_ID: "User Not found",
  EMAIL_ALREADY_REGISTERED: "This email is already registered",
  PHONE_ALREADY_REGISTERED: "This phone number is already registered",
  USER_DOES_NOT_EXIST: "User does not exist",
  EMAIL_NOT_REGISTERED: "email not registered",
  PHONE_NOT_REGISTERED: "phone number not registered",
  INVALID_PASSWORD: "Invalid password",
  EMAIL_VERIFY_REQUIRED: "Please verify your email before login",
  PHONE_VERIFY_REQUIRED: "Please verify your phone number before login",
  TOO_MANY_LOGIN_ATTEMPTS: "Too many login attempts. Please try again later.",
  EMAIL_NOT_REGISTERED_OTP: "Entered email not registered",
  PHONE_NOT_REGISTERED_OTP: "Entered phone number not registered",
  OTP_VERIFIED_SUCCESS: "OTP verified successfully",
  OTP_INVALID: "You have entered invalid OTP",
  OTP_EXPIRED_VERIFY: "The OTP you have entered is expired.",
  EMAIL_NOT_REGISTERED_RESET: "Entered email not registered",
  PHONE_NOT_REGISTERED_RESET: "Entered phone number not registered",
  EMAIL_NOT_VERIFIED_RESET: "Entered email not verified",
  PHONE_NOT_VERIFIED_RESET: "Entered phone number not verified",
  PASSWORD_USED_PREVIOUSLY:
    "Password is used previously please use new password",
  PASSWORD_RESET_SUCCESS: "Password reset successful",
  EMAIL_VERIFIED_SUCCESS: "email verified successfully",
  PHONE_VERIFIED_SUCCESS: "Phone number verified successfully",

  // OTP errors
  OTP_LIMIT_REACHED: "OTP limit reached for today. Try again tomorrow.",
  OTP_EXPIRED: "OTP has expired",
  OTP_ALREADY_USED: "OTP has already been used",
  MAX_ATTEMPTS_REACHED: "Maximum OTP attempts reached. Please try again later.",
  OTP_SEND_FAILED: "Failed to send OTP. Please try again.",
  INVALID_OTP_CODE: "You have entered invalid or expired OTP",

  // Password errors
  SAME_PASSWORD: "New password must be different from current password",
  OLD_PASSWORD_REUSE: "New password cannot be one of your last 4 passwords",

  // Server errors
  INTERNAL_SERVER_ERROR: "Internal server error",
  DATABASE_ERROR: "Database connection error",
  SERVICE_UNAVAILABLE: "Service temporarily unavailable",

  // User suspension errors
  USER_SUSPENDED: "User is suspended",
  SUSPENSION_ACTIVE: "Account is suspended",
  INVALID_SUSPENSION_DATE: "Invalid suspension date",
  SUSPENSION_DATE_PAST: "Suspension date cannot be in the past",
  USER_ID_INVALID: "User ID is invalid",
  USER_NOT_FOUND_OR_NOT_SUSPENDED: "User not found or not suspended",
  SERVER_ISSUE: "Server Issue",

  // Email errors
  EMAIL_SEND_FAILED: "Failed to send email",
  INVALID_EMAIL_ADDRESS: "Invalid email address",
  INVALID_SENDER_EMAIL: "Invalid sender email",
  INVALID_RECIPIENT_EMAIL: "Invalid recipient email",
  EMAIL_TEMPLATE_ERROR: "Email template error",
  EMAIL_ATTACHMENT_ERROR: "Email attachment error",

  // Policies errors
  POLICIES_RETRIEVAL_FAILED: "Failed to retrieve policies",
  SERVER_ERROR: "Server Error",

  // QR Code errors
  QR_GENERATION_FAILED: "Failed to generate QR code",
  INVALID_PARAMETER: "You have entered invalid parameter",
  INVALID_QR_ID: "Invalid QR ID",
  QR_ALREADY_ASSIGNED: "QR Already Assigend",
  QR_DAMAGED: "QR is vertually damaged",
  VEHICLE_ALREADY_ASSIGNED: "Vehicle is already connect to a qr code.",

  // Fuel Price errors
  STATE_NOT_FOUND: "State not found",
  FUEL_PRICE_UPDATE_FAILED: "Failed to update fuel price",
  FUEL_PRICE_RETRIEVAL_FAILED: "Failed to retrieve fuel price",
};

const INFO_MESSAGES = {
  API_WELCOME: "DigiVahan Backend API",
  DATABASE_CONNECTING: "Connecting to database...",
  DATABASE_CONNECTED: "MongoDB Connected",
  MODELS_INITIALIZED: "Models initialized successfully",
  SERVER_STARTED: "Server running on port",
  HEALTH_CHECK: "Health check",
};

const VALIDATION_MESSAGES = {
  // Name validation
  NAME_LENGTH: "Name must be between 2 and 50 characters",
  NAME_PATTERN: "Name can only contain letters and spaces",
  FIRST_NAME_REQUIRED: "First name is required",
  FIRST_NAME_LENGTH: "First name must be between 2 and 50 characters",
  FIRST_NAME_PATTERN: "First name can only contain letters and spaces",
  LAST_NAME_REQUIRED: "Last name is required",
  LAST_NAME_LENGTH: "Last name must be between 2 and 50 characters",
  LAST_NAME_PATTERN: "Last name can only contain letters and spaces",

  // Email validation
  EMAIL_REQUIRED: "Email is required",
  EMAIL_INVALID: "Please provide a valid email address",
  EMAIL_NORMALIZE: "Email will be normalized to lowercase",

  // Phone validation
  PHONE_REQUIRED: "Phone number is required",
  PHONE_INVALID: "Please provide a valid phone number",
  PHONE_LENGTH: "Please provide a valid 10-digit phone number",

  // Password validation
  PASSWORD_REQUIRED: "Password is required",
  PASSWORD_LENGTH: "Password must be at least {min} characters long",
  PASSWORD_PATTERN:
    "Password must contain at least one uppercase letter, one lowercase letter, and one number",

  // OTP validation
  OTP_REQUIRED: "OTP is required",
  OTP_LENGTH: "OTP must be between 4 and 8 characters",
  OTP_NUMERIC: "OTP must contain only numbers",

  // Temp user ID validation
  TEMP_USER_ID_REQUIRED: "Temp user ID is required",
  TEMP_USER_ID_LENGTH: "Temp user ID must be between 10 and 50 characters",

  // Login validation
  LOGIN_VALUE_REQUIRED: "Login value is required",
  LOGIN_TYPE_REQUIRED: "Login type is required",
  LOGIN_VIA_REQUIRED: "Login via is required",

  // Identifier validation
  IDENTIFIER_REQUIRED: "Identifier is required",

  // OTP channel validation
  OTP_CHANNEL_REQUIRED: "OTP channel is required",
  OTP_CHANNEL_INVALID: "OTP channel must be either 'email' or 'phone'",

  // User verification validation
  MEDIUM_INVALID: "Medium must be either 'email' or 'phone'",
  VALUE_REQUIRED: "Value is required",
  VERIFICATION_ID_REQUIRED: "Verification ID is required",
  VERIFICATION_ID_LENGTH: "Verification ID must be between 6 and 20 characters",

  // Generic validation messages
  REQUIRED_FIELD: "{field} is required",
  FIELD_LENGTH_MAX: "{field} must not exceed {max} characters",
  FIELD_NUMERIC: "{field} must be a valid number",
  FIELD_NUMERIC_MIN: "{field} must be at least {min}",
  FIELD_NUMERIC_MAX: "{field} must not exceed {max}",
  FIELD_BOOLEAN: "{field} must be a boolean value",

  // App Keys validation messages
  HIT_BY_REQUIRED: "hit_by is required",
  HIT_BY_INVALID: "hit_by must be either 'user' or 'server'",
  ONE_SIGNAL_ID_LENGTH: "one_signal_id must be between 1 and 100 characters",
  APP_VERSION_LENGTH: "app_version must be between 1 and 20 characters",

  // Device Data validation messages
  DEVICE_HIT_TYPE_REQUIRED: "hit_type is required",
  DEVICE_HIT_TYPE_INVALID: "hit_type must be either 'add' or 'remove'",
  USER_ID_REQUIRED: "user_id is required",
  USER_ID_LENGTH: "user_id must be between 1 and 100 characters",
  UUID_REQUIRED: "uuid is required",
  UUID_LENGTH: "uuid must be between 10 and 100 characters",
  DEVICE_NAME_LENGTH: "device_name must be between 1 and 100 characters",
  DEVICE_VERSION_LENGTH: "device_version must be between 1 and 50 characters",
  DEVICE_MODEL_LENGTH: "device_model must be between 1 and 100 characters",
  PLAYER_ID_LENGTH: "player_id must be between 1 and 100 characters",

  // User suspension validation messages
  USER_ID_REQUIRED_SUSPEND: "user_id is required for suspension",
  SUSPEND_UNTIL_REQUIRED: "suspend_until is required",
  SUSPEND_UNTIL_INVALID: "suspend_until must be a valid future date",
  REASON_REQUIRED: "reason is required",
  REASON_LENGTH: "reason must be between 5 and 500 characters",

  // Email validation messages
  SENDER_REQUIRED: "sender is required",
  SENDER_INVALID: "sender must be a valid registered email address",
  TO_REQUIRED: "to is required",
  TO_INVALID: "to must be a valid email address",
  SUBJECT_REQUIRED: "subject is required",
  SUBJECT_LENGTH: "subject must be between 1 and 200 characters",
  BODY_REQUIRED: "body is required",
  BODY_INVALID: "body must be a valid template identifier",
  SIGNATURE_REQUIRED: "signature is required",
  SIGNATURE_INVALID: "signature must be an object",
  ATTACHMENTS_INVALID: "attachments must be an array",

  // QR Code validation messages
  GENERER_ID_REQUIRED: "generer_id is required",
  GENERER_ID_LENGTH: "generer_id must be between 1 and 100 characters",
  QR_UNIT_REQUIRED: "qr_unit is required",
  QR_UNIT_INVALID: "qr_unit must be a valid number",
  GENERATED_BY_REQUIRED: "genreated_by is required",
  GENERATED_BY_LENGTH: "genreated_by must be between 1 and 50 characters",

  // QR Assignment validation messages
  QR_ID_REQUIRED: "qr_id is required",
  QR_ID_LENGTH: "qr_id must be between 1 and 100 characters",
  VEHICLE_ID_REQUIRED: "vehicle_id is required",
  VEHICLE_ID_LENGTH: "vehicle_id must be between 1 and 50 characters",
  ASSIGNED_BY_REQUIRED: "assigend_by is required",
  ASSIGNED_BY_INVALID: "assigend_by must be either 'user' or 'sales'",
  USER_ID_REQUIRED_ASSIGN: "user_id is required when assigned_by is 'user'",
  SALES_ID_REQUIRED: "sales_id is required when assigned_by is 'sales'",

  // Fuel Price validation messages
  STATE_REQUIRED: "state is required",
  STATE_LENGTH: "state must be between 2 and 50 characters",
  STATE_FORMAT: "state must contain only uppercase letters and underscores",
  PETROL_PRICE_INVALID: "petrol_price must be a valid number",
  PETROL_PRICE_NEGATIVE: "petrol_price cannot be negative",
  PETROL_PRICE_TOO_HIGH: "petrol_price cannot exceed 1000",
  DIESEL_PRICE_INVALID: "diesel_price must be a valid number",
  DIESEL_PRICE_NEGATIVE: "diesel_price cannot be negative",
  DIESEL_PRICE_TOO_HIGH: "diesel_price cannot exceed 1000",
  CNG_PRICE_INVALID: "cng_price must be a valid number",
  CNG_PRICE_NEGATIVE: "cng_price cannot be negative",
  CNG_PRICE_TOO_HIGH: "cng_price cannot exceed 1000",
};

module.exports = {
  SUCCESS_MESSAGES,
  ERROR_MESSAGES,
  INFO_MESSAGES,
  VALIDATION_MESSAGES,
};
