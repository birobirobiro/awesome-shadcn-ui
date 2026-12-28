const fs = require('fs');
const path = 'README.md';

let content;
try {
  content = fs.readFileSync(path, 'utf8');
} catch (err) {
  console.error(`Error reading README.md: ${err.message}`);
  process.exit(1);
}

// Split the content into lines
const lines = content.split('\n');
const updatedLines = [];

let inTable = false;

for (let line of lines) {
  if (line.startsWith('|')) {
    inTable = true;

    // Remove internal line breaks and extra spaces in cells
    const parts = line.split('|').map(cell => cell.replace(/\n/g, ' ').trim());

    // Rebuild the line with pipes, keeping one line per entry
    const formattedLine = '| ' + parts.filter((_, i) => i !== 0 && i !== parts.length - 1 || parts[i] !== '').join(' | ') + ' |';

    updatedLines.push(formattedLine);
  } else {
    if (inTable) {
      inTable = false;
    }
    updatedLines.push(line);
  }
}

// Overwrite README.md with the updated lines
try {
  fs.writeFileSync(path, updatedLines.join('\n'));
  console.log('README.md formatted successfully!');
} catch (err) {
  console.error(`Error writing README.md: ${err.message}`);
  process.exit(1);
}

// ---- Duplicate check ----
//
// Secondary defense against duplicate entries across sections. The submission
// form (src/app/api/submit-resource/route.ts) also checks duplicates, but
// direct commits bypass it — this catches those.
//
// Exits non-zero if any resource name or URL appears in more than one row,
// which fails the format-readme workflow.

// ---- Missing link check ----
//
// The weekly lychee run only checks links that exist, so a row whose Link cell
// is empty — or whose columns are shifted, pushing prose into it — passes every
// check silently and ships a resource nobody can open.

const malformed = findMalformedRows(updatedLines);
if (malformed.length > 0) {
  console.error('\nMalformed rows in README.md:');
  for (const row of malformed) {
    console.error(`  - ${row.section} → "${row.name}": ${row.reason}`);
  }
  console.error(
    '\nEvery entry needs a third column of the form [Link](https://...), and an existing Date cell must use UTC ISO 8601 (YYYY-MM-DDTHH:MM:SS.sssZ).',
  );
  process.exit(1);
}

const malformedTables = findMalformedTables(updatedLines);
if (malformedTables.length > 0) {
  console.error('\nMalformed tables in README.md:');
  for (const issue of malformedTables) {
    console.error(`  - ${issue.section} → line ${issue.line}: ${issue.reason}`);
  }
  console.error(
    '\nEvery table must start with "| Name | Description | Link | Date |" followed by a separator row; no rows may appear before the header.',
  );
  process.exit(1);
}

const duplicates = findDuplicates(updatedLines);
if (duplicates.length > 0) {
  console.error('\nDuplicate entries detected in README.md:');
  for (const dup of duplicates) {
    console.error(`  - ${dup.kind} "${dup.value}" appears in:`);
    for (const occ of dup.occurrences) {
      console.error(`      • ${occ.section} → "${occ.name}"`);
    }
  }
  console.error('\nEach resource name and URL must be unique across the whole README.');
  process.exit(1);
}

function findMalformedRows(allLines) {
  const results = [];
  let currentSection = '(before first section)';

  for (const line of allLines) {
    if (line.startsWith('## ')) {
      currentSection = line.replace(/^##\s+/, '').trim();
      continue;
    }

    if (!line.startsWith('|') || line.match(/^\|[\s-]+\|/)) continue;

    const parts = line.split('|').map(p => p.trim());
    const name = parts[1];
    if (!name || name.toLowerCase() === 'name') continue;

    // A submitted row has 3 cells (the Date column is appended on merge by
    // add-dates), a merged one has 4. Either way the link sits in cell 3.
    const cellCount = parts.length - 2;
    if (cellCount < 3 || cellCount > 4) {
      results.push({ section: currentSection, name, reason: `has ${cellCount} columns, expected 3 or 4` });
      continue;
    }

    const linkCell = parts[3];
    if (!linkCell) {
      results.push({ section: currentSection, name, reason: 'the Link cell is empty' });
      continue;
    }

    if (!/^\[Link\]\(https?:\/\/[^)]+\)$/.test(linkCell)) {
      results.push({
        section: currentSection,
        name,
        reason: `the Link cell is not a link: "${linkCell.slice(0, 60)}"`,
      });
      continue;
    }

    if (cellCount === 4) {
      const dateCell = parts[4] ?? '';
      if (!dateCell) {
        results.push({
          section: currentSection,
          name,
          reason: 'the Date cell is empty; omit the column instead of leaving a trailing | |',
        });
        continue;
      }
      if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(dateCell)) {
        results.push({
          section: currentSection,
          name,
          reason: `the Date "${dateCell}" is not UTC ISO 8601 (YYYY-MM-DDTHH:MM:SS.sssZ)`,
        });
      }
    }
  }

  return results;
}

function findMalformedTables(allLines) {
  const results = [];
  let currentSection = '(before first section)';
  let inTable = false;
  let expectingSeparator = false;
  let headerColumns = 0;

  for (let i = 0; i < allLines.length; i++) {
    const line = allLines[i];

    if (line.startsWith('## ')) {
      currentSection = line.replace(/^##\s+/, '').trim();
      inTable = false;
      expectingSeparator = false;
      headerColumns = 0;
      continue;
    }

    if (line.startsWith('|')) {
      const cells = line
        .split('|')
        .map((part) => part.trim())
        .slice(1, -1);

      if (!inTable) {
        const isHeader =
          line.endsWith('|') &&
          cells.length === 4 &&
          cells[0].toLowerCase() === 'name' &&
          cells[1].toLowerCase() === 'description' &&
          cells[2].toLowerCase() === 'link' &&
          cells[3].toLowerCase() === 'date';

        if (!isHeader) {
          results.push({
            section: currentSection,
            line: i + 1,
            reason:
              'table row appears before a valid "| Name | Description | Link | Date |" header',
          });
          continue;
        }

        inTable = true;
        expectingSeparator = true;
        headerColumns = cells.length;
        continue;
      }

      if (expectingSeparator) {
        if (!/^\|[\s:|-]+\|$/.test(line.trim())) {
          results.push({
            section: currentSection,
            line: i + 1,
            reason: 'missing table separator row after the header',
          });
        } else if (cells.length !== headerColumns) {
          results.push({
            section: currentSection,
            line: i + 1,
            reason: `separator has ${cells.length} columns, expected ${headerColumns}`,
          });
        }
        expectingSeparator = false;
      }
      continue;
    }

    if (inTable) {
      if (expectingSeparator) {
        results.push({
          section: currentSection,
          line: i + 1,
          reason: 'missing table separator row after the header',
        });
      }
      inTable = false;
      expectingSeparator = false;
      headerColumns = 0;
    }
  }

  if (inTable && expectingSeparator) {
    results.push({
      section: currentSection,
      line: allLines.length,
      reason: 'missing table separator row after the header',
    });
  }

  return results;
}

function findDuplicates(allLines) {
  const byName = new Map();
  const byUrl = new Map();
  let currentSection = '(before first section)';

  for (const line of allLines) {
    if (line.startsWith('## ')) {
      currentSection = line.replace(/^##\s+/, '').trim();
      continue;
    }

    if (!line.startsWith('|') || line.match(/^\|[\s-]+\|/)) continue;

    const parts = line.split('|').map(p => p.trim());
    if (parts.length < 2) continue;

    const name = parts[1];
    // Skip header rows ("Name") and empty rows
    if (!name || name.toLowerCase() === 'name') continue;

    const nameKey = name.toLowerCase();
    if (!byName.has(nameKey)) byName.set(nameKey, []);
    byName.get(nameKey).push({ section: currentSection, name });

    const urlMatch = line.match(/\[Link\]\(([^)]+)\)/);
    if (urlMatch) {
      const urlKey = urlMatch[1].toLowerCase();
      if (!byUrl.has(urlKey)) byUrl.set(urlKey, []);
      byUrl.get(urlKey).push({ section: currentSection, name });
    }
  }

  const results = [];
  for (const [key, occurrences] of byName) {
    if (occurrences.length > 1) {
      results.push({ kind: 'name', value: key, occurrences });
    }
  }
  for (const [key, occurrences] of byUrl) {
    if (occurrences.length > 1) {
      results.push({ kind: 'URL', value: key, occurrences });
    }
  }
  return results;
}
