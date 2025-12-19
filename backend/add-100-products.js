import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

// 100 products total: 10 categories x 10 products each
// Categories used (match current system):
// Bed, Cabinet, Chair, Decor, Lamp, Mirror, Rug, Shelf, Sofa, Table

const products = [
  // Sofa (10)
  { title: 'Modern Gray Sofa', description: 'Comfortable 3-seater modern gray fabric sofa.', price: 1299.99, category: 'Sofa', stock: 20 },
  { title: 'Classic Brown Leather Sofa', description: 'Elegant brown leather sofa with deep cushions.', price: 1899.99, category: 'Sofa', stock: 15 },
  { title: 'Compact 2-Seater Sofa', description: 'Space-saving 2-seater sofa for small living rooms.', price: 899.99, category: 'Sofa', stock: 25 },
  { title: 'L-Shaped Corner Sofa', description: 'Large L-shaped corner sofa with chaise.', price: 2199.99, category: 'Sofa', stock: 10 },
  { title: 'Minimalist White Sofa', description: 'Clean white minimalist sofa with firm cushions.', price: 1399.99, category: 'Sofa', stock: 18 },
  { title: 'Blue Velvet Sofa', description: 'Luxurious blue velvet 3-seater sofa.', price: 1599.99, category: 'Sofa', stock: 12 },
  { title: 'Family Sectional Sofa', description: 'Large sectional sofa perfect for family rooms.', price: 2499.99, category: 'Sofa', stock: 7 },
  { title: 'Black Faux Leather Sofa', description: 'Durable faux leather sofa with modern design.', price: 999.99, category: 'Sofa', stock: 30 },
  { title: 'Sleeper Sofa Bed', description: 'Convertible sofa bed for guests.', price: 1499.99, category: 'Sofa', stock: 14 },
  { title: 'Tufted Chesterfield Sofa', description: 'Classic chesterfield sofa with tufted back.', price: 1999.99, category: 'Sofa', stock: 11 },

  // Chair (10)
  { title: 'Ergonomic Office Chair', description: 'Adjustable ergonomic office chair with lumbar support.', price: 299.99, category: 'Chair', stock: 30 },
  { title: 'Classic Wooden Dining Chair', description: 'Solid wood dining chair with cushioned seat.', price: 149.99, category: 'Chair', stock: 40 },
  { title: 'Modern Lounge Chair', description: 'Comfortable lounge chair for living rooms.', price: 399.99, category: 'Chair', stock: 18 },
  { title: 'Accent Armchair', description: 'Colorful accent chair to brighten any room.', price: 349.99, category: 'Chair', stock: 12 },
  { title: 'Recliner Chair', description: 'Single-seat recliner with footrest.', price: 499.99, category: 'Chair', stock: 10 },
  { title: 'Mesh Office Chair', description: 'Breathable mesh back ergonomic chair.', price: 229.99, category: 'Chair', stock: 26 },
  { title: 'Bar Stool Chair', description: 'Tall bar stool with metal legs.', price: 129.99, category: 'Chair', stock: 35 },
  { title: 'Gaming Chair', description: 'Gaming chair with headrest and lumbar support.', price: 349.99, category: 'Chair', stock: 14 },
  { title: 'Wingback Chair', description: 'Classic wingback reading chair.', price: 399.99, category: 'Chair', stock: 9 },
  { title: 'Rattan Armchair', description: 'Rattan armchair with cushion.', price: 259.99, category: 'Chair', stock: 12 },

  // Table (10)
  { title: 'Modern Coffee Table', description: 'Glass top modern coffee table.', price: 249.99, category: 'Table', stock: 18 },
  { title: 'Wooden Dining Table', description: '6-seater solid wood dining table.', price: 799.99, category: 'Table', stock: 10 },
  { title: 'Compact Study Desk', description: 'Small study desk with drawer.', price: 199.99, category: 'Table', stock: 22 },
  { title: 'Extendable Dining Table', description: 'Extendable dining table for up to 8 people.', price: 999.99, category: 'Table', stock: 8 },
  { title: 'Round Coffee Table', description: 'Round coffee table with wooden legs.', price: 229.99, category: 'Table', stock: 16 },
  { title: 'Console Table', description: 'Entryway console table with shelf.', price: 179.99, category: 'Table', stock: 14 },
  { title: 'Side Table Set', description: 'Set of 2 nesting side tables.', price: 199.99, category: 'Table', stock: 20 },
  { title: 'Office Desk', description: 'Spacious office desk with cable management.', price: 349.99, category: 'Table', stock: 12 },
  { title: 'Glass Dining Table', description: 'Tempered glass dining table.', price: 699.99, category: 'Table', stock: 9 },
  { title: 'Marble Top Coffee Table', description: 'Elegant coffee table with marble top.', price: 399.99, category: 'Table', stock: 9 },

  // Bed (10)
  { title: 'Queen Size Bed Frame', description: 'Modern queen size bed frame with headboard.', price: 899.99, category: 'Bed', stock: 15 },
  { title: 'King Size Platform Bed', description: 'Low profile king size platform bed.', price: 1199.99, category: 'Bed', stock: 10 },
  { title: 'Single Bed with Storage', description: 'Single bed with drawers underneath.', price: 599.99, category: 'Bed', stock: 20 },
  { title: 'Bunk Bed', description: 'Sturdy bunk bed for kids room.', price: 799.99, category: 'Bed', stock: 12 },
  { title: 'Metal Bed Frame', description: 'Durable metal bed frame.', price: 349.99, category: 'Bed', stock: 25 },
  { title: 'Upholstered Bed', description: 'Fabric upholstered bed with soft headboard.', price: 999.99, category: 'Bed', stock: 14 },
  { title: 'Wooden Bed Frame', description: 'Solid wood bed frame with slats.', price: 799.99, category: 'Bed', stock: 16 },
  { title: 'Daybed with Trundle', description: 'Daybed with pull-out trundle bed.', price: 749.99, category: 'Bed', stock: 11 },
  { title: 'Minimalist Platform Bed', description: 'Simple platform bed with clean lines.', price: 699.99, category: 'Bed', stock: 17 },
  { title: 'Rustic Farmhouse Bed', description: 'Farmhouse style wooden bed.', price: 1099.99, category: 'Bed', stock: 8 },

  // Cabinet (10)
  { title: 'Wardrobe Closet', description: 'Spacious wardrobe with sliding doors.', price: 899.99, category: 'Cabinet', stock: 12 },
  { title: 'Storage Cabinet', description: 'Tall storage cabinet with adjustable shelves.', price: 599.99, category: 'Cabinet', stock: 18 },
  { title: 'Kitchen Cabinet', description: 'Modern kitchen cabinet with glass doors.', price: 799.99, category: 'Cabinet', stock: 10 },
  { title: 'Display Cabinet', description: 'Elegant display cabinet for showcasing collectibles.', price: 649.99, category: 'Cabinet', stock: 14 },
  { title: 'Filing Cabinet', description: 'Office filing cabinet with multiple drawers.', price: 349.99, category: 'Cabinet', stock: 22 },
  { title: 'TV Stand Cabinet', description: 'Modern TV stand with storage compartments.', price: 449.99, category: 'Cabinet', stock: 16 },
  { title: 'Bathroom Cabinet', description: 'Wall-mounted bathroom cabinet with mirror.', price: 279.99, category: 'Cabinet', stock: 20 },
  { title: 'Shoe Cabinet', description: 'Organized shoe storage cabinet with compartments.', price: 329.99, category: 'Cabinet', stock: 19 },
  { title: 'Media Cabinet', description: 'Entertainment center cabinet for TV and media equipment.', price: 699.99, category: 'Cabinet', stock: 11 },
  { title: 'Tool Cabinet', description: 'Heavy-duty tool storage cabinet for garage.', price: 499.99, category: 'Cabinet', stock: 14 },

  // Lamp (10)
  { title: 'Floor Lamp', description: 'Modern floor lamp with adjustable height.', price: 129.99, category: 'Lamp', stock: 25 },
  { title: 'Table Lamp', description: 'Elegant table lamp perfect for bedside.', price: 79.99, category: 'Lamp', stock: 30 },
  { title: 'Desk Lamp', description: 'LED desk lamp with adjustable arm.', price: 59.99, category: 'Lamp', stock: 35 },
  { title: 'Ceiling Lamp', description: 'Modern ceiling lamp with dimmable LEDs.', price: 199.99, category: 'Lamp', stock: 20 },
  { title: 'Chandelier', description: 'Elegant crystal chandelier.', price: 899.99, category: 'Lamp', stock: 6 },
  { title: 'Pendant Lamp', description: 'Stylish pendant lamp for kitchen islands.', price: 149.99, category: 'Lamp', stock: 22 },
  { title: 'Reading Lamp', description: 'Adjustable reading lamp with focused light.', price: 89.99, category: 'Lamp', stock: 28 },
  { title: 'Wall Lamp', description: 'Decorative wall-mounted lamp.', price: 119.99, category: 'Lamp', stock: 24 },
  { title: 'LED Strip Lamp', description: 'Color-changing LED strip with remote.', price: 49.99, category: 'Lamp', stock: 40 },
  { title: 'Nightstand Lamp', description: 'Compact lamp with USB charging port.', price: 69.99, category: 'Lamp', stock: 32 },

  // Shelf (10)
  { title: 'Wall Shelf', description: 'Floating wall shelf for displaying items.', price: 79.99, category: 'Shelf', stock: 30 },
  { title: 'Bookshelf', description: 'Tall bookshelf with multiple shelves.', price: 399.99, category: 'Shelf', stock: 15 },
  { title: 'Corner Shelf', description: 'Space-saving corner shelf unit.', price: 129.99, category: 'Shelf', stock: 22 },
  { title: 'Floating Shelf Set', description: 'Set of 3 floating shelves.', price: 149.99, category: 'Shelf', stock: 18 },
  { title: 'Ladder Shelf', description: 'Decorative ladder-style shelf.', price: 199.99, category: 'Shelf', stock: 16 },
  { title: 'Bathroom Shelf', description: 'Wall-mounted bathroom shelf.', price: 49.99, category: 'Shelf', stock: 35 },
  { title: 'Kitchen Shelf', description: 'Kitchen wall shelf with hooks.', price: 89.99, category: 'Shelf', stock: 25 },
  { title: 'Display Shelf', description: 'Glass display shelf.', price: 179.99, category: 'Shelf', stock: 20 },
  { title: 'Cube Shelf', description: 'Modular cube shelf system.', price: 249.99, category: 'Shelf', stock: 14 },
  { title: 'Bamboo Shelf', description: 'Eco-friendly bamboo shelf.', price: 159.99, category: 'Shelf', stock: 17 },

  // Mirror (10)
  { title: 'Full Length Mirror', description: 'Tall full-length mirror for bedrooms.', price: 199.99, category: 'Mirror', stock: 20 },
  { title: 'Wall Mirror', description: 'Decorative wall mirror with ornate frame.', price: 149.99, category: 'Mirror', stock: 18 },
  { title: 'Bathroom Mirror', description: 'LED bathroom mirror with anti-fog feature.', price: 299.99, category: 'Mirror', stock: 12 },
  { title: 'Vanity Mirror', description: 'Lighted vanity mirror with magnification.', price: 179.99, category: 'Mirror', stock: 15 },
  { title: 'Round Mirror', description: 'Stylish round mirror with modern frame.', price: 129.99, category: 'Mirror', stock: 22 },
  { title: 'Mirror Set', description: 'Set of 3 decorative wall mirrors.', price: 249.99, category: 'Mirror', stock: 10 },
  { title: 'Floor Mirror', description: 'Freestanding floor mirror with tilt.', price: 219.99, category: 'Mirror', stock: 14 },
  { title: 'Entryway Mirror', description: 'Large entryway mirror.', price: 349.99, category: 'Mirror', stock: 8 },
  { title: 'Compact Mirror', description: 'Small compact wall mirror.', price: 79.99, category: 'Mirror', stock: 25 },
  { title: 'Decorative Mirror', description: 'Ornate decorative mirror.', price: 199.99, category: 'Mirror', stock: 16 },

  // Rug (10)
  { title: 'Area Rug', description: 'Large area rug perfect for living rooms.', price: 399.99, category: 'Rug', stock: 15 },
  { title: 'Runner Rug', description: 'Long runner rug for hallways.', price: 149.99, category: 'Rug', stock: 20 },
  { title: 'Bedroom Rug', description: 'Soft bedroom rug with plush texture.', price: 299.99, category: 'Rug', stock: 18 },
  { title: 'Kitchen Rug', description: 'Non-slip kitchen rug.', price: 89.99, category: 'Rug', stock: 25 },
  { title: 'Bathroom Rug', description: 'Absorbent bathroom rug.', price: 49.99, category: 'Rug', stock: 30 },
  { title: 'Persian Rug', description: 'Traditional Persian-style area rug.', price: 899.99, category: 'Rug', stock: 5 },
  { title: 'Modern Rug', description: 'Contemporary rug with geometric patterns.', price: 349.99, category: 'Rug', stock: 12 },
  { title: 'Outdoor Rug', description: 'Weather-resistant outdoor rug.', price: 199.99, category: 'Rug', stock: 16 },
  { title: 'Round Rug', description: 'Circular area rug.', price: 279.99, category: 'Rug', stock: 14 },
  { title: 'Kids Rug', description: 'Colorful kids rug with fun patterns.', price: 129.99, category: 'Rug', stock: 22 },

  // Decor (10)
  { title: 'Wall Art Set', description: 'Set of 3 framed wall art pieces.', price: 199.99, category: 'Decor', stock: 20 },
  { title: 'Throw Pillows Set', description: 'Set of 4 decorative throw pillows.', price: 79.99, category: 'Decor', stock: 30 },
  { title: 'Vase Set', description: 'Elegant set of 3 decorative vases.', price: 149.99, category: 'Decor', stock: 25 },
  { title: 'Candle Holder Set', description: 'Set of decorative candle holders.', price: 59.99, category: 'Decor', stock: 35 },
  { title: 'Photo Frame Set', description: 'Set of 5 matching photo frames.', price: 49.99, category: 'Decor', stock: 40 },
  { title: 'Plant Stand', description: 'Decorative plant stand for indoor plants.', price: 89.99, category: 'Decor', stock: 28 },
  { title: 'Wall Clock', description: 'Modern wall clock with silent movement.', price: 129.99, category: 'Decor', stock: 22 },
  { title: 'Decorative Bowl Set', description: 'Set of decorative bowls for display.', price: 99.99, category: 'Decor', stock: 26 },
  { title: 'Curtain Set', description: 'Complete curtain set with hardware.', price: 199.99, category: 'Decor', stock: 18 },
  { title: 'Throw Blanket', description: 'Cozy throw blanket for sofas and beds.', price: 69.99, category: 'Decor', stock: 32 },
];

async function main() {
  let connection;
  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'buyandsell2',
      port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
    });

    console.log('✅ Connected to database');

    let inserted = 0;
    let skipped = 0;

    for (const product of products) {
      const [existing] = await connection.execute(
        'SELECT id FROM products WHERE name = ?',
        [product.title]
      );

      if (existing.length > 0) {
        skipped++;
        continue;
      }

      await connection.execute(
        `INSERT INTO products (name, description, price, category, stock)
         VALUES (?, ?, ?, ?, ?)`,
        [
          product.title,
          product.description,
          product.price,
          product.category,
          product.stock,
        ]
      );
      inserted++;
    }

    console.log(`\n✅ Inserted ${inserted} new products`);
    console.log(`⚠️  Skipped ${skipped} existing products`);

    const [counts] = await connection.execute(
      'SELECT category, COUNT(*) as count FROM products GROUP BY category ORDER BY category'
    );
    console.log('\n📊 Products by category:');
    counts.forEach(row => {
      console.log(`  ${row.category}: ${row.count} products`);
    });

    await connection.end();
    console.log('\n🔌 Connection closed');
  } catch (err) {
    console.error('❌ Error:', err.message);
    if (connection) await connection.end();
    process.exit(1);
  }
}

main();
