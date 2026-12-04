const Joi = require('joi');

const signUpSchema = Joi.object({
  fullName: Joi.string()
    .trim()
    .pattern(/^[A-Za-z]+(?: [A-Za-z]+)*$/)
    .min(3)
    .required()
    .messages({
      'any.required': 'Full name must be entered.',
      'string.empty': 'Full name cannot be empty.',
      'string.min': 'Full name must be at least 3 characters long.',
      'string.pattern.base': 'Full name can only contain letters and single spaces between names.',
    }),

  email: Joi.string()
    .trim()
    .lowercase()
    .email()
    .required()
    .messages({
      'any.required': 'Email is required.',
      'string.empty': 'Email cannot be empty.',
      'string.email': 'Email field must be a valid email address.',
    }),

  password: Joi.string()
    .min(8)
    .required()
    .messages({
      'any.required': 'Password is required.',
      'string.empty': 'Password cannot be empty.',
      'string.min': 'Password must be at least 8 characters long.',
    }),

  confirmPassword: Joi.string()
    .valid(Joi.ref('password'))
    .required()
    .messages({
      'any.required': 'Confirm password is required.',
      'string.empty': 'Confirm password cannot be empty.',
      'any.only': 'Passwords do not match.',
    }),
});

const verifyEmailSchema = Joi.object({
  email: Joi.string()
    .trim()
    .lowercase()
    .email()
    .required()
    .messages({
      'any.required': 'Email is required.',
      'string.empty': 'Email cannot be empty.',
      'string.email': 'Email field must be a valid email address.',
    }),

  otp: Joi.string()
    .trim()
    .pattern(/^\d{6}$/)
    .required()
    .messages({
      'any.required': 'OTP is required.',
      'string.empty': 'OTP cannot be empty.',
      'string.pattern.base': 'OTP must be a 6-digit number.',
    }),
});

const loginSchema = Joi.object({
  email: Joi.string()
    .trim()
    .lowercase()
    .email()
    .required()
    .messages({
      'any.required': 'Email is required.',
      'string.empty': 'Email cannot be empty.',
      'string.email': 'Email field must be a valid email address.',
    }),

  password: Joi.string()
    .required()
    .messages({
      'any.required': 'Password is required.',
      'string.empty': 'Password cannot be empty.',
    }),
});

const forgotPasswordSchema = Joi.object({
  email: Joi.string()
    .trim()
    .lowercase()
    .email()
    .required()
    .messages({
      'any.required': 'Email is required.',
      'string.empty': 'Email cannot be empty.',
      'string.email': 'Email field must be a valid email address.',
    }),
});

const resetPasswordSchema = Joi.object({
  email: Joi.string()
    .trim()
    .lowercase()
    .email()
    .required()
    .messages({
      'any.required': 'Email is required.',
      'string.empty': 'Email cannot be empty.',
      'string.email': 'Email field must be a valid email address.',
    }),

  otp: Joi.string()
    .trim()
    .pattern(/^\d{6}$/)
    .required()
    .messages({
      'any.required': 'OTP is required.',
      'string.empty': 'OTP cannot be empty.',
      'string.pattern.base': 'OTP must be a 6-digit number.',
    }),

  newPassword: Joi.string()
    .min(8)
    .required()
    .messages({
      'any.required': 'New password is required.',
      'string.empty': 'New password cannot be empty.',
      'string.min': 'New password must be at least 8 characters long.',
    }),

  confirmPassword: Joi.string()
    .valid(Joi.ref('newPassword'))
    .required()
    .messages({
      'any.required': 'Confirm password is required.',
      'string.empty': 'Confirm password cannot be empty.',
      'any.only': 'Passwords do not match.',
    }),
});

const resendOTPSchema = Joi.object({
  email: Joi.string()
    .trim()
    .lowercase()
    .email()
    .required()
    .messages({
      'any.required': 'Email is required.',
      'string.empty': 'Email cannot be empty.',
      'string.email': 'Email field must be a valid email address.',
    }),
});

const changePasswordSchema = Joi.object({
  oldPassword: Joi.string()
    .required()
    .messages({
      'any.required': 'Current password is required.',
      'string.empty': 'Current password cannot be empty.',
    }),

  newPassword: Joi.string()
    .min(8)
    .invalid(Joi.ref('oldPassword'))
    .required()
    .messages({
      'any.required': 'New password is required.',
      'string.empty': 'New password cannot be empty.',
      'string.min': 'New password must be at least 8 characters long.',
      'any.invalid': 'New password must be different from current password.',
    }),

  confirmPassword: Joi.string()
    .valid(Joi.ref('newPassword'))
    .required()
    .messages({
      'any.required': 'Confirm password is required.',
      'string.empty': 'Confirm password cannot be empty.',
      'any.only': 'Passwords do not match.',
    }),
});

const deleteUserSchema = Joi.object({
  id: Joi.string()
    .trim()
    .hex()
    .length(24)
    .required()
    .messages({
      'any.required': 'User ID is required.',
      'string.empty': 'User ID cannot be empty.',
      'string.hex': 'Invalid user ID format.',
      'string.length': 'User ID must be 24 characters long.',
    }),
});

const updateProfileSchema = Joi.object({
  fullName: Joi.string()
    .trim()
    .pattern(/^[A-Za-z]+(?: [A-Za-z]+)*$/)
    .min(3)
    .optional()
    .messages({
      'string.empty': 'Full name cannot be empty.',
      'string.min': 'Full name must be at least 3 characters long.',
      'string.pattern.base': 'Full name can only contain letters and single spaces between names.',
    }),

  address: Joi.string()
    .trim()
    .min(5)
    .optional()
    .messages({
      'string.empty': 'Address cannot be empty.',
      'string.min': 'Address must be at least 5 characters long.',
    }),
});

const signUpValidation = (req, res, next) => {
  const { error } = signUpSchema.validate(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });
  next();
};

const verifyEmailValidation = (req, res, next) => {
  const { error } = verifyEmailSchema.validate(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });
  next();
};

const loginValidation = (req, res, next) => {
  const { error } = loginSchema.validate(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });
  next();
};

const forgotPasswordValidation = (req, res, next) => {
  const { error } = forgotPasswordSchema.validate(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });
  next();
};

const resetPasswordValidation = (req, res, next) => {
  const { error } = resetPasswordSchema.validate(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });
  next();
};

const resendOTPValidation = (req, res, next) => {
  const { error } = resendOTPSchema.validate(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });
  next();
};

const changePasswordValidation = (req, res, next) => {
  const { error } = changePasswordSchema.validate(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });
  next();
};

const deleteUserValidation = (req, res, next) => {
  const { error } = deleteUserSchema.validate(req.params);
  if (error) return res.status(400).json({ message: error.details[0].message });
  next();
};

const updateProfileValidation = (req, res, next) => {
  const { error } = updateProfileSchema.validate(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });
  next();
};

module.exports = {
  signUpValidation,
  verifyEmailValidation,
  loginValidation,
  forgotPasswordValidation,
  resetPasswordValidation,
  resendOTPValidation,
  changePasswordValidation,
  deleteUserValidation,
  updateProfileValidation,
};
