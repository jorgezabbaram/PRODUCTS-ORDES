import {Test, TestingModule} from '@nestjs/testing';
import {INestApplication, ValidationPipe} from '@nestjs/common';
import {MongooseModule} from '@nestjs/mongoose';
import {JwtModule} from '@nestjs/jwt';
import {PassportModule} from '@nestjs/passport';
import * as request from 'supertest';
import {AppModule} from '../src/app.module';
import {setupTestDatabase, teardownTestDatabase, clearDatabase} from './database-setup';
import {createTestAppModule} from './test-app.module';

describe('Full Application Integration Tests', () => {
    let app: INestApplication;
    let databaseUri: string;
    let accessToken: string;

    beforeAll(async () => {
        // Database setup is now handled globally in setup.ts
        databaseUri = await setupTestDatabase();

        const TestAppModule = createTestAppModule(databaseUri);

        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [TestAppModule],
        }).compile();

        app = moduleFixture.createNestApplication();
        app.useGlobalPipes(new ValidationPipe());
        await app.init();
    }, 120000);

    afterAll(async () => {
        await app.close();
        // Database teardown is handled globally in setup.ts
    }, 30000);

    beforeEach(async () => {
        // Database clearing is handled globally in setup.ts
    });

    describe('Complete User Journey', () => {
        it('should complete full user journey: register -> login -> create products -> create orders -> view stats', async () => {
            // 1. Register a new user
            const registerResponse = await request(app.getHttpServer())
                .post('/auth/register')
                .send({
                    username: 'testuser',
                    password: 'password123',
                })
                .expect(201);

            expect(registerResponse.body.message).toBe('Usuario registrado exitosamente');

            // 2. Login and get access token
            const loginResponse = await request(app.getHttpServer())
                .post('/auth/login')
                .send({
                    username: 'testuser',
                    password: 'password123',
                })
                .expect(200);

            accessToken = loginResponse.body.access_token;
            expect(accessToken).toBeDefined();

            // 3. Create multiple products
            const product1Response = await request(app.getHttpServer())
                .post('/products')
                .set('Authorization', `Bearer ${accessToken}`)
                .field('name', 'Laptop')
                .field('sku', 'LAP-001')
                .field('price', '999.99')
                .attach('picture', Buffer.from('fake-image-data'), 'test.jpg')
                .expect(201);

            const product2Response = await request(app.getHttpServer())
                .post('/products')
                .set('Authorization', `Bearer ${accessToken}`)
                .field('name', 'Mouse')
                .field('sku', 'MOU-001')
                .field('price', '25.99')
                .attach('picture', Buffer.from('fake-image-data'), 'test.jpg')
                .expect(201);

            expect(product1Response.body.name).toBe('Laptop');
            expect(product2Response.body.name).toBe('Mouse');

            // 4. Search products
            const searchResponse = await request(app.getHttpServer())
                .get('/products/search')
                .set('Authorization', `Bearer ${accessToken}`)
                .query({name: 'Laptop'})
                .expect(200);

            expect(searchResponse.body.products).toHaveLength(1);
            expect(searchResponse.body.products[0].name).toBe('Laptop');

            // 5. Create orders
            const order1Response = await request(app.getHttpServer())
                .post('/orders')
                .set('Authorization', `Bearer ${accessToken}`)
                .send({
                    clientName: 'John Doe',
                    products: [
                        {
                            productId: product1Response.body.id,
                            quantity: 1,
                        },
                        {
                            productId: product2Response.body.id,
                            quantity: 2,
                        },
                    ],
                })
                .expect(201);

            expect(order1Response.body.clientName).toBe('John Doe');
            expect(order1Response.body.total).toBe(1051.97); // 999.99 + (25.99 * 2)

            const order2Response = await request(app.getHttpServer())
                .post('/orders')
                .set('Authorization', `Bearer ${accessToken}`)
                .send({
                    clientName: 'Jane Smith',
                    products: [
                        {
                            productId: product1Response.body.id,
                            quantity: 2,
                        },
                    ],
                })
                .expect(201);

            expect(order2Response.body.clientName).toBe('Jane Smith');
            expect(order2Response.body.total).toBe(1999.98); // 999.99 * 2

            // 6. Update an order
            const updateResponse = await request(app.getHttpServer())
                .put(`/orders/${order1Response.body.id}`)
                .set('Authorization', `Bearer ${accessToken}`)
                .send({
                    clientName: 'John Updated',
                    products: [
                        {
                            productId: product1Response.body.id,
                            quantity: 1,
                        },
                    ],
                })
                .expect(200);

            expect(updateResponse.body.clientName).toBe('John Updated');
            expect(updateResponse.body.total).toBe(999.99);

            // 7. Get order by ID
            const getOrderResponse = await request(app.getHttpServer())
                .get(`/orders/${order1Response.body.id}`)
                .set('Authorization', `Bearer ${accessToken}`)
                .expect(200);

            expect(getOrderResponse.body.clientName).toBe('John Updated');

            // 8. Get order statistics
            const statsResponse = await request(app.getHttpServer())
                .get('/orders/stats/highest-order')
                .set('Authorization', `Bearer ${accessToken}`)
                .expect(200);

            expect(statsResponse.body.clientName).toBe('Jane Smith');
            expect(statsResponse.body.total).toBe(1999.98);

            // 9. Update a product
            const updateProductResponse = await request(app.getHttpServer())
                .put(`/products/${product1Response.body.id}`)
                .set('Authorization', `Bearer ${accessToken}`)
                .send({
                    name: 'Gaming Laptop',
                    price: 1299.99,
                })
                .expect(200);

            expect(updateProductResponse.body.name).toBe('Gaming Laptop');
            expect(updateProductResponse.body.price).toBe(1299.99);

            // 10. Delete an order
            await request(app.getHttpServer())
                .delete(`/orders/${order2Response.body.id}`)
                .set('Authorization', `Bearer ${accessToken}`)
                .expect(200);

            // Verify order is deleted
            await request(app.getHttpServer())
                .get(`/orders/${order2Response.body.id}`)
                .set('Authorization', `Bearer ${accessToken}`)
                .expect(404);

            // 11. Delete a product
            await request(app.getHttpServer())
                .delete(`/products/${product2Response.body.id}`)
                .set('Authorization', `Bearer ${accessToken}`)
                .expect(200);

            // Verify product is deleted
            await request(app.getHttpServer())
                .get(`/products/${product2Response.body.id}`)
                .set('Authorization', `Bearer ${accessToken}`)
                .expect(404);
        });
    });

    describe('Error Handling and Edge Cases', () => {
        beforeEach(async () => {
            // Register and login
            await request(app.getHttpServer())
                .post('/auth/register')
                .send({
                    username: 'testuser',
                    password: 'password123',
                });

            const loginResponse = await request(app.getHttpServer())
                .post('/auth/login')
                .send({
                    username: 'testuser',
                    password: 'password123',
                });

            accessToken = loginResponse.body.access_token;
        });

        it('should handle invalid authentication for protected routes', async () => {
            await request(app.getHttpServer())
                .get('/products')
                .expect(401);

            await request(app.getHttpServer())
                .post('/products')
                .field('name', 'Test Product')
                .field('sku', 'TEST-001')
                .field('price', '29.99')
                .expect(401);
        });

        it('should handle malformed requests', async () => {
            await request(app.getHttpServer())
                .post('/products')
                .set('Authorization', `Bearer ${accessToken}`)
                .field('name', '') // Empty name
                .field('sku', 'TEST-001')
                .field('price', '-10') // Negative price
                .expect(400);

            await request(app.getHttpServer())
                .post('/orders')
                .set('Authorization', `Bearer ${accessToken}`)
                .send({
                    clientName: 'Test Client',
                    products: [], // Empty products array
                })
                .expect(400);
        });

        it('should handle non-existent resources', async () => {
            const fakeId = '507f1f77bcf86cd799439011';

            await request(app.getHttpServer())
                .get(`/products/${fakeId}`)
                .set('Authorization', `Bearer ${accessToken}`)
                .expect(404);

            await request(app.getHttpServer())
                .get(`/orders/${fakeId}`)
                .set('Authorization', `Bearer ${accessToken}`)
                .expect(404);
        });
    });

    describe('Data Consistency', () => {
        beforeEach(async () => {
            // Register and login
            await request(app.getHttpServer())
                .post('/auth/register')
                .send({
                    username: 'testuser',
                    password: 'password123',
                });

            const loginResponse = await request(app.getHttpServer())
                .post('/auth/login')
                .send({
                    username: 'testuser',
                    password: 'password123',
                });

            accessToken = loginResponse.body.access_token;
        });

        it('should maintain data consistency across operations', async () => {
            // Create a product
            const productResponse = await request(app.getHttpServer())
                .post('/products')
                .set('Authorization', `Bearer ${accessToken}`)
                .field('name', 'Test Product')
                .field('sku', 'TEST-001')
                .field('price', '100.00')
                .attach('picture', Buffer.from('fake-image-data'), 'test.jpg')
                .expect(201);

            const productId = productResponse.body.id;

            // Create an order with the product
            const orderResponse = await request(app.getHttpServer())
                .post('/orders')
                .set('Authorization', `Bearer ${accessToken}`)
                .send({
                    clientName: 'Test Client',
                    products: [
                        {
                            productId: productId,
                            quantity: 3,
                        },
                    ],
                })
                .expect(201);

            expect(orderResponse.body.total).toBe(300.00); // 100.00 * 3

            // Update the product price
            await request(app.getHttpServer())
                .put(`/products/${productId}`)
                .set('Authorization', `Bearer ${accessToken}`)
                .send({
                    price: 150.00,
                })
                .expect(200);

            // Verify the order total remains unchanged (historical data)
            const getOrderResponse = await request(app.getHttpServer())
                .get(`/orders/${orderResponse.body.id}`)
                .set('Authorization', `Bearer ${accessToken}`)
                .expect(200);

            expect(getOrderResponse.body.total).toBe(300.00); // Should remain 300.00

            // Create a new order with updated price
            const newOrderResponse = await request(app.getHttpServer())
                .post('/orders')
                .set('Authorization', `Bearer ${accessToken}`)
                .send({
                    clientName: 'New Client',
                    products: [
                        {
                            productId: productId,
                            quantity: 2,
                        },
                    ],
                })
                .expect(201);

            expect(newOrderResponse.body.total).toBe(300.00); // 150.00 * 2
        });
    });
});
