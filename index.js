require('dotenv').config();
const express = require('express');
const app = express();
app.use(express.json()); // JSON data va handle pana

// --- 1. Resend Setup ---
const { Resend } = require('resend');
const resend = new Resend(process.env.RESEND_API_KEY);

// --- 2. SendGrid Setup ---
const sgMail = require('@sendgrid/mail');
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

// --- 3. Brevo (Sendinblue) Setup ---
const SibApiV3Sdk = require('sib-api-v3-sdk');
const defaultClient = SibApiV3Sdk.ApiClient.instance;
const apiKey = defaultClient.authentications['api-key'];
apiKey.apiKey = process.env.BREVO_API_KEY;
const brevoApi = new SibApiV3Sdk.TransactionalEmailsApi();


// ROUTE 1: Send via RESEND
app.post('/api/send-resend', async (req, res) => {
    const { email, subject, message } = req.body;
    try {
        const data = await resend.emails.send({
            from: 'onboarding@resend.dev', // Resend testing domain (or use your domain)
            to: email,
            subject: subject,
            html: `<p>${message}</p>`
        });
        res.status(200).json({ success: true, provider: 'Resend', data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});


// ROUTE 2: Send via SENDGRID
app.post('/api/send-sendgrid', async (req, res) => {
    const { email, subject, message } = req.body;
    const msg = {
        to: email,
        from: process.env.SENDGRID_SENDER_EMAIL, // SendGrid la verify pana email
        subject: subject,
        html: `<p>${message}</p>`,
    };

    try {
        await sgMail.send(msg);
        res.status(200).json({ success: true, provider: 'SendGrid', message: 'Email sent' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});


// ROUTE 3: Send via BREVO
app.post('/api/send-brevo', async (req, res) => {
    const { email, subject, message } = req.body;
    
    let sendSmtpEmail = new SibApiV3Sdk.SendSmtpEmail();
    sendSmtpEmail.subject = subject;
    sendSmtpEmail.htmlContent = `<p>${message}</p>`;
    sendSmtpEmail.sender = { "name": "My App", "email": process.env.BREVO_SENDER_EMAIL };
    sendSmtpEmail.to = [{ "email": email }];

    try {
        const data = await brevoApi.sendTransacEmail(sendSmtpEmail);
        res.status(200).json({ success: true, provider: 'Brevo', data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Start Server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});