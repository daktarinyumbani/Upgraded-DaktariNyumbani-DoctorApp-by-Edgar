import express from 'express';
import AfricasTalking from 'africastalking';
import dotenv from 'dotenv';

dotenv.config();

const router = express.Router();

const africasTalking = AfricasTalking({
  apiKey: process.env.AFRICASTALKING_API_KEY || '',
  username: process.env.AFRICASTALKING_USERNAME || '',
});

const sms = africasTalking.SMS;

// Store OTPs in memory or DB for verification
const otpStore: {[key: string]: {code: string; expires: number}} = {}; // { userId: { code: '1234', expires: Date } }

router.post('/send-otp', async (req, res) => {
  const {phone, userId} = req.body;
  const code = Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit OTP

  otpStore[userId] = {
    code,
    expires: Date.now() + 5 * 60 * 1000, // 5 minutes
  };

  try {
    await sms.send({
      from: 'YourSenderId',
      to: [phone],
      message: `Your OTP is ${code}`,
    });
    res.json({success: true, message: 'OTP sent'});
  } catch (err) {
    const errorMessage =
      err instanceof Error ? err.message : 'An error occurred';
    res.status(500).json({success: false, message: errorMessage});
  }
});

router.post('/verify-otp', (req, res) => {
  const {userId, code} = req.body;
  const otpData = otpStore[userId];

  if (!otpData) return res.status(400).json({message: 'No OTP found'});
  if (otpData.expires < Date.now())
    return res.status(400).json({message: 'OTP expired'});
  if (otpData.code !== code)
    return res.status(400).json({message: 'Invalid OTP'});

  delete otpStore[userId];
  res.json({success: true, message: 'OTP verified'});
});

export default router;
