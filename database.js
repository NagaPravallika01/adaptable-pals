const Database = require('better-sqlite3');
const path = require('path');
const bcrypt = require('bcryptjs');

const db = new Database(path.join(__dirname, '../adoptable_pals.db'));

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT DEFAULT 'user',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS pets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    breed TEXT NOT NULL,
    species TEXT NOT NULL,
    age TEXT NOT NULL,
    gender TEXT NOT NULL,
    size TEXT DEFAULT 'medium',
    description TEXT,
    health TEXT,
    vaccinated INTEGER DEFAULT 0,
    neutered INTEGER DEFAULT 0,
    microchipped INTEGER DEFAULT 0,
    location TEXT NOT NULL,
    image_url TEXT,
    adoption_fee REAL DEFAULT 0,
    available INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS adoption_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    pet_id INTEGER NOT NULL,
    address TEXT NOT NULL,
    phone TEXT NOT NULL,
    experience TEXT,
    reason TEXT,
    has_yard INTEGER DEFAULT 0,
    other_pets TEXT,
    status TEXT DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (pet_id) REFERENCES pets(id)
  );
`);

// Seed admin user
const adminExists = db.prepare('SELECT id FROM users WHERE email = ?').get('admin@adoptablepals.com');
if (!adminExists) {
  const hashedPwd = bcrypt.hashSync('Admin@123', 10);
  db.prepare('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)').run('Admin User', 'admin@adoptablepals.com', hashedPwd, 'admin');
  console.log('✅ Admin user created: admin@adoptablepals.com / Admin@123');
}

// Seed sample pets
const petCount = db.prepare('SELECT COUNT(*) as count FROM pets').get();
if (petCount.count === 0) {
  const pets = [
    {
      name: 'Buddy', breed: 'Golden Retriever', species: 'dog', age: '2 years', gender: 'male', size: 'large',
      description: 'Buddy is a friendly and energetic Golden Retriever who loves to play fetch and cuddle. He is great with kids and other dogs.',
      health: 'Excellent health, all vaccinations up to date, neutered.',
      vaccinated: 1, neutered: 1, microchipped: 1,
      location: 'Austin, TX', image_url: 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=600&h=400&fit=crop',
      adoption_fee: 150, available: 1
    },
    {
      name: 'Luna', breed: 'Siamese Mix', species: 'cat', age: '1 year', gender: 'female', size: 'small',
      description: 'Luna is a gentle and curious cat who loves to sit by the window and watch birds. She is affectionate once she gets to know you.',
      health: 'Healthy, vaccinated, spayed.',
      vaccinated: 1, neutered: 1, microchipped: 0,
      location: 'Denver, CO', image_url: 'https://images.unsplash.com/photo-1574158622682-e40e69881006?w=600&h=400&fit=crop',
      adoption_fee: 100, available: 1
    },
    {
      name: 'Max', breed: 'Labrador Mix', species: 'dog', age: '3 years', gender: 'male', size: 'large',
      description: 'Max is a playful and loyal dog who loves going for runs and hiking. He is house-trained and knows basic commands.',
      health: 'Great health, fully vaccinated.',
      vaccinated: 1, neutered: 0, microchipped: 1,
      location: 'Seattle, WA', image_url: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=600&h=400&fit=crop',
      adoption_fee: 120, available: 1
    },
    {
      name: 'Bella', breed: 'Persian Cat', species: 'cat', age: '4 years', gender: 'female', size: 'medium',
      description: 'Bella is a calm, dignified Persian cat who enjoys lounging and being pampered. She is perfect for a quiet home.',
      health: 'Healthy, regular check-ups, vaccinated.',
      vaccinated: 1, neutered: 1, microchipped: 1,
      location: 'Chicago, IL', image_url: 'https://images.unsplash.com/photo-1529778873920-4da4926a72c2?w=600&h=400&fit=crop',
      adoption_fee: 130, available: 1
    },
    {
      name: 'Charlie', breed: 'Beagle', species: 'dog', age: '1.5 years', gender: 'male', size: 'medium',
      description: 'Charlie is an enthusiastic Beagle with a nose for adventure. He is social, loves kids, and is still learning his manners.',
      health: 'Good health, vaccinated, neutered.',
      vaccinated: 1, neutered: 1, microchipped: 0,
      location: 'Portland, OR', image_url: 'https://images.unsplash.com/photo-1505628346881-b72b27e84530?w=600&h=400&fit=crop',
      adoption_fee: 110, available: 1
    },
    {
      name: 'Mochi', breed: 'Domestic Shorthair', species: 'cat', age: '6 months', gender: 'male', size: 'small',
      description: 'Mochi is a playful kitten who loves toy mice and cardboard boxes. He is very social and great with other cats.',
      health: 'Healthy kitten, first vaccinations done.',
      vaccinated: 1, neutered: 0, microchipped: 0,
      location: 'San Francisco, CA', image_url: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=600&h=400&fit=crop',
      adoption_fee: 85, available: 1
    },
    {
      name: 'Daisy', breed: 'Border Collie', species: 'dog', age: '4 years', gender: 'female', size: 'medium',
      description: 'Daisy is incredibly smart and loves learning new tricks. She needs an active family who can give her the exercise she craves.',
      health: 'Excellent health, all shots current.',
      vaccinated: 1, neutered: 1, microchipped: 1,
      location: 'Nashville, TN', image_url: 'https://images.unsplash.com/photo-1583512603805-3cc6b41f3edb?w=600&h=400&fit=crop',
      adoption_fee: 140, available: 1
    },
    {
      name: 'Oliver', breed: 'Maine Coon', species: 'cat', age: '2 years', gender: 'male', size: 'large',
      description: 'Oliver is a magnificent Maine Coon with a fluffy tail and a gentle giant personality. He loves being brushed and sitting on laps.',
      health: 'Healthy, vaccinated, neutered.',
      vaccinated: 1, neutered: 1, microchipped: 1,
      location: 'Boston, MA', image_url: 'https://images.unsplash.com/photo-1533738363-b7f9aef128ce?w=600&h=400&fit=crop',
      adoption_fee: 160, available: 1
    },
    {
      name: 'Coco', breed: 'Cockapoo', species: 'dog', age: '3 years', gender: 'female', size: 'small',
      description: 'Coco is an adorable Cockapoo who is hypoallergenic and great for families. She loves cuddles and short walks.',
      health: 'Good health, vaccinated.',
      vaccinated: 1, neutered: 1, microchipped: 0,
      location: 'Miami, FL', image_url: 'https://images.unsplash.com/photo-1546527868-ccb7ee7dfa6a?w=600&h=400&fit=crop',
      adoption_fee: 175, available: 1
    },
    {
      name: 'Whiskers', breed: 'Tabby Mix', species: 'cat', age: '5 years', gender: 'female', size: 'medium',
      description: 'Whiskers is a calm, independent cat who is low-maintenance and perfect for a busy household. She is sweet on her own terms.',
      health: 'Healthy, vaccinated, spayed.',
      vaccinated: 1, neutered: 1, microchipped: 1,
      location: 'Phoenix, AZ', image_url: 'https://images.unsplash.com/photo-1495360010541-f48722b34f7d?w=600&h=400&fit=crop',
      adoption_fee: 90, available: 1
    },
    {
      name: 'Rocky', breed: 'German Shepherd', species: 'dog', age: '5 years', gender: 'male', size: 'large',
      description: 'Rocky is a loyal and protective German Shepherd who is trained in basic obedience. He bonds deeply with his family.',
      health: 'Excellent health, fully vaccinated.',
      vaccinated: 1, neutered: 0, microchipped: 1,
      location: 'Dallas, TX', image_url: 'https://images.unsplash.com/photo-1589941013453-ec89f33b5e95?w=600&h=400&fit=crop',
      adoption_fee: 130, available: 1
    },
    {
      name: 'Noodle', breed: 'Holland Lop', species: 'other', age: '1 year', gender: 'male', size: 'small',
      description: 'Noodle is an adorable Holland Lop rabbit who loves fresh veggies and exploring. He is litter-trained and very gentle.',
      health: 'Healthy, vet checked.',
      vaccinated: 0, neutered: 1, microchipped: 0,
      location: 'Minneapolis, MN', image_url: 'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?w=600&h=400&fit=crop',
      adoption_fee: 60, available: 1
    }
  ];

  const insertPet = db.prepare(`
    INSERT INTO pets (name, breed, species, age, gender, size, description, health, vaccinated, neutered, microchipped, location, image_url, adoption_fee, available)
    VALUES (@name, @breed, @species, @age, @gender, @size, @description, @health, @vaccinated, @neutered, @microchipped, @location, @image_url, @adoption_fee, @available)
  `);

  const insertMany = db.transaction((pets) => {
    for (const pet of pets) insertPet.run(pet);
  });
  insertMany(pets);
  console.log('✅ Sample pets seeded');
}

module.exports = db;
