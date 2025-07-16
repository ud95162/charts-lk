import { handleOptions, withCors } from "@/lib/cors";
import { normalizePhoneNumber } from "@/lib/utils/normalizePhoneNumber.js";
import db from "@/lib/db";

export async function OPTIONS() {
    return handleOptions();
}

export async function POST(request) {
    try {
        const { phoneNumber } = await request.json();

        if (!phoneNumber) {
            return withCors(new Response(
                JSON.stringify({ success: false, message: 'Phone number is required.' }),
                { status: 400, headers: { 'Content-Type': 'application/json' } }
            ));
        }

        const normalizedPhone = normalizePhoneNumber(phoneNumber);

        const results = await db.executeQuery({
            query: `SELECT id FROM user WHERE phoneNumber = ?`,
            values: [normalizedPhone]
        });

        if (results.length > 0) {
            return withCors(new Response(
                JSON.stringify({ success: false, message: 'Phone number already registered.' }),
                { status: 409, headers: { 'Content-Type': 'application/json' } }
            ));
        }

        return withCors(new Response(
            JSON.stringify({ success: true }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
        ));
    } catch (error) {
        console.error('Phone check error:', error);
        return withCors(new Response(
            JSON.stringify({ success: false, message: 'Internal server error.' }),
            { status: 500, headers: { 'Content-Type': 'application/json' } }
        ));
    }
}
