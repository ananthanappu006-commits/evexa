# EVEXA

A production-ready full-stack web application designed for colleges and universities to streamline event management. It enables students to browse and register for events, receive unique QR codes for seamless check-in, and preview participation certificates. Event organizers can manage registrations, monitor attendance in real-time, export participant records, generate certificates automatically, and view comprehensive event analytics through a centralized admin dashboard.

## Live Demo

- Website: [EVEXA Live Site](https://ananthanappu006-commits.github.io/evexa)
- Repository: [EVEXA GitHub Repo](https://github.com/ananthanappu006-commits/evexa)
 

Team Members

- Ananthan.P
- Anaswara.A
- Akshitha.S.S


## Overview

EVEXA is built with a clear separation of frontend, backend, and database layers to support maintainability, scalability, and easier future development. The project can be expanded into a complete web application with client-side UI, server-side logic, and persistent data storage.

## Features

- Fully responsive frontend for mobile, tablet, and desktop.
- Clean, modern, and professional UI.
- Smooth and user-friendly navigation.
- Organized project structure for easy maintenance.
- Lightweight and fast-loading experience.
- Frontend, backend, and database ready architecture.
- Easy integration with APIs and dynamic data.
- Suitable for portfolio, landing page, or full-stack project use.
- Deployable through GitHub Pages for frontend hosting.

## Tech Stack

### Frontend
- HTML5
- CSS3
- JavaScript

### Backend
- Node.js
- Express.js

### Database
- MongoDB / MySQL / PostgreSQL
- Or any database supported by your backend setup

## Project Structure

```bash
evexa/
├── frontend/
├── backend/
├── database/
├── assets/
└── README.md
```

## Frontend

The frontend handles the user interface and all client-side interactions. It is responsible for layout, styling, navigation, and displaying data from the backend.

### Frontend Features
- Responsive page layout.
- Interactive UI components.
- Dynamic content rendering.
- Clean design and reusable sections.

## Backend

The backend manages application logic, APIs, and server-side operations. It connects the frontend to the database and handles request processing.

### Backend Features
- REST API endpoints.
- Data validation and processing.
- Server-side business logic.
- Secure connection with the database.
- Support for future authentication and authorization.

## Database

The database stores application data in a structured and persistent way. It ensures that user information, content, and application records can be saved and retrieved efficiently.

### Database Features
- Persistent data storage.
- Structured schema design.
- Efficient data retrieval and updates.
- Easy integration with backend APIs.

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Git
- Node.js
- A modern web browser
- A database system if backend storage is required

### Installation

1. Clone the repository:
```bash
git clone https://github.com/ananthanappu006-commits/evexa.git
```

2. Move into the project folder:
```bash
cd evexa
```

3. Install dependencies for frontend and backend:
```bash
npm install
```

4. Configure the backend environment variables:
```bash
DATABASE_URL=your_database_url
PORT=3000
```

5. Run the project locally:
```bash
npm run dev
```

## Deployment

The frontend can be deployed using GitHub Pages.

To deploy updates:

1. Push your changes to the repository.
2. Open the repository settings.
3. Go to **Pages**.
4. Select the correct branch and folder.
5. Save and wait for deployment to complete.

## Customization

You can customize the project by editing:

- `frontend/` for UI and client-side features.
- `backend/` for API routes and server logic.
- `database/` for schema and data setup.
- `assets/` for images, icons, and media.

## Contributing

Contributions are welcome.

1. Fork the repository.
2. Create a new branch.
3. Make your changes.
4. Commit and push the branch.
5. Open a pull request.
 

Use the following credentials to access the Admin Dashboard.

* Email: "anaswaraaanish25@gmail.com"
* Password: "Anaswara"

---

Key Features

1. Dual Role Dashboards: Separate authenticated dashboards for Students and Administrators. Students can browse events, register, track registrations, and preview certificates, while administrators can create events, manage participants, and monitor attendance.

2. Smart Event Registration: Students can register online with secure validation. The system prevents duplicate registrations and maintains participant records in a centralized database.

3. QR-Based Attendance Tracking: Every registered participant receives a unique QR code. Organizers can scan the QR code or manually mark attendance, enabling fast and accurate event check-in.

4. Participant Management: Administrators can search, filter, edit, and manage registrations, monitor attendance statistics, and export participant details as CSV files for reporting and documentation.

5. Automatic Certificate Generation: Participation certificate previews are generated dynamically using the student's name and event details after attendance verification, reducing manual certificate creation.

6. Interactive Analytics Dashboard: Provides insights into total events, registrations, attendance rates, participant statistics, and event performance through intuitive charts and reports.

7. Secure Authentication: Role-based authentication using JWT and encrypted passwords with Bcrypt ensures secure access to student and administrator functionalities.

8. Responsive User Experience: Optimized for desktop, tablet, and mobile devices, providing a seamless and intuitive interface across all screen sizes.
