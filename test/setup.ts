import { setupTestDatabase, teardownTestDatabase, clearDatabase } from './database-setup';

let databaseUri: string;

beforeAll(async () => {
  console.log('🚀 Starting integration test suite...');
  console.log('📦 Setting up MongoDB container for integration tests...');
  const startTime = Date.now();
  
  databaseUri = await setupTestDatabase();
  
  const setupTime = Date.now() - startTime;
  console.log(`⏱️ Container setup completed in ${setupTime}ms`);
  console.log(`🎯 Ready to run integration tests`);
}, 120000); // 2 minutes timeout for container startup

afterAll(async () => {
  console.log('🏁 Integration test suite completed');
  console.log('🧹 Starting cleanup process...');
  const cleanupStartTime = Date.now();
  
  try {
    await teardownTestDatabase();
    
    const cleanupTime = Date.now() - cleanupStartTime;
    console.log(`⏱️ Cleanup completed in ${cleanupTime}ms`);
    console.log('🎉 All tests finished successfully');
  } catch (error) {
    console.error('❌ Error during cleanup:', error.message);
    // Force exit if cleanup fails
    process.exit(1);
  }
}, 60000); // 60 seconds timeout for container cleanup

beforeEach(async () => {
  console.log('🧽 Preparing clean database state for test...');
  await clearDatabase();
  console.log('✨ Database ready for test execution');
});
