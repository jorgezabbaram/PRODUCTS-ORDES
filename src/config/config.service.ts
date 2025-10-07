import { Injectable } from '@nestjs/common';

export interface DatabaseConfig {
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
}

export interface JwtConfig {
  secret: string;
  expiresIn: string;
}

export interface AppConfig {
  port: number;
  nodeEnv: string;
}

@Injectable()
export class ConfigService {
  private readonly databaseConfig: DatabaseConfig;
  private readonly jwtConfig: JwtConfig;
  private readonly appConfig: AppConfig;

  constructor() {
    this.databaseConfig = {
      host: process.env.MONGODB_HOST || 'localhost',
      port: parseInt(process.env.MONGODB_PORT || '27017', 10),
      username: process.env.MONGODB_USERNAME || 'testuser',
      password: process.env.MONGODB_PASSWORD || 'testpass',
      database: process.env.MONGODB_DATABASE || 'test_db',
    };

    this.jwtConfig = {
      secret: process.env.JWT_SECRET || 'your-secret-key-here',
      expiresIn: process.env.JWT_EXPIRES_IN || '24h',
    };

    this.appConfig = {
      port: parseInt(process.env.PORT || '3000', 10),
      nodeEnv: process.env.NODE_ENV || 'development',
    };
  }

  getDatabaseConfig(): DatabaseConfig {
    return this.databaseConfig;
  }

  getJwtConfig(): JwtConfig {
    return this.jwtConfig;
  }

  getAppConfig(): AppConfig {
    return this.appConfig;
  }

  getMongoUri(): string {
    const { host, port, username, password, database } = this.databaseConfig;
    return `mongodb://${username}:${password}@${host}:${port}/${database}`;
  }

  getTestDatabaseConfig(): DatabaseConfig {
    return {
      host: process.env.TEST_MONGODB_HOST || 'localhost',
      port: parseInt(process.env.TEST_MONGODB_PORT || '27017', 10),
      username: process.env.TEST_MONGODB_USERNAME || 'testuser',
      password: process.env.TEST_MONGODB_PASSWORD || 'testpass',
      database: process.env.TEST_MONGODB_DATABASE || 'test_db',
    };
  }

  getTestMongoUri(): string {
    const { host, port, username, password, database } = this.getTestDatabaseConfig();
    return `mongodb://${username}:${password}@${host}:${port}/${database}`;
  }

  isDevelopment(): boolean {
    return this.appConfig.nodeEnv === 'development';
  }

  isProduction(): boolean {
    return this.appConfig.nodeEnv === 'production';
  }

  isTest(): boolean {
    return this.appConfig.nodeEnv === 'test';
  }
}


