#!/usr/bin/env node
// Git clean filter: removes PRIVATE blocks so they stay in the local working copy only.
// Registered by tools/setup.sh and applied to *.html, *.js, *.css via .gitattributes.
//
// Block markers (open and close may use any of the three styles):
//   <!-- PRIVATE --> ... <!-- /PRIVATE -->      HTML
//   /* PRIVATE */   ... /* /PRIVATE */          JS / CSS
//   // PRIVATE      ... // /PRIVATE             JS, each marker on its own line
//
// A block whose markers sit on their own lines is removed together with those lines.
// Any leftover or misspelled marker (the word PRIVATE in capitals) makes the filter
// fail, so git refuses to stage the file instead of committing a private note.
//
// Usage:
//   node tools/strip-private.js [path]          filter mode: stdin -> stdout (path only used in errors)
//   node tools/strip-private.js --list <paths>  print the blocks that would be withheld

const fs = require('fs');

const OPEN = String.raw`(?:<!--\s*PRIVATE\s*-->|\/\*\s*PRIVATE\s*\*\/|\/\/[ \t]*PRIVATE[ \t]*(?=\r?\n|$))`;
const CLOSE = String.raw`(?:<!--\s*\/PRIVATE\s*-->|\/\*\s*\/PRIVATE\s*\*\/|\/\/[ \t]*\/PRIVATE[ \t]*(?=\r?\n|$))`;
const BLOCK = new RegExp(`${OPEN}[\\s\\S]*?${CLOSE}`, 'g');

function lineOf(text, index) {
    return text.slice(0, index).split('\n').length;
}

// Returns { output, blocks: [{ line, text }] } or throws with a list of problems.
function strip(text, name) {
    const blocks = [];
    const output = text.replace(BLOCK, (match, offset) => {
        blocks.push({ line: lineOf(text, offset), text: match });
        return '\0' + match.length + '\0'; // placeholder, resolved below so line numbers stay correct
    });

    // Remove placeholders, taking whole lines when a block occupies them alone.
    const cleaned = output.replace(/([ \t]*)\0\d+\0([ \t]*)(\r?\n|$)?/g, (match, before, after, eol, offset, str) => {
        const atLineStart = offset === 0 || str[offset - 1] === '\n';
        const atLineEnd = eol !== undefined;
        if (atLineStart && atLineEnd) return '';     // block on its own lines: drop them entirely
        if (atLineEnd) return eol;                    // block at end of a line: drop trailing whitespace too
        return before + after;                        // block mid-line
    });

    const leftovers = [];
    const leftover = /\bPRIVATE\b/g;
    let m;
    while ((m = leftover.exec(cleaned)) !== null) {
        const lineStart = cleaned.lastIndexOf('\n', m.index) + 1;
        const lineEnd = cleaned.indexOf('\n', m.index);
        leftovers.push(`  line ~${lineOf(cleaned, m.index)}: ${cleaned.slice(lineStart, lineEnd === -1 ? undefined : lineEnd).trim()}`);
    }
    if (leftovers.length) {
        throw new Error(
            `strip-private: unmatched or malformed PRIVATE marker in ${name} (line numbers are after stripping):\n` +
            leftovers.join('\n')
        );
    }
    return { output: cleaned, blocks };
}

function listMode(paths) {
    let failed = false;
    for (const path of paths) {
        const text = fs.readFileSync(path, 'utf8');
        if (!text.includes('PRIVATE')) continue;
        try {
            for (const block of strip(text, path).blocks) {
                console.log(`--- ${path}:${block.line}`);
                console.log(block.text.replace(/\r/g, ''));
            }
        } catch (err) {
            console.error(err.message);
            failed = true;
        }
    }
    process.exit(failed ? 1 : 0);
}

function filterMode(name) {
    const input = fs.readFileSync(0);
    // Fast path: pass files without markers through byte-for-byte.
    if (!input.includes('PRIVATE')) {
        process.stdout.write(input);
        return;
    }
    try {
        process.stdout.write(strip(input.toString('utf8'), name).output);
    } catch (err) {
        console.error(err.message);
        process.exit(1);
    }
}

const args = process.argv.slice(2);
if (args[0] === '--list') {
    listMode(args.slice(1));
} else {
    filterMode(args[0] || '<stdin>');
}
