# Smart Community Complaint Management System - Backend

This is the backend server for the Smart Community Complaint Management System, built with Node.js, Express, and MongoDB.

## Features

- JWT Authentication
- Role-based authorization (User, Staff, Admin)
- Password encryption
- RESTful API endpoints
- MongoDB integration
- Input validation
- Error handling

## Prerequisites

- Node.js (v14 or higher)
- MongoDB
- npm or yarn

## Setup

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the root directory with the following variables:
   ```env
   PORT=5000
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret_key
   JWT_EXPIRE=24h
   EMAIL_SERVICE=gmail
   EMAIL_USERNAME=your_email@gmail.com
   EMAIL_PASSWORD=your_email_app_password
   FRONTEND_URL=http://localhost:5173
   ```

4. Initialize the database with default admin and staff users:
   ```bash
   npm run init-db
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

## API Endpoints

### Authentication

- POST `/api/auth/register` - Register a new user
- POST `/api/auth/login` - Login user
- GET `/api/auth/me` - Get current user profile
- PUT `/api/auth/profile` - Update user profile
- PUT `/api/auth/change-password` - Change password

### Complaints

- GET `/api/complaints` - Get all complaints (filtered by user role)
- GET `/api/complaints/:id` - Get single complaint
- POST `/api/complaints` - Create new complaint
- PUT `/api/complaints/:id` - Update complaint
- DELETE `/api/complaints/:id` - Delete complaint (admin only)
- POST `/api/complaints/:id/comments` - Add comment to complaint
- POST `/api/complaints/:id/rating` - Add rating to resolved complaint

## Default Users

After running the database initialization script, the following users will be created:

### Admin User
- Email: admin@example.com
- Password: admin123

### Staff Users
- Email: staff1@example.com
- Password: staff123
- Email: staff2@example.com
- Password: staff123

**Note:** Change these default passwords in production.

## Error Handling

The API uses standard HTTP status codes and returns error messages in the following format:

```json
{
  "message": "Error message here"
}
```

## Authentication

All protected routes require a JWT token in the Authorization header:

```
Authorization: Bearer <token>
```

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a new Pull Request