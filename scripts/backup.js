const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

// Load environment variables manually from .env.local
const envPath = path.resolve(__dirname, '..', '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
const env = {};
envContent.split('\n').forEach(line => {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('#')) return;
  const idx = trimmed.indexOf('=');
  if (idx !== -1) {
    const key = trimmed.substring(0, idx).trim();
    const value = trimmed.substring(idx + 1).trim();
    env[key] = value;
  }
});

const SUPABASE_URL = env['SUPABASE_URL'] || env['NEXT_PUBLIC_SUPABASE_URL'];
const SUPABASE_KEY = env['SUPABASE_SECRET_KEY'] || env['NEXT_PUBLIC_SUPABASE_ANON_KEY'];

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error("❌ لم يتم العثور على روابط ومفاتيح Supabase في .env.local");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: false }
});

const tables = [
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

const backupDir = path.resolve(__dirname, '..', 'backup_data');
if (!fs.existsSync(backupDir)) {
  fs.mkdirSync(backupDir, { recursive: true });
}

// Fetch with smaller batch size for heavy tables
async function fetchAllRows(tableName) {
  let allRows = [];
  let page = 0;
  // Use small batch size (5) for lessons/teacher_files/questions that might have large base64/files
  const pageSize = (tableName === 'lessons' || tableName === 'teacher_files' || tableName === 'exam_questions') ? 5 : 200;
  let hasMore = true;

  while (hasMore) {
    try {
      const { data, error } = await supabase
        .from(tableName)
        .select('*')
        .range(page * pageSize, (page + 1) * pageSize - 1);

      if (error) {
        console.log(`\n⚠️ خطأ في جدول [${tableName}]: ${error.message}`);
        return null;
      }

      if (data && data.length > 0) {
        allRows = allRows.concat(data);
        process.stdout.write(`(${allRows.length}) `);
        if (data.length < pageSize) {
          hasMore = false;
        } else {
          page++;
        }
      } else {
        hasMore = false;
      }
    } catch (err) {
      console.log(`\n❌ استثناء في جدول [${tableName}]: ${err.message}`);
      return null;
    }
  }

  return allRows;
}

async function startBackup() {
  console.log("==========================================");
  console.log("🚀 جاري بدء سحب البيانات من Supabase...");
  console.log(`🔗 المشروع: ${SUPABASE_URL}`);
  console.log("==========================================\n");

  const summary = {};

  for (const table of tables) {
    const targetFile = path.join(backupDir, `${table}.json`);
    process.stdout.write(`⏳ جاري سحب جدول [${table}]... `);
    const rows = await fetchAllRows(table);

    if (rows !== null) {
      fs.writeFileSync(targetFile, JSON.stringify(rows, null, 2), 'utf8');
      summary[table] = rows.length;
      console.log(`\n✅ تم حفظ [${table}] بنجاح (${rows.length} سجل)`);
    } else {
      summary[table] = 'غير موجود أو خطأ';
    }
  }

  // Save metadata
  fs.writeFileSync(
    path.join(backupDir, '_backup_summary.json'),
    JSON.stringify({
      timestamp: new Date().toISOString(),
      sourceUrl: SUPABASE_URL,
      summary
    }, null, 2),
    'utf8'
  );

  console.log("\n==========================================");
  console.log("🎉 تم سحب جميع البيانات بنجاح وحفظها في مجلد: backup_data/");
  console.log("==========================================");
}

startBackup().catch(err => {
  console.error("❌ حدث خطأ غير متوقع:", err);
});
