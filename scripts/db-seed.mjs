// Local SQLite seed script using Node 24 built-in node:sqlite (zero native compilation)
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const dataDir = path.resolve(process.cwd(), 'data');
fs.mkdirSync(dataDir, { recursive: true });
const dbPath = path.join(dataDir, 'local.db');

const db = new DatabaseSync(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS spots (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    neighborhood TEXT NOT NULL,
    address TEXT NOT NULL,
    city TEXT NOT NULL,
    state TEXT NOT NULL,
    zip TEXT NOT NULL,
    lat REAL,
    lon REAL,
    order_price REAL,
    wing_count INTEGER,
    price_source TEXT,
    wing_night_days TEXT,
    wing_night_deal TEXT,
    founder_score REAL,
    last_updated TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS reviews (
    id TEXT PRIMARY KEY,
    spot_id TEXT NOT NULL,
    author TEXT NOT NULL,
    created_at TEXT NOT NULL,
    crispiness REAL NOT NULL,
    sauce_heat REAL NOT NULL,
    value_score REAL NOT NULL,
    favorite_sauce TEXT NOT NULL,
    style TEXT NOT NULL,
    note TEXT NOT NULL,
    FOREIGN KEY (spot_id) REFERENCES spots(id) ON DELETE CASCADE
  );
`);

const spots = [
  ['b-1', 'Keystone Pub & Grill', 'Easton Ave / Twp', '3259 Easton Ave, Bethlehem, PA 18020', 'Bethlehem', 'PA', '18020', 40.6661, -75.31159, 20.0, 10, 'Uber Eats Menu', 'Mon;Wed', '$0.85 jumbo wings (dine-in wing night)', 9.2, '2026-12-21'],
  ['b-2', 'Copperhead Grille', 'Center Valley / Rt 378', '5737 PA-378, Bethlehem, PA 18015', 'Bethlehem', 'PA', '18015', 40.53668, -75.3951, 14.98, 10, 'Direct Menu PDF', 'Tue', 'Tuesday Wing Specials', 8.7, '2026-12-21'],
  ['b-3', "P.J. Whelihan's Pub", 'SouthSide / Founders Way', '101 Founders Way, Bethlehem, PA 18017', 'Bethlehem', 'PA', '18017', 40.61402, -75.36759, 19.2, 10, 'Uber Eats Menu', 'Tue', 'Tuesday Half-Price Traditional Wings', 8.8, '2026-12-21'],
  ['b-4', 'King Wing', 'SouthSide', '129 E. 3rd St, Bethlehem, PA 18015', 'Bethlehem', 'PA', '18015', 40.61214, -75.37626, 15.99, 10, 'SkyTab Direct', 'Thu', 'SouthSide Combo Specials', 8.9, '2026-12-21'],
  ['b-5', 'The Steel Pub Sports Bar & Grille', 'SouthSide / SteelStacks', '320 E. 1st St, Bethlehem, PA 18015', 'Bethlehem', 'PA', '18015', 40.61412, -75.37369, 14.0, null, 'Slice Online Menu', 'Wed', 'Wednesday Game-Day Wing Specials', 8.4, '2026-12-21'],
  ['b-6', 'The Wooden Match', 'Historic Downtown', '61 W. Lehigh St, Bethlehem, PA 18018', 'Bethlehem', 'PA', '18018', 40.61652, -75.38242, 16.0, 12, 'Direct Menu', 'Thu', 'Thursday Craft Draft & Wing Night', 9.1, '2026-12-21'],
  ['b-7', 'The Flying Pig Tavern', 'North Bethlehem', '1480 Stefko Blvd, Bethlehem, PA 18017', 'Bethlehem', 'PA', '18017', 40.63362, -75.35215, 15.5, 8, 'Direct Menu PDF', '', '', 8.6, '2026-12-21'],
  ['b-8', "Fegley's Bethlehem Brew Works", 'Historic Downtown', '569 Main St, Bethlehem, PA 18018', 'Bethlehem', 'PA', '18018', 40.62184, -75.38201, 16.5, 10, 'Direct Menu', '', '', 8.5, '2026-12-21'],
  ['b-9', 'Wingstop', 'Bethlehem Twp', '3926 Linden St, Bethlehem, PA 18020', 'Bethlehem', 'PA', '18020', 40.64478, -75.31965, 14.19, 10, 'Wingstop Direct', 'Mon;Tue', '$0.70 boneless wing deals (Mon & Tue)', 8.1, '2026-12-21'],
  ['b-10', 'Machs Gute Pub', 'West Bethlehem', '1736 W. Union Blvd, Bethlehem, PA 18018', 'Bethlehem', 'PA', '18018', 40.62563, -75.40736, 15.0, 10, 'Direct Menu', 'Tue', 'Tuesday Local Pub Wing Night', 8.7, '2026-12-21'],
  ['b-11', "Joe's Tavern", 'Historic Downtown', '12 W. Broad St, Bethlehem, PA 18018', 'Bethlehem', 'PA', '18018', 40.62238, -75.37887, 14.0, 10, 'Direct Menu PDF', 'Mon', 'Monday Tavern Wing Special', 8.5, '2026-12-21'],
  ['b-12', "McCarthy's Red Stag Pub", 'Historic Downtown', '534 Main St, Bethlehem, PA 18018', 'Bethlehem', 'PA', '18018', 40.62129, -75.38188, 17.0, null, 'Toast Direct', '', '', 8.9, '2026-12-21'],
  ['b-13', 'Braveheart Highland Pub', 'Bethlehem Area / Hellertown', '430 Main St, Hellertown, PA 18055', 'Bethlehem', 'PA', '18055', 40.57711, -75.34093, 15.0, null, 'Direct Menu', 'Wed', 'Wednesday Highland Wing Night', 8.6, '2026-12-21'],
  ['b-14', 'Lehigh Pizza', 'SouthSide', '13 W. 3rd St, Bethlehem, PA 18015', 'Bethlehem', 'PA', '18015', 40.61199, -75.37906, 16.8, 10, 'Uber Eats / DoorDash', '', '', 8.0, '2026-12-21'],
  ['b-15', 'Pizza Como Sports Bar', 'West Bethlehem', '2166 W. Union Blvd, Bethlehem, PA 18018', 'Bethlehem', 'PA', '18018', 40.62645, -75.41945, 13.75, 8, 'Direct Menu', '', '', 8.2, '2026-12-21'],
  ['b-16', "Molly's Irish Grille & Sports Pub", 'SouthSide', '4 E. 4th St, Bethlehem, PA 18015', 'Bethlehem', 'PA', '18015', 40.61039, -75.37831, 10.0, 10, 'Sunday Wing Special', 'Sun', '$10 for 10 wings (Sunday Special)', 8.8, '2026-12-21'],
  ['b-17', "Miller's Ale House", 'Airport Rd / LV', '913 Airport Center Dr, Allentown/Bethlehem, PA 18109', 'Bethlehem', 'PA', '18109', 40.63803, -75.43989, 23.79, 12, 'Grubhub Menu', '', '', 8.1, '2026-12-21'],
];

const upsertSpot = db.prepare(`
  INSERT OR REPLACE INTO spots (
    id, name, neighborhood, address, city, state, zip, lat, lon,
    order_price, wing_count, price_source, wing_night_days, wing_night_deal,
    founder_score, last_updated
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

for (const row of spots) {
  upsertSpot.run(...row);
}

const upsertReview = db.prepare(`
  INSERT OR REPLACE INTO reviews (
    id, spot_id, author, created_at, crispiness, sauce_heat, value_score, favorite_sauce, style, note
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

upsertReview.run('rev-b1-1', 'b-1', 'LehighWingFan', '2026-12-18', 9.4, 9.2, 8.6, 'Garlic Parm', 'Bone-In', 'Super crispy even with heavy sauce. Best on wing night.');
upsertReview.run('rev-b3-1', 'b-3', 'SteelStacksEats', '2026-12-15', 8.5, 9.2, 8.5, 'Hot & Honey', 'Bone-In', 'Ask for extra crispy on Tuesday night and they hit every time.');

db.close();
console.log(`Seeded ${spots.length} wing spots and 2 community reviews into ${dbPath}`);
