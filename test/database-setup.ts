import {MongoDBContainer, StartedMongoDBContainer} from '@testcontainers/mongodb';
import {MongoClient} from 'mongodb';
import {environment} from '../src/config/environment';

let mongoContainer: StartedMongoDBContainer;
let mongoClient: MongoClient;

export const setupTestDatabase = async (): Promise<string> => {
    console.log('🐳 Starting MongoDB container...');

    mongoContainer = await new MongoDBContainer('mongo:7.0')
        .withExposedPorts(27017)
        .start();

    console.log('✅ MongoDB container started successfully');
    console.log(`🔗 Container ID: ${mongoContainer.getId()}`);
    console.log(`🌐 Host: ${mongoContainer.getHost()}`);
    console.log(`🔌 Port: ${mongoContainer.getMappedPort(27017)}`);

    const uri = mongoContainer.getConnectionString() + "?directConnection=true";
    console.log(`📡 Connection URI: ${uri}`);
    console.log(`🔧 Using test configuration:`);
    console.log(`   - Database: ${environment.TEST_MONGODB_DATABASE}`);
    console.log(`   - Authentication: Disabled (test container)`);
    
    mongoClient = new MongoClient(uri);
    console.log('✅ MongoDB client created');

    return uri;
};

export const teardownTestDatabase = async (): Promise<void> => {
    console.log('🧹 Starting database cleanup...');

    try {
        if (mongoClient) {
            console.log('🔌 Closing database connection...');
            await mongoClient.close();
            console.log('✅ Database connection closed');
            mongoClient = null;
        }
    } catch (error) {
        console.warn('⚠️ Error closing database connection:', error.message);
    }

    try {
        if (mongoContainer) {
            console.log('🛑 Stopping MongoDB container...');
            await mongoContainer.stop();
            console.log('✅ MongoDB container stopped');
            mongoContainer = null;
        }
    } catch (error) {
        console.warn('⚠️ Error stopping MongoDB container:', error.message);
    }

    console.log('🎉 Database cleanup completed');
};

export const clearDatabase = async (): Promise<void> => {
    if (mongoClient) {
        try {
            console.log('🗑️ Clearing database collections...');
            const db = mongoClient.db();
            const collections = await db.listCollections().toArray();

            if (collections.length === 0) {
                console.log('📭 Database is already empty');
                return;
            }

            console.log(`📋 Found ${collections.length} collections to clear`);

            for (const collection of collections) {
                const result = await db.collection(collection.name).deleteMany({});
                console.log(`🧹 Cleared collection '${collection.name}': ${result.deletedCount} documents`);
            }

            console.log('✅ Database cleared successfully');
        } catch (error) {
            console.warn('⚠️ Error clearing database:', error.message);
        }
    }
};

export const getMongoContainer = (): StartedMongoDBContainer | undefined => {
    return mongoContainer;
};
