import mysql from "mysql2";
import dotenv from "dotenv";

dotenv.config();
const DB_NAME = process.env.DB_NAME || "auth_nodejs";

//DB MYSQL, no dbmemory
//export const dbConfig = mysql.createConnection({
const connection = mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
});

export function initDatabase(){
    connection.connect((err) => {
        if(err){
            console.error("MYSQL2 connection failed:", err);
            return;
        }
        console.log("MYSQL is connected");

    connection.query(`CREATE DATABASE IF NOT EXISTS ${DB_NAME}`, (err) => {
      if (err) {
        console.error("Error creating database:", err);
        return;
      }
      console.log(`Database '${DB_NAME}' is ready`);
      connection.changeUser({ database: DB_NAME }, (err) => {
        if (err) {
          console.error("Error selecting database:", err);
          return;
        }
        createTables();
      });
    });
  });
}

function createTables(){
  const usersTable = `
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      email VARCHAR(255) UNIQUE NOT NULL,
      passwordHash VARCHAR(255) NOT NULL,
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;

  connection.query(usersTable, (err) => {
    if(err) {
      console.error("Error creating users table:", err);
      return;
    }
    console.log("Users table ready");
  });
}

export const dbConfig = connection;