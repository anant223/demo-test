/**
 * API Route Constants
 * Centralized definition of all API endpoints
 */

const API_ROUTES = {
  // Base routes
  BASE: "/",
  HEALTH: "/health",

  // Auth routes
  AUTH: {
    BASE: "/api/auth",

    // Registration routes
    REGISTER: {
      INIT: "/register/init",
      VERIFY_OTP: "/register/verify-otp",
      RESEND_OTP: "/register/resend-otp",
    },

    // Login routes
    LOGIN: {
      SIGN_IN: "/sign-in",
      OTP_BASED_LOGIN: "/otp-based-login",
      VERIFY_LOGIN_OTP: "/verify-login-otp",
    },

    // Password reset routes
    PASSWORD_RESET: {
      REQUEST: "/request-reset-password",
      VERIFY_OTP: "/verify-reset-otp",
    },

    // User verification routes
    USER_VERIFY: {
      REQUEST: "/user/verify/request",
      CONFIRM: "/user/verify/confirm",
    },

    // User management routes
    USER_MANAGEMENT: {
      SUSPEND: "/suspend-user",
      REMOVE_SUSPENSION: "/remove-suspension",
    },
  },

  // Device routes
  DEVICE: {
    BASE: "/api/device",
    APP_KEYS: "/app_keys",
    DEVICE_DATA: "/device_data",
  },
};

// Full route paths
const FULL_ROUTES = {
  // Base routes
  BASE: API_ROUTES.BASE,
  HEALTH: API_ROUTES.HEALTH,

  // Auth routes
  AUTH: {
    BASE: API_ROUTES.AUTH.BASE,

    // Registration routes
    REGISTER: {
      INIT: `${API_ROUTES.AUTH.BASE}${API_ROUTES.AUTH.REGISTER.INIT}`,
      VERIFY_OTP: `${API_ROUTES.AUTH.BASE}${API_ROUTES.AUTH.REGISTER.VERIFY_OTP}`,
      RESEND_OTP: `${API_ROUTES.AUTH.BASE}${API_ROUTES.AUTH.REGISTER.RESEND_OTP}`,
    },

    // Login routes
    LOGIN: {
      SIGN_IN: `${API_ROUTES.AUTH.BASE}${API_ROUTES.AUTH.LOGIN.SIGN_IN}`,
      OTP_BASED_LOGIN: `${API_ROUTES.AUTH.BASE}${API_ROUTES.AUTH.LOGIN.OTP_BASED_LOGIN}`,
      VERIFY_LOGIN_OTP: `${API_ROUTES.AUTH.BASE}${API_ROUTES.AUTH.LOGIN.VERIFY_LOGIN_OTP}`,
    },

    // Password reset routes
    PASSWORD_RESET: {
      REQUEST: `${API_ROUTES.AUTH.BASE}${API_ROUTES.AUTH.PASSWORD_RESET.REQUEST}`,
      VERIFY_OTP: `${API_ROUTES.AUTH.BASE}${API_ROUTES.AUTH.PASSWORD_RESET.VERIFY_OTP}`,
    },

    // User verification routes
    USER_VERIFY: {
      REQUEST: `${API_ROUTES.AUTH.BASE}${API_ROUTES.AUTH.USER_VERIFY.REQUEST}`,
      CONFIRM: `${API_ROUTES.AUTH.BASE}${API_ROUTES.AUTH.USER_VERIFY.CONFIRM}`,
    },

    // User management routes
    USER_MANAGEMENT: {
      SUSPEND: `${API_ROUTES.AUTH.BASE}${API_ROUTES.AUTH.USER_MANAGEMENT.SUSPEND}`,
      REMOVE_SUSPENSION: `${API_ROUTES.AUTH.BASE}${API_ROUTES.AUTH.USER_MANAGEMENT.REMOVE_SUSPENSION}`,
    },
  },

  // Device routes
  DEVICE: {
    BASE: API_ROUTES.DEVICE.BASE,
    APP_KEYS: `${API_ROUTES.DEVICE.BASE}${API_ROUTES.DEVICE.APP_KEYS}`,
    DEVICE_DATA: `${API_ROUTES.DEVICE.BASE}${API_ROUTES.DEVICE.DEVICE_DATA}`,
  },
};

module.exports = {
  API_ROUTES,
  FULL_ROUTES,
};
