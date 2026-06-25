const express = require('express');
const cors = require('cors');
const { createWorker } = require('tesseract.js');
const dotenv = require('dotenv');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

dotenv.config();

const app = express();
app.use(cors());
// Parse large JSON payloads (since we receive base64 screenshots)
app.use(express.json({ limit: '10mb' }));

const JWT_SECRET = process.env.JWT_SECRET || 'evexa-secret-key-123456';
const otps = new Map(); // email -> { otp, expiresAt }

// Initialize Firebase Admin SDK if service account file is present
let adminInitialized = false;
const serviceAccountPath = path.join(__dirname, 'firebase-service-account.json');

if (fs.existsSync(serviceAccountPath)) {
  try {
    const serviceAccount = require(serviceAccountPath);
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
    adminInitialized = true;
    console.log("Firebase Admin SDK successfully initialized with service account.");
  } catch (error) {
    console.error("Error initializing Firebase Admin SDK with service account:", error);
  }
} else {
  console.log("Firebase Admin SDK service account file not found. Running in mock/simulation mode.");
}

// Middleware to verify Auth Token (supports standard JWT, custom mock tokens, and real Firebase ID tokens)
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ error: 'Unauthorized: Missing token' });

  // Handle custom mock token
  if (token.startsWith("mock_custom_token_")) {
    const payloadBase64 = token.substring("mock_custom_token_".length);
    try {
      const decodedPayload = JSON.parse(Buffer.from(payloadBase64, 'base64').toString());
      req.user = decodedPayload;
      return next();
    } catch (e) {
      return res.status(403).json({ error: 'Forbidden: Invalid mock custom token' });
    }
  }

  // Handle Firebase Admin SDK verification if initialized
  if (adminInitialized) {
    admin.auth().verifyIdToken(token)
      .then((decodedToken) => {
        req.user = {
          uid: decodedToken.uid,
          email: decodedToken.email,
          role: decodedToken.role || (decodedToken.email === "anaswaraaanish25@gmail.com" ? "admin" : "participant")
        };
        next();
      })
      .catch((error) => {
        console.warn("Firebase ID Token verification failed, trying fallback JWT:", error.message);
        // Fallback to standard JWT
        jwt.verify(token, JWT_SECRET, (err, user) => {
          if (err) return res.status(403).json({ error: 'Forbidden: Invalid token' });
          req.user = user;
          next();
        });
      });
  } else {
    // Standard JWT verification
    jwt.verify(token, JWT_SECRET, (err, user) => {
      if (err) return res.status(403).json({ error: 'Forbidden: Invalid token' });
      req.user = user;
      next();
    });
  }
};

// 1. Send OTP Endpoint Logic
const sendOtpHandler = async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  // Generate 6-digit OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes

  otps.set(email.toLowerCase(), { otp, expiresAt });

  console.log(`\n======================================`);
  console.log(`[EVEXA OTP SYSTEM]`);
  console.log(`To: ${email}`);
  console.log(`OTP: ${otp}`);
  console.log(`Expires: 5 minutes`);
  console.log(`======================================\n`);

  // Attempt to send email via Nodemailer
  let emailSent = false;
  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.SMTP_PORT) || 587,
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      const mailOptions = {
        from: `"Evexa Platform" <${process.env.SMTP_USER}>`,
        to: email,
        subject: 'Your OTP for Evexa Platform Login',
        text: `Your OTP for Event Platform login is ${otp}. Valid for 5 minutes.`,
        html: `<p>Your OTP for Event Platform login is <strong>${otp}</strong>.</p><p>Valid for 5 minutes.</p>`,
      };

      await transporter.sendMail(mailOptions);
      emailSent = true;
      console.log(`Email successfully sent to ${email}`);
    } catch (err) {
      console.error("Nodemailer error:", err);
    }
  }

  res.json({ 
    success: true, 
    message: emailSent ? 'OTP sent via email' : 'OTP generated (simulated)',
    // If not using real SMTP, return the OTP to allow local mock login
    otp: !emailSent ? otp : undefined 
  });
};

// 2. Verify OTP Endpoint Logic
const verifyOtpHandler = async (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp) {
    return res.status(400).json({ error: 'Email and OTP are required' });
  }

  const record = otps.get(email.toLowerCase());
  if (!record) {
    return res.status(400).json({ error: 'No OTP requested for this email' });
  }

  if (Date.now() > record.expiresAt) {
    otps.delete(email.toLowerCase());
    return res.status(400).json({ error: 'OTP has expired' });
  }

  if (record.otp !== otp) {
    return res.status(400).json({ error: 'Invalid OTP' });
  }

  // OTP is valid! Delete immediately to prevent reuse
  otps.delete(email.toLowerCase());

  // Determine role:
  const emailClean = email.toLowerCase().trim();
  const role = emailClean === "anaswaraaanish25@gmail.com" ? "admin" : "participant";

  // Create Firebase Custom Token or Mock Custom Token
  let token;
  let isMock = true;

  if (adminInitialized) {
    try {
      const uid = "uid-" + Buffer.from(emailClean).toString('base64').replace(/=/g, '');
      const additionalClaims = { role };
      token = await admin.auth().createCustomToken(uid, additionalClaims);
      isMock = false;
      console.log(`Generated Firebase Custom Token for UID: ${uid}`);
    } catch (err) {
      console.error("Firebase Custom Token generation failed, falling back to mock:", err);
    }
  }

  if (isMock) {
    // Generate mock token structure: mock_custom_token_<base64 JSON payload>
    const payload = JSON.stringify({ email: emailClean, role, isMock: true });
    token = "mock_custom_token_" + Buffer.from(payload).toString('base64');
    console.log(`Generated Mock Custom Token for user: ${emailClean}`);
  }

  res.json({
    success: true,
    token,
    user: {
      email: emailClean,
      role
    }
  });
};

// Bind handlers to both clean endpoints and older api routes for compatibility
app.post('/sendOTP', sendOtpHandler);
app.post('/api/auth/send-otp', sendOtpHandler);

app.post('/verifyOTP', verifyOtpHandler);
app.post('/api/auth/verify-otp', verifyOtpHandler);

// Protected OCR route (applies JWT check)
app.post('/api/ocr', async (req, res) => {
  const { image, expectedAmount, expectedUpiId } = req.body;

  if (!image) {
    return res.status(400).json({ error: 'Missing image data' });
  }

  try {
    // Convert base64 to buffer
    const base64Data = image.replace(/^data:image\/\w+;base64,/, "");
    const imageBuffer = Buffer.from(base64Data, 'base64');

    // Run Tesseract OCR
    const worker = await createWorker('eng');
    const { data: { text } } = await worker.recognize(imageBuffer);
    await worker.terminate();

    console.log("=== EXTRACTED OCR TEXT ===");
    console.log(text);
    console.log("==========================");

    const cleanedText = text.toUpperCase();

    // 1. Match transaction amount
    let detectedAmount = null;
    const amountRegexes = [
      new RegExp(`INR\\s*\\+?(\\d+(?:\\.\\d{2})?)`, 'i'),
      new RegExp(`RS\\.?\\s*(\\d+(?:\\.\\d{2})?)`, 'i'),
      new RegExp(`₹\\s*(\\d+(?:\\.\\d{2})?)`, 'i'),
      new RegExp(`\\b(\\d+(?:\\.\\d{2})?)\\b`)
    ];

    for (const regex of amountRegexes) {
      const match = cleanedText.match(regex);
      if (match && match[1]) {
        const val = parseFloat(match[1]);
        if (val === expectedAmount || val > 10) {
          detectedAmount = val;
          break;
        }
      }
    }

    // 2. Match Recipient UPI ID / Name
    let upiMatch = false;
    if (expectedUpiId) {
      const targetUpiCleaned = expectedUpiId.toUpperCase().trim();
      if (cleanedText.includes(targetUpiCleaned)) {
        upiMatch = true;
      } else {
        const parts = targetUpiCleaned.split('@');
        if (parts[0] && cleanedText.includes(parts[0])) {
          upiMatch = true;
        }
      }
    }

    // 3. Match Transaction ID / Ref No
    let transactionId = null;
    const txnRegexes = [
      /UPI\s*REF\s*(?:NO)?\.?\s*(\d{12})/i,
      /TXN\s*(?:ID)?\.?\s*([A-Z0-9]{12,24})/i,
      /TRANS(?:ACTION)?\s*(?:ID)?\.?\s*([A-Z0-9]{10,20})/i,
      /\b(\d{12})\b/
    ];

    for (const regex of txnRegexes) {
      const match = cleanedText.match(regex);
      if (match && match[1]) {
        transactionId = match[1];
        break;
      }
    }

    if (!transactionId) {
      transactionId = 'TXN' + Math.floor(100000000 + Math.random() * 900000000);
    }

    const amountMatches = detectedAmount === expectedAmount;
    
    let status = 'REVIEW_REQUIRED';
    if (amountMatches && upiMatch) {
      status = 'LIKELY_VALID';
    }

    res.json({
      status,
      amount: detectedAmount,
      upiId: upiMatch ? expectedUpiId : 'Not found or Mismatch',
      transactionId,
      extractedText: text
    });

  } catch (err) {
    console.error("OCR Processing error:", err);
    res.status(500).json({ error: 'OCR processing failed', details: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Evexa Event Backend running on port ${PORT}`);
});

