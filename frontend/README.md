# College Inventory Management System - Frontend

This is the frontend repository for the College Inventory Management System, a web application designed to manage laboratory equipment, handle procurement requests, and monitor maintenance across different departments.

## New Homepage Setup

The application now features a modern homepage with:
- Split-screen design (college info + login form)
- Responsive layout for all devices
- College branding section
- Streamlined login experience

### Adding Your College Logo

To customize the homepage with your college logo:

1. Prepare your logo image (preferably a PNG with transparent background)
2. Name the file `pict_logo.png`
3. Place it in the `public/img/` directory

If no logo is provided, a placeholder will be shown automatically.

## Running the Application

```bash
# Install dependencies
npm install

# Start development server
npm start
```

## Features

- **HOD Dashboard**: Department-wide inventory management and request approvals
- **Lab Incharge Dashboard**: Lab equipment management and maintenance requests
- **Lab Assistant Dashboard**: Day-to-day equipment tracking and issue reporting

## Technologies Used

- React
- React Router
- Tailwind CSS
- Axios for API requests
- Lucide icons
