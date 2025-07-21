import db from "@/lib/db";
import crypto from "crypto";
import {sendEmail} from "@/lib/mailer";
import {handleOptions, withCors} from "@/lib/cors";

export async function OPTIONS() {
    return handleOptions();
}

// Email template function
function getPasswordResetEmailTemplate(resetUrl) {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Password Reset Request</title>
   
</head>
<body style="margin: 0; padding: 0; font-family: 'Roboto', Arial, sans-serif; background-color: #f5f5f5; line-height: 1.6; color: #171717;">
    <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
        <!-- Header -->
        <div style="background: #031422; padding: 40px 30px; text-align: center; color: white;">
            <img src={"https://charts.lk/assets/chartslk-logo-dark.svg" || "https://charts.lk/uploads/chartslk-logo-dark.svg" || "/logo.png"} alt="Company Logo" style="max-width: 150px; height: auto; margin-bottom: 20px; display: block; margin-left: auto; margin-right: auto;">
            <h1 style="margin: 0; font-size: 28px; font-weight: 300; font-family: 'Poppins', Arial, sans-serif;">🔐 Password Reset</h1>
        </div>
        
        <!-- Content -->
        <div style="padding: 40px 30px;">
            <div style="font-size: 18px; color: #333; margin-bottom: 20px; font-family: 'Poppins', Arial, sans-serif; font-weight: 500;">
                Hello there!
            </div>
            
            <div style="color: #666; font-size: 16px; margin-bottom: 30px; font-family: 'Roboto', Arial, sans-serif;">
                We received a request to reset your password. If you made this request, click the button below to create a new password. If you didn't request this, you can safely ignore this email.
            </div>
            
            <!-- Button Container -->
            <div style="text-align: center; margin: 30px 0;">
                <a href="${resetUrl}" style="background: #71BA29; color: white; border: none; font-family: 'Poppins', Arial, sans-serif; border-radius: 6px; padding: 15px 35px; font-weight: 500; font-size: 16px; letter-spacing: 1px; text-align: center; text-decoration: none; display: inline-block; cursor: pointer; box-shadow: 0 4px 15px rgba(113, 186, 41, 0.3);">Reset My Password</a>
            </div>
            
            <!-- Expiry Info -->
            <div style="color: #E41A5F; font-weight: 600; font-size: 14px; text-align: center; margin: 20px 0; font-family: 'Poppins', Arial, sans-serif;">
                ⏰ This link expires in 1 hour
            </div>
            
            <!-- Alternative Link -->
            <div style="background-color: #f8f9fa; border: 1px solid #e9ecef; border-radius: 8px; padding: 20px; margin: 30px 0;">
                <p style="margin: 0 0 10px 0; color: #666; font-size: 14px; font-family: 'Roboto', Arial, sans-serif;"><strong>Button not working?</strong> Copy and paste this link into your browser:</p>
                <div style="background-color: #fff; border: 1px solid #ddd; border-radius: 4px; padding: 10px; font-family: 'Courier New', monospace; font-size: 12px; word-break: break-all; color: #333; overflow-wrap: break-word;">${resetUrl}</div>
            </div>
            
            <!-- Security Notice -->
            <div style="background-color: rgba(255, 201, 12, 0.1); border: 1px solid #FFC90C; border-radius: 8px; padding: 20px; margin: 30px 0;">
                <h3 style="margin: 0 0 10px 0; color: #856404; font-size: 16px; font-family: 'Poppins', Arial, sans-serif; font-weight: 600;">🛡️ Security Notice</h3>
                <p style="margin: 0; color: #856404; font-size: 14px; font-family: 'Roboto', Arial, sans-serif;">For your security, this password reset link can only be used once and will expire in 1 hour. If you need another reset link, please request a new one from our website.</p>
            </div>
        </div>
        
        <!-- Footer -->
        <div style="background: #062E5B; padding: 30px; text-align: center; color: white;">
            <p style="margin: 0; color: #ccc; font-size: 14px; font-family: 'Roboto', Arial, sans-serif;">If you have any questions or concerns, please don't hesitate to contact our support team.</p>
            <p style="margin-top: 10px; color: #999; font-size: 12px; font-family: 'Roboto', Arial, sans-serif;">
                This is an automated message, please do not reply to this email.
            </p>
        </div>
    </div>
</body>
</html>
    `;
}


export async function POST(request) {
    try {
        const { email } = await request.json();

        if (!email) {
            return withCors(new Response(JSON.stringify({ error: "Email is required" }), { status: 400 }));
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return withCors(new Response(JSON.stringify({ error: "Invalid email format" }), { status: 400 }));
        }

        // Find user
        const users = await db.executeQuery({
            query: "SELECT id, email FROM user WHERE email = ?",
            values: [email],
        });

        if (users.length === 0) {
            // Return success even if user doesn't exist (security best practice)
            return withCors(new Response(JSON.stringify({ message: "If an account with that email" +
                    " exists, a reset link has been sent." }), { status: 200 }));
        }

        const userId = users[0].id;
        const userEmail = users[0].email;

        // Generate secure token
        const token = crypto.randomBytes(32).toString("hex");
        const expiresAt = new Date(Date.now() + 3600 * 1000); // Token expires in 1 hour

        // Save token & expiry in DB
        await db.executeQuery({
            query: `
                INSERT INTO password_reset_tokens (user_id, token, expires_at, created_at)
                VALUES (?, ?, ?, NOW())
                ON DUPLICATE KEY UPDATE 
                    token = VALUES(token), 
                    expires_at = VALUES(expires_at),
                    created_at = VALUES(created_at)
            `,
            values: [userId, token, expiresAt],
        });

        // Compose reset URL
        const resetUrl = `${process.env.NEXT_PUBLIC_FRONTEND_URL}/reset-password?token=${token}`;

        // Send professional email
        await sendEmail({
            to: userEmail,
            subject: "🔐 Password Reset Request - Action Required",
            html: getPasswordResetEmailTemplate(resetUrl),
        });

        console.log(`Password reset email sent to: ${userEmail}`);

        return withCors(new Response(JSON.stringify({
            message: "If an account with that email exists, a reset link has been sent."
        }), { status: 200 }));

    } catch (error) {
        console.error("Password reset error:", error);
        return withCors(new Response(JSON.stringify({
            error: "An error occurred while processing your request. Please try again later."
        }), { status: 500 }));
    }
}