require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const User = require('./models/User');

async function seedAdmin() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to DB');

        const existing = await User.findOne({ email: 'admin@gmail.com' });
        if (existing) {
            console.log('Admin already exists. Updating password...');
            existing.password = await bcrypt.hash('12345678', 10);
            existing.role = 'admin';
            await existing.save();
            console.log('Admin user updated.');
        } else {
            const password = await bcrypt.hash('12345678', 10);
            await User.create({
                name: 'Super Admin',
                email: 'admin@gmail.com',
                password,
                role: 'admin'
            });
            console.log('Admin user created successfully.');
        }

    } catch (err) {
        console.error('Error seeding admin:', err);
    } finally {
        mongoose.disconnect();
    }
}

seedAdmin();
