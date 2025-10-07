export const environment = {
  MONGODB_HOST: process.env.MONGODB_HOST || 'localhost',
  MONGODB_PORT: parseInt(process.env.MONGODB_PORT || '27017', 10),
  MONGODB_USERNAME: process.env.MONGODB_USERNAME || 'testuser',
  MONGODB_PASSWORD: process.env.MONGODB_PASSWORD || 'testpass',
  MONGODB_DATABASE: process.env.MONGODB_DATABASE || 'test_db',

  JWT_SECRET: process.env.JWT_SECRET || 'your-secret-key-here',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '24h',

  PORT: parseInt(process.env.PORT || '3000', 10),
  NODE_ENV: process.env.NODE_ENV || 'development',

  TEST_MONGODB_HOST: process.env.TEST_MONGODB_HOST || 'localhost',
  TEST_MONGODB_PORT: parseInt(process.env.TEST_MONGODB_PORT || '27017', 10),
  TEST_MONGODB_USERNAME: process.env.TEST_MONGODB_USERNAME || 'testuser',
  TEST_MONGODB_PASSWORD: process.env.TEST_MONGODB_PASSWORD || 'testpass',
  TEST_MONGODB_DATABASE: process.env.TEST_MONGODB_DATABASE || 'test_db',
};

export const getMongoUri = (isTest = false): string => {
  if (process.env.MONGODB_URI) {
    return process.env.MONGODB_URI;
  }

  const config = isTest ? {
    host: environment.TEST_MONGODB_HOST,
    port: environment.TEST_MONGODB_PORT,
    database: environment.TEST_MONGODB_DATABASE,
  } : {
    host: environment.MONGODB_HOST,
    port: environment.MONGODB_PORT,
    database: 'products_db',
  };

  return `mongodb://${config.host}:${config.port}/${config.database}`;
};

export const getTestMongoUri = (): string => {
  return 'mongodb://localhost:27017/test?directConnection=true';
};

