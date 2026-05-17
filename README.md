# Eventify Backend

This is the backend API for the Eventify event management platform.

## Tech Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MySQL** - Database
- **JWT** - Authentication
- **bcryptjs** - Password hashing

## Installation

1. Clone the repository
2. Navigate to the server directory:
   ```bash
   cd server
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Set up environment variables:
   ```bash
   cp .env.example .env
   ```
   Edit `.env` file with your database credentials and JWT secret.

5. Set up the database:
   - Create a MySQL database named `eventify_db`
   - Run the schema:
     ```bash
     mysql -u your_username -p eventify_db < database/schema.sql
     ```
   - Insert sample data (optional):
     ```bash
     mysql -u your_username -p eventify_db < database/sample_data.sql
     ```

## Running the Server

Development mode (with nodemon):
```bash
npm run dev
```

Production mode:
```bash
npm start
```

The server will run on `http://localhost:5000` by default.

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register a new user
- `POST /api/auth/signin` - Login user
- `GET /api/auth/me` - Get current user info (protected)

### Events
- `GET /api/events` - Get all events (with filters)
- `GET /api/events/:id` - Get event by ID
- `GET /api/events/:id/similar` - Get similar events
- `POST /api/events/admin/create` - Create event (admin only)
- `PUT /api/events/admin/:id` - Update event (admin only)
- `DELETE /api/events/admin/:id` - Delete event (admin only)

### Bookings
- `POST /api/bookings` - Create booking (protected)
- `GET /api/bookings/my-bookings` - Get user's bookings (protected)
- `GET /api/bookings/admin/all` - Get all bookings (admin only)
- `PUT /api/bookings/admin/:id/status` - Update booking status (admin only)
- `DELETE /api/bookings/:id` - Cancel booking (protected)

### Categories
- `GET /api/categories` - Get all categories
- `POST /api/categories/admin/create` - Create category (admin only)
- `PUT /api/categories/admin/:id` - Update category (admin only)
- `DELETE /api/categories/admin/:id` - Delete category (admin only)

### Users
- `GET /api/users/admin/all` - Get all users (admin only)
- `DELETE /api/users/admin/:id` - Delete user (admin only)
- `GET /api/users/admin/dashboard/stats` - Get dashboard stats (admin only)

### Health Check
- `GET /api/health` - Check API status

## Database Schema

The database consists of 4 main tables:
- `users` - User accounts with roles (admin/user)
- `categories` - Event categories
- `events` - Event listings
- `bookings` - Event bookings

## Sample Data

The `sample_data.sql` file includes:
- 1 admin user (email: admin@eventify.com, password: password)
- 3 regular users (password: password)
- 6 categories
- 6 sample events
- Sample bookings

## Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

## Error Handling

The API returns standard HTTP status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

## Development

For development, you can use the included SQL queries in `database/queries.sql` to test various database operations and generate reports.
