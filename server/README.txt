Excel Analytics Backend (CommonJS) - Quickstart

1. Copy this 'server' folder into your project root (replace existing server files if needed).
2. Create a .env in server/:
   PORT=5000
   MONGO_URI=<your mongodb uri>  (e.g., mongodb://localhost:27017/excelanalytics)
   JWT_SECRET=your_jwt_secret_key
3. Install dependencies:
   cd server
   npm install
4. Start server:
   npm run dev
5. Mount points:
   - Auth:     POST /api/auth/signup, POST /api/auth/login
   - User:     GET /api/user/profile, PUT /api/user/profile, POST /api/user/avatar (multipart)
   - History:  POST /api/history/save, GET /api/history/get, DELETE /api/history/delete/:id
6. Ensure uploads folder exists (it will be created automatically on upload).
7. If using frontend, set VITE_API_URL to http://localhost:5000/api