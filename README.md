# Software Lagbe - Software Solutions Platform
vercel : https://software-selling-platform.vercel.app/
A modern, full-stack web application for a software development company. Built with Flask backend and Firebase for real-time data management, featuring an admin dashboard for managing contacts and meeting requests.

## Features

- **Modern Landing Page** - Eye-catching hero section with 3D animations and gradient effects
- **Service Showcase** - Display of web development, mobile apps, cloud solutions, and AI integration services
- **Portfolio Section** - Featured projects gallery with visual previews
- **Meeting Scheduler** - Book meetings directly from the website with date/time selection
- **Contact Form** - Get in touch form for inquiries
- **Admin Dashboard** - Comprehensive admin panel to manage:
  - Contact messages
  - Meeting requests
  - Company settings
  - Admin account management
- **Real-time Database** - Firebase Firestore integration for instant data synchronization
- **Responsive Design** - Fully responsive across all devices
- **3D Animations** - Interactive 3D background canvas and animated elements

## Tech Stack

### Backend
- **Flask** - Python web framework
- **Firebase Admin SDK** - Backend database management
- **Python 3.x**

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Modern styling with gradients and animations
- **JavaScript (ES6+)** - Interactive features
- **Firebase SDK** - Client-side database operations

### Database
- **Firebase Firestore** - NoSQL cloud database
- **Firebase Authentication** - Admin login system

## Project Structure

```
software-lagbe/
├── app.py                          # Flask application
├── requirements.txt                # Python dependencies
├── firebase-credentials.json       # Firebase config (gitignored)
├── .gitignore                      # Git ignore rules
├── README.md                       # This file
├── static/
│   ├── css/
│   │   ├── style.css              # Main styles
│   │   └── admin.css              # Admin dashboard styles
│   └── js/
│       ├── main.js                # Main page scripts
│       ├── admin-dashboard.js     # Admin dashboard logic
│       ├── admin-login.js         # Admin login logic
│       ├── firebase-init.js       # Firebase initialization
│       ├── contact.js             # Contact page scripts
│       ├── services.js            # Services page scripts
│       └── about.js               # About page scripts
└── templates/
    ├── index.html                 # Home page
    ├── about.html                 # About page
    ├── services.html              # Services page
    ├── contact.html               # Contact page
    ├── admin_login.html           # Admin login page
    └── admin_dashboard.html       # Admin dashboard
```

## Installation

### Prerequisites
- Python 3.8+
- Node.js (optional, for frontend development)
- Firebase project account

### Setup Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd software-lagbe
   ```

2. **Create virtual environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Setup Firebase**
   - Create a Firebase project at [firebase.google.com](https://firebase.google.com)
   - Download your service account key JSON file
   - Save it as `firebase-credentials.json` in the project root
   - Enable Firestore Database and Authentication in Firebase Console

5. **Configure Firestore Rules**
   - Set up appropriate security rules in Firebase Console
   - Example rules are provided in `FIRESTORE_RULES.md`

6. **Run the application**
   ```bash
   python app.py
   ```
   - Application will be available at `http://localhost:5000`

## Usage

### Public Pages
- **Home** (`/`) - Landing page with hero section and services overview
- **About** (`/about`) - Company information and team details
- **Services** (`/services`) - Detailed service offerings
- **Contact** (`/contact`) - Contact form and information

### Admin Panel
- **Login** (`/admin`) - Admin authentication
- **Dashboard** (`/admin/dashboard`) - Manage contacts and meetings

### API Endpoints

#### Contact Form
- **POST** `/api/contact` - Submit contact form
  ```json
  {
    "name": "string",
    "email": "string",
    "phone": "string",
    "company": "string",
    "subject": "string",
    "message": "string"
  }
  ```

#### Schedule Meeting
- **POST** `/api/schedule-meeting` - Schedule a meeting
  ```json
  {
    "full_name": "string",
    "company": "string",
    "email": "string",
    "phone": "string",
    "meeting_date": "YYYY-MM-DD",
    "meeting_time": "HH:MM",
    "service_type": "string",
    "project_details": "string"
  }
  ```

#### Get Services
- **GET** `/api/services` - Retrieve all services

## Firebase Configuration

### Collections Structure

**contacts**
```
{
  name: string,
  email: string,
  phone: string,
  company: string,
  subject: string,
  message: string,
  status: "new" | "read" | "resolved",
  timestamp: timestamp
}
```

**meetings**
```
{
  full_name: string,
  company: string,
  email: string,
  phone: string,
  meeting_date: string,
  meeting_time: string,
  service_type: string,
  project_details: string,
  status: "pending" | "confirmed" | "completed" | "cancelled",
  timestamp: timestamp
}
```

**settings**
```
{
  company_name: string,
  address: string,
  phone: string,
  email: string
}
```

## Admin Features

### Dashboard Overview
- Total contacts count
- Total meetings count
- Pending meetings count
- This month's activity

### Contact Management
- View all contact messages
- Search and filter contacts
- Update contact status (new, read, resolved)
- Delete contacts
- View detailed contact information

### Meeting Management
- View all meeting requests
- Search and filter meetings
- Update meeting status (pending, confirmed, completed, cancelled)
- Delete meetings
- View detailed meeting information

### Settings
- Update company information
- Change admin password
- Manage company contact details

## Customization

### Colors
Edit CSS variables in `static/css/style.css`:
```css
:root {
    --primary: #6366f1;
    --secondary: #8b5cf6;
    --dark: #0f172a;
    --light: #f1f5f9;
    --accent: #ec4899;
}
```

### Company Information
Update in `templates/index.html` and `templates/admin_dashboard.html`:
- Company name: "Software Lagbe"
- Address: "Basundhora R/A"
- Phone: "01302228993"
- Email: "info@softwarelagbe.com"

## Security Considerations

- **Firebase Credentials**: Never commit `firebase-credentials.json` to version control
- **Admin Authentication**: Use strong passwords for admin accounts
- **Firestore Rules**: Implement proper security rules to restrict data access
- **HTTPS**: Deploy with HTTPS in production
- **Environment Variables**: Use `.env` file for sensitive configuration

## Deployment

### Heroku
1. Create `Procfile`:
   ```
   web: gunicorn app:app
   ```

2. Add `gunicorn` to `requirements.txt`

3. Deploy:
   ```bash
   heroku create
   heroku config:set FIREBASE_CREDENTIALS=$(cat firebase-credentials.json)
   git push heroku main
   ```

### Other Platforms
- Firebase Hosting (frontend only)
- Google Cloud Run
- AWS Elastic Beanstalk
- DigitalOcean App Platform

## Troubleshooting

### Firebase Connection Issues
- Verify `firebase-credentials.json` exists and is valid
- Check Firebase project credentials
- Ensure Firestore Database is enabled
- Review Firebase security rules

### Admin Login Issues
- Clear browser cache and cookies
- Verify admin credentials in Firebase Authentication
- Check browser console for errors

### Form Submission Issues
- Verify Firebase Firestore rules allow writes
- Check network tab in browser developer tools
- Ensure all required fields are filled

## Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## License

This project is proprietary and confidential.

## Support

For support, contact: [email] or [phone]

## Changelog

### Version 1.0.0
- Initial release
- Landing page with hero section
- Service showcase
- Portfolio section
- Meeting scheduler
- Contact form
- Admin dashboard
- Firebase integration
