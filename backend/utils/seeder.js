const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Category = require('../models/Category');
const Product = require('../models/Product');
const User = require('../models/User');

dotenv.config();

const categories = [
  { name: 'Vegetables', image: 'https://images.unsplash.com/photo-1566385101042-1a000c1268c4?w=500&q=80' },
  { name: 'Fruits', image: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=500&q=80' },
  { name: 'Cakes', image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=500&q=80' },
  { name: 'Biscuits', image: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=500&q=80' },
];

const products = [
  {
    name: 'Organic Carrots',
    description: 'Fresh organic carrots from local farms.',
    price: 2.5,
    image: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=500&q=80',
    categoryName: 'Vegetables',
    featured: true,
  },
  {
    name: 'Red Bell Pepper',
    description: 'Crispy and sweet red bell peppers.',
    price: 3.0,
    image: 'https://images.unsplash.com/photo-1563565312874-8439996850c7?w=500&q=80',
    categoryName: 'Vegetables',
  },
  {
    name: 'Fresh Strawberries',
    description: 'Sweet and juicy strawberries picked daily.',
    price: 5.0,
    image: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=500&q=80',
    categoryName: 'Fruits',
    featured: true,
  },
  {
    name: 'Alfonso Mangoes',
    description: 'The king of mangoes, rich and creamy.',
    price: 12.0,
    image: 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=500&q=80',
    categoryName: 'Fruits',
  },
  {
    name: 'Chocolate Lava Cake',
    description: 'Rich chocolate cake with a molten center.',
    price: 15.0,
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=500&q=80',
    categoryName: 'Cakes',
    featured: true,
  },
  {
    name: 'Oatmeal Raisin Biscuits',
    description: 'Healthy and tasty biscuits with oats and raisins.',
    price: 4.5,
    image: 'https://images.unsplash.com/photo-1557089706-68d02dbda277?w=500&q=80',
    categoryName: 'Biscuits',
  },
];

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    // Clear existing data
    await Category.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();

    // Seed User
    await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      role: 'admin',
      googleId: 'admin_mock_id',
    });

    // Seed Categories
    const createdCategories = await Category.insertMany(categories);

    // Seed Products
    const productsWithIds = products.map((p) => {
      const category = createdCategories.find((c) => c.name === p.categoryName);
      return { ...p, categoryId: category._id };
    });

    await Product.insertMany(productsWithIds);

    console.log('Data Seeded Successfully!');
    process.exit();
  } catch (error) {
    console.error(`Error with seeding: ${error.message}`);
    process.exit(1);
  }
};

seedData();
