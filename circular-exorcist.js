#!/usr/bin/env node

/**
 * Circular Dependency Exorcist
 * Banishes dependency demons that haunt your codebase
 */

const fs = require('fs');
const path = require('path');

// Ghostbusters theme intensifies
function findCircularDependencies(dir = '.') {
    const visited = new Set();
    const recursionStack = new Set();
    const cycles = [];
    
    function hauntModule(modulePath, currentPath = []) {
        // Skip if we've already exorcised this spirit
        if (visited.has(modulePath)) return;
        
        // Oh no, we're trapped in a ghost loop!
        if (recursionStack.has(modulePath)) {
            const cycleStart = currentPath.indexOf(modulePath);
            cycles.push(currentPath.slice(cycleStart));
            return;
        }
        
        recursionStack.add(modulePath);
        currentPath.push(modulePath);
        
        try {
            // Look for the ghost in the machine (package.json)
            const packagePath = path.join(modulePath, 'package.json');
            if (fs.existsSync(packagePath)) {
                const pkg = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
                const deps = { ...pkg.dependencies, ...pkg.devDependencies };
                
                // Follow the ghostly trail of dependencies
                Object.keys(deps).forEach(dep => {
                    const depPath = path.join(dir, 'node_modules', dep);
                    if (fs.existsSync(depPath)) {
                        hauntModule(depPath, [...currentPath]);
                    }
                });
            }
        } catch (err) {
            // Some ghosts are shy
        }
        
        recursionStack.delete(modulePath);
        currentPath.pop();
        visited.add(modulePath);
    }
    
    // Start the séance from current directory
    hauntModule(path.resolve(dir));
    
    return cycles;
}

// Main ritual
const cycles = findCircularDependencies(process.cwd());

if (cycles.length > 0) {
    console.log('\n👻 DEMONIC CIRCULAR DEPENDENCIES DETECTED!\n');
    cycles.forEach((cycle, i) => {
        console.log(`Ghost Loop #${i + 1}:`);
        console.log(cycle.join(' → ') + ' → [BACK TO START]');
        console.log();
    });
    console.log('💀 Your dependencies are haunted! Time to break the curse.');
    process.exit(1);
} else {
    console.log('✅ No circular dependencies found. The codebase is cleansed!');
    process.exit(0);
}
