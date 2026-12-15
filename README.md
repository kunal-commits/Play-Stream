# Play Stream

A short-video social media app built with the MERN stack (MongoDB, Express, React, Node).

## Features

- Sign up, log in and stay signed in (JWT, bcrypt-hashed passwords)
- Post short videos (up to 90 seconds), photos, or text-only posts
- **Home** feed from people you follow (everyone's posts until you follow someone)
- **Streams**: a full-screen vertical video feed that plays as you scroll
- **Explore**: grid of recent photos and videos, plus people search
- Likes, comments, follow / unfollow, suggested people
- Profiles with post grid, follower counts, bio and profile photo editing
- Infinite scroll, responsive layout (sidebar on desktop, bottom tabs on mobile)

## Requirements

- Node.js 18+
- MongoDB running locally, or a free MongoDB Atlas connection string

## Setup

```bash
# 1. Install everything (root, server and client)
npm run install:all

# 2. Configure the server
cp server/.env.example server/.env
#    then edit server/.env: set MONGO_URI and a long random JWT_SECRET

# 3. Run both servers
npm run dev
```

Open http://localhost:5173. The API runs on http://localhost:5000.

## Production

```bash
npm run build   # builds the React app into client/dist
npm start       # Express serves the API and the built app on PORT (default 5000)
```

## Project structure

```
server/
  server.js            Express app entry
  config/db.js         MongoDB connection
  models/              User, Post, Comment
  controllers/         auth, user, post, comment logic
  routes/              REST routes
  middleware/          JWT auth, multer uploads, error handling
  uploads/             Uploaded media (local disk)
client/
  src/pages/           Home, Streams, Explore, Create, Profile, PostPage, Login, Register
  src/components/      Layout, PostCard, VideoPlayer, CommentSection, ...
  src/context/         AuthContext
```

## API overview

All routes except register and login need `Authorization: Bearer <token>`.

| Method | Route | Purpose |
| --- | --- | --- |
| POST | /api/auth/register | Create account |
| POST | /api/auth/login | Log in with email or username |
| GET | /api/auth/me | Current user |
| GET | /api/users/search?q= | Find people |
| GET | /api/users/suggestions | People to follow |
| GET | /api/users/:username | Profile |
| PUT | /api/users/me | Update name, bio, avatar |
| POST | /api/users/:id/follow | Follow / unfollow |
| POST | /api/posts | Create post (multipart: `media`, `caption`) |
| GET | /api/posts/feed, /streams, /explore | Paginated lists (`?page=`) |
| GET | /api/posts/user/:username | A user's posts |
| GET / DELETE | /api/posts/:id | Read / delete a post |
| POST | /api/posts/:id/like | Like / unlike |
| GET / POST | /api/posts/:id/comments | List / add comments |
| DELETE | /api/comments/:id | Delete a comment |

## Notes

- Media is stored on local disk in `server/uploads`. For a real deployment, swap the multer
  storage for S3, Cloudinary or similar, since many hosts have ephemeral disks.
- Set `CLIENT_URL` in `server/.env` if the client runs on a different origin.
