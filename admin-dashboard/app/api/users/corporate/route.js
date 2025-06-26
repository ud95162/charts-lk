import db from "@/lib/db";

export async function GET(request) {
    try {
        const url = new URL(request.url);
        const page = parseInt(url.searchParams.get("page")) || 1;
        const limit = parseInt(url.searchParams.get("limit")) || 10;
        const offset = (page - 1) * limit;
        const search = url.searchParams.get("search")?.trim();

        let countQuery = `SELECT COUNT(*) as total FROM user WHERE type='corporate' AND role='user'`;
        let dataQuery = `SELECT * FROM user WHERE type='corporate' AND role='user'`;
        const countValues = [];
        const dataValues = [];

        if (search) {
            // Add parentheses around the OR conditions and provide all 4 parameters
            countQuery += ` AND (firstname LIKE ? OR lastname LIKE ? OR email LIKE ? OR companyName LIKE ?)`;
            dataQuery += ` AND (firstname LIKE ? OR lastname LIKE ? OR email LIKE ? OR companyName LIKE ?)`;

            // Add the search pattern for each LIKE condition
            const searchPattern = `%${search}%`;
            countValues.push(searchPattern, searchPattern, searchPattern, searchPattern);
            dataValues.push(searchPattern, searchPattern, searchPattern, searchPattern);
        }

        // Add ORDER BY and pagination to data query
        dataQuery += ` ORDER BY id ASC LIMIT ${limit} OFFSET ${offset}`;

        console.log("[DEBUG] Count Query:", countQuery);
        console.log("[DEBUG] Count Values:", countValues);
        console.log("[DEBUG] Data Query:", dataQuery);
        console.log("[DEBUG] Data Values:", dataValues);

        // Run count query
        const countResult = await db.executeQuery({
            query: countQuery,
            values: countValues,
        });

        const total = countResult[0]?.total || 0;

        // Run data query
        const dataResult = await db.executeQuery({
            query: dataQuery,
            values: dataValues,
        });

        return new Response(
            JSON.stringify({
                page,
                limit,
                total,
                search,
                data: dataResult,
            }),
            {
                status: 200,
                headers: { "Content-Type": "application/json" },
            }
        );
    } catch (error) {
        console.error("Error fetching users:", error);
        return new Response(
            JSON.stringify({
                message: "Internal Server Error",
                error: process.env.NODE_ENV === 'development' ? error.message : undefined
            }),
            {
                status: 500,
                headers: { "Content-Type": "application/json" },
            }
        );
    }
}