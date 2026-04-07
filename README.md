# PartTime Job Pool

PartTime Job Pool is a robust web application built to modernize the part-time job market. It provides a platform where contractors (Hirees) can post job schedules and skilled or non-skilled individuals (Workers) can apply for and perform tasks within specific time durations. The application automates recruitment, payment, and notification processes to ensure a seamless experience for all parties involved.

---

## 🚩 Problem Statement

The traditional part-time job market is plagued by rigid scheduling and high administrative overhead. Workers with fluctuating availability—such as students or freelancers—struggle to find roles that fit their free hours. Simultaneously, businesses often have short-term, task-specific needs (e.g., a few hours of labor) that do not justify the complexity of formal employment contracts or benefits.

**PartTime Job Pool** addresses these gaps by:
- **Enabling Flexible Scheduling:** Jobs are duration-based, allowing workers to apply for tasks that fit their specific time slots.
- **Reducing Administrative Burden:** Contractors can hire labor for micro-tasks without long-term agreements or insurance investments.
- **Ensuring Trust:** Secure OTP-based registration and integrated Razorpay payments ensure both parties are protected and compensated fairly.

---

## 🚀 Key Features

- **Multi-Role Support:** Dedicated dashboards and workflows for Admins, Sub-admins, Hirees (Contractors), Workers, and Users.
- **Secure Authentication:** User registration and login protected by `bcryptjs` password hashing and Twilio-powered OTP verification.
- **Job Management:** Contractors can post job requirements, and workers can browse and apply for roles that fit their schedules.
- **Automated Recruitment:** Streamlined process for accepting workers and managing active job contracts.
- **Integrated Payments:** Secure payment processing using the Razorpay API.
- **Real-time Notifications:** Users and workers receive updates on job status, recruitment, and reviews.
- **AI-Enhanced Feedback:** Integration with Google Generative AI for automated worker review notifications.

---

## 🛠 Tech Stack

- **Backend:** Node.js, Express.js
- **Database:** MongoDB (Native Driver)
- **View Engine:** Handlebars (HBS)
- **Styling:** Vanilla CSS
- **Authentication:** Twilio SMS API, Bcrypt
- **Payments:** Razorpay
- **Process Management:** Nodemon

---

## 📂 Project Structure

```text
├── bin/                # Server entry point (www)
├── connection/         # Database connection, constants, and utility scripts (OTP, Date)
├── database/           # Data access layer (Role-specific DB logic)
├── public/             # Static assets (Images, CSS, Client-side JS)
├── routes/             # Express routers for each user role
├── views/              # Handlebars templates
│   ├── admin/          # Admin dashboard views
│   ├── hirees/         # Hiree portal views
│   ├── users/          # General user/client views
│   ├── workers/        # Worker portal views
│   ├── layouts/        # Base layout templates
│   └── partials/       # Reusable UI components (headers, chat)
└── app.js              # Application configuration and middleware
```

---

## 🚦 Getting Started

### Prerequisites

- **Node.js** (v14 or higher recommended)
- **MongoDB** (Running locally on `mongodb://localhost:27017`)
- **Twilio Account** (For SMS OTP)
- **Razorpay Account** (For payment gateway)

### Installation

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd part-time-job-pool
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Database Setup:**
    Ensure your MongoDB service is running. The application will automatically create the `part-time_job-pool` database upon first connection.

### Configuration

> [!IMPORTANT]
> Currently, some API keys (Twilio, Razorpay) are hardcoded in the source files for development purposes. For production, it is highly recommended to move these to a `.env` file.

- **MongoDB:** Configured in `connection/connect.js`.
- **Twilio:** Configured in `connection/otp.js`.
- **Razorpay:** Configured in `database/userdb.js`.

### Running the Application

To start the server in development mode with auto-reload:
```bash
npm start
```

The application will be available at `http://localhost:3000`.

---

## 📝 Development Conventions

- **Database:** All queries should use the connection object from `connection/connect.js`.
- **Constants:** Collection names are centralized in `connection/consts.js`.
- **Styling:** Custom CSS should be added to `public/stylesheets/style.css` or specific feature CSS files.
- **Views:** Follow the HBS partials pattern for consistent navigation across roles.

---

## 🤝 Contributing

1. Fork the project.
2. Create your feature branch (`git checkout -b feature/AmazingFeature`).
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`).
4. Push to the branch (`git push origin feature/AmazingFeature`).
5. Open a Pull Request.

---

## 📄 License

This project is private and for internal use only.
