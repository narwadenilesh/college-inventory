const mongoose = require('mongoose');
const User = require('./User');
const Lab = require('./Lab');
const InventoryItem = require('./Inventory');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Get MongoDB URI from environment variables or use the provided one
const MONGO_URI = process.env.MONGODB_URI || 'mongodb+srv://nileshnarwade16:6brtHIOEpY3o71XH@cluster0.xt2m1uo.mongodb.net/test?retryWrites=true&w=majority&appName=Cluster0';

// Equipment categories/types for each lab
// This can be used as a reference when adding inventory to ensure proper equipment categorization
const LAB_EQUIPMENT_CATEGORIES = {
  'Basic Electronics Lab': [
    'Oscilloscope', 
    'Multimeter', 
    'Power Supply', 
    'Function Generator', 
    'Breadboard', 
    'Components Kit', 
    'Soldering Station'
  ],
  'Electronic Circuit Lab': [
    'Oscilloscope', 
    'Circuit Simulator', 
    'PCB Design Kit', 
    'Electronic Test Equipment', 
    'Signal Generator', 
    'Measurement Device',
    'Transistor Kit'
  ],
  'Electronics Design Lab': [
    'CAD Workstation', 
    'Circuit Design Software', 
    'PCB Fabrication Kit', 
    'Electronic Components', 
    'Test Equipment',
    'Soldering Station',
    'Prototype Board'
  ],
  'Digital Electronics Lab': [
    'Logic Analyzer', 
    'Digital IC Tester', 
    'FPGA Development Board', 
    'Microcontroller Kit', 
    'Digital Components',
    'Digital Trainer Kit',
    'Digital Multimeter'
  ],
  'Communication Engg. Lab': [
    'Spectrum Analyzer', 
    'Network Analyzer', 
    'Communication Trainer', 
    'Antenna Kit', 
    'RF Equipment',
    'Wireless Module',
    'Radar System'
  ],
  'Audio Video Engg. Lab': [
    'Audio Analyzer', 
    'Video Equipment', 
    'Studio Monitor', 
    'Audio Mixer', 
    'Signal Processor',
    'Microphone',
    'Video Camera'
  ],
  'VLSI Lab': [
    'IC Design Workstation', 
    'VLSI Design Software', 
    'IC Testing Equipment', 
    'Wafer Inspection Tool', 
    'Semiconductor Devices',
    'Simulation Software',
    'Clean Room Equipment'
  ],
  'DSP Lab': [
    'DSP Development Board', 
    'Signal Processing Software', 
    'Data Acquisition System', 
    'DSP Trainer Kit', 
    'Filter Design Kit',
    'Digital Oscilloscope',
    'Spectrum Analyzer'
  ],
  'Control System Lab': [
    'PID Controller', 
    'Motion Control System', 
    'Process Control Equipment', 
    'Servo Motor', 
    'Feedback System',
    'Stability Analysis Kit',
    'Control Loop Trainer'
  ],
  'Embedded System Lab': [
    'Microcontroller Board', 
    'Embedded Programmer', 
    'IoT Development Kit', 
    'Sensor Module', 
    'Embedded Software Tools',
    'RTOS Platform',
    'Single Board Computer'
  ],
  'Electrical Lab': [
    'Transformer', 
    'Electric Motor', 
    'Power Analyzer', 
    'Protection Relay', 
    'Load Bank',
    'Energy Meter',
    'Circuit Breaker'
  ],
  'E&TCE Software Lab': [
    'High Performance Computer', 
    'Simulation Software', 
    'EDA Tools', 
    'CAD Software', 
    'Development Environment',
    'Virtual Lab Software',
    'Network Simulator'
  ],
  'Research Lab': [
    'Research Equipment', 
    'Advanced Measurement System', 
    'Specialized Workstation', 
    'High Precision Instrument', 
    'Research Software',
    'Prototype Development Kit',
    'Data Analysis Tool'
  ]
};

// async function insertSingleUser() {
//   try {
//     await mongoose.connect(MONGO_URI);
//     console.log('Connected to MongoDB');

//     // User data
//     const userData = {
//       name: 'lab assistant',
//       email: 'labassistant@example.com',
//       password: '12345678',  // This will be hashed by the pre-save middleware
//       role: 'lab_assistant',
//       department: 'Electronic and Telecommunication'
//     };

//     // Check if user with this email already exists
//     const existingUser = await User.findOne({ email: userData.email });
//     if (existingUser) {
//       console.log(`User with email ${userData.email} already exists. Deleting before re-creating.`);
//       await User.deleteOne({ email: userData.email });
//     }

//     // Create a new user instance
//     const user = new User(userData);
    
//     // Save user - this will trigger the password hashing middleware
//     const savedUser = await user.save();
    
//     console.log('User created successfully:');
//     console.log(`- Name: ${savedUser.name}`);
//     console.log(`- Email: ${savedUser.email}`);
//     console.log(`- Role: ${savedUser.role}`);
//     console.log(`- Department: ${savedUser.department}`);
//     console.log(`- Password has been hashed: ${savedUser.password !== userData.password}`);

//   } catch (error) {
//     console.error('Error inserting user:', error.message);
//   } finally {
//     await mongoose.disconnect();
//     console.log('Disconnected from MongoDB');
//   }
// }

async function insertLabs() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    // Define all labs with their details
    const labsData = [
      {
        name: 'Basic Electronics Lab',
        department: 'Electronic and Telecommunication',
        labnumber: 'A3-101',
        capacity: 30
      },
      {
        name: 'Electronic Circuit Lab',
        department: 'Electronic and Telecommunication',
        labnumber: 'A3-102',
        capacity: 30
      },
      {
        name: 'Electronics Design Lab',
        department: 'Electronic and Telecommunication',
        labnumber: 'A3-103',
        capacity: 30
      },
      {
        name: 'Digital Electronics Lab',
        department: 'Electronic and Telecommunication',
        labnumber: 'A3-105',
        capacity: 30
      },
      {
        name: 'Communication Engg. Lab',
        department: 'Electronic and Telecommunication',
        labnumber: 'A3-201',
        capacity: 30
      },
      {
        name: 'Audio Video Engg. Lab',
        department: 'Electronic and Telecommunication',
        labnumber: 'A2-202',
        capacity: 30
      },
      {
        name: 'VLSI Lab',
        department: 'Electronic and Telecommunication',
        labnumber: 'A3-203',
        capacity: 30
      },
      {
        name: 'DSP Lab',
        department: 'Electronic and Telecommunication',
        labnumber: 'A3-204',
        capacity: 30
      },
      {
        name: 'Control System Lab',
        department: 'Electronic and Telecommunication',
        labnumber: 'A3-205',
        capacity: 30
      },
      {
        name: 'Embedded System Lab',
        department: 'Electronic and Telecommunication',
        labnumber: 'A3-206',
        capacity: 30
      },
      {
        name: 'Electrical Lab',
        department: 'Electronic and Telecommunication',
        labnumber: 'A1-005',
        capacity: 30
      },
      {
        name: 'E&TCE Software Lab',
        department: 'Electronic and Telecommunication',
        labnumber: 'A1-008',
        capacity: 30
      },
      {
        name: 'Research Lab',
        department: 'Electronic and Telecommunication',
        labnumber: 'A2-204',
        capacity: 20
      }
    ];

    // Insert labs one by one
    for (const labData of labsData) {
      // Check if lab with this lab number already exists
      const existingLab = await Lab.findOne({ labnumber: labData.labnumber });
      if (existingLab) {
        console.log(`Lab with lab number ${labData.labnumber} already exists. Skipping.`);
        continue;
      }

      // Create a new lab instance
      const lab = new Lab(labData);
      
      // Save lab
      const savedLab = await lab.save();
      
      console.log(`Lab created successfully: ${savedLab.name} (${savedLab.labnumber})`);
    }

    console.log('All labs insertion completed');

  } catch (error) {
    console.error('Error inserting labs:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

// Sample function to insert inventory items with proper categorization based on lab
async function insertSampleInventory() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    // Get all labs from the database
    const labs = await Lab.find();
    if (labs.length === 0) {
      console.log('No labs found in the database. Please run insertLabs() first.');
      return;
    }

    console.log(`Found ${labs.length} labs in the database.`);
    
    // Create some sample inventory items for each lab
    for (const lab of labs) {
      // Get the appropriate equipment categories for this lab
      const labName = lab.name;
      const equipmentCategories = LAB_EQUIPMENT_CATEGORIES[labName] || ['General Equipment'];
      
      console.log(`\nAdding sample inventory for: ${labName}`);
      
      // Add 2 sample items for each lab using appropriate equipment categories
      for (let i = 0; i < 2; i++) {
        // Select a random equipment category for this lab
        const categoryIndex = Math.floor(Math.random() * equipmentCategories.length);
        const equipmentType = equipmentCategories[categoryIndex];
        
        // Create unique details for this item
        const serialNumber = `${lab.labnumber}-${equipmentType.substring(0, 3)}-${Date.now()}-${i}`;
        const purchaseDate = new Date(Date.now() - Math.floor(Math.random() * 365 * 24 * 60 * 60 * 1000)); // Random date within the last year
        const price = Math.floor(1000 + Math.random() * 9000); // Random price between 1000 and 10000
        
        // Create the inventory item
        const inventoryItem = new InventoryItem({
          name: `${equipmentType} ${i + 1}`,
          type: equipmentType,
          lab: lab._id,
          status: 'working',
          purchaseDate: purchaseDate,
          price: price,
          vendor: 'Sample Vendor Ltd.',
          serialNumber: serialNumber,
          notes: `Sample ${equipmentType} for ${labName}`
        });
        
        try {
          // Save the inventory item
          const savedItem = await inventoryItem.save();
          console.log(`  - Added: ${savedItem.name} (${savedItem.type}) with serial number ${savedItem.serialNumber}`);
        } catch (error) {
          console.error(`  - Error adding item: ${error.message}`);
          // Continue with the next item even if this one fails
        }
      }
    }
    
    console.log('\nSample inventory insertion completed');
    
  } catch (error) {
    console.error('Error inserting sample inventory:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

// Execute one of these functions by uncommenting it
// insertSingleUser();
// insertLabs();
// insertSampleInventory();

// To run multiple functions in sequence
(async () => {
  // First insert labs if needed
  await insertLabs();
  
  // Then add inventory items for those labs
  // Uncomment the next line when you want to add inventory
  // await insertSampleInventory();
})();  
