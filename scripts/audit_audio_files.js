const fs = require('fs');
const path = require('path');

const dirPath = path.join(__dirname, '..', '( compressed) Cambridge listeing audio ( GT) Part by Part');

const files = fs.readdirSync(dirPath);

// Matrix: Books 12 to 21, Tests 1 to 4, Parts 1 to 4
const matrix = {};
for (let b = 12; b <= 21; b++) {
  matrix[b] = {};
  for (let t = 1; t <= 4; t++) {
    matrix[b][t] = { 1: null, 2: null, 3: null, 4: null };
  }
}

const fullTestFiles = [];
const unparsed = [];

files.forEach(filename => {
  if (!filename.toLowerCase().endsWith('.mp3')) return;

  let book = null;
  let test = null;
  let part = null;

  // Flexible regex matching:
  // e.g. cambridge-ielts-19-academic-listening-4-audio-2-
  // e.g. cambridge-ielts-20-academic-listening-2-audio1
  // e.g. cambridge-ielts-20-academic-listening-2-audio-part-2
  // e.g. cambridge-ielts-14-academic-listening-2-audio-4-trimmed
  const m1 = filename.match(/cambridge-ielts-(\d+)-(?:academic-)?listening-(\d+)-audio(?:-part)?-?(\d+)/i);
  if (m1) {
    book = parseInt(m1[1], 10);
    test = parseInt(m1[2], 10);
    part = parseInt(m1[3], 10);
  }

  // IELTS 18 Track 01.mp3
  if (!book) {
    const m2 = filename.match(/IELTS\s+(\d+)\s+Track\s+(\d+)/i);
    if (m2) {
      book = parseInt(m2[1], 10);
      const track = parseInt(m2[2], 10);
      test = Math.ceil(track / 4);
      part = ((track - 1) % 4) + 1;
    }
  }

  // Cambridge 21 Test 1.mp3 (Full test or part?)
  if (!book) {
    const m3 = filename.match(/Cambridge\s+(\d+)\s+Test\s+(\d+)(?:\s*Part\s*(\d+))?\.mp3/i);
    if (m3) {
      book = parseInt(m3[1], 10);
      test = parseInt(m3[2], 10);
      if (m3[3]) {
        part = parseInt(m3[3], 10);
      } else {
        const fullPath = path.join(dirPath, filename);
        const stats = fs.statSync(fullPath);
        fullTestFiles.push({ filename, book, test, sizeMB: (stats.size / 1024 / 1024).toFixed(2) });
        return;
      }
    }
  }

  if (book && test && part && matrix[book] && matrix[book][test]) {
    matrix[book][test][part] = filename;
  } else {
    unparsed.push(filename);
  }
});

console.log('================================================================');
console.log('COMPREHENSIVE AUDIT REPORT: CAMBRIDGE 12–21 PART-BY-PART AUDIO');
console.log('================================================================');

let totalCompleteTests = 0;
let totalPartsPresent = 0;

for (let b = 12; b <= 21; b++) {
  console.log(`\n📘 CAMBRIDGE ${b}:`);
  for (let t = 1; t <= 4; t++) {
    const presentParts = [1, 2, 3, 4].filter(p => matrix[b][t][p] !== null);
    const missingParts = [1, 2, 3, 4].filter(p => matrix[b][t][p] === null);
    totalPartsPresent += presentParts.length;

    if (presentParts.length === 4) {
      totalCompleteTests++;
      console.log(`  ✅ Test ${t}: 100% Complete (Part 1, Part 2, Part 3, Part 4)`);
    } else if (presentParts.length === 0) {
      console.log(`  ❌ Test ${t}: COMPLETELY MISSING (Part 1, 2, 3, 4)`);
    } else {
      console.log(`  ⚠️ Test ${t}: Partially Missing -> Present: [Part ${presentParts.join(', ')}], MISSING: [Part ${missingParts.join(', ')}]`);
    }
  }
}

console.log('\n================================================================');
console.log(`TOTAL STATS:`);
console.log(`  - Total Tests 100% Complete: ${totalCompleteTests} / 40 tests`);
console.log(`  - Total Individual Parts Present: ${totalPartsPresent} / 160 parts`);
console.log(`  - Total Individual Parts Missing: ${160 - totalPartsPresent} / 160 parts`);

if (fullTestFiles.length > 0) {
  console.log(`\n📀 Full Test (Unsplit) Audio Files in Folder (${fullTestFiles.length}):`);
  fullTestFiles.forEach(f => {
    console.log(`  - ${f.filename} (Cambridge ${f.book} Test ${f.test}, Size: ${f.sizeMB} MB)`);
  });
}

if (unparsed.length > 0) {
  console.log(`\n❓ Unparsed Files (${unparsed.length}):`);
  unparsed.forEach(f => console.log(`  - ${f}`));
}
