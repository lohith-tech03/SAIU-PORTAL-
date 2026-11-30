const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Item = require('./models/Item');
const Claim = require('./models/Claim');

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();

    // Clear existing data
    await Claim.deleteMany({});
    await Item.deleteMany({});
    await User.deleteMany({});

    // Create sample users (1 admin, 2 students)
    const adminUser = await User.create({
      name: 'Campus Admin',
      email: 'admin@saiuniversity.edu.in',
      studentId: 'ADMIN-001',
      password: 'AdminPassword123!',
      role: 'admin'
    });

    const student1 = await User.create({
      name: 'Aarav Sharma',
      email: 'aarav.sharma@saiuniversity.edu.in',
      studentId: 'SU2024CS014',
      password: 'StudentPassword123!',
      role: 'user'
    });

    const student2 = await User.create({
      name: 'Priya Nair',
      email: 'priya.nair@saiuniversity.edu.in',
      studentId: 'SU2024CS029',
      password: 'StudentPassword123!',
      role: 'user'
    });

    // Insert 12 realistic campus sample items
    const sampleItems = [
      {
        title: 'Apple AirPods Pro (2nd Gen)',
        type: 'found',
        category: 'Electronics',
        description: 'White charging case with a small blue silicone keychain found near the second-floor reading tables.',
        location: 'Central Library',
        date: new Date('2026-11-28'),
        status: 'open',
        reportedBy: student2._id
      },
      {
        title: 'Sai University Student ID Card',
        type: 'found',
        category: 'ID Cards',
        description: 'B.Tech CSE student ID card with navy blue Sai University lanyard found outside the billing counter.',
        location: 'Student Cafeteria',
        date: new Date('2026-11-27'),
        status: 'open',
        reportedBy: adminUser._id
      },
      {
        title: 'Black Dell Laptop Charger (65W USB-C)',
        type: 'lost',
        category: 'Electronics',
        description: 'Left my Dell 65W Type-C power adapter plugged into row 3 seat 4 after the Web Tech lab session.',
        location: 'Computer Lab',
        date: new Date('2026-11-26'),
        status: 'open',
        reportedBy: student1._id
      },
      {
        title: 'Data Structures & Algorithms Textbook',
        type: 'lost',
        category: 'Books',
        description: 'Cormen CLRS 4th edition paperback with sticky notes on chapters 4 and 12, name written inside cover.',
        location: 'Academic Block A',
        date: new Date('2026-11-25'),
        status: 'open',
        reportedBy: student1._id
      },
      {
        title: 'Navy Blue Wildcraft Backpack',
        type: 'found',
        category: 'Bags',
        description: 'Medium backpack containing a spiral notebook and a steel water bottle left on the back row bench.',
        location: 'Main Auditorium',
        date: new Date('2026-11-24'),
        status: 'open',
        reportedBy: student2._id
      },
      {
        title: 'Casio fx-991EX Scientific Calculator',
        type: 'found',
        category: 'Electronics',
        description: 'Black and silver scientific calculator with a protective slide cover found on desk B-12.',
        location: 'Academic Block B',
        date: new Date('2026-11-23'),
        status: 'claimed',
        reportedBy: adminUser._id
      },
      {
        title: 'Silver Hostel Room Keychain',
        type: 'lost',
        category: 'Keys',
        description: 'Set of two keys on a red fabric tag labeled H-204 lost somewhere along the walkway.',
        location: 'Hostel Area',
        date: new Date('2026-11-22'),
        status: 'open',
        reportedBy: student2._id
      },
      {
        title: 'Ray-Ban Prescription Glasses in Brown Case',
        type: 'found',
        category: 'Accessories',
        description: 'Dark brown hard spectacles case with black rectangular frame glasses inside.',
        location: 'Central Library',
        date: new Date('2026-11-21'),
        status: 'open',
        reportedBy: student1._id
      },
      {
        title: 'Grey Zip-Up University Hoodie (Size M)',
        type: 'lost',
        category: 'Clothing',
        description: 'Grey cotton hoodie left near the indoor badminton court bleachers.',
        location: 'Sports Complex',
        date: new Date('2026-11-20'),
        status: 'open',
        reportedBy: student1._id
      },
      {
        title: 'SanDisk 64GB USB 3.0 Flash Drive',
        type: 'found',
        category: 'Electronics',
        description: 'Black and red retractable pen drive left plugged into workstation 18.',
        location: 'Computer Lab',
        date: new Date('2026-11-19'),
        status: 'open',
        reportedBy: student2._id
      },
      {
        title: 'Matte Black Insulated Water Flask',
        type: 'found',
        category: 'Other',
        description: 'Milton 750ml matte black flask with a small geometric sticker near the base.',
        location: 'Academic Block A',
        date: new Date('2026-11-18'),
        status: 'open',
        reportedBy: adminUser._id
      },
      {
        title: 'Leather Bi-Fold Wallet',
        type: 'lost',
        category: 'Accessories',
        description: 'Dark tan leather wallet containing metro card and library slip, dropped near bike parking.',
        location: 'Parking Lot',
        date: new Date('2026-11-17'),
        status: 'resolved',
        reportedBy: student2._id
      }
    ];

    const createdItems = await Item.insertMany(sampleItems);

    // Create 2 sample claims for demonstration
    await Claim.create([
      {
        item: createdItems[0]._id, // AirPods Pro
        claimant: student1._id,
        proofDescription: 'The blue keychain has initials A.S. on the back and the AirPods pair as Aarav-AirPods.',
        contactInfo: 'aarav.sharma@saiuniversity.edu.in',
        status: 'pending'
      },
      {
        item: createdItems[5]._id, // Casio Calculator
        claimant: student1._id,
        proofDescription: 'Has a small scratch on the top right corner of the slide cover and my roll number sticker inside.',
        contactInfo: 'aarav.sharma@saiuniversity.edu.in',
        status: 'approved',
        adminRemarks: 'Verified roll number sticker at the Student Affairs desk.',
        reviewedBy: adminUser._id,
        reviewedAt: new Date()
      }
    ]);

    console.log('Seeded successfully:');
    console.log(`- Users: 3 (Admin: admin@saiuniversity.edu.in / AdminPassword123!)`);
    console.log(`- Student: aarav.sharma@saiuniversity.edu.in / StudentPassword123!`);
    console.log(`- Items: ${createdItems.length}`);
    console.log('- Claims: 2');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed Error:', error);
    process.exit(1);
  }
};

seedData();
