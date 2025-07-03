import db from "@/lib/db";
import bcrypt from "bcrypt";
import { withCors, handleOptions } from "@/lib/cors";

export async function OPTIONS() {
    return handleOptions();
}

export async function POST(request) {
    try {
        const { token, password } = await request.json();

        if (!token || !password) {
            return withCors(
                new Response(JSON.stringify({ error: "Token and new password are required" }), {
                    status: 400,
                })
            );
        }

        // Check token validity
        const tokenResult = await db.executeQuery({
            query: `
                SELECT user_id FROM password_reset_tokens
                WHERE token = ? AND used_at IS NULL AND expires_at > NOW()
            `,
            values: [token],
        });

        if (tokenResult.length === 0) {
            return withCors(
                new Response(JSON.stringify({ error: "Invalid or expired token" }), {
                    status: 400,
                })
            );
        }

        const userId = tokenResult[0].user_id;

        // Hash new password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Update password in user table
        await db.executeQuery({
            query: `UPDATE user SET password = ?, updatedAt = NOW() WHERE id = ?`,
            values: [hashedPassword, userId],
        });

        // Mark token as used
        await db.executeQuery({
            query: `UPDATE password_reset_tokens SET used_at = NOW() WHERE token = ?`,
            values: [token],
        });

        return withCors(
            new Response(JSON.stringify({ message: "Password reset successful" }), { status: 200 })
        );
    } catch (error) {
        console.error("Reset password error:", error);
        return withCors(
            new Response(JSON.stringify({ error: "Internal server error" }), { status: 500 })
        );
    }
}
