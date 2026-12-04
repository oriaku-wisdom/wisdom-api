  const userModel = require('../model/user.js');
  const bcrypt = require('bcrypt');
  const jwt = require('jsonwebtoken');
  const sendEmail = require('../utils/emails');
  const otp_generator = require('otp-generator');
  const { signUpTemplate, resendOTPTemplate } = require('../utils/emailTemplate.js');
  const cloudinary = require('../config/cloudinary');

  exports.signUp = async (req, res) => {
    try {
      const { fullName, email, password, confirmPassword } = req.body;

      if (password !== confirmPassword) {
        return res.status(400).json({ message: 'Passwords do not match' });
      }

      const existingUser = await userModel.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        return res.status(400).json({ message: `User with Email: ${email} already exists` });
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const otp = otp_generator.generate(6, {
        lowerCaseAlphabets: false,
        upperCaseAlphabets: false,
        specialChars: false
      });
      const otpExpiresAt = new Date(Date.now() + 5 * 60 * 1000);

      const newUser = await userModel.create({
        fullName,
        email: email.toLowerCase(),
        password: hashedPassword,
        otp,
        otpExpiresAt
      });

      await sendEmail({
        name: newUser.fullName,
        email: newUser.email,
        subject: 'Welcome to our platform - Verify your email',
        htmlContent: signUpTemplate(newUser.fullName, otp, otpExpiresAt.toLocaleString())
      });

      res.status(201).json({
        message: 'User created successfully. Check your email for OTP.',
        data: {
          id: newUser._id,
          fullName: newUser.fullName,
          email: newUser.email,
          isVerified: newUser.isVerified
        }
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  };

  exports.verifyEmail = async (req, res) => {
    try {
      const { email, otp } = req.body;
      const user = await userModel.findOne({ email: email.toLowerCase() });

      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      if (!user.otp || !user.otpExpiresAt) {
        return res.status(400).json({ message: 'No OTP requested or already verified' });
      }
      if (user.otpExpiresAt < new Date()) {
        return res.status(400).json({ message: 'OTP has expired' });
      }
      if (user.otp !== String(otp)) {
        return res.status(400).json({ message: 'Invalid OTP' });
      }

      user.isVerified = true;
      user.status = 'active';
      user.otp = null;
      user.otpExpiresAt = null;
      await user.save();

      res.status(200).json({
        message: 'Account verified successfully',
        data: {
          id: user._id,
          fullName: user.fullName,
          email: user.email,
          isVerified: user.isVerified
        }
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  };

  exports.Login = async (req, res) => {
    try {
      const { email, password } = req.body;
      const user = await userModel.findOne({ email: email.toLowerCase() });

      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      const isPasswordCorrect = await bcrypt.compare(password, user.password);
      if (!isPasswordCorrect) {
        return res.status(400).json({ message: 'Invalid credentials' });
      }

      if (!user.isVerified) {
        return res.status(400).json({ message: 'User not verified. Please check your email for the OTP.' });
      }

      const token = jwt.sign(
        { id: user._id, email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
      );

      res.status(200).json({
        message: 'Login successful',
        token,
        data: {
          id: user._id,
          fullName: user.fullName,
          email: user.email,
          isVerified: user.isVerified,
          profilePictureUrl: user.profilePictureUrl
        }
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  };

  exports.forgotPassword = async (req, res) => {
    try {
      const { email } = req.body;
      const user = await userModel.findOne({ email: email.toLowerCase() });
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      const otp = otp_generator.generate(6, {
        upperCaseAlphabets: false,
        lowerCaseAlphabets: false,
        specialChars: false
      });
      const otpExpiresAt = new Date(Date.now() + 5 * 60 * 1000);

      user.otp = otp;
      user.otpExpiresAt = otpExpiresAt;
      await user.save();

      await sendEmail({
        subject: 'Password Reset',
        email: user.email,
        name: user.fullName,
        htmlContent: `<p>Hello ${user.fullName},</p><p>Your password reset OTP is: <b>${otp}</b>. It expires in 5 minutes.</p>`
      });

      res.status(200).json({ message: 'Password reset OTP sent to your email' });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  };

  exports.resetPassword = async (req, res) => {
    try {
      const { email, otp, newPassword, confirmPassword } = req.body;

      if (newPassword !== confirmPassword) {
        return res.status(400).json({ message: 'Passwords do not match' });
      }

      const user = await userModel.findOne({ email: email.toLowerCase() });
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      if (!user.otp || !user.otpExpiresAt || user.otpExpiresAt < new Date()) {
        return res.status(400).json({ message: 'OTP is invalid or has expired' });
      }
      if (user.otp !== String(otp)) {
        return res.status(400).json({ message: 'Invalid OTP' });
      }

      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(newPassword, salt);
      user.otp = null;
      user.otpExpiresAt = null;
      await user.save();

      return res.status(200).json({
        message: 'Password reset successful'
      });
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  };

  exports.resendOTP = async (req, res) => {
    try {
      const { email } = req.body;
      const user = await userModel.findOne({ email: email.toLowerCase() });
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      const otp = otp_generator.generate(6, {
        upperCaseAlphabets: false,
        lowerCaseAlphabets: false,
        specialChars: false
      });
      const otpExpiresAt = new Date(Date.now() + 5 * 60 * 1000);

      user.otp = otp;
      user.otpExpiresAt = otpExpiresAt;
      await user.save();

      await sendEmail({
        subject: 'Your New Verification OTP',
        email: user.email,
        name: user.fullName,
        htmlContent: resendOTPTemplate(user.fullName, otp, otpExpiresAt.toLocaleString())
      });

      res.status(200).json({ message: 'New OTP sent, please check your email' });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  };

  exports.changePassword = async (req, res) => {
    try {
      const { id } = req.user;
      const { oldPassword, newPassword, confirmPassword } = req.body;
      const user = await userModel.findById(id);

      if (newPassword !== confirmPassword) {
        return res.status(400).json({ 
          message: 'Passwords do not match' 
        });
      }

      if (oldPassword === newPassword) {
        return res.status(400).json({ 
          message: 'New password must be different from current password' });
      }

      const verifyPassword = await bcrypt.compare(oldPassword, user.password);
      if (!verifyPassword) {
        return res.status(400).json({ message: 'Incorrect current password' });
      }

      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(newPassword, salt);
      await user.save();

      res.status(200).json({ message: 'Password changed successfully' });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  };

  exports.deleteUser = async (req, res) => {
    try {
      const { id } = req.params;
      const deletedUser = await userModel.findByIdAndDelete(id);
      if (!deletedUser) {
        return res.status(404).json({
          message: 'User not found'
          });
      }
      res.status(200).json({
        message: 'User deleted successfully' 
        });
    } catch (error) {
      res.status(500).json({
        message: error.message 
        });
    }
  };



  exports.getProfile = async (req, res) => {
  try {

    const user = await userModel
      .findById(req.user.id)
      .select('-password -otp -otpExpiresAt');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json({
      message: 'User profile retrieved successfully',
      data: user
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { fullName, address } = req.body;
    const user = await userModel
      .findByIdAndUpdate(req.user.id, { fullName, address }, { new: true })
      .select('-password -otp -otpExpiresAt');

    if (!user) {
      return res.status(404).json({
         message: 'User not found' 
        });
    }

    res.status(200).json({
      message: 'Profile updated successfully',
      data: user
    });
  } catch (error) {
    res.status(500).json({
       message: error.message 
      });
  }
};


exports.uploadProfilePicture = async (req, res) => {
  try {
    const { id } = req.user;
    const file = req.file;

    const user = await userModel.findById(id);
    if (!user) {
      return res.status(404).json({
        message: 'User not found',
      });
    }

    if (!file) {
      return res.status(400).json({
        message: 'Please select an image',
      });
    }

    const result = await cloudinary.uploader.upload(file.path);

  
    user.profilePicture = {
      fileUrl: result.secure_url,
      fileId: result.public_id,
    };

    await user.save();

    res.status(200).json({
      message: 'Profile picture uploaded successfully',
      data: user.profilePicture,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
