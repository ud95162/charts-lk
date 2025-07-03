import db from "@/lib/db";
import { withCors, handleOptions } from "@/lib/cors";

export async function OPTIONS() {
    return handleOptions();
}

export async function POST(request) {
    try {
        const { token } = await request.json();

        if (!token) {
            return withCors(
                new Response(JSON.stringify({ error: "Token is required" }), { status: 400 })
            );
        }

        const result = await db.executeQuery({
            query: `
                SELECT * FROM password_reset_tokens
                WHERE token = ? AND used_at IS NULL AND expires_at > NOW()
            `,
            values: [token],
        });

        const isValid = result.length > 0;

        return withCors(
            new Response(JSON.stringify({ valid: isValid }), { status: 200 })
        );
    } catch (error) {
        console.error("Error validating reset token:", error);
        return withCors(
            new Response(JSON.stringify({ error: "Internal server error" }), { status: 500 })
        );
    }
}
