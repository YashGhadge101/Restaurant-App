import crypto from "crypto";

// 6-digit numeric code, matching the verify-email page's digit boxes.
export const generateVerificationCode = (length = 6): string => {
  let verificationCode = "";
  for (let i = 0; i < length; i++) {
    verificationCode += crypto.randomInt(0, 10).toString();
  }
  return verificationCode;
};
