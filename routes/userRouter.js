const router = require('express').Router();

const {
  signUp,
  Login,
  deleteUser,
  verifyEmail,
  forgotPassword,
  resetPassword,
  resendOTP,
  changePassword,
  getProfile,
  updateProfile,
uploadProfilePicture
} = require('../controllers/user');

const upload = require('../middleware/multer');
const { authenticate } = require('../middleware/authorization');

const {
  signUpValidation,
  loginValidation,
  forgotPasswordValidation,
  resetPasswordValidation,
  resendOTPValidation,
  updateProfileValidation,
  verifyEmailValidation,
  changePasswordValidation,
  deleteUserValidation,
} = require('../middleware/validation');

router.post('/signup', signUpValidation, signUp);
router.post('/login', loginValidation, Login);
router.post('/forgotpassword', forgotPasswordValidation, forgotPassword);
router.post('/resetpassword', resetPasswordValidation, resetPassword);
router.post('/resendotp', resendOTPValidation, resendOTP);
router.get('/profile', authenticate, getProfile);
router.patch('/updateprofile', authenticate, updateProfileValidation, updateProfile);
router.post('/verifyaccount', verifyEmailValidation, verifyEmail);
router.post('/changepassword', authenticate, changePasswordValidation, changePassword);
router.delete('/deleteAsap/:id', deleteUserValidation, deleteUser);
router.patch('/uploadprofilepicture', authenticate, upload.single('profilePicture'), uploadProfilePicture);
module.exports = router;
