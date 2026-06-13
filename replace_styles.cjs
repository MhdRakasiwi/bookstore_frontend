const fs = require('fs');
const path = require('path');

function processDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      processDir(fullPath);
    } else if (fullPath.endsWith('.vue')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      
      // Skip the ones we already styled heavily to avoid messing them up
      if (fullPath.includes('HomeView.vue') || fullPath.includes('DefaultLayout.vue') || fullPath.includes('BookCard.vue')) {
        continue;
      }

      // Backgrounds
      content = content.replace(/bg-slate-950\/60/g, "bg-[#EDE2C8]/60");
      content = content.replace(/bg-slate-950/g, "bg-[#F5EFE0]");
      content = content.replace(/bg-slate-900/g, "bg-[#FAF6EE]");
      content = content.replace(/bg-slate-800\/60/g, "bg-[#EDE2C8]");
      content = content.replace(/bg-slate-800/g, "bg-[#EDE2C8]");
      content = content.replace(/bg-slate-700/g, "bg-[#E0D0AC]");
      
      // Borders
      content = content.replace(/border-slate-800\/60/g, "border-[#DDD0B8]");
      content = content.replace(/border-slate-800/g, "border-[#DDD0B8]");
      content = content.replace(/border-slate-700/g, "border-[#E0D0AC]");
      content = content.replace(/border-slate-600/g, "border-[#E0D0AC]");
      
      // Text
      // text-white should become dark brown EXCEPT when inside bg-indigo-600
      // We can do this safely by first replacing all `text-white` with `text-[#3A2A1E]`
      // and then if it's on a button with bg-indigo-600, we'll fix it manually or with regex.
      // Actually, a simpler regex for buttons:
      content = content.replace(/text-slate-300/g, "text-[#6B4226]");
      content = content.replace(/text-slate-400/g, "text-[#8A5E35]");
      content = content.replace(/text-slate-500/g, "text-[#A97C55]");
      content = content.replace(/text-slate-600/g, "text-[#C4A87A]");
      
      content = content.replace(/text-white/g, "text-[#3A2A1E]");
      content = content.replace(/hover:text-white/g, "hover:text-[#3A2A1E]");
      content = content.replace(/hover:text-slate-300/g, "hover:text-[#6B4226]");
      content = content.replace(/hover:text-slate-400/g, "hover:text-[#8A5E35]");

      // Hovers bg
      content = content.replace(/hover:bg-slate-800/g, "hover:bg-[#E0D0AC]");
      
      // Indigo -> Maroon
      content = content.replace(/bg-indigo-600\/20/g, "bg-[#8B2121]/20");
      content = content.replace(/bg-indigo-600\/10/g, "bg-[#8B2121]/10");
      
      // For buttons with bg-indigo-600 text-[#3A2A1E], change text back to white (cream)
      // We'll just replace `bg-indigo-600` and then fix text colors on the same line if needed
      content = content.replace(/bg-indigo-600/g, "bg-[#8B2121] !text-[#FAF6EE]");
      content = content.replace(/hover:bg-indigo-500/g, "hover:bg-[#9E2B2B]");
      
      content = content.replace(/text-indigo-400/g, "text-[#8B2121]");
      content = content.replace(/text-indigo-500/g, "text-[#8B2121]");
      content = content.replace(/border-indigo-500\/30/g, "border-[#8B2121]/30");
      content = content.replace(/border-indigo-500/g, "border-[#8B2121]");
      content = content.replace(/shadow-indigo-500\/30/g, "shadow-[#8B2121]/30");
      content = content.replace(/hover:border-indigo-500/g, "hover:border-[#8B2121]");
      
      fs.writeFileSync(fullPath, content);
    }
  }
}

processDir(path.join(__dirname, 'src/views'));
processDir(path.join(__dirname, 'src/components'));
processDir(path.join(__dirname, 'src/layouts'));

console.log('Styles replaced globally!');
