const express = require('express');
const path = require('path');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const relativeRoutes = require('./routes/relativeRoutes');
const hrRoutes = require('./routes/hrRoutes');
const leaveRoutes = require('./routes/leaveRoutes');
const profileRoutes = require('./routes/profileRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const Employee = require('./models/Employee');
const bcrypt = require('bcryptjs');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/rinl_portal';
const JWT_SECRET = process.env.JWT_SECRET || 'defaultsecret';

connectDB(MONGO_URI);

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cors());
app.use(morgan('dev'));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/relatives', relativeRoutes);
app.use('/api/hr-applications', hrRoutes);
app.use('/api/leaves', leaveRoutes);
app.use('/api/profile-updates', profileRoutes);

app.get('/', (req, res) => {
  res.send('RINL Employee Dashboard API is running.');
});

const createDefaultEmployee = async () => {
  try {
    const defaultUsers = [
      {
        employeeId: '100001',
        name: 'Ravi Kumar',
        department: 'Operations',
        designation: 'Executive Engineer',
        email: 'ravi.kumar@rinl.com',
        password: 'Welcome123',
        role: 'employee',
      },
      {
        employeeId: '100002',
        name: 'HR',
        department: 'Human Resources',
        designation: 'HR',
        email: 'hr@rinl.com',
        password: 'Hr123',
        role: 'hr',
      },
      {
        employeeId: '100003',
        name: 'HR Admin',
        department: 'Human Resources',
        designation: 'HR Admin',
        email: 'hr.admin@rinl.com',
        password: 'HRadmin123',
        role: 'hradmin',
      },
    ];

    for (const user of defaultUsers) {
        const existing = await Employee.findOne({ employeeId: user.employeeId });
        const hashedPassword = await bcrypt.hash(user.password, 10);
        if (!existing) {
          await Employee.create({
            employeeId: user.employeeId,
            name: user.name,
            department: user.department,
            designation: user.designation,
            email: user.email,
            password: hashedPassword,
            role: user.role,
          });
        } else {
          // ensure role and password are updated to match defaults (useful when changing seed values)
          let changed = false;
          if (existing.role !== user.role) {
            existing.role = user.role;
            changed = true;
          }
          // Always update password to the seeded value for convenience
          existing.password = hashedPassword;
          changed = true;
          if (changed) {
            await existing.save();
          }
        }
    }

    console.log('Default users seeded.');
    console.log('Login credentials:');
    console.log('Employee: 100001 / Welcome123');
    console.log('HR: 100002 / Hr123');
    console.log('HR Admin: 100003 / HRadmin123');
  } catch (error) {
    console.error('Error seeding default users:', error.message);
  }
};

app.listen(PORT, async () => {
  console.log(`Server is running on port ${PORT}`);
  await createDefaultEmployee();
});
