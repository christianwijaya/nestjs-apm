# NestJS APM Integration

A NestJS application with comprehensive **Elastic APM** monitoring and tracing capabilities.

## 🚀 Features

- **Full Elastic APM Integration** with automatic instrumentation
- **Custom Tracing** for controllers and services with detailed spans
- **Database Monitoring** with TypeORM/PostgreSQL auto-instrumentation
- **Error Tracking** with automatic exception capture
- **Performance Metrics** with request/response timing
- **Rich Metadata** with searchable labels and context

## 📋 Prerequisites

- Node.js 18+ 
- Yarn package manager
- PostgreSQL database
- Elastic APM Server running on `http://localhost:8200`

## 🛠️ Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd nestjs-apm

# Install dependencies
yarn install

# Build the project
yarn build
```

## ⚙️ Configuration

### Database Setup

Update the database configuration in `src/app.module.ts`:

```typescript
TypeOrmModule.forRoot({
  type: 'postgres',
  host: 'localhost',
  port: 5433,
  username: 'postgres', 
  password: 'postgres',
  database: 'postgres',
  entities: [User],
  synchronize: false,
  logging: true,
}),
```

### APM Configuration

The APM agent is configured in `src/apm.ts`:

```typescript
const agent = apm.start({
  serviceName: 'nestjs-apm',
  serverUrl: 'http://localhost:8200',
  environment: process.env.NODE_ENV || 'development',
  transactionSampleRate: 1.0,
  captureHeaders: true,
  captureBody: 'all',
});
```

For production, consider:
- Setting `transactionSampleRate` to `0.1` (10%)
- Adding `secretToken` or `apiKey` for authentication
- Using environment variables for configuration

## 🚀 Running the Application

```bash
# Development mode
yarn start:dev

# Production build and start
yarn build
yarn start:prod

# Debug mode
yarn start:debug
```

The application will be available at `http://localhost:3000`

## 🧪 Testing

```bash
# Unit tests
yarn test

# E2E tests
yarn test:e2e

# Test coverage
yarn test:cov

# Test APM integration
./test-apm-integration.sh
```

## 📊 API Endpoints

### Health Check
```
GET /                    # Returns "Hello World!"
```

### User Management
```
GET    /users            # Get all users
GET    /users/:id        # Get user by ID
GET    /users/email/:email # Get user by email
POST   /users            # Create new user
PUT    /users/:id        # Update user
DELETE /users/:id        # Soft delete user
DELETE /users/:id/hard   # Hard delete user
```

### Product Management
```
GET    /products         # Get all products
POST   /products         # Create new product
```

## 🔍 APM Monitoring

### Viewing Traces

1. Start your APM server on `http://localhost:8200`
2. Run the application: `yarn start:dev`
3. Generate some traffic: `./test-apm-integration.sh`
4. Check your APM dashboard for the `nestjs-apm` service

### Trace Structure

Each HTTP request generates a trace hierarchy:

```
HTTP Request Transaction
├── APMInterceptor (global request/response tracking)
├── Controller Method (e.g., UserController.findAll)
│   ├── Custom Span (e.g., users.findAll)
│   └── Service Method (e.g., UserService.findAll)
│       └── Database Query (auto-instrumented)
└── Labels: controller, operation, entity, etc.
```

### Available Labels for Filtering

- `service.name`: `nestjs-apm`
- `labels.controller`: `users`, `products`, `app`
- `labels.operation_type`: `database.query`, `database.insert`, `database.update`, `database.delete`
- `labels.entity_name`: `user`, `product`
- `labels.user_id`, `labels.user_email`: User context

### Example APM Queries

```
service.name: nestjs-apm AND labels.controller: users
labels.operation_type: database.query
labels.entity_name: user AND labels.operation_type: database.insert
```

## 🏗️ Architecture

### Project Structure

```
src/
├── apm.ts                    # APM agent configuration
├── app.controller.ts         # Health check endpoint
├── app.module.ts            # Main application module
├── app.service.ts           # Application service
├── main.ts                  # Application bootstrap
├── entities/
│   └── user.entity.ts       # User entity definition
├── interceptors/
│   └── observability.interceptor.ts # Global APM interceptor
├── users/
│   ├── user.controller.ts   # User CRUD endpoints
│   ├── user.service.ts      # User business logic
│   └── user.module.ts       # User module
├── utils/
│   └── apm.utils.ts         # APM utilities and decorators
└── example-new-controller.ts # Product controller example
```

### APM Integration Components

- **`src/apm.ts`** - APM agent initialization (must be imported first)
- **`src/utils/apm.utils.ts`** - Custom tracing utilities and `@TraceAPM` decorator
- **`src/interceptors/observability.interceptor.ts`** - Global HTTP request tracing
- **Controller decorators** - `@TraceAPM` for method-level tracing
- **Service tracing** - `APMUtils.withSpan()` for business logic tracing

## 🔧 Development

### Adding New Controllers

1. Create your controller with APM tracing:

```typescript
import { Controller, Get } from '@nestjs/common';
import { TraceAPM, APMUtils } from './utils/apm.utils';

@Controller('example')
export class ExampleController {
  @Get()
  @TraceAPM({ 
    spanName: 'ExampleController.findAll',
    labels: { operation: 'read', entity: 'example' } 
  })
  async findAll() {
    return APMUtils.withSpan(
      'example.findAll',
      () => {
        APMUtils.addLabels({
          operation_type: 'database.query',
          entity_name: 'example',
          controller: 'example',
        });
        
        // Your business logic here
        return Promise.resolve([]);
      },
      'db.query'
    );
  }
}
```

2. Register the controller in your module
3. All HTTP requests will be automatically traced

### Custom Tracing

Use `APMUtils` for manual instrumentation:

```typescript
// Create custom spans
const result = await APMUtils.withSpan(
  'custom-operation',
  async () => {
    // Your logic here
    return someResult;
  },
  'custom',
  { customLabel: 'value' }
);

// Add labels to current transaction
APMUtils.addLabels({ userId: '123', action: 'login' });

// Capture errors
try {
  // risky operation
} catch (error) {
  APMUtils.captureError(error, { context: 'user-login' });
}
```

## 🚀 Scripts

```bash
# Development
yarn start:dev            # Start in watch mode
yarn start:debug          # Start with debugging

# Building
yarn build                # Build for production
yarn start:prod          # Run production build

# Code Quality
yarn lint                 # Run ESLint
yarn lint --fix          # Fix ESLint issues
yarn format              # Run Prettier
yarn test                # Run unit tests
yarn test:e2e           # Run E2E tests

# APM Testing
./test-apm-integration.sh  # Test APM integration
```

## 📈 Monitoring Best Practices

### Production Settings

```typescript
// src/apm.ts
const agent = apm.start({
  serviceName: 'nestjs-apm',
  serverUrl: process.env.APM_SERVER_URL,
  secretToken: process.env.APM_SECRET_TOKEN,
  environment: process.env.NODE_ENV,
  transactionSampleRate: 0.1, // 10% sampling for production
  logLevel: 'error', // Suppress APM info/warn logs
  captureBody: 'errors', // Only capture bodies on errors
});
```

### Environment Variables

```bash
# .env
NODE_ENV=production
APM_SERVER_URL=https://your-apm-server.com
APM_SECRET_TOKEN=your-secret-token
DATABASE_URL=postgresql://user:pass@localhost:5432/db
PORT=3000
```

### Performance Tips

- Use sampling in production (`transactionSampleRate: 0.1`)
- Set appropriate log levels (`logLevel: 'warn'` or `'error'`)
- Capture request bodies only when needed
- Use labels efficiently for filtering in APM dashboard
- Monitor APM overhead with `apm.addMetadata()`

## 🛡️ Error Handling

The application includes comprehensive error handling:

- **Global Exception Filter** - Captures all unhandled exceptions
- **APM Error Tracking** - Automatic error capture with context
- **HTTP Error Responses** - Proper status codes and error messages
- **Database Error Handling** - TypeORM error management

## 🔐 Security Considerations

- **APM Authentication** - Use `secretToken` or `apiKey` in production
- **Data Privacy** - Configure `captureBody` appropriately
- **Environment Variables** - Keep sensitive config in env vars
- **CORS** - Configure CORS settings for your domains

## 📚 Additional Resources

- [NestJS Documentation](https://nestjs.com/)
- [Elastic APM Node.js Agent](https://www.elastic.co/guide/en/apm/agent/nodejs/current/index.html)
- [TypeORM Documentation](https://typeorm.io/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)

## 📝 License

This project is licensed under the [UNLICENSED](./package.json) license.

---

**🔍 Happy monitoring with Elastic APM!** 🚀
