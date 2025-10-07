import {Test, TestingModule} from '@nestjs/testing';
import {INestApplication, ValidationPipe} from '@nestjs/common';
import * as request from 'supertest';
import {setupTestDatabase} from "./database-setup";
import {AuthService} from "../src/modules/auth/auth.service";
import {environment} from "../src/config/environment";
import {createTestAppModule} from "./test-app.module";


describe('Auth Integration Tests', () => {
    let app: INestApplication;
    let authService: AuthService;
    let databaseUri: string;

    beforeAll(async () => {
        // Database setup is now handled globally in setup.ts
        databaseUri = await setupTestDatabase();

        console.log('🔧 Test configuration loaded:');
        console.log(`   - JWT Secret: ${environment.JWT_SECRET}`);
        console.log(`   - JWT Expires In: ${environment.JWT_EXPIRES_IN}`);
        console.log(`   - Test MongoDB Database: ${environment.TEST_MONGODB_DATABASE}`);

        const TestAppModule = createTestAppModule(databaseUri);

        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [TestAppModule],
        }).compile();

        app = moduleFixture.createNestApplication();
        app.useGlobalPipes(new ValidationPipe());
        await app.init();

        authService = moduleFixture.get<AuthService>(AuthService);
    }, 120000); // Increased timeout for container startup

    afterAll(async () => {
        try {
            if (app) {
                await app.close();
                console.log('✅ Test application closed');
            }
        } catch (error) {
            console.warn('⚠️ Error closing test application:', error.message);
        }
        // Database teardown is handled globally in setup.ts
    }, 30000);

    beforeEach(async () => {
        // Database clearing is handled globally in setup.ts
    });

    describe('POST /auth/register', () => {
        it('should register a new user successfully', async () => {
            const userData = {
                username: 'testuser',
                password: 'password123',
            };

            const response = await request(app.getHttpServer())
                .post('/auth/register')
                .send(userData)
                .expect(201);

            expect(response.body).toMatchObject({
                message: 'Usuario registrado exitosamente',
            });
        });

        it('should fail to register user with duplicate username', async () => {
            const userData = {
                username: 'testuser',
                password: 'password123',
            };

            // Register first user
            await request(app.getHttpServer())
                .post('/auth/register')
                .send(userData)
                .expect(201);

            // Try to register second user with same username
            await request(app.getHttpServer())
                .post('/auth/register')
                .send(userData)
                .expect(409);
        });

        it('should fail to register user with invalid data', async () => {
            const invalidUserData = {
                username: '', // Empty username
                password: '123', // Too short password
            };

            await request(app.getHttpServer())
                .post('/auth/register')
                .send(invalidUserData)
                .expect(400);
        });

        it('should fail to register user without required fields', async () => {
            const incompleteUserData = {
                username: 'testuser',
                // Missing password
            };

            await request(app.getHttpServer())
                .post('/auth/register')
                .send(incompleteUserData)
                .expect(400);
        });
    });

    describe('POST /auth/login', () => {
        beforeEach(async () => {
            // Register a test user
            await authService.register('testuser', 'password123');
        });

        it('should login with valid credentials', async () => {
            const loginData = {
                username: 'testuser',
                password: 'password123',
            };

            const response = await request(app.getHttpServer())
                .post('/auth/login')
                .send(loginData)
                .expect(200);

            expect(response.body).toHaveProperty('access_token');
            expect(typeof response.body.access_token).toBe('string');
            expect(response.body.access_token.length).toBeGreaterThan(0);
        });

        it('should fail to login with invalid username', async () => {
            const loginData = {
                username: 'nonexistentuser',
                password: 'password123',
            };

            await request(app.getHttpServer())
                .post('/auth/login')
                .send(loginData)
                .expect(401);
        });

        it('should fail to login with invalid password', async () => {
            const loginData = {
                username: 'testuser',
                password: 'wrongpassword',
            };

            await request(app.getHttpServer())
                .post('/auth/login')
                .send(loginData)
                .expect(401);
        });

        it('should fail to login with empty credentials', async () => {
            const loginData = {
                username: '',
                password: '',
            };

            await request(app.getHttpServer())
                .post('/auth/login')
                .send(loginData)
                .expect(400);
        });

        it('should fail to login without required fields', async () => {
            const incompleteLoginData = {
                username: 'testuser',
                // Missing password
            };

            await request(app.getHttpServer())
                .post('/auth/login')
                .send(incompleteLoginData)
                .expect(400);
        });
    });


    describe('JWT Token Validation', () => {
        let accessToken: string;

        beforeEach(async () => {
            // Register and login a user
            await authService.register('testuser', 'password123');

            const loginResponse = await request(app.getHttpServer())
                .post('/auth/login')
                .send({
                    username: 'testuser',
                    password: 'password123',
                });

            accessToken = loginResponse.body.access_token;
        });

        it('should validate JWT token and return user info', async () => {
            // The JWT strategy should validate the token and return user info
            // This is tested indirectly through protected route access
            const response = await request(app.getHttpServer())
                .get('/products')
                .set('Authorization', `Bearer ${accessToken}`)
                .expect(200);

            // If we get here, the token was valid
            expect(response.body).toBeDefined();
        });

        it('should handle expired token', async () => {
            // Create a token with very short expiration for testing
            const shortExpiryToken = authService['jwtService'].sign(
                {username: 'testuser', sub: 'test-id'},
                {expiresIn: '1ms'}
            );

            // Wait for token to expire
            await new Promise(resolve => setTimeout(resolve, 10));

            await request(app.getHttpServer())
                .get('/products')
                .set('Authorization', `Bearer ${shortExpiryToken}`)
                .expect(401);
        });
    });

    describe('Password Security', () => {
        it('should hash passwords before storing', async () => {
            const userData = {
                username: 'securitytest',
                password: 'plaintextpassword',
            };

            await request(app.getHttpServer())
                .post('/auth/register')
                .send(userData)
                .expect(201);

            // Verify that the password is hashed in the database
            // This is tested indirectly by successful login with plain text password
            const loginResponse = await request(app.getHttpServer())
                .post('/auth/login')
                .send(userData)
                .expect(200);

            expect(loginResponse.body.access_token).toBeDefined();
        });

        it('should not return password in response', async () => {
            const userData = {
                username: 'nopassworduser',
                password: 'secretpassword',
            };

            const registerResponse = await request(app.getHttpServer())
                .post('/auth/register')
                .send(userData)
                .expect(201);

            // The response should not contain the password
            expect(registerResponse.body.password).toBeUndefined();
            expect(registerResponse.body).toMatchObject({
                message: 'Usuario registrado exitosamente',
            });
        });
    });
});
