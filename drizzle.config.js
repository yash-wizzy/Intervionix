{ import('drizzle-kit').Config }
export default {
    schema:"./utils/schema.js",
    dialect: 'postgresql',
    dbCredentials:{
        url: 'postgresql://neondb_owner:npg_ht1z0JKrdBDq@ep-muddy-unit-a8jonajd-pooler.eastus2.azure.neon.tech/ai-interview-mocker?sslmode=require&channel_binding=require'
    }

};