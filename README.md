# Modern Order Management System

This project is a polished order dashboard built with HTML, CSS, JavaScript, and Firebase Firestore.

## Features

- Add new orders
- Edit existing orders
- Delete orders
- Search orders by customer or product
- Filter by order status
- Live dashboard statistics
- Responsive modern interface
- Real-time Firestore updates

## Files

- index.html: Main layout and UI structure.
- styles.css: Modern responsive styling for the dashboard.
- firebase.js: Firebase v12 modular SDK initialization and Firestore helpers.
- app.js: Application logic for rendering, filtering, editing, deleting, and syncing with Firestore.
- README.md: Project overview and setup instructions.

## Setup

1. Create a Firebase project at https://console.firebase.google.com/
2. Enable Firestore Database.
3. Replace the placeholder values in firebase.js with your Firebase config.
4. Serve the project locally:

```bash
python -m http.server 8000
```

5. Open http://localhost:8000/

## Firestore collection

The app writes to the orders collection in Firestore.

Expected fields:
- customerName
- productName
- quantity
- price
- status
- createdAt
