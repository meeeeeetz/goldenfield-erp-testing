const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const fs = require('fs');
const pool = require('../config/database');
const { uploadFile } = require('../utils/supabaseStorage');

async function migratePassbookPhotos() {
    const photosDir = path.join(__dirname, '..', 'passbook-photos');
    if (!fs.existsSync(photosDir)) {
        console.log('No local passbook-photos directory found:', photosDir);
        return;
    }

    const files = fs.readdirSync(photosDir).filter(f => f.endsWith('.webp'));
    if (files.length === 0) {
        console.log('No local passbook .webp files found.');
        return;
    }

    const pagesRes = await pool.query(`
        SELECT code_book_page,
               BOOL_OR(link IS NOT NULL AND link <> '') AS has_link
        FROM passbook_statements
        WHERE code_book_page IS NOT NULL AND code_book_page <> ''
        GROUP BY code_book_page
    `);

    const sanitize = (v) => String(v).replace(/[^a-zA-Z0-9]/g, '');
    const pageByKey = new Map();
    for (const row of pagesRes.rows) {
        const parts = String(row.code_book_page).trim().split(/\s+/);
        const key = parts.map(sanitize).join('_');
        pageByKey.set(key, { code: row.code_book_page, parts, hasLink: row.has_link });
    }

    for (const file of files) {
        const key = file.replace(/\.webp$/i, '');
        const page = pageByKey.get(key);
        if (!page) {
            console.log(`SKIP ${file}: no matching passbook_statements.code_book_page`);
            continue;
        }
        if (page.hasLink) {
            console.log(`SKIP ${file}: already linked (${page.code})`);
            continue;
        }
        const [bankCode, bookNo, pageNo] = page.parts;
        const destination = `passbook-photos/${bankCode}_${bookNo}_${pageNo}/migrated_${file}`;
        const buffer = fs.readFileSync(path.join(photosDir, file));
        const result = await uploadFile(buffer, destination, { contentType: 'image/webp' });
        const update = await pool.query(
            `UPDATE passbook_statements SET link = $1 WHERE code_book_page = $2`,
            [result.publicUrl, page.code]
        );
        console.log(`MIGRATED ${file} -> ${page.code} updatedRows=${update.rowCount} url=${result.publicUrl}`);
    }
}

migratePassbookPhotos()
    .then(() => pool.end())
    .catch(async (err) => {
        console.error('Migration failed:', err);
        await pool.end();
        process.exit(1);
    });
