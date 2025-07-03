import {getUserFromRequest} from "@/lib/utils/auth";
import db from "@/lib/db";

export async function DELETE(request, { params }) {
    const {id} = await params;

    try {
        const user = await getUserFromRequest(request);

        if (user.role !== 'admin') {
            return new Response(JSON.stringify({ message: "Access denied. Admins only." }), {
                status: 403,
                headers: { "Content-Type": "application/json" }
            });
        }

        await db.executeQuery({
            query: `DELETE FROM tickers WHERE id = ?`,
            values: [id]
        });

        return new Response(JSON.stringify({ message: "Ticker deleted successfully." }), {
            status: 200,
            headers: { "Content-Type": "application/json" }
        });

    } catch (error) {
        console.error("Error deleting ticker:", error);
        return new Response(JSON.stringify({ message: "Internal Server Error" }), {
            status: 500,
            headers: { "Content-Type": "application/json" }
        });
    }
}


export async function PUT(request, { params }) {
    const {id} = await params;

    try {
        const user = await getUserFromRequest(request);

        if (user.role !== 'admin') {
            return new Response(JSON.stringify({ message: "Access denied. Admins only." }), {
                status: 403,
                headers: { "Content-Type": "application/json" }
            });
        }

        const { label, value } = await request.json();

        if (!label || !value) {
            return new Response(JSON.stringify({ message: "Label and value are required." }), {
                status: 400,
                headers: { "Content-Type": "application/json" }
            });
        }

        await db.executeQuery({
            query: `UPDATE tickers SET label = ?, value = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?`,
            values: [label, value, id]
        });

        return new Response(JSON.stringify({ message: "Ticker updated successfully." }), {
            status: 200,
            headers: { "Content-Type": "application/json" }
        });

    } catch (error) {
        console.error("Error updating ticker:", error);
        return new Response(JSON.stringify({ message: "Internal Server Error" }), {
            status: 500,
            headers: { "Content-Type": "application/json" }
        });
    }
}