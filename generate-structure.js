const fs = require('fs');
const path = require('path');

/**
 * Generate timestamp in format: YYYY-MM-DD @ HH:MM:SS
 */
function getTimestamp() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    
    return `${year}-${month}-${day} @ ${hours}:${minutes}:${seconds}`;
}

/**
 * Recursively scan a directory and build a tree structure
 * Leaf nodes (folders with index.html) are represented as empty objects {}
 */
function scanDirectory(dirPath, basePath = '') {
    const result = {};
    
    try {
        const entries = fs.readdirSync(dirPath, { withFileTypes: true });
        
        for (const entry of entries) {
            // Skip hidden files and the structure JSON file itself
            if (entry.name.startsWith('.') || entry.name === 'models-structure.json') {
                continue;
            }
            
            const fullPath = path.join(dirPath, entry.name);
            const relativePath = basePath ? `${basePath}/${entry.name}` : entry.name;
            
            if (entry.isDirectory()) {
                // Check if this directory contains index.html (making it a leaf)
                const indexPath = path.join(fullPath, 'index.html');
                if (fs.existsSync(indexPath)) {
                    // This is a leaf node - represent as empty object
                    result[entry.name] = {};
                } else {
                    // This is a branch node - recurse into it
                    result[entry.name] = scanDirectory(fullPath, relativePath);
                }
            }
        }
    } catch (error) {
        console.error(`Error scanning directory ${dirPath}:`, error);
    }
    
    return result;
}

// Generate the structure
const modelsPath = path.join(__dirname, 'models');
const structure = scanDirectory(modelsPath);

// Add timestamp to the structure
const structureWithTimestamp = {
    lastUpdated: getTimestamp(),
    ...structure
};

// Write to JSON file
const outputPath = path.join(__dirname, 'models-structure.json');
fs.writeFileSync(outputPath, JSON.stringify(structureWithTimestamp, null, 2), 'utf8');

console.log('Directory structure generated successfully!');
console.log(`Last updated: ${structureWithTimestamp.lastUpdated}`);
console.log(`Output written to: ${outputPath}`);

