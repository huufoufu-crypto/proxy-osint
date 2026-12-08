import fs from 'fs';

const files = ['lib/formatters.mjs', 'lib/botCore.mjs', 'lib/config.mjs', 'api/bots.mjs'];
let count = 0;

files.forEach(file => {
    if (fs.existsSync(file)) {
        let content = fs.readFileSync(file, 'utf8');
        
        // Strings replace karo
        content = content.replace(/ICMR InfoHub/g, 'Proxy InfoHub');
        content = content.replace(/ICMR INFOHUB/g, 'PROXY INFOHUB');
        
        fs.writeFileSync(file, content);
        count++;
        console.log(`✅ Updated: ${file}`);
    }
});

console.log(`\n🎉 Total ${count} files updated with new name!`);
