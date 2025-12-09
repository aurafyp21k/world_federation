# World Federation - Khoja Jamat Community Platform

A modern web application for the World Federation (Khoja Jamat) community to share notes, experiences, and connect through a chat room.

## Features

- **User Registration & Authentication**: Register with name, email, phone, and nationality. Default password is `786110`.
- **Profile Management**: Update profile with phone number, email, nationality, and profile picture.
- **Note Sharing**: 
  - Create notes in multiple formats: text, images, videos, or audio
  - Set notes as public (visible to all) or private (only visible to you)
  - Public notes displayed on a community "Note Wall" with user name and nationality
- **Gallery**: 
  - Upload and share photos with the community
  - Add captions to your photos
  - Take photos directly from your device camera
  - View all community photos in a beautiful grid layout
- **Chat Room**: Real-time chat for sharing updates and connecting with fellow travelers
- **Dark Mode**: Toggle between light and dark themes
- **Modern UI**: Responsive design with Tailwind CSS

## Tech Stack

- **Frontend**: Next.js 14, React, Tailwind CSS
- **Backend**: Node.js, Express.js
- **Database**: Supabase (PostgreSQL)
- **Real-time**: Socket.io
- **File Upload**: Multer

## Installation

1. Install all dependencies:
```bash
npm run install:all
```

2. Start the development servers:
```bash
npm run dev
```

This will start:
- Backend server on `http://localhost:5000`
- Frontend Next.js app on `http://localhost:3000`

## Project Structure

```
world_federation/
├── client/                 # Next.js frontend
│   ├── components/        # React components
│   ├── lib/              # API utilities and helpers
│   ├── pages/            # Next.js pages
│   └── styles/           # CSS files
├── server/               # Express backend
│   ├── routes/           # API routes
│   ├── middleware/       # Auth middleware
│   ├── uploads/          # Uploaded files
│   └── database.js       # Database setup
└── package.json         # Root package.json
```

## Default Credentials

- Default password for all users: `786110`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/verify` - Verify token

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `GET /api/users/all` - Get all users

### Notes
- `POST /api/notes` - Create note
- `GET /api/notes/public` - Get public notes
- `GET /api/notes/private` - Get private notes
- `GET /api/notes/my-notes` - Get all user's notes
- `DELETE /api/notes/:id` - Delete note

### Chat
- `GET /api/chat/messages` - Get chat messages
- `POST /api/chat/save` - Save chat message

### Gallery
- `POST /api/gallery` - Upload gallery image
- `GET /api/gallery` - Get all gallery images
- `DELETE /api/gallery/:id` - Delete gallery image

## Usage

1. Register a new account or login with existing credentials
2. Complete your profile with phone number, email, and nationality
3. Create notes (text, image, video, or audio) and choose public or private
4. View public notes on the Note Wall
5. Access your private notes in the Private Notes section
6. Upload photos to the Gallery and share moments with the community
7. Chat with community members in the Chat Room

## Notes

- All file uploads are stored locally in `server/uploads/`
- Database is Supabase (PostgreSQL cloud database) - see [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) for setup
- All services used are free and open-source
- The application is designed to be responsive and mobile-friendly

## Supabase Setup

Before running the application, you need to set up Supabase:

1. Create a free Supabase account at [supabase.com](https://supabase.com)
2. Create a new project
3. Run the SQL script from `server/supabase-setup.sql` in Supabase SQL Editor
4. Get your credentials and add them to `server/.env`
5. See [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) for detailed instructions

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed deployment instructions or [QUICK_DEPLOY.md](./QUICK_DEPLOY.md) for a quick start guide.

### Quick Deploy to Vercel

1. **Deploy Backend to Railway** (free tier)
   - Sign up at [railway.app](https://railway.app)
   - Deploy the `server` folder
   - Set environment variable: `FRONTEND_URL`

2. **Deploy Frontend to Vercel** (free tier)
   - Sign up at [vercel.com](https://vercel.com)
   - Deploy the `client` folder
   - Set environment variable: `NEXT_PUBLIC_API_URL`

See [QUICK_DEPLOY.md](./QUICK_DEPLOY.md) for step-by-step instructions.

## License

This project is created for the World Federation (Khoja Jamat) community.

