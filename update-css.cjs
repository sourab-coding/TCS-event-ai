const fs = require('fs');
const css = `
html[data-theme="light"] { filter: invert(1) hue-rotate(180deg); background-color: #fff; }
html[data-theme="light"] img, html[data-theme="light"] video, html[data-theme="light"] canvas, html[data-theme="light"] svg, html[data-theme="light"] .no-invert { filter: invert(1) hue-rotate(180deg); }
`;
const content = fs.readFileSync('src/index.css', 'utf8');
fs.writeFileSync('src/index.css', css + content);
console.log('Successfully updated index.css');
