const { Database: WasmDB } = require('node-sqlite3-wasm');
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, 'articleship_connect.db');
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

// Thin compatibility shim: makes node-sqlite3-wasm behave like better-sqlite3
function wrapDb(wasmDb) {
  return {
    _db: wasmDb,

    // PRAGMA support
    pragma(pragmaStr) {
      const results = wasmDb.all(`PRAGMA ${pragmaStr}`);
      return results;
    },

    // Prepare returns a stmt with better-sqlite3 compatible run/get/all
    prepare(sql) {
      const wasmStmt = wasmDb.prepare(sql);
      return {
        // better-sqlite3 uses spread args; node-sqlite3-wasm needs array
        run(...args) {
          const params = args.length === 1 && Array.isArray(args[0]) ? args[0] : args;
          return wasmStmt.run(params);
        },
        get(...args) {
          const params = args.length === 1 && Array.isArray(args[0]) ? args[0] : args;
          return wasmStmt.get(params);
        },
        all(...args) {
          const params = args.length === 1 && Array.isArray(args[0]) ? args[0] : args;
          return wasmStmt.all(params.length ? params : undefined);
        },
        finalize() {
          try { wasmStmt.finalize(); } catch (_) {}
        }
      };
    },

    // Transaction support
    transaction(fn) {
      return (...args) => {
        wasmDb.exec('BEGIN');
        try {
          const result = fn(...args);
          wasmDb.exec('COMMIT');
          return result;
        } catch (err) {
          try { wasmDb.exec('ROLLBACK'); } catch (_) {}
          throw err;
        }
      };
    },

    // Pass-through exec
    exec(sql) {
      return wasmDb.exec(sql);
    },

    close() {
      return wasmDb.close();
    }
  };
}

let db;

function getDb() {
  if (!db) {
    const wasmDb = new WasmDB(DB_PATH);
    db = wrapDb(wasmDb);
    db.exec('PRAGMA foreign_keys=ON');
    initializeSchema();
  }
  return db;
}

function initializeSchema() {
  const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
  try {
    db._db.exec(schema);
  } catch (e) {
    // Ignore "already exists" errors (IF NOT EXISTS handles most cases)
  }
  // Close any implicit transaction exec() may have left open
  if (db._db.inTransaction) {
    try { db._db.exec('COMMIT'); } catch (_) {}
  }
  seedAdminIfNeeded();
}

function seedAdminIfNeeded() {
  const bcrypt = require('bcryptjs');
  const { v4: uuidv4 } = require('uuid');

  const adminExists = db.prepare("SELECT id FROM users WHERE user_type = 'admin' LIMIT 1").get();
  if (!adminExists) {
    const adminId = uuidv4();
    const hashedPassword = bcrypt.hashSync('admin@123', 10);
    db.prepare(
      `INSERT INTO users (id, email, password_hash, user_type, is_verified, is_approved) VALUES (?, ?, ?, 'admin', 1, 1)`
    ).run(adminId, 'admin@caconnect.in', hashedPassword);
    console.log('✓ Admin: admin@caconnect.in / admin@123');
  }
}

module.exports = { getDb };
