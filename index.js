const express = require('express');
const { Resend } = require('resend');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(cors());

// Unga Resend API Key (Render Environment Variable la irundhu edukum)
const resend = new Resend(process.env.RESEND_API_KEY);

// 5 Seconds wait pana oru chinna function
const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

app.post('/signup', async (req, res) => {
    const { email, name } = req.body;

    if (!email || !name) {
        return res.status(400).json({ error: "Email and Name are required" });
    }

    try {
        // --- 1st Email: Welcome to FM ---
        await resend.emails.send({
            from: 'onboarding@resend.dev',
            to: email,
            subject: 'Welcome to FM!',
            html: '<h1>Welcome to FM!</h1><p>Thanks for signing up using our service.</p>'
        });
        console.log("Email 1 sent!");

        // --- Wait for 5 Seconds ---
        await wait(5000);

        // --- 2nd Email: Hello Name ---
        await resend.emails.send({
            from: 'onboarding@resend.dev',
            to: email,
            subject: `Hello ${name}`,
            html: `<h1>Hello ${name}!</h1><p>Hope you are doing great.</p>`
        });
        console.log("Email 2 sent!");

        res.status(200).json({ message: "Signup successful, 2 emails sent!" });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Email sending failed" });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});