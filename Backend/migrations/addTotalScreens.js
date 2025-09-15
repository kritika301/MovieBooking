import mongoose from 'mongoose';
import Theatre from '../models/theatre.js';
import dotenv from 'dotenv';

dotenv.config();

const migrateTheatres = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        // Find theatres without totalScreens field
        const theatresWithoutScreens = await Theatre.find({ totalScreens: { $exists: false } });
        console.log(`Found ${theatresWithoutScreens.length} theatres without totalScreens field`);

        // Update each theatre with default totalScreens = 1
        for (const theatre of theatresWithoutScreens) {
            await Theatre.findByIdAndUpdate(theatre._id, { totalScreens: 1 });
            console.log(`Updated theatre: ${theatre.name} with totalScreens: 1`);
        }

        console.log('Migration completed successfully');
        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    }
};

migrateTheatres();
