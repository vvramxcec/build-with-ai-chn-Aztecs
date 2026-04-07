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
