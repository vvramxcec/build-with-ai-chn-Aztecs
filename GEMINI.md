# PartTime Job Pool - Developer Guide

## Project Overview
PartTime Job Pool is a comprehensive web application designed to streamline the part-time job market. It connects contractors (Hirees) with skilled and non-skilled individuals (Workers) through a managed platform. The system facilitates job scheduling, recruitment, and payment processing, aiming to provide a flexible alternative to traditional employment models.

### Key Roles
- **Admin:** Manages the overall platform, accepts hirees and workers.
- **Subadmin:** Assists in managing active works and recruitment requests.
- **User:** Individuals seeking to post job contracts and hire workers.
- **Hiree (Contractor):** Entities or individuals providing part-time job opportunities.
- **Worker:** Individuals looking for and performing part-time jobs.

## Tech Stack
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (using native `mongodb` driver)
- **View Engine:** Handlebars (`hbs`) with custom helpers
- **Authentication:** Password hashing with `bcryptjs`, OTP verification via `twilio`
- **Payments:** `razorpay` integration
- **AI Integration:** `@google/generative-ai` for worker review notifications
- **File Handling:** `express-fileupload`

## Architecture
- `app.js`: Main application configuration and middleware setup.
- `bin/www`: Entry point for the HTTP server (default port 3000).
- `routes/`: Express routers for different user roles and functionalities.
- `database/`: Data access layer containing functions for MongoDB operations.
- `connection/`: Database connection logic and configuration constants.
- `views/`: Handlebars templates organized by role.
- `public/`: Static assets including images, stylesheets, and client-side scripts.

## Getting Started

### Prerequisites
- **Node.js:** Ensure Node.js is installed.
- **MongoDB:** A local MongoDB instance should be running on `mongodb://localhost:27017`.
- **Environment Variables:** While not explicitly in a `.env` file, the following services are used and may require configuration in `connection/otp.js` and `database/userdb.js`:
    - Twilio (Account SID, Auth Token, Phone Number)
    - Razorpay (Key ID, Key Secret)

### Installation
```bash
npm install
```

### Running the Project
```bash
npm start
```
This runs the application using `nodemon` pointing to `./bin/www`.

## Development Conventions
- **Database Interaction:** All database logic should reside in the `database/` directory, following the established pattern of exporting `async` functions.
- **Constants:** Use `connection/consts.js` for all MongoDB collection names to ensure consistency.
- **View Partials:** Shared UI components like headers are located in `views/partials/`.
- **Error Handling:** Standard Express error handling is used; ensure 404s and 500s are handled gracefully through `app.js`.

## Key Files
- `app.js`: Central Express configuration.
- `connection/connect.js`: MongoDB connection setup.
- `connection/consts.js`: Collection name mappings.
- `database/userdb.js`: Example of robust data handling with aggregation and external API integration (Razorpay).
- `routes/user.js`, `routes/admin.js`, etc.: Role-specific routing logic.
