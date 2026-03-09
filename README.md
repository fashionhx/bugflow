# BugTrack - Modern Bug Reporting Platform

A production-ready bug reporting platform with real-time updates, email notifications, and an admin dashboard. Built for speed, efficiency, and user experience.

## Features

### User Features
- **Easy Bug Submission**: Simple form to report bugs with title, description, severity, and optional screenshots
- **Auto-Generated Bug IDs**: Unique identifier for every bug (e.g., BUG-001001)
- **Email Confirmation**: Instant email with bug ID and submission details
- **Bug Tracking**: View and track all your submitted bugs in real-time
- **Status Updates**: Receive email notifications when your bugs are updated
- **Screenshot Support**: Drag-and-drop screenshot uploads with preview

### Admin Features
- **Dashboard Overview**: Real-time statistics on total bugs, new, in-progress, and resolved
- **Visual Charts**: Distribution charts by severity and status
- **Advanced Filtering**: Filter by severity, status, assignee, or search by title/ID
- **Bug Management**: Edit status, assign to team members, add internal notes
- **Real-Time Updates**: Instant WebSocket updates across all connected clients
- **Team Assignment**: Assign bugs to specific team members for better workflow

### Advanced Features
- **WebSocket Real-Time Updates**: Instant bug status changes across all users
- **Email Notifications**: Automated emails on submission and status updates
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile
- **Beautiful UI**: Clean, modern interface with smooth animations
- **High Performance**: Optimized for speed and reliability
- **Tags & Categories**: Organize bugs with custom tags and categories

## Project Structure

```
bugtrack/
├── index.html              # Frontend application (Vanilla JS + Tailwind)
├── backend/
│   ├── server.js           # Express API + WebSocket server
│   └── package.json        # Node dependencies
└── README.md               # This file
```

## Quick Start

### Prerequisites
- Node.js 14+ and npm
- Modern web browser
- (Optional) Email credentials for notifications

### Installation & Setup

1. **Install Backend Dependencies**
   ```bash
   cd backend
   npm install
   ```

2. **Start the Backend Server**
   ```bash
   npm start
   ```
   Server will run on `http://localhost:3000`

3. **Open the Frontend**
   - Open `index.html` in your browser (or serve via CreateOS)
   - Frontend connects to backend at `http://localhost:3000`

### Environment Variables (Optional)

Create a `.env` file in the `backend` folder for email notifications:

```
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
NODE_ENV=production
PORT=3000
```

For Gmail, use an [App Password](https://support.google.com/accounts/answer/185833).

## API Endpoints

### Bugs

- **GET** `/api/bugs` - Get all bugs
- **GET** `/api/bugs/:id` - Get specific bug
- **POST** `/api/bugs` - Create new bug
- **PATCH** `/api/bugs/:id` - Update bug status/assignee/notes
- **DELETE** `/api/bugs/:id` - Delete bug
- **GET** `/api/bugs/filter` - Filter bugs by criteria
- **PUT** `/api/bugs/:id/tags` - Add tags to bug

### Dashboard

- **GET** `/api/stats` - Get dashboard statistics
- **GET** `/api/team` - Get team members list
- **GET** `/health` - Health check

## Usage

### For Users

1. Click **"Report Bug"** tab
2. Fill in the bug details:
   - **Title**: Brief description
   - **Description**: Detailed explanation
   - **Severity**: Low, Medium, or High
   - **Category**: UI/UX, Performance, Security, Compatibility, Other
   - **Steps**: How to reproduce the bug
   - **Email**: Your contact email
   - **Screenshot**: Optional attachment

3. Submit the form
4. Receive confirmation with your unique Bug ID
5. Use **"Track Bugs"** tab to monitor status
6. Receive email updates on status changes

### For Admins

1. Click **"Admin Dashboard"** tab
2. View real-time statistics and charts
3. Use filters to find specific bugs:
   - Filter by Severity (Low/Medium/High)
   - Filter by Status (New/In Progress/Resolved)
   - Search by title or Bug ID

4. Edit any bug:
   - Click "Edit" button
   - Change status
   - Assign to team member
   - Add internal notes
   - Save changes

5. Email notifications sent automatically:
   - User notified of status changes
   - Includes assignee and notes

## Real-Time Features

### WebSocket Connection
- Automatic connection to WebSocket server
- Real-time bug updates across all connected users
- Falls back to polling if WebSocket unavailable
- Heartbeat every 5 seconds

### Broadcasting Events
- `bug-created`: New bug submitted
- `bug-updated`: Bug status/assignee changed
- `bug-deleted`: Bug removed

## Email Notifications

### Submission Email
- Bug ID
- Title and severity
- Submission timestamp
- Instructions to track

### Status Update Email
- Changes made (status, assignee, notes)
- Current bug details
- Timestamp of update

## Mobile Optimization

- Responsive layout for all screen sizes
- Touch-friendly buttons and inputs
- Optimized for slow connections
- Works offline (with fallback data)

## Demo Data

The application includes sample bugs to demonstrate functionality:

1. **BUG-001001**: High severity - Login button issue (In Progress)
2. **BUG-001002**: Medium severity - Page load performance (New)
3. **BUG-001003**: Low severity - Typo in header (Resolved)

Try assigning these to different team members and changing their status!

## Customization

### Styling
- Edit inline styles in `index.html` `<style>` section
- Tailwind CSS for utility classes (CDN included)
- Color scheme: Blue (#0066ff) as primary accent

### Team Members
- Edit team list in `backend/server.js` `/api/team` endpoint
- Add/remove team members as needed

### Email Templates
- Modify HTML templates in `backend/server.js` email functions
- Customize confirmation and update emails

### Severity Levels
- Currently: Low, Medium, High
- Modify badge colors in CSS for different severity

## Performance Considerations

- In-memory database (perfect for MVP)
- Real-time WebSocket updates
- Efficient filtering and search
- Lazy loading for large bug lists
- CSS optimized for fast rendering

## Security Notes

- Input validation on all API endpoints
- CORS enabled for frontend
- Environment variables for sensitive data
- No data persisted to disk in demo mode
- Ready for database integration

## Future Enhancements

- SQLite/PostgreSQL database
- User authentication & roles
- File upload storage (AWS S3, etc.)
- Advanced reporting
- Integration with issue trackers (GitHub, Jira)
- Mobile app version
- Slack/Teams notifications

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Troubleshooting

### WebSocket Connection Failed
- Check backend is running on port 3000
- Browser console shows fallback to polling
- Check firewall settings

### Emails Not Sending
- Verify EMAIL_USER and EMAIL_PASS in .env
- Check Gmail App Password if using Gmail
- NODE_ENV must be 'production' for real email

### Frontend Can't Connect to Backend
- Ensure `http://localhost:3000` is accessible
- Check CORS settings in backend/server.js
- Try accessing `http://localhost:3000/health` directly

### Bugs Not Persisting After Refresh
- Demo uses in-memory database
- Data resets when server restarts
- Implement database layer for persistence

## License

MIT License - Free to use and modify

## Support

For issues or questions, visit the project repository or contact the team.

---

Built with ❤️ for efficient bug tracking and team collaboration.