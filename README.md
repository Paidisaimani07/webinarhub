# 🎓 Educational Webinars & Workshops Platform

A comprehensive full-stack web application for hosting and managing educational webinars and workshops with live streaming, video recordings, and resource management.

## 🌟 Features

### 🎯 Core Features
- **User Management**: Registration, authentication, and role-based access (Admin/User)
- **Webinar Management**: Create, schedule, and manage webinars with live streaming capabilities
- **Registration System**: Users can register for webinars with automatic email notifications
- **Video Streaming**: Live and recorded webinar playback with custom video player
- **Resource Management**: Upload and manage webinar resources (PDFs, videos, documents)
- **Calendar Integration**: Admin calendar for scheduling and managing events
- **Email Notifications**: Automated registration confirmations and reminders

### 🎨 Frontend Features
- **Colorful UI**: Modern, vibrant design with gradient backgrounds
- **Smooth Animations**: Framer Motion animations throughout the application
- **Responsive Design**: Fully responsive layout for all device sizes
- **Interactive Components**: Hover effects, transitions, and micro-interactions
- **Video Player**: Custom video player with playback controls and progress tracking

### 🔧 Backend Features
- **Spring Boot**: Robust Java backend with minimal architecture
- **JWT Authentication**: Secure token-based authentication
- **Supabase Integration**: PostgreSQL database and cloud storage
- **Email Service**: Automated email notifications using Spring Mail
- **File Upload**: Secure file upload to Supabase Storage
- **RESTful APIs**: Clean, well-structured API endpoints

## 🏗️ Architecture

### Backend (Spring Boot)
```
src/main/java/com/webinar/
├── entity/          # JPA Entities
├── dto/             # Data Transfer Objects
├── repository/      # JPA Repositories
├── service/         # Business Logic
├── controller/      # REST Controllers
├── security/        # JWT Security
├── config/          # Configuration
└── WebinarPlatformApplication.java
```

### Frontend (React)
```
src/
├── components/      # Reusable UI Components
├── pages/           # Page Components
├── context/         # React Context
├── services/        # API Services
├── hooks/           # Custom Hooks
└── App.js           # Main App Component
```

## 🚀 Tech Stack

### Backend
- **Java 17** - Programming Language
- **Spring Boot 3.2.0** - Framework
- **Spring Security** - Authentication & Authorization
- **Spring Data JPA** - Database Access
- **PostgreSQL** - Database (via Supabase)
- **JWT** - Token-based Authentication
- **Spring Mail** - Email Service
- **OkHttp** - HTTP Client for Supabase

### Frontend
- **React 18** - UI Library
- **React Router 6** - Routing
- **Tailwind CSS** - Styling
- **Framer Motion** - Animations
- **React Player** - Video Player
- **React Calendar** - Calendar Component
- **Axios** - HTTP Client
- **Lucide React** - Icons

### Infrastructure
- **Supabase** - Database & Storage
- **Gmail SMTP** - Email Service

## 📋 Prerequisites

- Java 17 or higher
- Node.js 16 or higher
- Maven 3.6 or higher
- Supabase Account
- Gmail Account (for email)

## 🛠️ Setup Instructions

### 1. Database Setup (Supabase)

1. Create a new Supabase project
2. Run the following SQL in the Supabase SQL Editor:

```sql
-- Create Tables
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'USER',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP,
    enabled BOOLEAN DEFAULT TRUE
);

CREATE TABLE webinars (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    instructor_name VARCHAR(255) NOT NULL,
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP,
    status VARCHAR(20) DEFAULT 'UPCOMING',
    video_url TEXT,
    thumbnail_url TEXT,
    max_participants INTEGER DEFAULT 100,
    current_participants INTEGER DEFAULT 0,
    is_paid BOOLEAN DEFAULT FALSE,
    price DECIMAL(10, 2)
);

CREATE TABLE registrations (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(id),
    webinar_id BIGINT REFERENCES webinars(id),
    registered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(20) DEFAULT 'REGISTERED',
    attended_at TIMESTAMP,
    email_sent BOOLEAN DEFAULT FALSE
);

CREATE TABLE resources (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    file_url TEXT NOT NULL,
    file_type VARCHAR(100),
    file_size BIGINT,
    original_file_name VARCHAR(255),
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP,
    type VARCHAR(20) DEFAULT 'DOCUMENT',
    is_public BOOLEAN DEFAULT TRUE,
    webinar_id BIGINT REFERENCES webinars(id)
);

-- Create Indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_webinars_start_time ON webinars(start_time);
CREATE INDEX idx_webinars_status ON webinars(status);
CREATE INDEX idx_registrations_user_id ON registrations(user_id);
CREATE INDEX idx_registrations_webinar_id ON registrations(webinar_id);
CREATE INDEX idx_resources_webinar_id ON resources(webinar_id);
```

3. Enable email authentication in Supabase
4. Create a storage bucket for webinar resources

### 2. Backend Setup

1. Navigate to the backend directory:
```bash
cd webinar-platform
```

2. Update `src/main/resources/application.properties`:

```properties
# Database Configuration (Supabase PostgreSQL)
spring.datasource.url=jdbc:postgresql://[SUPABASE-PROJECT-URL]:5432/postgres
spring.datasource.username=postgres
spring.datasource.password=[SUPABASE-DATABASE-PASSWORD]
spring.datasource.driver-class-name=org.postgresql.Driver

# JWT Configuration
jwt.secret=your-secret-key-here
jwt.expiration=86400000

# Email Configuration
spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=your-email@gmail.com
spring.mail.password=your-app-password
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true

# Supabase Configuration
supabase.url=https://[SUPABASE-PROJECT-URL].supabase.co
supabase.key=[SUPABASE-ANON-KEY]
supabase.storage.url=https://[SUPABASE-PROJECT-URL].supabase.co/storage/v1

# CORS Configuration
spring.web.cors.allowed-origins=http://localhost:3000
```

3. Build and run the backend:
```bash
mvn clean install
mvn spring-boot:run
```

The backend will start on `http://localhost:8080`

### 3. Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the frontend root:
```env
REACT_APP_API_URL=http://localhost:8080/api
```

4. Start the frontend:
```bash
npm start
```

The frontend will start on `http://localhost:3000`

## 📱 Usage Guide

### For Users
1. **Registration**: Create an account with email and password
2. **Browse Webinars**: View upcoming and past webinars
3. **Register**: Sign up for webinars of interest
4. **Attend**: Join live sessions or watch recordings
5. **Download**: Access webinar resources

### For Admins
1. **Login**: Use admin credentials (role: ADMIN)
2. **Create Webinars**: Schedule new webinars with details
3. **Manage**: Edit, delete, and manage existing webinars
4. **Calendar**: View and manage webinar schedule
5. **Users**: Manage user roles and permissions
6. **Email**: Send reminders and notifications

## 🔐 Authentication

The application uses JWT (JSON Web Tokens) for authentication:

- **Login**: Users receive a JWT token upon successful login
- **Authorization**: Token is sent with each API request
- **Role-based Access**: Admin and User roles with different permissions
- **Token Expiration**: Tokens expire after 24 hours

## 📧 Email Configuration

To enable email notifications:

1. Enable 2-factor authentication on your Gmail account
2. Generate an App Password:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate a new app password for the application
3. Use the app password in `application.properties`

## 🎨 Customization

### Colors and Themes
The application uses Tailwind CSS with custom color schemes:

- **Primary**: Blue gradient
- **Secondary**: Purple gradient  
- **Accent**: Orange gradient
- **Success**: Green
- **Danger**: Red

Update `tailwind.config.js` to customize colors and animations.

### Animations
Framer Motion is used for animations throughout the application. Key animations include:

- Page transitions
- Hover effects
- Card animations
- Modal transitions
- Loading states

## 🚀 Deployment

### Backend (Heroku/Render)
1. Build the JAR file: `mvn clean package`
2. Deploy to your preferred platform
3. Configure environment variables
4. Update database connection settings

### Frontend (Netlify/Vercel)
1. Build the app: `npm run build`
2. Deploy the `build` folder
3. Configure environment variables
4. Set up custom domain if needed

## 🧪 Testing

### Backend Tests
```bash
mvn test
```

### Frontend Tests
```bash
npm test
```

## 📊 Monitoring

The application includes:
- **Error Handling**: Comprehensive error handling with user-friendly messages
- **Logging**: Structured logging for debugging
- **Performance**: Optimized queries and caching
- **Security**: Input validation and SQL injection prevention

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For issues and questions:
1. Check the documentation
2. Review existing issues
3. Create a new issue with detailed information

## 🎯 Future Enhancements

- **Real-time Chat**: During live webinars
- **Payment Integration**: Stripe/PayPal for paid webinars
- **Certificates**: Automatic certificate generation
- **Analytics**: Detailed usage analytics
- **Mobile App**: React Native mobile application
- **Recording**: Built-in webinar recording
- **Whiteboard**: Interactive whiteboard for instructors
- **Breakout Rooms**: Small group discussions

## 📝 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Webinar Endpoints
- `GET /api/webinars` - Get all webinars
- `POST /api/webinars` - Create webinar (Admin)
- `GET /api/webinars/{id}` - Get webinar details
- `PUT /api/webinars/{id}` - Update webinar (Admin)
- `DELETE /api/webinars/{id}` - Delete webinar (Admin)

### Registration Endpoints
- `POST /api/webinars/{id}/register` - Register for webinar
- `DELETE /api/webinars/{id}/register` - Cancel registration
- `GET /api/registrations/my` - Get user registrations

### Resource Endpoints
- `GET /api/webinars/{id}/resources` - Get webinar resources
- `POST /api/webinars/{id}/resources` - Upload resource (Admin)
- `GET /api/resources/{id}/download` - Download resource

---

**Built with ❤️ for educators and learners worldwide**
