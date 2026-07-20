import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import { connectDB } from './db.js';

async function dropOldIndexes() {
    try {
        await connectDB();

        const db = mongoose.connection.db;
        const usersCollection = db.collection('users');

        // List all indexes
        console.log('Current indexes on users collection:');
        const indexes = await usersCollection.indexes();
        console.log(indexes);

        // Drop the problematic name_1 index if it exists
        try {
            await usersCollection.dropIndex('name_1');
            console.log('✓ Successfully dropped name_1 index');
        } catch (error) {
            if (error.code === 27) {
                console.log('Index name_1 does not exist (already dropped or never existed)');
            } else {
                throw error;
            }
        }

        // List indexes after dropping
        console.log('\nIndexes after cleanup:');
        const indexesAfter = await usersCollection.indexes();
        console.log(indexesAfter);

        await mongoose.disconnect();
        console.log('\nDisconnected from MongoDB');

    } catch (error) {
        console.error("Error dropping indexes:", error);
        await mongoose.disconnect();
        process.exit(1);
    }
}

dropOldIndexes();
