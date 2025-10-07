import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MulterModule } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { AuthModule } from '../src/modules/auth/auth.module';
import { ProductsModule } from '../src/modules/products/products.module';
import { OrdersModule } from '../src/modules/orders/orders.module';
import { ConfigModule } from '../src/config';
import { ConfigService } from '../src/config';

export const createTestAppModule = (databaseUri: string) => {
  @Module({
    imports: [
      ConfigModule,
      MongooseModule.forRootAsync({
        useFactory: () => ({
          uri: databaseUri,
          // Connection options optimized for single-node containerized MongoDB
          serverSelectionTimeoutMS: 5000,
          socketTimeoutMS: 45000,
          connectTimeoutMS: 10000,
          maxPoolSize: 5,
          minPoolSize: 1,
        }),
      }),
      MulterModule.register({
        storage: diskStorage({
          destination: './uploads',
          filename: (req, file, cb) => {
            const randomName = Array(32).fill(null).map(() => (Math.round(Math.random() * 16)).toString(16)).join('');
            cb(null, `${randomName}${extname(file.originalname)}`);
          },
        }),
      }),
      AuthModule,
      ProductsModule,
      OrdersModule,
    ],
    providers: [
      {
        provide: ConfigService,
        useFactory: () => {
          const configService = new ConfigService();
          // Override MongoDB URI for tests
          const originalGetMongoUri = configService.getMongoUri.bind(configService);
          configService.getMongoUri = () => databaseUri;
          
          console.log('🔧 Test ConfigService initialized with MongoDB URI:', databaseUri);
          return configService;
        },
      },
    ],
  })
  class TestAppModule {}

  return TestAppModule;
};
