## TaskHorizon.

Problem Statement
The traditional part-time job market is plagued by rigid scheduling and high administrative overhead. Workers with fluctuating availability—such as students or freelancers—struggle to find roles that fit their free hours. Simultaneously, businesses often have short-term, task-specific needs (e.g., a few hours of labor) that do not justify the complexity of formal employment contracts or benefits.

PartTime Job Pool addresses these gaps by:

Enabling Flexible Scheduling: Jobs are duration-based, allowing workers to apply for tasks that fit their specific time slots.
Reducing Administrative Burden: Contractors can hire labor for micro-tasks without long-term agreements or insurance investments.
Ensuring Trust: Secure OTP-based registration and integrated Razorpay payments ensure both parties are protected and compensated fairly.


Project Description
1. The Solution
PartTime Job Pool is a centralized, web-based marketplace designed to facilitate duration-based, short-term labor contracts. Unlike traditional job boards that focus on long-term employment or fixed weekly shifts, this platform treats labor as a flexible resource that can be matched to specific tasks within precise time windows. It provides a secure environment where contractors (Hirees) can find reliable help for immediate needs, and individuals (Workers) can monetize their spare hours without long-term commitment.

2. How It Works
The platform operates through a streamlined workflow involving multiple roles:

A. Registration & Identity Verification
OTP-Powered Security: All users (Hirees and Workers) must verify their identity through a Twilio-powered OTP (One-Time Password) system during signup. This establishes a baseline of trust and prevents fraudulent accounts.
Role-Based Access: Users choose their role during registration, which unlocks specific dashboards (e.g., Worker dashboard for finding jobs, Hiree dashboard for posting them).
B. Job Lifecycle
Posting: A Hiree or User creates a job "contract" by specifying the task type, location, and a strict time duration (e.g., "4 hours starting at 10 AM on Saturday").
Discovery & Application: Workers browse a real-time feed of available jobs that match their skills and geographic location. They can apply for any task that fits their personal schedule.
Recruitment Management: Admins and Sub-admins oversee the recruitment process, reviewing applications and ensuring that positions are filled efficiently.
Verification & Execution: Once a worker is accepted, they are notified through the platform. The job is performed during the designated window.
C. Automated Payments & Feedback
Razorpay Integration: Upon successful completion of a task, the platform facilitates secure payment processing. This ensures workers are compensated immediately and hirees have a digital receipt of the transaction.
AI-Driven Notifications: The system utilizes Google Generative AI to generate intelligent review notifications and summaries, helping both parties build a reputation within the ecosystem.
3. What Makes It Useful
🔓 For Workers: Maximum Freedom
The platform is a "gig-first" solution. It is exceptionally useful for students, freelancers, or parents who have unpredictable schedules. Instead of turning down work because they can't commit to a 20-hour-a-week contract, they can pick up a single 3-hour task whenever they are free.

⚡ For Hirees: Immediate Scalability
Small businesses and individual contractors often face "labor spikes"—moments where they need extra hands for just a few hours (e.g., unloading a truck, event setup, or data entry). PartTime Job Pool allows them to scale their workforce up and down instantly without the administrative burden of traditional hiring or the risk of hiring unverified street labor.

🛡️ For Everyone: Trust and Safety
By centralizing the transaction, the platform eliminates the most common points of failure in informal work:

No Payment Risk: Integrated payments ensure the money is tracked and delivered.
No "Ghosting": The OTP verification and administrative oversight discourage unreliable behavior.
Digital Records: Every job, payment, and interaction is logged, providing a clear history for all parties.

Google AI Usage
# Google AI Usage in PartTime Job Pool

This document outlines the integration of Google AI technologies within the PartTime Job Pool project, detailing the models used, their specific applications, and how they enhance the platform's functionality and development.

## 1. Tools / Models Used

- **Model:** `gemini-2.5-flash`
- **SDK:** `@google/generative-ai`
- **Orchestration:** **Google CLI (Gemini CLI)** & **Antigravity AI Engine**

## 2. How Google AI Was Used

Google AI is integrated as a core intelligence layer that automates complex decision-making and provides personalized feedback across the platform.

### **A. AI Skill Matching Gateway (The Antigravity Engine)**
The "Antigravity" logic "uplifts" the traditional hiring process by performing high-speed skill matching.
- **Function:** Evaluates worker profiles against job requirements.
- **Logic:** It calculates a match percentage. If a worker matches at least 75% of the requested skills, they are flagged as "Qualified."
- **Insight:** Provides a detailed JSON response explaining why a worker was accepted or specifically which skills they lack.

### **B. AI-Driven Worker Notifications**
- **Function:** Generates professional and encouraging feedback for workers after they complete a job.
- **Logic:** Analyzes user ratings and text reviews to create a 3-sentence summary of strengths and areas for professional growth.
- **Impact:** Ensures workers receive constructive feedback without manual intervention from hirees.

### **C. Local Job Suggestion Assistant**
- **Function:** Assists hirees in creating effective job postings.
- **Logic:** Provides context-aware suggestions for salary, timing, and job descriptions based on the local Kerala market context.

### **D. AI Document Scanning**
- **Function:** Automates data extraction from uploaded documents (PDFs/Text).
- **Logic:** Uses Gemini's multi-modal capabilities to parse and understand unstructured data, streamlining the onboarding process.

## 3. Google CLI & Antigravity Usage

The development and operational lifecycle of this project are powered by specialized AI tooling:

### **Google CLI (Gemini CLI)**
- **Role:** The primary orchestrator for codebase management.
- **Usage:** Used for autonomous refactoring, bug fixing, documentation generation, and ensuring architectural integrity. It acts as the "Senior AI Engineer" overseeing the project's evolution.
- **Benefit:** Reduces development friction by providing real-time technical insights and executing complex surgical code updates.

### **Antigravity Integration**
- **Concept:** "Antigravity" represents the frictionless, AI-first approach to project architecture.
- **Usage:** It refers to the implementation of "Gravity-Defying" features like the automated skill-matching gateway that removes the "weight" of manual resume screening.
- **Result:** A more agile, responsive, and intelligent platform that scales without human bottlenecks.

## 4. AI Integration Summary

AI is not just a feature in PartTime Job Pool; it is integrated directly into the **Express.js** routing layer. By utilizing the `GoogleGenerativeAI` class, the application makes real-time calls to Gemini models to handle unstructured data, providing a seamless and "intelligent" experience for both Hirees and Workers.

Proof of Google AI Usage

![alt text](proof/ss_ag3.jpg)
![alt text](<proof/Pasted image.png>)
Screenshots
![alt text](proof/p2.jpg)
![alt text](proof/p1.jpg)

Demo Video
https://drive.google.com/drive/folders/1ybWbLKHqb0inrOmIUIsFJCLcJNbAHFcS?usp=sharing

Installation Steps
# Clone the repository
git clone https://github.com/vvramxcec/build-with-ai-chn-Aztecs.git

# Go to project folder
cd part-time_job-pool (copy)

# Install dependencies
npm install

# Run the project
npm start
