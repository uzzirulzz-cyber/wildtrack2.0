import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy PostgreSQL Pool Initialization
let dbPool: pg.Pool | null = null;
let dbConnected = false;
let dbErrorMsg = "";

function getPool(): pg.Pool | null {
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    return null;
  }
  if (!dbPool) {
    try {
      dbPool = new Pool({
        connectionString: dbUrl,
        ssl: dbUrl.includes("sslmode=disable") ? false : { rejectUnauthorized: false },
        max: 10,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 5000,
      });
    } catch (err: any) {
      console.error("Failed to initialize PostgreSQL pool:", err.message);
      dbErrorMsg = err.message;
      return null;
    }
  }
  return dbPool;
}

// Auto-create schema if PostgreSQL database is connected
async function initDatabaseSchema() {
  const pool = getPool();
  if (!pool) {
    console.log("No DATABASE_URL configured. Running in client/memory state mode.");
    return;
  }

  try {
    const client = await pool.connect();
    console.log("Successfully connected to PostgreSQL database.");
    dbConnected = true;
    dbErrorMsg = "";

    await client.query(`
      CREATE TABLE IF NOT EXISTS employees (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        department VARCHAR(100) NOT NULL,
        designation VARCHAR(100) NOT NULL,
        role VARCHAR(50) NOT NULL,
        status VARCHAR(50) NOT NULL,
        assigned_device_id VARCHAR(50),
        location VARCHAR(255),
        joined_date VARCHAR(50),
        phone VARCHAR(50),
        avatar TEXT,
        check_in_status VARCHAR(50) DEFAULT 'CHECKED_OUT',
        last_check_in_time VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS devices (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        type VARCHAR(50) NOT NULL,
        serial_number VARCHAR(100) NOT NULL UNIQUE,
        assigned_employee_id VARCHAR(50),
        assigned_employee_name VARCHAR(255),
        status VARCHAR(50) NOT NULL,
        battery INT DEFAULT 100,
        last_seen VARCHAR(100),
        location_name VARCHAR(255),
        lat DOUBLE PRECISION,
        lng DOUBLE PRECISION,
        ip_address VARCHAR(50),
        network VARCHAR(100),
        os_version VARCHAR(100),
        encryption_status VARCHAR(50) DEFAULT 'ENCRYPTED',
        last_ping_ms INT DEFAULT 15,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS attendance (
        id VARCHAR(50) PRIMARY KEY,
        employee_id VARCHAR(50) NOT NULL,
        employee_name VARCHAR(255) NOT NULL,
        employee_avatar TEXT,
        department VARCHAR(100) NOT NULL,
        check_in VARCHAR(50) NOT NULL,
        check_out VARCHAR(50),
        status VARCHAR(50) NOT NULL,
        date VARCHAR(50) NOT NULL,
        location VARCHAR(255) NOT NULL,
        verification_method VARCHAR(100) DEFAULT 'GEOFENCE_GPS',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS leave_requests (
        id VARCHAR(50) PRIMARY KEY,
        employee_id VARCHAR(50) NOT NULL,
        employee_name VARCHAR(255) NOT NULL,
        employee_avatar TEXT,
        type VARCHAR(50) NOT NULL,
        start_date VARCHAR(50) NOT NULL,
        end_date VARCHAR(50) NOT NULL,
        days INT NOT NULL,
        reason TEXT NOT NULL,
        status VARCHAR(50) NOT NULL,
        applied_on VARCHAR(50) NOT NULL,
        approved_by VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS audit_logs (
        id VARCHAR(50) PRIMARY KEY,
        timestamp VARCHAR(100) NOT NULL,
        user_name VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL,
        action VARCHAR(100) NOT NULL,
        resource VARCHAR(255) NOT NULL,
        ip VARCHAR(50) NOT NULL,
        status VARCHAR(50) NOT NULL,
        details TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    client.release();
    console.log("Database schema initialized successfully.");
  } catch (err: any) {
    console.error("Database connection error:", err.message);
    dbConnected = false;
    dbErrorMsg = err.message;
  }
}

// System API endpoints
app.get("/api/db/status", async (req, res) => {
  const dbUrl = process.env.DATABASE_URL;
  const pool = getPool();
  if (!dbUrl) {
    return res.json({
      connected: false,
      configured: false,
      message: "No DATABASE_URL configured in environment.",
    });
  }

  try {
    if (pool) {
      const client = await pool.connect();
      const result = await client.query("SELECT NOW(), current_database(), current_user;");
      client.release();
      return res.json({
        connected: true,
        configured: true,
        time: result.rows[0].now,
        database: result.rows[0].current_database,
        user: result.rows[0].current_user,
        message: "Successfully connected to PostgreSQL database.",
      });
    }
  } catch (err: any) {
    return res.status(500).json({
      connected: false,
      configured: true,
      error: err.message,
    });
  }

  return res.json({
    connected: dbConnected,
    configured: true,
    error: dbErrorMsg,
  });
});

// Employees Endpoints
app.get("/api/employees", async (req, res) => {
  const pool = getPool();
  if (!pool) return res.json({ source: "memory", data: [] });

  try {
    const result = await pool.query("SELECT * FROM employees ORDER BY created_at DESC");
    const employees = result.rows.map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      department: row.department,
      designation: row.designation,
      role: row.role,
      status: row.status,
      assignedDeviceId: row.assigned_device_id,
      location: row.location,
      joinedDate: row.joined_date,
      phone: row.phone,
      avatar: row.avatar,
      checkInStatus: row.check_in_status,
      lastCheckInTime: row.last_check_in_time,
    }));
    return res.json({ source: "postgres", data: employees });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.post("/api/employees", async (req, res) => {
  const pool = getPool();
  if (!pool) return res.status(503).json({ error: "Database not connected" });

  const emp = req.body;
  try {
    await pool.query(
      `INSERT INTO employees (id, name, email, department, designation, role, status, assigned_device_id, location, joined_date, phone, avatar, check_in_status, last_check_in_time)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
       ON CONFLICT (id) DO UPDATE SET
       name = EXCLUDED.name, email = EXCLUDED.email, department = EXCLUDED.department, designation = EXCLUDED.designation,
       role = EXCLUDED.role, status = EXCLUDED.status, assigned_device_id = EXCLUDED.assigned_device_id,
       location = EXCLUDED.location, phone = EXCLUDED.phone, avatar = EXCLUDED.avatar,
       check_in_status = EXCLUDED.check_in_status, last_check_in_time = EXCLUDED.last_check_in_time`,
      [
        emp.id, emp.name, emp.email, emp.department, emp.designation, emp.role, emp.status,
        emp.assignedDeviceId || null, emp.location, emp.joinedDate, emp.phone, emp.avatar,
        emp.checkInStatus || "CHECKED_OUT", emp.lastCheckInTime || null,
      ]
    );
    return res.json({ success: true, employee: emp });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Devices Endpoints
app.get("/api/devices", async (req, res) => {
  const pool = getPool();
  if (!pool) return res.json({ source: "memory", data: [] });

  try {
    const result = await pool.query("SELECT * FROM devices ORDER BY created_at DESC");
    const devices = result.rows.map((row) => ({
      id: row.id,
      name: row.name,
      type: row.type,
      serialNumber: row.serial_number,
      assignedEmployeeId: row.assigned_employee_id,
      assignedEmployeeName: row.assigned_employee_name,
      status: row.status,
      battery: row.battery,
      lastSeen: row.last_seen,
      locationName: row.location_name,
      lat: row.lat,
      lng: row.lng,
      ipAddress: row.ip_address,
      network: row.network,
      osVersion: row.os_version,
      encryptionStatus: row.encryption_status,
      lastPingMs: row.last_ping_ms,
    }));
    return res.json({ source: "postgres", data: devices });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.post("/api/devices", async (req, res) => {
  const pool = getPool();
  if (!pool) return res.status(503).json({ error: "Database not connected" });

  const dev = req.body;
  try {
    await pool.query(
      `INSERT INTO devices (id, name, type, serial_number, assigned_employee_id, assigned_employee_name, status, battery, last_seen, location_name, lat, lng, ip_address, network, os_version, encryption_status, last_ping_ms)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
       ON CONFLICT (id) DO UPDATE SET
       name = EXCLUDED.name, type = EXCLUDED.type, serial_number = EXCLUDED.serial_number,
       assigned_employee_id = EXCLUDED.assigned_employee_id, assigned_employee_name = EXCLUDED.assigned_employee_name,
       status = EXCLUDED.status, battery = EXCLUDED.battery, last_seen = EXCLUDED.last_seen,
       location_name = EXCLUDED.location_name, lat = EXCLUDED.lat, lng = EXCLUDED.lng,
       ip_address = EXCLUDED.ip_address, network = EXCLUDED.network, os_version = EXCLUDED.os_version,
       encryption_status = EXCLUDED.encryption_status, last_ping_ms = EXCLUDED.last_ping_ms`,
      [
        dev.id, dev.name, dev.type, dev.serialNumber, dev.assignedEmployeeId || null,
        dev.assignedEmployeeName || null, dev.status, dev.battery, dev.lastSeen,
        dev.locationName, dev.lat, dev.lng, dev.ipAddress, dev.network, dev.osVersion,
        dev.encryptionStatus || "ENCRYPTED", dev.lastPingMs || 15,
      ]
    );
    return res.json({ success: true, device: dev });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Attendance Endpoints
app.get("/api/attendance", async (req, res) => {
  const pool = getPool();
  if (!pool) return res.json({ source: "memory", data: [] });

  try {
    const result = await pool.query("SELECT * FROM attendance ORDER BY created_at DESC");
    const records = result.rows.map((row) => ({
      id: row.id,
      employeeId: row.employee_id,
      employeeName: row.employee_name,
      employeeAvatar: row.employee_avatar,
      department: row.department,
      checkIn: row.check_in,
      checkOut: row.check_out,
      status: row.status,
      date: row.date,
      location: row.location,
      verificationMethod: row.verification_method,
    }));
    return res.json({ source: "postgres", data: records });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.post("/api/attendance", async (req, res) => {
  const pool = getPool();
  if (!pool) return res.status(503).json({ error: "Database not connected" });

  const att = req.body;
  try {
    await pool.query(
      `INSERT INTO attendance (id, employee_id, employee_name, employee_avatar, department, check_in, check_out, status, date, location, verification_method)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       ON CONFLICT (id) DO UPDATE SET
       check_out = EXCLUDED.check_out, status = EXCLUDED.status`,
      [
        att.id, att.employeeId, att.employeeName, att.employeeAvatar, att.department,
        att.checkIn, att.checkOut || null, att.status, att.date, att.location,
        att.verificationMethod || "GEOFENCE_GPS",
      ]
    );
    return res.json({ success: true, attendance: att });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Audit Logs Endpoints
app.get("/api/audit-logs", async (req, res) => {
  const pool = getPool();
  if (!pool) return res.json({ source: "memory", data: [] });

  try {
    const result = await pool.query("SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 100");
    const logs = result.rows.map((row) => ({
      id: row.id,
      timestamp: row.timestamp,
      user: row.user_name,
      role: row.role,
      action: row.action,
      resource: row.resource,
      ip: row.ip,
      status: row.status,
      details: row.details,
    }));
    return res.json({ source: "postgres", data: logs });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.post("/api/audit-logs", async (req, res) => {
  const pool = getPool();
  if (!pool) return res.status(503).json({ error: "Database not connected" });

  const log = req.body;
  try {
    await pool.query(
      `INSERT INTO audit_logs (id, timestamp, user_name, role, action, resource, ip, status, details)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT (id) DO NOTHING`,
      [
        log.id, log.timestamp, log.user, log.role, log.action,
        log.resource, log.ip, log.status, log.details,
      ]
    );
    return res.json({ success: true, log });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

async function startServer() {
  await initDatabaseSchema();

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`WildTrack Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
