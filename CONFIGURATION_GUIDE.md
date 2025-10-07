# Configuration Module Documentation

## Overview

This project now includes a comprehensive configuration module that manages environment variables and provides centralized configuration management for MongoDB, JWT, and application settings.

## Configuration Structure

### Files Created

1. **`src/config/config.service.ts`** - Main configuration service
2. **`src/config/config.module.ts`** - NestJS configuration module
3. **`src/config/environment.ts`** - Environment variable definitions and utilities
4. **`src/config/index.ts`** - Module exports

### Configuration Categories

#### 1. MongoDB Configuration
```typescript
interface DatabaseConfig {
  host: string;        // MONGODB_HOST
  port: number;        // MONGODB_PORT
  username: string;    // MONGODB_USERNAME
  password: string;    // MONGODB_PASSWORD
  database: string;    // MONGODB_DATABASE
}
```

#### 2. JWT Configuration
```typescript
interface JwtConfig {
  secret: string;       // JWT_SECRET
  expiresIn: string;    // JWT_EXPIRES_IN
}
```

#### 3. Application Configuration
```typescript
interface AppConfig {
  port: number;        // PORT
  nodeEnv: string;     // NODE_ENV
}
```

#### 4. Test Configuration
```typescript
// Separate test configuration for integration tests
TEST_MONGODB_HOST
TEST_MONGODB_PORT
TEST_MONGODB_USERNAME
TEST_MONGODB_PASSWORD
TEST_MONGODB_DATABASE
```

## Environment Variables

### Default Values

| Variable | Default Value | Description |
|----------|---------------|-------------|
| `MONGODB_HOST` | `localhost` | MongoDB server host |
| `MONGODB_PORT` | `27017` | MongoDB server port |
| `MONGODB_USERNAME` | `testuser` | MongoDB username |
| `MONGODB_PASSWORD` | `testpass` | MongoDB password |
| `MONGODB_DATABASE` | `test_db` | MongoDB database name |
| `JWT_SECRET` | `your-secret-key-here` | JWT signing secret |
| `JWT_EXPIRES_IN` | `24h` | JWT token expiration |
| `PORT` | `3000` | Application port |
| `NODE_ENV` | `development` | Environment mode |

### Test-Specific Variables

| Variable | Default Value | Description |
|----------|---------------|-------------|
| `TEST_MONGODB_HOST` | `localhost` | Test MongoDB host |
| `TEST_MONGODB_PORT` | `27017` | Test MongoDB port |
| `TEST_MONGODB_USERNAME` | `testuser` | Test MongoDB username |
| `TEST_MONGODB_PASSWORD` | `testpass` | Test MongoDB password |
| `TEST_MONGODB_DATABASE` | `test_db` | Test MongoDB database |

## Usage

### In Application Code

```typescript
import { ConfigService } from './config/config.service';

@Injectable()
export class SomeService {
  constructor(private configService: ConfigService) {}

  someMethod() {
    const dbConfig = this.configService.getDatabaseConfig();
    const jwtConfig = this.configService.getJwtConfig();
    const mongoUri = this.configService.getMongoUri();
    
    // Use configuration values
  }
}
```

### In Modules

```typescript
// JWT Module with configuration
JwtModule.registerAsync({
  useFactory: (configService: ConfigService) => ({
    secret: configService.getJwtConfig().secret,
    signOptions: { expiresIn: configService.getJwtConfig().expiresIn },
  }),
  inject: [ConfigService],
}),

// MongoDB Module with configuration
MongooseModule.forRoot(getMongoUri()),
```

### In Tests

```typescript
import { environment } from '../src/config/environment';

// Use test configuration
const testUri = getTestMongoUri();
console.log(`Test MongoDB URI: ${testUri}`);
```

## Integration with Testcontainers

### Database Setup

The test database setup uses Testcontainers without authentication for simplicity:

```typescript
// Create container without authentication (simpler for testing)
mongoContainer = await new MongoDBContainer('mongo:7.0')
  .withExposedPorts(27017)
  .withLogConsumer((stream) => {
    stream.on('data', (line) => {
      console.log(`[MongoDB Container] ${line.toString().trim()}`);
    });
  })
  .start();
```

**Note**: Test containers run without authentication to avoid replica set configuration issues. Production MongoDB should still use authentication.

### Configuration Logging

Tests now display configuration information:

```
🔧 Test configuration loaded:
   - JWT Secret: your-secret-key-here
   - JWT Expires In: 24h
   - Test MongoDB Database: test_db
```

## Environment Setup

### Option 1: Environment Variables

Set environment variables before running:

```bash
export MONGODB_HOST=your-mongodb-host
export MONGODB_PORT=27017
export MONGODB_USERNAME=your-username
export MONGODB_PASSWORD=your-password
export MONGODB_DATABASE=your-database
export JWT_SECRET=your-super-secret-key
export JWT_EXPIRES_IN=24h
export PORT=3000
export NODE_ENV=production

# Test-specific variables
export TEST_MONGODB_USERNAME=test-user
export TEST_MONGODB_PASSWORD=test-pass
export TEST_MONGODB_DATABASE=test_db

npm run start
```

### Option 2: .env File (if supported)

Create a `.env` file in the project root:

```env
MONGODB_HOST=localhost
MONGODB_PORT=27017
MONGODB_USERNAME=testuser
MONGODB_PASSWORD=testpass
MONGODB_DATABASE=test_db

JWT_SECRET=your-secret-key-here
JWT_EXPIRES_IN=24h

PORT=3000
NODE_ENV=development

TEST_MONGODB_HOST=localhost
TEST_MONGODB_PORT=27017
TEST_MONGODB_USERNAME=testuser
TEST_MONGODB_PASSWORD=testpass
TEST_MONGODB_DATABASE=test_db
```

## Testing Configuration

### Test Script

Run the configuration test script:

```bash
node test-config.js
```

This will display all configuration values and generated URIs.

### Integration Tests

Integration tests now:

1. **Load Configuration**: Display configuration values at startup
2. **Use Test Settings**: Separate test MongoDB configuration
3. **Show Environment**: Log which environment variables are being used
4. **Validate Setup**: Ensure configuration is properly loaded

### Test Output Example

```
🚀 Starting integration test suite...
📦 Setting up MongoDB container for integration tests...
🐳 Starting MongoDB container...
[MongoDB Container] MongoDB starting : pid=1 port=27017 dbpath=/data/db
[MongoDB Container] waiting for connections on port 27017
✅ MongoDB container started successfully
🔗 Container ID: abc123...
🌐 Host: localhost
🔌 Port: 32768
📡 Connection URI: mongodb://localhost:32768/test?directConnection=true
🔧 Using test configuration:
   - Database: test_db
   - Authentication: Disabled (test container)
🔌 Testing database connection...
✅ Database connection established
⏱️ Container setup completed in 2500ms
🎯 Ready to run integration tests

🔧 Test configuration loaded:
   - JWT Secret: your-secret-key-here
   - JWT Expires In: 24h
   - Test MongoDB Database: test_db
```

## Benefits

### 1. **Centralized Configuration**
- Single source of truth for all configuration
- Type-safe configuration interfaces
- Easy to maintain and update

### 2. **Environment Flexibility**
- Easy switching between environments
- Override defaults with environment variables
- Separate test configuration

### 3. **Security**
- Sensitive values not hardcoded
- Environment-specific secrets
- Test isolation

### 4. **Maintainability**
- Clear configuration structure
- Easy to add new configuration options
- Consistent across modules

### 5. **Testing**
- Test-specific configuration
- Easy to mock and override
- Clear test environment setup

## Best Practices

1. **Never commit sensitive values** to version control
2. **Use environment variables** for production secrets
3. **Provide sensible defaults** for development
4. **Separate test configuration** from production
5. **Document all configuration options**
6. **Validate configuration** at startup
7. **Use type-safe interfaces** for configuration

## Future Enhancements

1. **Configuration Validation**: Add validation schemas
2. **Configuration Hot Reload**: Reload configuration without restart
3. **Configuration Encryption**: Encrypt sensitive values
4. **Configuration UI**: Web interface for configuration management
5. **Configuration Backup**: Backup and restore configuration
6. **Configuration Monitoring**: Monitor configuration changes
7. **Configuration Templates**: Predefined configuration templates

