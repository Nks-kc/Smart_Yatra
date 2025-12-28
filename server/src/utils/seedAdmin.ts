import User from "../models/user.model";
import { hashPassword } from "./password";

export const seedAdmin = async () => {
    try {
        // Check if admin already exists
        const adminExists = await User.findOne({ role: 'admin' });
        
        if (!adminExists) {
            // Create default admin user
            const hashedPassword = await hashPassword('admin123');
            
            const adminUser = new User({
                username: 'admin',
                email: 'admin@smartyatra.com',
                password: hashedPassword,
                role: 'admin',
                walletBalance: 10000
            });
            
            await adminUser.save();
            console.log('✅ Default admin user created successfully!');
            console.log('📧 Email: admin@smartyatra.com');
            console.log('🔑 Password: admin123');
        } else {
            console.log('ℹ️  Admin user already exists');
        }
    } catch (error) {
        console.error('❌ Error seeding admin:', error);
    }
};
