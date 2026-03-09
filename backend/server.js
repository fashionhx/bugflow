const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
const WebSocket = require('ws');
const http = require('http');
const path = require('path');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// Middleware
app.use(cors());
app.use(express.json());

// In-memory database
let bugs = [];
let bugCounter = 1000;
let connectedClients = new Set();

// Email configuration (configured for demo, use real credentials for production)
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER || 'your-email@gmail.com',
        pass: process.env.EMAIL_PASS || 'your-app-password'
    }
});

// Alternative: Mock email sending for demo
function sendEmail(to, subject, html) {
    if (process.env.NODE_ENV === 'production') {
        return transporter.sendMail({
            from: 'noreply@bugtrack.com',
            to,
            subject,
            html
        });
    } else {
        console.log(`📧 Email sent to ${to}:\nSubject: ${subject}\n${html}`);
        return Promise.resolve();
    }
}

// Generate unique Bug ID
function generateBugId() {
    bugCounter++;
    return `BUG-${String(bugCounter).padStart(6, '0')}`;
}

// WebSocket connection handler
wss.on('connection', (ws) => {
    connectedClients.add(ws);
    console.log('New WebSocket client connected');

    ws.on('message', (message) => {
        try {
            const data = JSON.parse(message);
            if (data.type === 'subscribe') {
                console.log('Client subscribed to updates');
            }
        } catch (e) {
            console.error('WebSocket message error:', e);
        }
    });

    ws.on('close', () => {
        connectedClients.delete(ws);
        console.log('Client disconnected');
    });
});

// Broadcast update to all connected clients
function broadcastUpdate(type, data) {
    const message = JSON.stringify({ type, data, timestamp: new Date() });
    connectedClients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(message);
        }
    });
}

// API Routes

// GET all bugs
app.get('/api/bugs', (req, res) => {
    res.json(bugs);
});

// GET bug by ID
app.get('/api/bugs/:id', (req, res) => {
    const bug = bugs.find(b => b.id === req.params.id);
    if (!bug) {
        return res.status(404).json({ error: 'Bug not found' });
    }
    res.json(bug);
});

// POST new bug
app.post('/api/bugs', async (req, res) => {
    const { title, description, severity, category, steps, email, screenshot } = req.body;

    // Validation
    if (!title || !description || !severity || !email) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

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
        tags: []
    };

    bugs.push(newBug);

    // Send confirmation email
    const emailHtml = `
        <h2>Bug Report Submitted Successfully</h2>
        <p>Thank you for reporting this issue. We've received your bug report.</p>
        <p><strong>Your Bug ID:</strong> <code style="background: #f0f0f0; padding: 0.5rem; font-weight: bold;">${newBug.id}</code></p>
        <p><strong>Title:</strong> ${newBug.title}</p>
        <p><strong>Severity:</strong> ${newBug.severity.charAt(0).toUpperCase() + newBug.severity.slice(1)}</p>
        <p><strong>Status:</strong> New</p>
        <p>You can track the status of your bug using your Bug ID. We'll notify you of any updates.</p>
        <p>Best regards,<br>BugTrack Team</p>
    `;

    try {
        await sendEmail(email, `Bug Report Submitted - ${newBug.id}`, emailHtml);
        console.log(`✅ Confirmation email sent to ${email}`);
    } catch (error) {
        console.error('Email sending failed:', error);
    }

    // Broadcast to all connected clients
    broadcastUpdate('bug-created', newBug);

    res.status(201).json(newBug);
});

// PATCH update bug
app.patch('/api/bugs/:id', async (req, res) => {
    const bug = bugs.find(b => b.id === req.params.id);
    if (!bug) {
        return res.status(404).json({ error: 'Bug not found' });
    }

    const { status, assignee, notes } = req.body;

    // Track changes for email notification
    const changes = [];
    if (status && status !== bug.status) {
        changes.push(`Status changed from ${bug.status} to ${status}`);
        bug.status = status;
    }
    if (assignee !== undefined && assignee !== bug.assignee) {
        changes.push(`Assigned to ${assignee || 'Unassigned'}`);
        bug.assignee = assignee;
    }
    if (notes && notes !== bug.notes) {
        bug.notes = notes;
    }

    bug.updatedAt = new Date().toISOString();

    // Send update email to bug reporter
    if (changes.length > 0) {
        const emailHtml = `
            <h2>Bug Status Update</h2>
            <p>Your bug report has been updated:</p>
            <p><strong>Bug ID:</strong> ${bug.id}</p>
            <p><strong>Title:</strong> ${bug.title}</p>
            <p><strong>Updates:</strong></p>
            <ul>
                ${changes.map(change => `<li>${change}</li>`).join('')}
            </ul>
            ${bug.notes ? `<p><strong>Notes:</strong> ${bug.notes}</p>` : ''}
            <p>Thank you for using BugTrack!</p>
        `;

        try {
            await sendEmail(bug.email, `Bug Update - ${bug.id}`, emailHtml);
            console.log(`✅ Update email sent to ${bug.email}`);
        } catch (error) {
            console.error('Email sending failed:', error);
        }
    }

    // Broadcast to all connected clients
    broadcastUpdate('bug-updated', bug);

    res.json(bug);
});

// PUT add tags to bug
app.put('/api/bugs/:id/tags', (req, res) => {
    const bug = bugs.find(b => b.id === req.params.id);
    if (!bug) {
        return res.status(404).json({ error: 'Bug not found' });
    }

    const { tags } = req.body;
    if (Array.isArray(tags)) {
        bug.tags = tags;
        bug.updatedAt = new Date().toISOString();
        broadcastUpdate('bug-updated', bug);
    }

    res.json(bug);
});

// DELETE bug
app.delete('/api/bugs/:id', (req, res) => {
    const index = bugs.findIndex(b => b.id === req.params.id);
    if (index === -1) {
        return res.status(404).json({ error: 'Bug not found' });
    }

    const deleted = bugs.splice(index, 1)[0];
    broadcastUpdate('bug-deleted', deleted);
    res.json({ message: 'Bug deleted', id: deleted.id });
});

// GET dashboard stats
app.get('/api/stats', (req, res) => {
    const stats = {
        total: bugs.length,
        new: bugs.filter(b => b.status === 'new').length,
        inProgress: bugs.filter(b => b.status === 'in-progress').length,
        resolved: bugs.filter(b => b.status === 'resolved').length,
        severityDistribution: {
            low: bugs.filter(b => b.severity === 'low').length,
            medium: bugs.filter(b => b.severity === 'medium').length,
            high: bugs.filter(b => b.severity === 'high').length
        },
        averageResolutionTime: calculateAverageResolutionTime()
    };
    res.json(stats);
});

// GET bugs filtered by criteria
app.get('/api/bugs/filter', (req, res) => {
    let filtered = bugs;

    const { severity, status, assignee, search } = req.query;

    if (severity) {
        filtered = filtered.filter(b => b.severity === severity);
    }
    if (status) {
        filtered = filtered.filter(b => b.status === status);
    }
    if (assignee) {
        filtered = filtered.filter(b => b.assignee === assignee);
    }
    if (search) {
        const searchLower = search.toLowerCase();
        filtered = filtered.filter(b =>
            b.title.toLowerCase().includes(searchLower) ||
            b.description.toLowerCase().includes(searchLower) ||
            b.id.toLowerCase().includes(searchLower)
        );
    }

    res.json(filtered);
});

// Helper function to calculate average resolution time
function calculateAverageResolutionTime() {
    const resolved = bugs.filter(b => b.status === 'resolved');
    if (resolved.length === 0) return 0;

    const totalTime = resolved.reduce((sum, bug) => {
        const created = new Date(bug.timestamp);
        const updated = new Date(bug.updatedAt);
        return sum + (updated - created);
    }, 0);

    return Math.round(totalTime / resolved.length / (1000 * 60 * 60)); // hours
}

// GET team members
app.get('/api/team', (req, res) => {
    const team = [
        { id: 1, name: 'John Doe', role: 'Developer' },
        { id: 2, name: 'Jane Smith', role: 'QA Engineer' },
        { id: 3, name: 'Mike Johnson', role: 'Full Stack Dev' },
        { id: 4, name: 'Sarah Lee', role: 'DevOps Engineer' }
    ];
    res.json(team);
});

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date() });
});

// Start server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`🚀 BugTrack Server running on http://localhost:${PORT}`);
    console.log(`📊 WebSocket server ready for real-time updates`);
    console.log(`📧 Email notifications configured`);

    // Initialize with sample data
    if (bugs.length === 0) {
        bugs.push(
            {
                id: 'BUG-001001',
                title: 'Login button not responding',
                description: 'The login button on the homepage does not respond to clicks on mobile devices',
                severity: 'high',
                category: 'ui',
                steps: '1. Open website on mobile\n2. Click login button\n3. Button does not respond',
                email: 'user@example.com',
                screenshot: true,
                status: 'in-progress',
                assignee: 'John Doe',
                notes: 'Investigating touch event handling',
                timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
                updatedAt: new Date().toISOString(),
                tags: ['mobile', 'ui']
            },
            {
                id: 'BUG-001002',
                title: 'Slow page load on mobile',
                description: 'Page takes too long to load on mobile devices with 3G connection',
                severity: 'medium',
                category: 'performance',
                steps: '1. Throttle to 3G\n2. Load homepage\n3. Page takes >5 seconds',
                email: 'user@example.com',
                screenshot: false,
                status: 'new',
                assignee: null,
                notes: '',
                timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
                updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
                tags: ['performance', 'mobile']
            },
            {
                id: 'BUG-001003',
                title: 'Typo in header text',
                description: 'Word "Feature" is misspelled as "Feture" in the main header',
                severity: 'low',
                category: 'ui',
                steps: '1. Go to homepage\n2. Look at the main header\n3. See the typo',
                email: 'user@example.com',
                screenshot: true,
                status: 'resolved',
                assignee: 'Jane Smith',
                notes: 'Fixed in v2.1',
                timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
                updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
                tags: ['ui', 'typo']
            }
        );
        console.log('📝 Sample bugs loaded');
    }
});