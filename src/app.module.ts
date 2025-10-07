import {Module} from '@nestjs/common';
import {MongooseModule} from '@nestjs/mongoose';
import {MulterModule} from '@nestjs/platform-express';
import {diskStorage} from 'multer';
import {extname} from 'path';
import {AuthModule} from './modules/auth/auth.module';
import {ProductsModule} from './modules/products/products.module';
import {OrdersModule} from './modules/orders/orders.module';
import {ConfigModule} from './config/config.module';
import {getMongoUri} from './config/environment';
import {APP_FILTER} from '@nestjs/core';
import {GlobalExceptionFilter} from './common/filters/global-exception.filter';

@Module({
    imports: [
        ConfigModule,
        MongooseModule.forRoot(getMongoUri()),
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
            provide: APP_FILTER,
            useClass: GlobalExceptionFilter,
        },
    ],
})
export class AppModule {
}
