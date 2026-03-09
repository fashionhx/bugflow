# BugTrack Installation Guide

## Complete Setup Instructions

### Step 1: Prerequisites

Ensure you have installed:
- **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
- **npm** (comes with Node.js)
- A modern web browser (Chrome, Firefox, Safari, Edge)

Verify installation:
```bash
node --version
npm --version
```

### Step 2: Backend Setup

1. Navigate to the backend folder:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. (Optional) Configure email notifications:
   - Copy `.env.example` to `.env`
   - Add your email credentials
   - For Gmail: Use [App Password](https://support.google.com/accounts/answer/185833)

4. Start the server:
   ```bash
   npm start
   ```

   You should see:
   ```
   🚀 BugTrack Server running on http://localhost:3000
   📊 WebSocket server ready for real-time updates
   📧 Email notifications configured
   📝 Sample bugs loaded
   ```

**Server is now running!** Keep this terminal open.

### Step 3: Frontend Setup

1. Open a new terminal/command prompt (keep backend running)

2. Go to the project root:
   ```bash
   cd /path/to/bugtrack
   ```

3. Open the frontend in your browser:
   - **Option A**: Use CreateOS web server (recommended)
     - CreateOS will serve `index.html` automatically
     - Visit the provided URL
   
   - **Option B**: Manual file open
     - Right-click `index.html` → Open with Browser
     - Or drag `index.html` to browser window
   
   - **Option C**: Local development server
     ```bash
     # Using Python 3
     python -m http.server 8000
     # Then visit http://localhost:8000
     ```

3. Verify connection:
   - You should see "BugTrack" header with three tabs
   - No console errors about backend connection
   - Sample bugs visible in Admin Dashboard

### Step 4: Test the Application

#### Test User Submission
1. Click **"Report Bug"** tab
2. Fill in form:
   - **Title**: "Test bug - login page"
   - **Description**: "Testing the bug submission system"
   - **Severity**: Select "High"
   - **Email**: "test@example.com"
3. Click **"Submit Bug Report"**
4. Confirm modal shows Bug ID (e.g., BUG-001004)
5. Check your email (if configured)

#### Test Bug Tracking
1. Click **"Track Bugs"** tab
2. Enter your email from submission
3. See your submitted bug in the list
4. Verify status and severity badges

#### Test Admin Dashboard
1. Click **"Admin Dashboard"** tab
2. View statistics cards (should show your new bug)
3. Check charts update in real-time
4. Find your bug in the table
5. Click **"Edit"** button
6. Change status to "In Progress"
7. Assign to a team member
8. Add a note: "Investigating the issue"
9. Click **"Save Changes"**
10. See update in real-time (if user tab open, they see update too)

#### Test Filters
1. Admin Dashboard → Filters section
2. Filter by Severity: Select "High"
3. See only high-severity bugs
4. Filter by Status: Select "In Progress"
5. See only in-progress bugs
6. Search by title or Bug ID
7. Clear filters to see all

#### Test Real-Time Updates
1. Open Admin Dashboard in two browser windows
2. Edit a bug in one window
3. See changes instantly in the other window
4. Demonstrates WebSocket real-time sync

### Step 5: Troubleshooting

#### Issue: "Cannot connect to backend"
**Solution**:
- Check backend server is running (terminal shows "🚀 BugTrack Server...")
- Verify port 3000 is not blocked by firewall
- Test: Open `http://localhost:3000/health` in browser
- Should see: `{"status":"ok","timestamp":"..."}`

#### Issue: "Bugs not saving after refresh"
**Solution**:
- This is normal - demo uses in-memory database
- Data resets when server restarts
- To persist data, implement SQLite/PostgreSQL
- See DATABASE.md for integration guide

#### Issue: "Emails not sending"
**Solution**:
- Demo mode doesn't send emails by default
- Emails logged to console instead
- To enable: Set `NODE_ENV=production` and add email credentials to `.env`
- Check console for email content: "📧 Email sent to..."

#### Issue: "WebSocket connection failed"
**Solution**:
- This is OK - app falls back to polling
- Check backend logs for connection errors
- Polling refreshes bug list every 5 seconds

#### Issue: "Port 3000 already in use"
**Solution**:
```bash
# Find process using port 3000
# On Mac/Linux:
lsof -i :3000

# On Windows:
netstat -ano | findstr :3000

# Kill the process, or use different port:
PORT=3001 npm start
```

### Step 6: Customization (Optional)

#### Change Server Port
Edit `backend/server.js`, line with PORT:
```javascript
const PORT = process.env.PORT || 3001; // Change from 3000
```

Then in `index.html`, update API_URL:
```javascript
const API_URL = 'http://localhost:3001';
```

#### Add Team Members
Edit `backend/server.js` `/api/team` endpoint:
```javascript
const team = [
    { id: 1, name: 'Your Name', role: 'Your Role' },
    // Add more...
];
```

Team members appear in Admin Dashboard "Assign To" dropdown.

#### Customize Email Templates
Edit `backend/server.js` email functions:
- `sendEmail` function for mock mode
- Email HTML templates in POST and PATCH routes

#### Change Color Scheme
Edit `index.html` CSS variables:
```css
/* Primary color is #0066ff (blue)
   Change to your brand color */
```

Search for `#0066ff` in CSS section to modify colors.

### Step 7: Production Deployment

For deploying to production:

1. **Database**: Replace in-memory storage with database
   - See DATABASE.md for implementation

2. **Email**: Configure with real email service
   - Set `NODE_ENV=production`
   - Add valid email credentials to `.env`
   - Test email sending

3. **Security**: 
   - Add authentication
   - Validate all inputs
   - Use HTTPS
   - Secure WebSocket (WSS)

4. **Hosting**:
   - Backend: Heroku, Railway, AWS, etc.
   - Frontend: Vercel, Netlify, GitHub Pages, etc.

5. **Environment**:
   - Update API_URL in `index.html`
   - Set production environment variables
   - Enable CORS for production domain

### Step 8: Next Steps

- ✅ Customize styling to match your brand
- ✅ Add your team members to the system
- ✅ Set up email notifications properly
- ✅ Integrate with a database for persistence
- ✅ Deploy backend and frontend to production
- ✅ Set up user authentication
- ✅ Add additional features based on your needs

## Quick Commands Reference

```bash
# Backend setup
cd backend
npm install
npm start

# Check if backend is running
curl http://localhost:3000/health

# View recent bugs
curl http://localhost:3000/api/bugs

# Stop backend
# Press Ctrl+C in the terminal

# View logs (if available)
tail -f backend/logs.txt
```

## Getting Help

1. **Check the logs**: Backend terminal shows all API requests and WebSocket events
2. **Browser console**: Open DevTools (F12) → Console for client-side errors
3. **Network tab**: DevTools → Network to see API calls and WebSocket messages
4. **README.md**: Full feature documentation
5. **Code comments**: Check inline comments in `server.js` and `index.html`

## File Structure Reference

```
bugtrack/
├── index.html                 # Frontend (Vanilla JS + Tailwind)
├── README.md                  # Feature documentation
├── INSTALLATION.md            # This file
├── DATABASE.md                # Database integration guide
└── backend/
    ├── server.js              # Express API + WebSocket
    ├── package.json           # Dependencies
    ├── .env.example           # Environment template
    └── .env                   # Your configuration (not in repo)
```

---

**Installation Complete!** 🎉

You now have a fully functional bug tracking platform with real-time updates.

Start with the user submission, then explore the admin dashboard to see all features in action.

Enjoy building and improving BugTrack!