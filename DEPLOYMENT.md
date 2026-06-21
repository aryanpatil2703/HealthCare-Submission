# Production Deployment Guide

This details tells you how to build and deploy the Web Application for production environments.

## Deployment Steps

### 1. Install Dependencies
Run the following command from the root directory to install dependencies for the root workspaces, client, and server:
```bash
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the `server/` directory and configure the environment variables as shown in `server/.env.example`:
```env
PORT=5000
JWT_SECRET=your-production-secret-key
OPENAI_API_KEY=your-openai-api-key
CLIENT_URL=http://your-production-client-domain.com
MONGODB_URI=mongodb://localhost:27017/app
```
*Note: If `MONGODB_URI` is left blank, the server will fallback to in-memory database mode.*

### 3. Run Production Build Script
Execute the production build script to validate environment variables, build the React frontend, and generate the deployment checklist:
```bash
npm run build:prod
```
This builds the static React assets into `client/dist` and validates that environment variables are set correctly.

### 4. Start the Application Server
Run the production backend server:
```bash
npm start
```
The server will start serving the REST API and WebSocket connections.

---

## Verification & Health Monitoring

To verify that the application has deployed successfully and is running, query the centralized health check endpoint:

**Endpoint:** `GET http://localhost:<PORT>/health` (e.g., `http://localhost:5000/health`)

**Example Response (200 OK):**
```json
{
  "status": "UP",
  "timestamp": "2026-06-21T18:00:00.000Z"
}
```
This endpoint responds with `200 OK` under normal operations, which can be hooked into standard monitoring systems (e.g. AWS Route 53, Uptime Robot, Kubernetes liveness probes).
