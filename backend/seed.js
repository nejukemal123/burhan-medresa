require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const defaults = [
  {
    fullName: 'Owner of Burhan Medresa',
    phone: '0911000001',
    password: '123456',
    role: 'owner',
    assignedHalaqah: 'All Halaqah',
  },
  {
    fullName: 'Admin of Burhan Medresa',
    phone: '0911000002',
    password: '123456',
    role: 'admin',
    assignedHalaqah: 'Administration',
  },
  {
    fullName: 'Ustaz of Burhan Medresa',
    phone: '0911000003',
    password: '123456',
    role: 'ustaz',
    assignedHalaqah: 'Halaqah 1',
  },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  for (const row of defaults) {
    const hashed = await bcrypt.hash(row.password, 10);
    await User.findOneAndUpdate(
      { phone: row.phone },
      {
        fullName: row.fullName,
        phone: row.phone,
        password: hashed,
        role: row.role,
        assignedHalaqah: row.assignedHalaqah,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    console.log(`Seeded ${row.role}: ${row.phone} / ${row.password}`);
  }
  await mongoose.disconnect();
  console.log('Seed complete.');
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
