require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('./models/User');
const Listing = require('./models/Listing');
const CompatibilityScore = require('./models/CompatibilityScore');
const Interest = require('./models/Interest');
const Message = require('./models/Message');

// ─── Dummy Data — Pune, India ─────────────────────────────────────────────────

const owners = [
  { name: 'Rahul Deshmukh', email: 'rahul@owner.com', role: 'owner' },
  { name: 'Sneha Joshi', email: 'sneha@owner.com', role: 'owner' },
  { name: 'Vikram Patil', email: 'vikram@owner.com', role: 'owner' },
];

const tenants = [
  {
    name: 'Ananya Kulkarni',
    email: 'ananya@tenant.com',
    role: 'tenant',
    tenantProfile: {
      preferredLocation: 'Koregaon Park, Pune',
      budgetMin: 12000,
      budgetMax: 20000,
      moveInDate: new Date('2025-09-01'),
      bio: 'IT professional at TCS, neat and quiet. Non-smoker.',
    },
  },
  {
    name: 'Rohan Bhosale',
    email: 'rohan@tenant.com',
    role: 'tenant',
    tenantProfile: {
      preferredLocation: 'Hinjewadi, Pune',
      budgetMin: 8000,
      budgetMax: 14000,
      moveInDate: new Date('2025-08-15'),
      bio: 'Software engineer at Infosys Phase 1. Looking for a peaceful flatshare.',
    },
  },
  {
    name: 'Prachi Shirke',
    email: 'prachi@tenant.com',
    role: 'tenant',
    tenantProfile: {
      preferredLocation: 'Viman Nagar, Pune',
      budgetMin: 10000,
      budgetMax: 18000,
      moveInDate: new Date('2025-10-01'),
      bio: 'Freelance graphic designer, work from home. Looking for a calm area.',
    },
  },
  {
    name: 'Karan Mehta',
    email: 'karan@tenant.com',
    role: 'tenant',
    tenantProfile: {
      preferredLocation: 'Baner, Pune',
      budgetMin: 9000,
      budgetMax: 16000,
      moveInDate: new Date('2025-08-01'),
      bio: 'MBA student at Symbiosis. Early riser, clean and responsible.',
    },
  },
  {
    name: 'Neha Wagh',
    email: 'neha@tenant.com',
    role: 'tenant',
    tenantProfile: {
      preferredLocation: 'Kothrud, Pune',
      budgetMin: 7000,
      budgetMax: 12000,
      moveInDate: new Date('2025-09-15'),
      bio: 'Working at Wipro, vegetarian, prefer female flatmates.',
    },
  },
];

const listingsData = [
  {
    ownerIndex: 0,
    title: 'Furnished 1BHK in Koregaon Park',
    location: 'Koregaon Park, Pune',
    rent: 16000,
    availableFrom: new Date('2025-08-01'),
    roomType: 'single',
    furnishing: 'furnished',
    description: 'Well-maintained 1BHK flat in the heart of Koregaon Park. Walking distance to Osho Ashram, cafes, and restaurants. Peaceful society with security.',
    photos: [
      'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800',
      'https://images.unsplash.com/photo-1560185007-cde436f6a4d0?w=800',
    ],
  },
  {
    ownerIndex: 0,
    title: 'Spacious Double Room — Kalyani Nagar',
    location: 'Kalyani Nagar, Pune',
    rent: 13500,
    availableFrom: new Date('2025-09-01'),
    roomType: 'double',
    furnishing: 'semi-furnished',
    description: 'Large double room in a 3BHK flat. 2 other working professionals. Close to Phoenix Mall and Pune airport. All bills included.',
    photos: [
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800',
      'https://images.unsplash.com/photo-1484101403633-562f891dc89a?w=800',
    ],
  },
  {
    ownerIndex: 1,
    title: 'Studio Flat — Hinjewadi Phase 1',
    location: 'Hinjewadi Phase 1, Pune',
    rent: 11000,
    availableFrom: new Date('2025-07-15'),
    roomType: 'studio',
    furnishing: 'furnished',
    description: 'Self-contained studio opposite the IT park. Ideal for software engineers. 5-min walk to Infosys, Wipro, and Cognizant offices. 24/7 water and power backup.',
    photos: [
      'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800',
    ],
  },
  {
    ownerIndex: 1,
    title: 'Single Room in Wakad Flatshare',
    location: 'Wakad, Pune',
    rent: 8500,
    availableFrom: new Date('2025-08-01'),
    roomType: 'single',
    furnishing: 'semi-furnished',
    description: 'Clean single room in a 3BHK flat with 2 working professionals. Close to Wakad bridge, easy access to Hinjewadi IT park. WiFi included.',
    photos: [
      'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=800',
    ],
  },
  {
    ownerIndex: 2,
    title: 'Modern 1BHK — Viman Nagar',
    location: 'Viman Nagar, Pune',
    rent: 15000,
    availableFrom: new Date('2025-09-01'),
    roomType: 'single',
    furnishing: 'furnished',
    description: 'Brand-new 1BHK flat in a premium society in Viman Nagar. Gym, swimming pool, and club house. 10 mins from Pune airport and Lohegaon IT park.',
    photos: [
      'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800',
      'https://images.unsplash.com/photo-1613545325278-f24b0cae1224?w=800',
    ],
  },
  {
    ownerIndex: 2,
    title: 'Double Room — Baner Road',
    location: 'Baner, Pune',
    rent: 12000,
    availableFrom: new Date('2025-10-01'),
    roomType: 'double',
    furnishing: 'furnished',
    description: 'Bright double room in a 2BHK on Baner Road. Great connectivity to Balewadi and Aundh. Perfect for IT professionals or MBA students.',
    photos: [
      'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800',
    ],
  },
  {
    ownerIndex: 0,
    title: 'Affordable Single Room — Kothrud',
    location: 'Kothrud, Pune',
    rent: 9000,
    availableFrom: new Date('2025-08-15'),
    roomType: 'single',
    furnishing: 'semi-furnished',
    description: 'Cosy single room in Kothrud — one of Pune\'s most established residential areas. Close to Deccan Gymkhana, FC Road, and Karve Road. Quiet neighbourhood.',
    photos: [
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800',
    ],
  },
  {
    ownerIndex: 1,
    title: 'Shared Room — Aundh IT Hub',
    location: 'Aundh, Pune',
    rent: 6500,
    availableFrom: new Date('2025-09-15'),
    roomType: 'shared',
    furnishing: 'furnished',
    description: 'Budget-friendly shared room in Aundh. 3 flatmates total, all working professionals. Walking distance to D-Mart and the Aundh IT companies. Electricity and WiFi included.',
    photos: [
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800',
    ],
  },
  {
    ownerIndex: 2,
    title: 'Luxury Studio — Magarpatta City',
    location: 'Magarpatta City, Pune',
    rent: 19000,
    availableFrom: new Date('2025-08-01'),
    roomType: 'studio',
    furnishing: 'furnished',
    description: 'Premium studio inside Magarpatta City township. Gated community with parks, schools, and supermarkets. Perfect for Magarpatta IT park employees. Zero commute!',
    photos: [
      'https://images.unsplash.com/photo-1502672023488-70e25813eb80?w=800',
    ],
  },
  {
    ownerIndex: 0,
    title: 'Unfurnished 1BHK — Hadapsar',
    location: 'Hadapsar, Pune',
    rent: 10000,
    availableFrom: new Date('2025-09-01'),
    roomType: 'single',
    furnishing: 'unfurnished',
    description: 'Spacious unfurnished 1BHK near Fatimanagar, Hadapsar. Close to SP Infocity and Commerzone. Good for someone with own furniture who wants space and affordability.',
    photos: [
      'https://images.unsplash.com/photo-1560185893-a55cbc8c57e8?w=800',
    ],
  },
];

// ─── Seed Function ─────────────────────────────────────────────────────────────

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('✅ MongoDB connected');

  await Promise.all([
    User.deleteMany({}),
    Listing.deleteMany({}),
    CompatibilityScore.deleteMany({}),
    Interest.deleteMany({}),
    Message.deleteMany({}),
  ]);
  console.log('🗑️  Cleared existing data');

  const password = await bcrypt.hash('password123', 12);

  // Admin
  await User.create({ name: 'Admin User', email: 'admin@rentmatch.com', password, role: 'admin' });
  console.log('👤 Admin created: admin@rentmatch.com / password123');

  // Owners
  const createdOwners = await User.insertMany(owners.map(o => ({ ...o, password })));
  console.log(`🏠 ${createdOwners.length} owners created`);

  // Tenants
  const createdTenants = await User.insertMany(tenants.map(t => ({ ...t, password })));
  console.log(`🔍 ${createdTenants.length} tenants created`);

  // Listings
  const createdListings = await Listing.insertMany(
    listingsData.map(l => ({ ...l, owner: createdOwners[l.ownerIndex]._id, ownerIndex: undefined }))
  );
  console.log(`📋 ${createdListings.length} listings created`);

  // ── Compatibility Scores ──
  const scoreData = [
    // Ananya — prefers Koregaon Park, ₹12k–20k
    { tenant: createdTenants[0], listing: createdListings[0], score: 95, explanation: 'Koregaon Park is the exact preferred location and ₹16,000 fits well within the ₹12,000–₹20,000 budget. Excellent match.', computedBy: 'llm' },
    { tenant: createdTenants[0], listing: createdListings[1], score: 72, explanation: 'Kalyani Nagar is adjacent to Koregaon Park and ₹13,500 is within budget. Good location match.', computedBy: 'llm' },
    { tenant: createdTenants[0], listing: createdListings[8], score: 55, explanation: 'Magarpatta is farther from Koregaon Park but ₹19,000 is within budget ceiling.', computedBy: 'llm' },
    { tenant: createdTenants[0], listing: createdListings[3], score: 20, explanation: 'Wakad is on the other side of Pune and ₹8,500 is below the minimum budget preference.', computedBy: 'llm' },

    // Rohan — prefers Hinjewadi, ₹8k–14k
    { tenant: createdTenants[1], listing: createdListings[2], score: 97, explanation: 'Hinjewadi Phase 1 is the exact preferred location and ₹11,000 sits comfortably within the ₹8,000–₹14,000 budget. Perfect match.', computedBy: 'llm' },
    { tenant: createdTenants[1], listing: createdListings[3], score: 80, explanation: 'Wakad is very close to Hinjewadi with easy commute and ₹8,500 is at the lower end of budget. Strong match.', computedBy: 'llm' },
    { tenant: createdTenants[1], listing: createdListings[5], score: 55, explanation: 'Baner is near Hinjewadi but ₹12,000 is at the higher end of budget range.', computedBy: 'llm' },
    { tenant: createdTenants[1], listing: createdListings[0], score: 18, explanation: 'Koregaon Park is far from Hinjewadi and ₹16,000 exceeds the maximum budget of ₹14,000.', computedBy: 'llm' },

    // Prachi — prefers Viman Nagar, ₹10k–18k
    { tenant: createdTenants[2], listing: createdListings[4], score: 94, explanation: 'Viman Nagar is the exact preferred area and ₹15,000 is well within the ₹10,000–₹18,000 range. Excellent fit.', computedBy: 'llm' },
    { tenant: createdTenants[2], listing: createdListings[1], score: 75, explanation: 'Kalyani Nagar neighbours Viman Nagar and ₹13,500 is within budget. Good partial match.', computedBy: 'llm' },
    { tenant: createdTenants[2], listing: createdListings[8], score: 62, explanation: 'Magarpatta is a different part of Pune but ₹19,000 slightly exceeds the maximum budget.', computedBy: 'fallback' },

    // Karan — prefers Baner, ₹9k–16k
    { tenant: createdTenants[3], listing: createdListings[5], score: 96, explanation: 'Baner Road is the exact preferred location and ₹12,000 fits perfectly within ₹9,000–₹16,000. Outstanding match.', computedBy: 'llm' },
    { tenant: createdTenants[3], listing: createdListings[3], score: 70, explanation: 'Wakad is adjacent to Baner and ₹8,500 is just below the minimum budget but still reasonable.', computedBy: 'llm' },
    { tenant: createdTenants[3], listing: createdListings[7], score: 48, explanation: 'Aundh is close to Baner but ₹6,500 is well below the preferred budget minimum.', computedBy: 'llm' },
    { tenant: createdTenants[3], listing: createdListings[8], score: 22, explanation: 'Magarpatta is far from Baner and ₹19,000 exceeds the budget limit.', computedBy: 'llm' },

    // Neha — prefers Kothrud, ₹7k–12k
    { tenant: createdTenants[4], listing: createdListings[6], score: 93, explanation: 'Kothrud is the exact preferred location and ₹9,000 falls within the ₹7,000–₹12,000 budget. Great match.', computedBy: 'llm' },
    { tenant: createdTenants[4], listing: createdListings[7], score: 62, explanation: 'Aundh is close to Kothrud and ₹6,500 is just under the minimum budget. Decent match.', computedBy: 'llm' },
    { tenant: createdTenants[4], listing: createdListings[3], score: 40, explanation: 'Wakad is some distance from Kothrud preference and rent is within budget range.', computedBy: 'fallback' },
  ];

  await CompatibilityScore.insertMany(scoreData);
  console.log(`🤖 ${scoreData.length} compatibility scores created`);

  // ── Interests ──
  const interest1 = await Interest.create({ tenant: createdTenants[0]._id, listing: createdListings[0]._id, owner: createdOwners[0]._id, status: 'accepted', compatibilityScore: 95 });
  const interest2 = await Interest.create({ tenant: createdTenants[0]._id, listing: createdListings[8]._id, owner: createdOwners[2]._id, status: 'pending', compatibilityScore: 55 });
  const interest3 = await Interest.create({ tenant: createdTenants[1]._id, listing: createdListings[2]._id, owner: createdOwners[1]._id, status: 'accepted', compatibilityScore: 97 });
  const interest4 = await Interest.create({ tenant: createdTenants[2]._id, listing: createdListings[4]._id, owner: createdOwners[2]._id, status: 'accepted', compatibilityScore: 94 });
  const interest5 = await Interest.create({ tenant: createdTenants[2]._id, listing: createdListings[1]._id, owner: createdOwners[0]._id, status: 'declined', compatibilityScore: 75 });
  const interest6 = await Interest.create({ tenant: createdTenants[3]._id, listing: createdListings[5]._id, owner: createdOwners[2]._id, status: 'pending', compatibilityScore: 96 });
  const interest7 = await Interest.create({ tenant: createdTenants[4]._id, listing: createdListings[6]._id, owner: createdOwners[0]._id, status: 'accepted', compatibilityScore: 93 });

  console.log('❤️  7 interest requests created');

  // ── Chat Messages ──
  const chatSeeds = [
    // Ananya ↔ Rahul (Koregaon Park — accepted)
    { interest: interest1._id, sender: createdOwners[0]._id, text: 'Hi Ananya! Thanks for showing interest in the Koregaon Park flat. When are you available for a visit?' },
    { interest: interest1._id, sender: createdTenants[0]._id, text: 'Hi Rahul! I\'m free this Saturday or Sunday morning. Works for you?' },
    { interest: interest1._id, sender: createdOwners[0]._id, text: 'Saturday at 11 AM works perfectly. I\'ll share the exact address on WhatsApp. The society gate is near Lane 6.' },
    { interest: interest1._id, sender: createdTenants[0]._id, text: 'Great! Is there parking available in the society?' },
    { interest: interest1._id, sender: createdOwners[0]._id, text: 'Yes, visitor parking is available near the main gate. See you Saturday 🙂' },

    // Rohan ↔ Sneha (Hinjewadi — accepted)
    { interest: interest3._id, sender: createdOwners[1]._id, text: 'Hello Rohan! Your profile looks like a perfect fit for this flat. Which Infosys campus do you work at?' },
    { interest: interest3._id, sender: createdTenants[1]._id, text: 'Hi Sneha! I\'m at Infosys Phase 1, so this location is literally a 5-minute walk. Very excited about this!' },
    { interest: interest3._id, sender: createdOwners[1]._id, text: 'That\'s great! Are you okay with the semi-furnished setup? There\'s a bed and wardrobe but no fridge.' },
    { interest: interest3._id, sender: createdTenants[1]._id, text: 'That works for me. I have a mini fridge. Can I visit this week? Wednesday evening maybe?' },
    { interest: interest3._id, sender: createdOwners[1]._id, text: 'Wednesday at 7 PM is fine. I\'ll send you directions to the building. Looking forward to it! 👍' },

    // Prachi ↔ Vikram (Viman Nagar — accepted)
    { interest: interest4._id, sender: createdOwners[2]._id, text: 'Hi Prachi! Welcome. The studio is newly renovated. Are you a working professional or student?' },
    { interest: interest4._id, sender: createdTenants[2]._id, text: 'Hi Vikram! I\'m a freelance designer working from home. The society looks really calm — perfect for my kind of work.' },
    { interest: interest4._id, sender: createdOwners[2]._id, text: 'That\'s great, we have good WiFi infrastructure in the building — 100 Mbps fibre. You\'ll love it here.' },
    { interest: interest4._id, sender: createdTenants[2]._id, text: 'Amazing! What\'s the earliest move-in date available?' },
    { interest: interest4._id, sender: createdOwners[2]._id, text: '1st September is confirmed. Shall I block it for you? I\'ll need one month deposit to confirm. 🏠' },

    // Neha ↔ Rahul (Kothrud — accepted)
    { interest: interest7._id, sender: createdOwners[0]._id, text: 'Hi Neha! Thanks for the interest. Are you looking for a female-only flat or mixed is okay?' },
    { interest: interest7._id, sender: createdTenants[4]._id, text: 'Hi Rahul! I prefer female flatmates if possible. Is the current setup female-only?' },
    { interest: interest7._id, sender: createdOwners[0]._id, text: 'Yes, it\'s currently 2 girls in the flat. You\'d be the third. Very friendly and professional.' },
    { interest: interest7._id, sender: createdTenants[4]._id, text: 'That sounds ideal! I\'m vegetarian too — is cooking veggie food okay in the kitchen?' },
    { interest: interest7._id, sender: createdOwners[0]._id, text: 'Absolutely! It\'s a veg household 🙌 When can you come for a visit?' },
  ];

  await Message.insertMany(chatSeeds.map((m, i) => ({
    ...m,
    createdAt: new Date(Date.now() - (chatSeeds.length - i) * 1000 * 60 * 20),
  })));
  console.log(`💬 ${chatSeeds.length} chat messages seeded`);

  // ─── Summary ───────────────────────────────────────────────────────────────
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('✅  Seed complete! Pune data loaded.');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('\n👤 Admin');
  console.log('   admin@rentmatch.com / password123');
  console.log('\n🏠 Owners');
  owners.forEach(o => console.log(`   ${o.email} / password123`));
  console.log('\n🔍 Tenants');
  tenants.forEach(t => console.log(`   ${t.email} / password123`));
  console.log('\n📍 Locations seeded:');
  console.log('   Koregaon Park · Kalyani Nagar · Hinjewadi · Wakad');
  console.log('   Viman Nagar · Baner · Kothrud · Aundh · Magarpatta · Hadapsar');
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch(err => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
