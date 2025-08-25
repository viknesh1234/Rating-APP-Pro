/**
 * @typedef {Object} ValidationError
 * @property {string} field
 * @property {string} message
 */

/**
 * Validate name
 * @param {string} name
 * @returns {string|null}
 */
export const validateName = (name) => {
  if (!name || !name.trim()) return "Name is required";
  if (name.length < 2 || name.length > 60) {
    return "Name must be between 2-60 characters";
  }
  return null;
};

/**
 * Validate email
 * @param {string} email
 * @returns {string|null}
 */
export const validateEmail = (email) => {
  if (!email || !email.trim()) return "Email is required";
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) {
    return "Please enter a valid email address";
  }
  return null;
};

/**
 * Validate address
 * @param {string} address
 * @returns {string|null}
 */
export const validateAddress = (address) => {
  if (!address || !address.trim()) return "Address is required";
  if (address.length < 5) {
    return "Address must be at least 5 characters";
  }
  if (address.length > 400) {
    return "Address must not exceed 400 characters";
  }
  return null;
};

/**
 * Validate password
 * @param {string} password
 * @returns {string|null}
 */
export const validatePassword = (password) => {
  if (!password) return "Password is required";
  if (password.length < 8 || password.length > 16) {
    return "Password must be between 8-16 characters";
  }

  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  if (!hasUppercase) return "Password must contain at least 1 uppercase letter";
  if (!hasLowercase) return "Password must contain at least 1 lowercase letter";
  if (!hasNumber) return "Password must contain at least 1 number";
  if (!hasSpecialChar) return "Password must contain at least 1 special character";

  return null;
};

/**
 * Validate form with dynamic rules
 * @param {Record<string, any>} data
 * @param {Record<string, (value: any) => string|null>} rules
 * @returns {ValidationError[]}
 */
export const validateForm = (data, rules) => {
  /** @type {ValidationError[]} */
  const errors = [];

  Object.entries(rules).forEach(([field, validator]) => {
    const error = validator(data[field]);
    if (error) {
      errors.push({ field, message: error });
    }
  });

  return errors;
};
