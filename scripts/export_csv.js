const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

const DEFAULT_TABLES = [
  'categories',
  'certificates',
  'chapters',
  'classes',
  'codes',
  'courses',
  'dismissed_notifications',
  'exam_banks',
  'exam_choices',
  'exam_questions',
  'lesson_quizzes',
  'lesson_views',
  'lessons',
  'notifications',
  'quiz_attempts',
  'quiz_retry_notifications',
  'teacher_files',
  'teachers',
  'unlocked_chapters',
  'unlocked_courses',
  'user_sessions',
  'users',
  'view_counts'
];

const HEAVY_TABLES = new Set(['lessons', 'teacher_files', 'exam_questions', 'teachers']);

function loadEnv(envPath) {
  const env = {};
  const content = fs.readFileSync(envPath, 'utf8');
  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const idx = trimmed.indexOf('=');
    if (idx !== -1) {
      const key = trimmed.substring(0, idx).trim();
      const value = trimmed.substring(idx + 1).trim();
      env[key] = value;
    }
  }
  return env;
}

function escapeCsvCell(value) {
  if (value === null || value === undefined) return '';
  const str = typeof value === 'object' ? JSON.stringify(value) : String(value);
  if (str.includes('"') || str.includes(',') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

async function discoverSchema(supabaseUrl, supabaseKey) {
  try {
    const res = await fetch(`${supabaseUrl}/rest/v1/`, {
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`
      }
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const spec = await res.json();
    const tables = Object.keys(spec.paths || {})
      .filter(p => p !== '/')
      .map(p => p.slice(1))
      .sort();
    const defs = spec.definitions || {};
    const tableColumns = {};
    for (const table of tables) {
      tableColumns[table] = Object.keys((defs[table] && defs[table].properties) || {});
    }
    return { tables, tableColumns };
  } catch (err) {
    console.warn(`⚠️ تعذر قراءة OpenAPI schema تلقائياً (${err.message})، سيتم استخدام قائمة الجداول الافتراضية.`);
    return { tables: [...DEFAULT_TABLES].sort(), tableColumns: {} };
  }
}

async function fetchAllRows(supabase, tableName, columns) {
  const allRows = [];
  const pageSize = HEAVY_TABLES.has(tableName) ? 5 : 200;
  const orderCol = columns.includes('id') ? 'id' : (columns[0] || null);
  let page = 0;

  while (true) {
    const from = page * pageSize;
    const to = from + pageSize - 1;

    let query = supabase.from(tableName).select('*').range(from, to);
    if (orderCol) {
      query = query.order(orderCol, { ascending: true });
    }

    const { data, error } = await query;
    if (error) {
      throw new Error(`خطأ في جدول [${tableName}]: ${error.message}`);
    }

    if (!data || data.length === 0) break;
    allRows.push(...data);
    if (data.length < pageSize) break;
    page++;
  }

  return allRows;
}

async function exportAllToCsv() {
  const rootDir = path.resolve(__dirname, '..');
  const envPath = path.join(rootDir, '.env.local');
  const env = loadEnv(envPath);

  const supabaseUrl = env['SUPABASE_URL'] || env['NEXT_PUBLIC_SUPABASE_URL'];
  const supabaseKey = env['SUPABASE_SECRET_KEY'] || env['NEXT_PUBLIC_SUPABASE_ANON_KEY'];

  if (!supabaseUrl || !supabaseKey) {
    console.error('❌ لم يتم العثور على بيانات Supabase في .env.local');
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false }
  });

  console.log(`🔗 الاتصال بـ: ${supabaseUrl}`);
  const { tables, tableColumns } = await discoverSchema(supabaseUrl, supabaseKey);
  console.log(`📋 عدد الجداول المكتشفة: ${tables.length}`);

  const allDataByTable = [];
  const columnSet = new Set();

  for (const cols of Object.values(tableColumns)) {
    for (const c of cols) columnSet.add(c);
  }

  let totalRows = 0;
  for (const table of tables) {
    process.stdout.write(`⏳ جاري سحب [${table}]... `);
    const rows = await fetchAllRows(supabase, table, tableColumns[table] || []);
    for (const row of rows) {
      for (const key of Object.keys(row)) {
        columnSet.add(key);
      }
    }
    allDataByTable.push({ table, rows });
    totalRows += rows.length;
    console.log(`✅ (${rows.length} سجل)`);
  }

  const priorityCols = ['id', 'created_at'].filter(c => columnSet.has(c));
  const remainingCols = Array.from(columnSet)
    .filter(c => c !== 'table_name' && !priorityCols.includes(c))
    .sort();
  const dataHeaders = [...priorityCols, ...remainingCols];
  const fullHeaders = ['table_name', ...dataHeaders];

  const outPath = path.join(rootDir, 'supabase_all_data.csv');
  const stream = fs.createWriteStream(outPath, { encoding: 'utf8' });

  await new Promise((resolve, reject) => {
    stream.on('error', reject);
    stream.on('finish', resolve);

    // UTF-8 BOM for proper Arabic display in Microsoft Excel
    stream.write('\uFEFF');
    stream.write(fullHeaders.map(escapeCsvCell).join(',') + '\r\n');

    for (const { table, rows } of allDataByTable) {
      for (const row of rows) {
        const cells = [escapeCsvCell(table)];
        for (const col of dataHeaders) {
          cells.push(escapeCsvCell(row[col]));
        }
        stream.write(cells.join(',') + '\r\n');
      }
    }

    stream.end();
  });

  const stats = fs.statSync(outPath);
  const sizeMB = (stats.size / (1024 * 1024)).toFixed(2);
  console.log(`\n🎉 تم حفظ كل البيانات بنجاح في: ${outPath}`);
  console.log(`📊 إجمالي الجداول: ${tables.length} | إجمالي السجلات: ${totalRows} | عدد الأعمدة: ${fullHeaders.length} | حجم الملف: ${sizeMB} MB`);
}

exportAllToCsv().catch(err => {
  console.error('❌ فشل التصدير:', err);
  process.exit(1);
});
