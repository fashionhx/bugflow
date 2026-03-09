# Database Integration Guide

## Overview

The current BugTrack system uses in-memory storage, which is perfect for demos and MVPs. This guide shows how to upgrade to persistent database storage.

## Options

### Option 1: SQLite (Easiest for Small Projects)

Best for: Single server, development, small teams

#### Setup

1. Install dependencies:
```bash
cd backend
npm install sqlite3 better-sqlite3
```

2. Create `database.js`:
```javascript
const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'bugs.db'));

// Initialize tables
function initializeDatabase() {
    db.exec(`
        CREATE TABLE IF NOT EXISTS bugs (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            severity TEXT NOT NULL,
            category TEXT DEFAULT 'other',
            steps TEXT,
            email TEXT NOT NULL,
            screenshot BOOLEAN DEFAULT FALSE,
            status TEXT DEFAULT 'new',
            assignee TEXT,
            notes TEXT,
            timestamp TEXT NOT NULL,
            updatedAt TEXT NOT NULL,
            tags TEXT DEFAULT '[]'
        );

        CREATE TABLE IF NOT EXISTS team_members (
            id INTEGER PRIMARY KEY,
            name TEXT NOT NULL,
            role TEXT NOT NULL,
            email TEXT
        );

        CREATE INDEX IF NOT EXISTS idx_status ON bugs(status);
        CREATE INDEX IF NOT EXISTS idx_severity ON bugs(severity);
        CREATE INDEX IF NOT EXISTS idx_assignee ON bugs(assignee);
    `);

    console.log('✅ Database initialized');
}

module.exports = { db, initializeDatabase };
```

3. Update `server.js` to use database:
```javascript
const { db, initializeDatabase } = require('./database');

// On startup
initializeDatabase();

// Replace in-memory bugs array with database queries

// GET all bugs
app.get('/api/bugs', (req, res) => {
    const stmt = db.prepare('SELECT * FROM bugs ORDER BY timestamp DESC');
    res.json(stmt.all());
});

// POST new bug
app.post('/api/bugs', async (req, res) => {
    const { title, description, severity, category, steps, email, screenshot } = req.body;
    
    const newBug = {
        id: generateBugId(),
        title,
        description,
        severity,
        category: category || 'other',
        steps: steps || '',
        email,
        screenshot: screenshot ? true : false,
        status: 'new',
        assignee: null,
        notes: '',
        timestamp: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        tags: JSON.stringify([])
    };

    try {
        const stmt = db.prepare(`
            INSERT INTO bugs (id, title, description, severity, category, steps, email, screenshot, status, assignee, notes, timestamp, updatedAt, tags)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        
        stmt.run(
            newBug.id, newBug.title, newBug.description, newBug.severity,
            newBug.category, newBug.steps, newBug.email, newBug.screenshot,
            newBug.status, newBug.assignee, newBug.notes, newBug.timestamp,
            newBug.updatedAt, newBug.tags
        );

        // Send email...
        broadcastUpdate('bug-created', newBug);
        res.status(201).json(newBug);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Similar updates for other endpoints
```

### Option 2: PostgreSQL (Best for Production)

Best for: Large scale, multiple servers, team projects

#### Setup

1. Install dependencies:
```bash
cd backend
npm install pg
```

2. Create `.env`:
```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=bugtrack
DB_USER=postgres
DB_PASS=your_password
```

3. Create `database.js`:
```javascript
const { Pool } = require('pg');

const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'bugtrack',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASS || 'password'
});

async function initializeDatabase() {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS bugs (
                id VARCHAR(20) PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                description TEXT NOT NULL,
                severity VARCHAR(20) NOT NULL,
                category VARCHAR(50) DEFAULT 'other',
                steps TEXT,
                email VARCHAR(255) NOT NULL,
                screenshot BOOLEAN DEFAULT FALSE,
                status VARCHAR(20) DEFAULT 'new',
                assignee VARCHAR(255),
                notes TEXT,
                timestamp TIMESTAMP NOT NULL,
                updatedAt TIMESTAMP NOT NULL,
                tags TEXT[] DEFAULT ARRAY[]::TEXT[]
            );

            CREATE TABLE IF NOT EXISTS team_members (
                id SERIAL PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                role VARCHAR(255) NOT NULL,
                email VARCHAR(255)
            );

            CREATE INDEX IF NOT EXISTS idx_bugs_status ON bugs(status);
            CREATE INDEX IF NOT EXISTS idx_bugs_severity ON bugs(severity);
            CREATE INDEX IF NOT EXISTS idx_bugs_assignee ON bugs(assignee);
            CREATE INDEX IF NOT EXISTS idx_bugs_email ON bugs(email);
        `);
        console.log('✅ PostgreSQL database initialized');
    } catch (error) {
        console.error('❌ Database initialization failed:', error);
    }
}

module.exports = { pool, initializeDatabase };
```

4. Update `server.js` to use PostgreSQL:
```javascript
const { pool, initializeDatabase } = require('./database');

// On startup
initializeDatabase();

// GET all bugs
app.get('/api/bugs', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM bugs ORDER BY timestamp DESC');
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Similar updates for other endpoints with async/await
```

### Option 3: MongoDB (Best for Flexible Schema)

Best for: Rapid prototyping, flexible data, document-based queries

#### Setup

1. Install dependencies:
```bash
cd backend
npm install mongoose
```

2. Create `database.js`:
```javascript
const mongoose = require('mongoose');

const bugSchema = new mongoose.Schema({
    id: { type: String, unique: true, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    severity: { type: String, required: true, enum: ['low', 'medium', 'high'] },
    category: { type: String, default: 'other' },
    steps: String,
    email: { type: String, required: true },
    screenshot: { type: Boolean, default: false },
    status: { type: String, default: 'new', enum: ['new', 'in-progress', 'resolved'] },
    assignee: String,
    notes: String,
    timestamp: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
    tags: [String]
});

const Bug = mongoose.model('Bug', bugSchema);

async function initializeDatabase() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost/bugtrack');
        console.log('✅ MongoDB connected');
    } catch (error) {
        console.error('❌ MongoDB connection failed:', error);
    }
}

module.exports = { Bug, initializeDatabase };
```

## Recommended Path

### Small Project (1-10 users)
**Start with**: SQLite
- **Why**: Simple, no external services, fast enough
- **Upgrade path**: Switch to PostgreSQL later
- **Setup time**: 5-10 minutes

### Medium Project (10-100 users)
**Start with**: PostgreSQL + Docker
- **Why**: Scalable, reliable, industry standard
- **Docker**: Quick local setup
- **Setup time**: 15-30 minutes

### Large Project (100+ users)
**Start with**: PostgreSQL + Redis
- **Why**: Cache layer for performance
- **Add**: Backup strategy, replication
- **Setup time**: 1-2 hours

## Migration Path: In-Memory → SQLite

1. **Backup current data** (export from admin panel as JSON)

2. **Install SQLite**:
```bash
npm install better-sqlite3
```

3. **Create migration script** (`migrate.js`):
```javascript
const Database = require('better-sqlite3');
const fs = require('fs');

const db = new Database('bugs.db');

// Read your JSON backup
const bugs = JSON.parse(fs.readFileSync('bugs_backup.json', 'utf-8'));

const stmt = db.prepare(`
    INSERT INTO bugs (id, title, description, severity, category, steps, email, screenshot, status, assignee, notes, timestamp, updatedAt, tags)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

bugs.forEach(bug => {
    stmt.run(
        bug.id, bug.title, bug.description, bug.severity, bug.category,
        bug.steps, bug.email, bug.screenshot, bug.status, bug.assignee,
        bug.notes, bug.timestamp, bug.updatedAt, JSON.stringify(bug.tags || [])
    );
});

console.log(`✅ Migrated ${bugs.length} bugs to SQLite`);
```

4. **Run migration**:
```bash
node migrate.js
```

5. **Update code** to use SQLite

## Backup & Recovery

### Backup SQLite
```bash
# Simple file backup
cp backend/bugs.db backend/bugs.db.backup

# Or with timestamp
cp backend/bugs.db backend/bugs.db.$(date +%Y%m%d_%H%M%S).backup
```

### Backup PostgreSQL
```bash
# Dump database
pg_dump -U postgres bugtrack > bugtrack_backup.sql

# Restore
psql -U postgres bugtrack < bugtrack_backup.sql
```

### Backup MongoDB
```bash
# Dump database
mongodump --db bugtrack --out backup/

# Restore
mongorestore --db bugtrack backup/bugtrack/
```

## Performance Tips

### Indexing
```sql
-- Create indexes for common queries
CREATE INDEX idx_bugs_status ON bugs(status);
CREATE INDEX idx_bugs_email ON bugs(email);
CREATE INDEX idx_bugs_created ON bugs(timestamp);
```

### Query Optimization
```javascript
// ❌ Inefficient - loads all bugs then filters
const allBugs = db.prepare('SELECT * FROM bugs').all();
const filtered = allBugs.filter(b => b.status === 'new');

// ✅ Efficient - database handles filtering
const filtered = db.prepare('SELECT * FROM bugs WHERE status = ?').all('new');
```

### Connection Pooling
```javascript
// PostgreSQL already uses connection pooling
// For SQLite, create single connection
const db = new Database(filename, { fileMustExist: false });

// For MongoDB, connection pooling is automatic
```

## Monitoring

### Add Query Logging
```javascript
// Log all database queries
function logQuery(query, params) {
    console.log(`[DB] ${query}`, params);
}

// Monitor performance
function measureQuery(name, fn) {
    const start = Date.now();
    const result = fn();
    const duration = Date.now() - start;
    console.log(`[PERF] ${name}: ${duration}ms`);
    return result;
}
```

### Database Health Check
```javascript
// Add to backend
app.get('/api/health/db', async (req, res) => {
    try {
        await pool.query('SELECT 1');
        res.json({ status: 'healthy', database: 'connected' });
    } catch (error) {
        res.status(500).json({ status: 'unhealthy', error: error.message });
    }
});
```

## Next Steps

1. Choose your database based on project scale
2. Set up local database for development
3. Update API endpoints to use database
4. Add transaction support for data integrity
5. Implement backup strategy
6. Plan capacity and scaling approach

For questions or specific database configuration needs, refer to the official documentation for your chosen database system.

---

**Ready to scale?** Pick your database and let's integrate! 🚀