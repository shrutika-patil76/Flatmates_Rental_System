# RentMatch — Rent & Flatmate Finder

AI-powered compatibility matching platform connecting tenants with room listings.

## Stack

- Backend: Node.js, Express, Socket.io, Mongoose
- Frontend: React, Vite, Tailwind CSS
- Database: MongoDB Atlas
- LLM: OpenAI GPT-3.5 (with rule-based fallback)
- Email: Nodemailer (Gmail SMTP)
- Photos: Cloudinary

---

## Setup Guide

### Prerequisites
- Node.js 18+
- MongoDB Atlas account
- OpenAI API key
- Cloudinary account (free tier)
- Gmail account with App Password enabled

### 1. Clone & Install

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Environment Variables

Copy `.env.example` to `.env` in the `backend/` folder and fill in all values:

```bash
cp backend/.env.example backend/.env
```

Key variables:
| Variable | Description |
|---|---|
| `MONGODB_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Random secret string for JWT signing |
| `OPENAI_API_KEY` | OpenAI API key (sk-...) |
| `EMAIL_USER` | Gmail address |
| `EMAIL_PASS` | Gmail App Password (not your login password) |
| `CLOUDINARY_*` | Cloudinary credentials from dashboard |
| `CLIENT_URL` | Frontend URL (http://localhost:5173 for dev) |

### 3. Create Admin User

After starting the backend, register normally then update the role directly in MongoDB Atlas:
```js
// In MongoDB Atlas Data Explorer or Compass
db.users.updateOne({ email: "admin@example.com" }, { $set: { role: "admin" } })
```

### 4. Run

```bash
# Terminal 1 — Backend
cd backend
npm run dev

# Terminal 2 — Frontend  
cd frontend
npm run dev
```

Visit http://localhost:5173

---

## API Documentation

### Auth
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | /api/auth/register | — | Register (role: tenant/owner) |
| POST | /api/auth/login | — | Login, returns JWT |
| GET | /api/auth/me | Bearer | Get current user |
| PATCH | /api/auth/profile | Bearer | Update profile/tenant preferences |

### Listings
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | /api/listings | Optional | Browse listings (scores injected if tenant) |
| GET | /api/listings/:id | — | Get single listing |
| GET | /api/listings/my | Owner | Get own listings |
| POST | /api/listings | Owner | Create listing (multipart/form-data) |
| PATCH | /api/listings/:id | Owner/Admin | Update listing |
| DELETE | /api/listings/:id | Owner/Admin | Delete listing |

Query params for GET /api/listings: `location`, `budgetMin`, `budgetMax`, `page`, `limit`

### Interests
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | /api/interests/:listingId | Tenant | Express interest |
| PATCH | /api/interests/:id/respond | Owner | Accept or decline |
| GET | /api/interests/tenant/list | Tenant | Get my interest requests |
| GET | /api/interests/owner/list | Owner | Get received interest requests |

### Chat
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | /api/chat/:interestId/messages | Bearer | Load message history |

### Admin
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | /api/admin/stats | Admin | Platform stats |
| GET | /api/admin/users | Admin | All users |
| PATCH | /api/admin/users/:id/toggle | Admin | Enable/disable user |
| GET | /api/admin/listings | Admin | All listings |

---

## Database Schema

### User
```
_id, name, email, password (bcrypt), role (tenant/owner/admin),
tenantProfile: { preferredLocation, budgetMin, budgetMax, moveInDate, bio },
isActive, createdAt, updatedAt
```

### Listing
```
_id, owner (→User), title, location, rent, availableFrom,
roomType (single/double/studio/shared),
furnishing (furnished/unfurnished/semi-furnished),
photos [String], description, isFilled, createdAt, updatedAt
```

### CompatibilityScore
```
_id, tenant (→User), listing (→Listing), score (0-100),
explanation (String), computedBy (llm/fallback),
createdAt, updatedAt
Unique index: { tenant, listing }
```

### Interest
```
_id, tenant (→User), listing (→Listing), owner (→User),
status (pending/accepted/declined), compatibilityScore,
createdAt, updatedAt
Unique index: { tenant, listing }
```

### Message
```
_id, interest (→Interest), sender (→User), text, readBy [→User],
createdAt, updatedAt
```

---

## LLM Compatibility Scoring

### Prompt
```
Given this room listing: { location, rent, roomType, furnishing, availableFrom }
and this tenant profile: { preferredLocation, budgetMin, budgetMax, moveInDate },
compute a compatibility score from 0 to 100 based on budget and location match.
Return JSON: { "score": number, "explanation": string }
```

### Example Input
```json
Listing: { "location": "Shoreditch, London", "rent": 1200, "roomType": "double", "furnishing": "furnished" }
Tenant: { "preferredLocation": "East London", "budgetMin": 1000, "budgetMax": 1400 }
```

### Example Output
```json
{ "score": 88, "explanation": "Shoreditch is in East London matching the tenant's preferred area, and £1200 falls comfortably within the £1000–£1400 budget range." }
```

### Fallback (rule-based)
When OpenAI is unavailable, the system falls back to a deterministic scorer:
- 50 points for budget match (pro-rated if outside range)
- 50 points for location keyword overlap

Score and explanation are stored in `CompatibilityScore` collection and never recomputed for the same tenant-listing pair.

---

## WebSocket Events (Socket.io)

Client → Server:
- `join_room` `{ interestId }` — join a chat room
- `send_message` `{ interestId, text }` — send a message

Server → Client:
- `joined` `{ interestId }` — confirmed room join
- `new_message` `(Message)` — new message broadcast
- `error` `{ message }` — error event

Auth: pass JWT in `socket.handshake.auth.token`

---

## System Design

See `SYSTEM_DESIGN.md` for the full write-up.
