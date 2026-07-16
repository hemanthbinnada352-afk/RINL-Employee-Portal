# RINL-Employee-Portal
this is my first project reg employee portal 
# RINL Employee Dashboard

Professional employee portal built with HTML, CSS, JavaScript, Node.js, Express.js, and MongoDB.

## Features

- Employee login with client-side validation
- Responsive dashboard with employee details and statistics
- Add/edit relative details with document upload
- HR application portal with status tracking
- Leave application portal with history
- Profile update requests approved by HR
- JWT authentication and file upload support

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file in the project root:
   ```text
   MONGODB_URI=mongodb://localhost:27017/rinl_portal
   JWT_SECRET=your_jwt_secret
   PORT=5000
   ```
3. Start the backend:
   ```bash
   npm run dev
   ```
4. Open the frontend pages in the browser using a static server or live preview from VS Code.

## Folder structure

- `backend/` - server, routes, controllers, models, middleware
- `frontend/` - HTML, CSS, JavaScript assets
- `uploads/` - uploaded documents and proofs
