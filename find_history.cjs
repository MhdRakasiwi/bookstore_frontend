const fs = require('fs');
const path = require('path');

const historyDir = 'C:\\Users\\user\\AppData\\Roaming\\Code\\User\\History';
const targetProjectPath = 'd:\\Data\\PROYEK\\bookstore-frontend';

const targetFiles = [
  'src\\style.css',
  'src\\layouts\\DefaultLayout.vue',
  'src\\views\\HomeView.vue',
  'src\\components\\books\\BookCard.vue',
  'src\\views\\BooksView.vue',
  'src\\views\\CartView.vue',
  'src\\views\\CheckoutView.vue',
  'src\\views\\auth\\LoginView.vue',
  'src\\views\\auth\\RegisterView.vue',
  'src\\router\\index.ts'
].map(f => path.join(targetProjectPath, f).toLowerCase());

const dirs = fs.readdirSync(historyDir);

dirs.forEach(d => {
  const dPath = path.join(historyDir, d);
  if (!fs.statSync(dPath).isDirectory()) return;
  
  const entriesFile = path.join(dPath, 'entries.json');
  if (fs.existsSync(entriesFile)) {
    try {
      const data = JSON.parse(fs.readFileSync(entriesFile, 'utf8'));
      const resource = data.resource.toLowerCase();
      // data.resource looks like "file:///d%3A/Data/PROYEK/bookstore-frontend/..."
      // Let's decode it
      const decodedResource = decodeURIComponent(resource).replace('file:///', '').replace(/\//g, '\\');
      
      if (decodedResource.includes('bookstore-frontend')) {
          console.log(`Folder: ${d} -> ${decodedResource}`);
          // Print entries
          data.entries.forEach(e => {
             console.log(`  Entry: ${e.id} (timestamp: ${new Date(e.timestamp).toISOString()})`);
          });
      }
    } catch(e) {}
  }
});
