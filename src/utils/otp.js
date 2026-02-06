const crypto = require('crypto');

function generateOtp() {
  // 6-digit numeric OTP
  return ('' + Math.floor(100000 + Math.random() * 900000));
}

function getOtpExpiry(minutes = 5) {
  const now = Date.now();
  return new Date(now + minutes * 60 * 1000);
}

function isOtpExpired(expiresAt) {
  return new Date() > new Date(expiresAt);
}

module.exports = {
  generateOtp,
  getOtpExpiry,
  isOtpExpired
};

