const fs = require('fs');
const html = fs.readFileSync('dist/index.html', 'utf8');
// To find the exact element in the react tree, we can just look at the component structure.
// Better yet, I can write a short script that imports the App component? No, no DOM.
