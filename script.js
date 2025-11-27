// Fetch the directory structure and render the tree
async function fetchModelsStructure() {
    try {
        const response = await fetch('models-structure.json');
        if (!response.ok) {
            throw new Error('Failed to fetch directory structure');
        }
        const data = await response.json();
        // Extract lastUpdated and directory structure separately
        const { lastUpdated, ...directoryStructure } = data;
        return {
            lastUpdated: lastUpdated || null,
            structure: directoryStructure
        };
    } catch (error) {
        console.error('Error fetching models structure:', error);
        return null;
    }
}

// Check if a node is a leaf (has index.html)
function isLeaf(node) {
    return typeof node === 'object' && Object.keys(node).length === 0;
}

// Recursively build the tree HTML
function buildTreeHTML(data, basePath = 'models', level = 0) {
    if (!data || typeof data !== 'object') {
        return '';
    }

    const keys = Object.keys(data).sort();
    if (keys.length === 0) {
        return '';
    }

    let html = '<ul class="tree">';
    
    keys.forEach(key => {
        const node = data[key];
        const currentPath = basePath ? `${basePath}/${key}` : key;
        const isLeafNode = isLeaf(node);
        
        html += '<li class="tree-item">';
        
        if (isLeafNode) {
            // Leaf node - create a link to index.html
            const linkPath = `${currentPath}/index.html`;
            html += `<a href="${linkPath}" target="_blank" rel="noopener noreferrer" class="tree-link">`;
            html += `<span class="tree-icon">📄</span>`;
            html += `<span class="tree-name">${key}</span>`;
            html += '</a>';
        } else {
            // Non-leaf node - create a folder with children
            html += '<div class="tree-folder">';
            html += `<span class="tree-icon folder-icon">📁</span>`;
            html += `<span class="tree-name folder-name">${key}</span>`;
            html += '</div>';
            html += '<div class="tree-children">';
            html += buildTreeHTML(node, currentPath, level + 1);
            html += '</div>';
        }
        
        html += '</li>';
    });
    
    html += '</ul>';
    return html;
}

// Render the tree in the container
function renderTree(structure) {
    const container = document.getElementById('tree-container');
    
    if (!structure) {
        container.innerHTML = '<div class="error">Failed to load directory structure.</div>';
        return;
    }
    
    const treeHTML = buildTreeHTML(structure, 'models');
    container.innerHTML = treeHTML;
    
    // Add click handlers for folder expand/collapse
    const folderNames = container.querySelectorAll('.folder-name');
    folderNames.forEach(folderName => {
        folderName.addEventListener('click', function() {
            const folderItem = this.closest('.tree-item');
            const children = folderItem.querySelector('.tree-children');
            const folderIcon = folderItem.querySelector('.folder-icon');
            
            if (children) {
                children.classList.toggle('collapsed');
                folderIcon.textContent = children.classList.contains('collapsed') ? '📂' : '📁';
            }
        });
        
        // Make folders look clickable
        folderName.style.cursor = 'pointer';
    });
}

// Render the footer with timestamp
function renderFooter(timestamp) {
    const footer = document.getElementById('footer');
    if (footer && timestamp) {
        footer.textContent = `Last updated ${timestamp}`;
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', async function() {
    const result = await fetchModelsStructure();
    if (result) {
        renderTree(result.structure);
        renderFooter(result.lastUpdated);
    } else {
        renderTree(null);
    }
});

