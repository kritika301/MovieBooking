# Backend Setup Instructions

## Environment Variables Required

Create a `.env` file in the Backend directory with the following variables:

```env
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/moviehub
# Alternative: MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/moviehub

# JWT Secret for authentication
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_random

# Google OAuth (for Google login)
GOOGLE_CLIENT_ID=your_google_client_id_here

# Server Port
PORT=3000

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173
```

## Quick Setup

1. **Install Dependencies:**
   ```bash
   cd Backend
   npm install
   ```

2. **Create .env file:**
   ```bash
   # Copy the environment variables above into a .env file
   ```

3. **Start MongoDB:**
   - Make sure MongoDB is running on your system
   - Default connection: `mongodb://localhost:27017/moviehub`

4. **Run the Server:**
   ```bash
   # Development mode (with auto-restart)
   npm run dev
   
   # Production mode
   npm start
   ```

## MongoDB Setup Options

### Option 1: Local MongoDB
- Install MongoDB locally
- Use: `MONGODB_URI=mongodb://localhost:27017/moviehub`

### Option 2: MongoDB Atlas (Cloud)
- Create account at https://cloud.mongodb.com
- Create a cluster
- Get connection string
- Use: `MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/moviehub`

## Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URIs:
   - `http://localhost:3000/auth/google/callback`
   - `http://localhost:5173` (for frontend)
6. Copy Client ID to `.env` file

## Troubleshooting

- **Database Connection Failed**: Check your MONGODB_URI in .env file
- **JWT Secret Error**: Make sure JWT_SECRET is set and is a long random string
- **Google Login Issues**: Verify GOOGLE_CLIENT_ID is correct
- **Port Already in Use**: Change PORT in .env file or stop other services using port 3000
