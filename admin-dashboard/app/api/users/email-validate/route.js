import db from "@/lib/db";
import {handleOptions, withCors} from "@/lib/cors";

export async function OPTIONS() {
    return handleOptions();
}

export async function POST(request) {
    try {
        const { email } = await request.json();

        if (!email) {
            return withCors(new Response(JSON.stringify({ error: "Email is required" }), { status: 400 }));
        }

        const emailExists = await db.executeQuery({
            query: `SELECT * FROM user WHERE email = ?`,
            values: [email],
        });

        if (emailExists.length > 0) {
            // Email found
            return withCors(new Response(JSON.stringify({ exists: true }), { status: 200 }));
        } else {
            // Email not found
            return withCors(new Response(JSON.stringify({ exists: false }), { status: 200 }));
        }
    } catch (error) {
        console.error("Error checking email:", error);
        return withCors(new Response(JSON.stringify({ error: "Internal server error" }), { status: 500 }));
    }
}
