# 🏥 MEDCARE – Hospital Management System

A full-stack Hospital Management System developed using **React, Spring Boot, Java and MySQL** to simplify hospital operations and improve patient, doctor and administrator management.

## 🌟 Project Overview

MEDCARE is a web-based hospital management platform that provides separate dashboards and functionalities for Patients, Doctors and Administrators.

The system manages appointment booking, doctor assignments, online payments, prescriptions, patient records and secure authentication through a centralized platform.

## ✨ Key Features

### 👨‍⚕️ Patient Module
- Patient registration and login.
- Google authentication.
- Patient dashboard and profile management.
- Book appointments by describing health concerns and selecting preferred dates and times.
- Online appointment payments using Razorpay.
- View appointment status and details.
- Access and download prescriptions.

### 🩺 Doctor Module
- Doctor account activation using an Admin-created Doctor ID.
- Secure doctor authentication.
- Doctor dashboard.
- View assigned appointments and patient information.
- Manage doctor profile and submit profile update requests.
- Create and save patient prescriptions.
- View appointment and patient details.

### 🛡️ Admin Module
- Secure Admin login with Multi-Factor Authentication (MFA).
- Admin dashboard.
- Manage patients and doctors.
- Create and manage doctor records.
- Review and assign appointments to appropriate doctors.
- Manage doctor profile update requests.
- Review doctor transfer requests and assign replacement doctors.
- Monitor hospital operations.

### 📅 Appointment Management
- Patients submit their health concerns and preferred appointment schedules.
- Admin reviews appointment requests.
- Admin selects the appropriate department and doctor.
- Admin can confirm or adjust the preferred appointment schedule.
- Doctors view appointments assigned to them.

### 💳 Payment Integration
- Razorpay payment gateway integration.
- Payment verification through the backend.
- Appointment payment management.

### 🔐 Security Features
- Role-based authentication and authorization.
- JWT-based authentication.
- Password hashing.
- Admin Multi-Factor Authentication.
- MFA recovery codes.
- Forgot password and OTP-based password reset.
- Environment-based configuration for sensitive credentials.

## 🛠️ Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js |
| Frontend tooling | Vite |
| Backend | Spring Boot |
| Programming language | Java 21 |
| Database | MySQL |
| API communication | REST APIs |
| Authentication | JWT |
| Payment gateway | Razorpay |
| Authentication integration | Google Login |
| Backend build tool | Maven |
| Development IDE | Visual Studio Code |

## 🏗️ Project Architecture

The project follows a frontend-backend architecture.

```text
                 MEDCARE
                    |
          React Frontend (Vite)
                    |
               REST APIs
                    |
          Spring Boot Backend
                    |
          Business Logic Layer
                    |
             MySQL Database
                    |
       Patient / Doctor / Admin
```

## 📂 Project Structure

```text
Hospital-Management-System/
│
├── backend/
│   └── hospital-backend/
│       ├── src/
│       │   ├── main/
│       │   │   ├── java/
│       │   │   │   └── com/hospital/managment/
│       │   │   │       ├── config/
│       │   │   │       ├── controller/
│       │   │   │       ├── dto/
│       │   │   │       ├── entity/
│       │   │   │       ├── repository/
│       │   │   │       └── service/
│       │   │   └── resources/
│       │   └── test/
│       └── pom.xml/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   └── App.jsx
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
├── package.json
└── package-lock.json
```

## ⚙️ Installation and Setup

### Prerequisites

Install the following software:

- Java JDK 21
- Node.js and npm
- MySQL Server
- Visual Studio Code
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/ratanraushan/Hospital-Management-System.git
```

### 2. Frontend Setup

```bash
cd Hospital-Management-System/frontend
npm install
npm run dev
```

Frontend development server:

```text
http://localhost:5173
```

### 3. Backend Setup

Open another terminal:

```bash
cd Hospital-Management-System/backend/hospital-backend
```

Run the Spring Boot application:

**Windows:**
```powershell
.\mvnw.cmd spring-boot:run
```

**Linux/macOS:**
```bash
./mvnw spring-boot:run
```

Backend development server:

```text
http://localhost:8080
```

### 4. Database Configuration

Create a MySQL database named:

```sql
CREATE DATABASE hospital_management;
```

Configure your database connection and required application environment variables before starting the backend.

Never commit actual database passwords, payment secrets, JWT secrets, email credentials or MFA encryption keys to GitHub.

## 🔒 Environment Configuration

Configure the required environment variables securely for your backend:

- `DB_USERNAME`
- `DB_PASSWORD`
- `RAZORPAY_KEY_SECRET`
- `MEDCARE_ADMIN_USERNAME`
- `MEDCARE_ADMIN_PASSWORD`
- `MEDCARE_JWT_SECRET`
- `MEDCARE_MAIL_USERNAME`
- `MEDCARE_MAIL_PASSWORD`
- `MEDCARE_MFA_ENCRYPTION_KEY`

Use the corresponding configuration names in `application.properties`. Obtain the correct values from the project owner; do not reuse production credentials in development.

## 🎯 Project Objectives

- Digitize hospital management operations.
- Simplify appointment booking and scheduling.
- Improve coordination between patients, doctors and administrators.
- Provide secure access to medical information.
- Reduce manual administrative work.
- Improve prescription and patient record management.

## 🚀 Future Enhancements

- AI-powered healthcare assistance.
- Automated appointment confirmation notifications.
- Advanced analytics and reporting.
- Video consultation.
- Enhanced hospital operational insights.

## 👨‍💻 Developer

**Ratan Raushan**

Computer Science and Engineering

**GitHub:** https://github.com/ratanraushan

**Project Repository:** https://github.com/ratanraushan/Hospital-Management-System

---

⭐ If you find this project interesting, feel free to explore the repository.

**MEDCARE – Smarter Healthcare Management Through Technology.**