# Assignment 4 - Backend, Database and Login

Same reference site as Assignments 2 and 3 (Arsenal Direct - https://arsenaldirect.arsenal.com/).

Stack: Node.js, Express, MongoDB (Mongoose), bcryptjs (password hashing), JWT authentication (jsonwebtoken).

## Run

1. Install Node.js and MongoDB Community Server (or use a free MongoDB Atlas cluster)
2. Make sure MongoDB is running. The `shop` database is created automatically
3. Copy `.env.example` to `.env` and fill in your values
4. `npm install`
5. `npm run setup`
6. `npm start`
7. Open http://localhost:3000

## API

| Method | URL | Login needed | Purpose |
|--------|-----|--------------|---------|
| GET | /api/products | No | List all products |
| GET | /api/products/:id | No | One product |
| POST | /api/auth/register | No | Create account |
| POST | /api/auth/login | No | Get a token |
| POST | /api/orders | Yes | Place an order |

## Database

Collections: `users`, `products`, `orders` (order items are stored inside each order).

## JWT authentication

`POST /api/auth/login` returns a token that expires after 1 day. Protected requests send it as `Authorization: Bearer <token>`, and `middleware/auth.js` verifies it.
