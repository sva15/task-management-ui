# Task Management UI

A modern Angular frontend application for task management with comprehensive DevSecOps pipeline integration. This application provides a clean, responsive interface for managing tasks with full CRUD operations, filtering, and statistics.

## 🚀 Features

- **Task Management**: Create, read, update, and delete tasks
- **Priority System**: High, medium, and low priority levels
- **Status Tracking**: Mark tasks as completed or pending
- **Advanced Filtering**: Filter tasks by status and priority
- **Statistics Dashboard**: View comprehensive task analytics
- **Responsive Design**: Mobile-first approach with Material Design
- **Real-time Updates**: Reactive UI with RxJS observables
- **Type Safety**: Full TypeScript implementation
- **Comprehensive Testing**: Unit tests with high coverage
- **DevSecOps Ready**: Complete CI/CD pipeline with security scanning

## 🛠 Technology Stack

- **Framework**: Angular 17 (Standalone Components)
- **UI Library**: Angular Material
- **Styling**: SCSS with Material Design theming
- **HTTP Client**: Angular HttpClient with RxJS
- **Testing**: Jasmine + Karma with coverage reporting
- **Code Quality**: ESLint + Prettier
- **Build Tool**: Angular CLI
- **Container**: Docker with Nginx
- **CI/CD**: GitHub Actions with DevSecOps pipeline

## 📋 Prerequisites

- Node.js 18 or higher
- npm 9 or higher
- Angular CLI 17 or higher
- Docker (for containerization)

## 🚀 Quick Start

### Installation

1. **Clone or navigate to the project directory**:
   ```bash
   cd C:\Users\svara\Downloads\Terraform_In_3_days\Frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm start
   ```

4. **Open your browser** and navigate to `http://localhost:4200`

### API Integration

The application is configured to connect to the Task Management API at `http://localhost:8000`. Make sure the Python API is running before starting the Angular application.

To start the Python API:
```bash
cd ../Task-mgm-flask
python -m venv venv
venv\Scripts\activate  # Windows
source venv/bin/activate  # Linux/Mac
pip install -r requirements.txt
uvicorn src.main:app --reload
```

## 📱 Application Structure

```
src/
├── app/
│   ├── components/           # Feature components
│   │   ├── task-list/       # Task listing and management
│   │   ├── task-form/       # Task creation and editing
│   │   └── task-stats/      # Statistics dashboard
│   ├── models/              # TypeScript interfaces
│   │   └── task.model.ts    # Task-related types
│   ├── services/            # Business logic services
│   │   └── task.service.ts  # API communication
│   ├── app.component.ts     # Root component
│   └── app.routes.ts        # Routing configuration
├── styles.scss              # Global styles
├── index.html              # Application entry point
└── main.ts                 # Bootstrap configuration
```

## 🎯 Available Scripts

### Development
```bash
npm start                    # Start development server
npm run build               # Build for production
npm run build:prod          # Build with production optimizations
npm run watch               # Build and watch for changes
```

### Testing
```bash
npm test                    # Run unit tests
npm run test:watch          # Run tests in watch mode
npm run test:coverage       # Run tests with coverage report
```

### Code Quality
```bash
npm run lint                # Run ESLint
npm run lint:fix            # Fix ESLint issues automatically
npm run format              # Format code with Prettier
npm run format:check        # Check code formatting
```

### Security & Compliance
```bash
npm audit                   # Check for vulnerabilities
npm run audit:licenses      # Check license compliance
```

## 🧪 Testing

The application includes comprehensive unit tests with high coverage requirements:

- **Components**: Full component testing with DOM interaction
- **Services**: HTTP service testing with mocked backends
- **Models**: Type safety and interface validation
- **Coverage Threshold**: 80% statements, 70% branches, 80% functions, 80% lines

Run tests with coverage:
```bash
npm run test:coverage
```

View coverage report in `coverage/task-management-ui/index.html`

## 🔒 Security Features

### DevSecOps Pipeline
- **Dependency Scanning**: npm audit for known vulnerabilities
- **SAST**: Static Application Security Testing with Semgrep
- **Secret Scanning**: Gitleaks for credential detection
- **Container Scanning**: Trivy for Docker image vulnerabilities
- **License Compliance**: Automated license checking

### Application Security
- **Content Security Policy**: Configured in nginx
- **Security Headers**: X-Frame-Options, X-Content-Type-Options, etc.
- **Input Validation**: Form validation and sanitization
- **HTTP Security**: Secure API communication

## 🐳 Docker Deployment

### Build Docker Image
```bash
docker build -t task-management-ui:latest .
```

### Run Container
```bash
docker run -p 8080:8080 task-management-ui:latest
```

### Docker Compose (with API)
```yaml
version: '3.8'
services:
  frontend:
    build: .
    ports:
      - "8080:8080"
    depends_on:
      - api
  
  api:
    build: ../Task-mgm-flask
    ports:
      - "8000:8000"
```

## 🔄 CI/CD Pipeline

The project includes a comprehensive GitHub Actions workflow:

### Triggers
- **Feature Branches**: Run validation only (no deployment)
- **Pull Requests**: Full validation pipeline with PR comments
- **Main Branch**: Complete pipeline with SonarQube analysis

### Pipeline Stages
1. **Setup**: Node.js environment and dependency installation
2. **Code Quality**: ESLint and Prettier checks
3. **Testing**: Unit tests with coverage reporting
4. **Build**: Production build validation
5. **Security**: Multi-layer security scanning
6. **Container**: Docker build and vulnerability scanning
7. **Analysis**: SonarQube code quality analysis (main branch)

### Security Scans
- **npm audit**: Dependency vulnerability scanning
- **Semgrep**: Static Application Security Testing (SAST)
- **Gitleaks**: Secret and credential scanning
- **Trivy**: Container image vulnerability scanning
- **License Check**: Open source license compliance

## 🌐 API Integration

### Endpoints Used
- `GET /tasks` - Fetch tasks with optional filtering
- `GET /tasks/{id}` - Fetch specific task
- `POST /tasks` - Create new task
- `PUT /tasks/{id}` - Update existing task
- `DELETE /tasks/{id}` - Delete task
- `GET /tasks/stats/summary` - Get task statistics
- `GET /health` - API health check

### Error Handling
- **Network Errors**: Automatic retry with exponential backoff
- **HTTP Errors**: User-friendly error messages
- **Validation Errors**: Form-level error display
- **Loading States**: Spinner and skeleton loading

## 📊 Performance

### Optimization Features
- **Lazy Loading**: Route-based code splitting
- **OnPush Strategy**: Optimized change detection
- **TrackBy Functions**: Efficient list rendering
- **Bundle Analysis**: Webpack bundle optimization
- **Caching**: HTTP response caching and static asset caching

### Bundle Size Limits
- **Initial Bundle**: Maximum 1MB
- **Component Styles**: Maximum 4KB per component

## 🎨 UI/UX Features

### Design System
- **Material Design**: Consistent Google Material Design
- **Responsive Layout**: Mobile-first responsive design
- **Dark/Light Theme**: Automatic theme support
- **Accessibility**: WCAG 2.1 AA compliance
- **Animations**: Smooth transitions and micro-interactions

### User Experience
- **Progressive Enhancement**: Works without JavaScript
- **Offline Support**: Service worker for offline functionality
- **Fast Loading**: Optimized bundle sizes and lazy loading
- **Error Recovery**: Graceful error handling and recovery

## 🔧 Configuration

### Environment Configuration
```typescript
// src/environments/environment.ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8000'
};
```

### Build Configuration
- **Development**: Source maps, verbose logging
- **Production**: Minification, tree shaking, AOT compilation
- **Testing**: Coverage reporting, headless browser

## 🤝 Development Workflow

### Branch Strategy
- **main**: Production-ready code
- **develop**: Integration branch
- **feature/***: Feature development branches

### Code Standards
- **TypeScript**: Strict mode enabled
- **ESLint**: Airbnb configuration with Angular rules
- **Prettier**: Consistent code formatting
- **Conventional Commits**: Standardized commit messages

### Pull Request Process
1. Create feature branch from develop
2. Implement changes with tests
3. Run local validation: `npm run lint && npm test`
4. Create pull request with description
5. Automated pipeline validation
6. Code review and approval
7. Merge to develop/main

## 📈 Monitoring & Analytics

### Application Monitoring
- **Error Tracking**: Global error handler
- **Performance Metrics**: Core Web Vitals tracking
- **User Analytics**: Usage pattern analysis
- **Health Checks**: Application and API health monitoring

### DevOps Monitoring
- **Pipeline Status**: GitHub Actions status monitoring
- **Security Alerts**: Automated vulnerability notifications
- **Dependency Updates**: Automated dependency management
- **Quality Gates**: SonarQube quality gate enforcement

## 🆘 Troubleshooting

### Common Issues

**Port Already in Use**
```bash
# Kill process on port 4200
npx kill-port 4200
```

**Node Modules Issues**
```bash
# Clean install
rm -rf node_modules package-lock.json
npm install
```

**Build Errors**
```bash
# Clear Angular cache
ng cache clean
```

**API Connection Issues**
- Verify Python API is running on port 8000
- Check CORS configuration in API
- Verify network connectivity

### Debug Mode
```bash
# Run with debug logging
ng serve --verbose
```

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📞 Support

For support and questions:
- Create an issue in the GitHub repository
- Check the troubleshooting section above
- Review the API documentation in the Task-mgm-flask project

---

## 🎯 Repository Naming Recommendations

For production deployment, consider these repository names:

**Frontend Repository:**
- `task-management-ui`
- `taskflow-web`
- `simple-task-web`

**Backend Repository:**
- `task-management-api`
- `taskflow-api`
- `simple-task-api`

This naming convention provides clear separation between frontend and backend services while maintaining consistency across your DevSecOps pipeline.
