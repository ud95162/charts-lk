import fs from "fs"
import path from "path"
import mysql from "mysql2/promise"
import dotenv from "dotenv"

// Load environment variables
dotenv.config()

/**
 * Sets up the database by establishing a connection, reading the SQL schema file, and executing the schema to create the database structure.
 * This includes creating the necessary tables, indexes, or other database objects as defined in the schema.
 *
 * @return {Promise<void>} A promise that resolves when the database setup is completed successfully or rejects if an error occurs during the process.
 */
async function setupDatabase() {
    console.log("Starting database setup...")

    // Create connection to MySQL server (without database)
    const connection = await mysql.createConnection({
        host: process.env.MYSQL_HOST || "127.0.0.1",
        user: process.env.MYSQL_USER || "charts",
        password: process.env.MYSQL_PASSWORD || "Charts@321",
        multipleStatements: true, // Important for running multiple SQL statements
    })

    try {
        // Read the schema file
        const schemaPath = path.join(process.cwd(), "database", "schema.sql")
        const schema = fs.readFileSync(schemaPath, "utf8")

        console.log("Executing SQL schema...")

        // Execute the SQL schema
        await connection.query(schema)

        console.log("Database setup completed successfully!")
    } catch (error) {
        console.error("Error setting up database:", error)
    } finally {
        // Close the connection
        await connection.end()
    }
}

// Run the setup function
setupDatabase()

export default setupDatabase
