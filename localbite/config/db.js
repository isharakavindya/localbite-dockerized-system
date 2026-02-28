const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');
const path = require('path');
const fs = require('fs');

let dbPromise;

async function getDb() {
    if (!dbPromise) {
        // Open/Create a local SQLite database file instead of a MySQL Server
        dbPromise = open({
            filename: path.join(__dirname, '../database/localbite.db'),
            driver: sqlite3.Database
        });

        // Initialize schema automatically on first boot
        const _db = await dbPromise;
        const initSql = fs.readFileSync(path.join(__dirname, '../database/init.sql'), 'utf8');

        // SQLite doesn't natively support multiple statements in a single run() easily 
        // without exec(), so we use exec() to run the whole schema at once.
        await _db.exec(initSql);
        console.log('Successfully connected to SQLite Database and initialized schema 🚀');
    }
    return dbPromise;
}

// Emulate the mysql2 pool interface so our controllers don't need any code changes!
const db = {
    async execute(query, params = []) {
        const _db = await getDb();
        if (query.trim().toUpperCase().startsWith('SELECT')) {
            const rows = await _db.all(query, params);
            return [rows]; // Match mysql2 [rows, fields] signature
        } else {
            const result = await _db.run(query, params);
            // Match mysql2 return object pattern
            return [{ insertId: result.lastID, affectedRows: result.changes }];
        }
    },
    async query(query, params = []) {
        return this.execute(query, params);
    },
    async getConnection() {
        const _db = await getDb();
        return {
            execute: this.execute.bind(this),
            beginTransaction: async () => await _db.run('BEGIN TRANSACTION'),
            commit: async () => await _db.run('COMMIT'),
            rollback: async () => await _db.run('ROLLBACK'),
            release: () => { } // No-op for sqlite
        };
    }
};

// Fire it up in the background upon require
getDb().catch(err => {
    console.error("Failed to boot SQLite Database: ", err);
});

module.exports = db;
