# Bribank - Fullstack Banking Application

A comprehensive banking application built with Angular frontend and NestJS backend, featuring user enrolment, KYC verification, and banking operations management.

## ��️ Project Structure

```markdown:readme.md
<code_block_to_apply_changes_from>
```
fullstack/
├── backend/                 # NestJS Backend API
│   ├── src/
│   │   ├── auth/           # Authentication & Authorization
│   │   ├── user/           # User Management
│   │   ├── enrolment/      # User Enrolment & KYC
│   │   ├── device/         # Device Management
│   │   ├── email/          # Email Services
│   │   ├── file-upload/    # File Upload & Management
│   │   └── events/         # Event Handling
│   ├── dist/               # Compiled JavaScript
│   └── package.json
├── frontend/               # Angular Frontend Application
│   ├── src/
│   │   ├── app/
│   │   │   ├── pages/
│   │   │   │   └── bribank/
│   │   │   │       ├── user/        # User Management
│   │   │   │       └── enrolment/   # Enrolment Management
│   │   │   └── core/                # Core Services
│   │   ├── assets/                  # Static Assets
│   │   └── environments/            # Environment Configs
│   └── package.json
└── README.md
```

##  Features

### Backend (NestJS)
- **Authentication & Authorization**: JWT-based auth with role-based access control
- **User Management**: Complete user CRUD operations with verification
- **Enrolment System**: KYC verification with document upload support
- **File Management**: Cloudinary integration for file storage
- **Email Services**: Automated email notifications
- **Event System**: Event-driven architecture for notifications
- **Database**: TypeORM with MySQL support
- **API Documentation**: Swagger/OpenAPI integration

### Frontend (Angular)
- **Modern UI**: Material Design with Bootstrap components
- **User Management**: Comprehensive user administration interface
- **Enrolment Verification**: KYC document review and approval system
- **Responsive Design**: Mobile-first approach
- **Real-time Updates**: Event-driven UI updates
- **Form Validation**: Robust form handling with validation

## 🛠️ Technology Stack

### Backend
- **Framework**: NestJS 11.x
- **Language**: TypeScript 5.x
- **Database**: MySQL with TypeORM
- **Authentication**: JWT + Passport
- **File Storage**: Cloudinary
- **Email**: Nodemailer
- **Validation**: Class-validator
- **Documentation**: Swagger/OpenAPI

### Frontend
- **Framework**: Angular 16.x
- **UI Components**: Angular Material + Bootstrap 5
- **Styling**: SCSS
- **State Management**: RxJS
- **HTTP Client**: Angular HttpClient
- **Forms**: Reactive Forms
- **Notifications**: SweetAlert2 + ngx-toastr

## 📋 Prerequisites

- **Node.js**: 18.x or higher
- **npm**: 9.x or higher
- **MySQL**: 8.0 or higher
- **Angular CLI**: 16.x or higher
- **NestJS CLI**: 11.x or higher

##  Quick Start

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd fullstack
```

### 2. Backend Setup
```bash
cd backend

# Install dependencies
npm install

# Environment Configuration
cp .env.example .env
# Edit .env with your database and API keys

# Database Setup
# Create MySQL database and update connection details in .env

# Run Migrations (if using TypeORM migrations)
npm run migration:run

# Start Development Server
npm run start:dev
```

### 3. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Environment Configuration
# Update src/environments/environment.ts with backend API URL

# Start Development Server
npm start
```

### 4. Access the Application
- **Frontend**: http://localhost:4200
- **Backend API**: http://localhost:3000
- **API Documentation**: http://localhost:3000/api

## 🔧 Environment Variables

### Backend (.env)
```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=your_username
DB_PASSWORD=your_password
DB_DATABASE=bribank

# JWT
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=24h

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password

# Frontend URL
FRONTEND_URL=http://localhost:4200
```

### Frontend (environment.ts)
```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000',
  apiVersion: 'v1'
};
```

##  API Endpoints

### Authentication
- `POST /auth/login` - User login
- `POST /auth/register` - User registration
- `POST /auth/refresh` - Refresh JWT token

### Users
- `GET /users` - Get all users
- `GET /users/:id` - Get user by ID
- `PUT /users/:id` - Update user
- `DELETE /users/:id` - Delete user

### Enrolments
- `GET /enrolments` - Get all enrolments
- `POST /enrolments/batch-sync` - Sync enrolments with files
- `POST /enrolments/:id/verify` - Verify enrolment (approve/reject)

### Files
- `POST /files/upload` - Upload verification documents
- `GET /files/user/:userId` - Get user verification files

## 🧪 Testing

### Backend Testing
```bash
cd backend

# Unit Tests
npm run test

# E2E Tests
npm run test:e2e

# Test Coverage
npm run test:cov
```

### Frontend Testing
```bash
cd frontend

# Unit Tests
npm test

# E2E Tests
npm run e2e
```

## 🏗️ Build & Deployment

### Backend Production Build
```bash
cd backend

# Build the application
npm run build

# Start production server
npm run start:prod
```

### Frontend Production Build
```bash
cd frontend

# Build for production
npm run build-prod

# The built files will be in dist/ folder
# Deploy to your web server (nginx, Apache, etc.)
```

### Docker Deployment (Optional)
```dockerfile
# Backend Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "start:prod"]
```

## 📁 Key Features Implementation

### KYC Verification System
- Document upload (selfie, ID front/back, signed contract)
- Admin review interface with image preview
- Approval/rejection workflow with reason tracking
- Automated email notifications
- Audit trail for all verification actions

### User Management
- Role-based access control (Admin, Operator, User)
- User activation/deactivation
- Phone and email verification
- Profile management with file uploads

### File Management
- Secure file upload with validation
- Cloudinary integration for cloud storage
- File purpose categorization
- Automatic file cleanup on rejection

## 🔒 Security Features

- JWT-based authentication
- Role-based access control
- Input validation and sanitization
- Rate limiting
- CORS configuration
- Secure file upload validation

## 📱 Responsive Design

- Mobile-first approach
- Bootstrap 5 grid system
- Angular Material components
- Touch-friendly interfaces
- Progressive Web App features

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the API documentation at `/api` endpoint

##  Version History

- **v0.0.1** - Initial development version
- User management system
- Enrolment verification workflow
- File upload and management
- Email notification system

---

**Built with ❤️ using Angular & NestJS**
```

This README.md provides:

1. **Clear Project Overview** - Explains what the application does
2. **Technology Stack** - Lists all major technologies used
3. **Setup Instructions** - Step-by-step setup for both frontend and backend
4. **Environment Configuration** - Sample environment variables
5. **API Documentation** - Key endpoints overview
6. **Testing & Deployment** - Instructions for testing and production deployment
7. **Feature Highlights** - Key features like KYC verification system
8. **Security & Design** - Security features and responsive design notes
9. **Contributing Guidelines** - How others can contribute
10. **Professional Structure** - Well-organized with clear sections

The README is comprehensive enough for developers to understand and work with the project, while maintaining a professional appearance for stakeholders and potential contributors.