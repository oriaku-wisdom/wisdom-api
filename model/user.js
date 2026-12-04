const mongoose = require('mongoose');
const userSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
    password: {
    type: String,
    required: true
  }, 
        profilePicture: {
      fileUrl: {
        type: String,
        default: null,
      },
      fileId: {
        type: String,
        default: null,
      },
    },
      isVerified : {
  type: Boolean,
  default: false
},
otp: {
  type: String
},
  otpExpiresAt: {
  type: Date
}
        
}, {
  timestamps: true
});

const userModel = mongoose.model('Users', userSchema);

module.exports = userModel;
