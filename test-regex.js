const markdown = `
# 1. PROJECT OVERVIEW
This is the overview.
# 2. MODULE OVERVIEW
This is the module overview.
## 2.1 Submodule
Submodule content.
# 3. FUNCTIONAL REQUIREMENTS
| ID | Title |
`;
const parts = markdown.split(/(?=^#\s+)/m);
console.log(`Found ${parts.length} parts`);
for (let i = 0; i < parts.length; i++) {
  const match = parts[i].match(/^#\s+(.+?)\n([\s\S]*)$/);
  if (match) {
    console.log(`Section ${i}: ${match[1].trim()}`);
  } else {
    console.log(`Section ${i}: NO MATCH (length: ${parts[i].length})`);
  }
}
