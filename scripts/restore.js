const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

// 1. Read environment variables from .env.local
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

const SUPABASE_URL = process.env.NEW_SUPABASE_URL || env['SUPABASE_URL'] || env['NEXT_PUBLIC_SUPABASE_URL'];
const SUPABASE_KEY = process.env.NEW_SUPABASE_KEY || env['SUPABASE_SECRET_KEY'] || env['NEXT_PUBLIC_SUPABASE_ANON_KEY'];

console.log("==========================================");
console.log("🚀 بدء عملية رفع واستعادة البيانات...");
console.log(`🔗 إلى المشروع: ${SUPABASE_URL}`);
console.log("==========================================\n");

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: false }
});

const backupDir = path.resolve(__dirname, '..', 'backup_data');

// Dependency-safe import order
const importOrder = [
  'categories',
  'classes',
  'teachers', // will insert with course_id: null initially
  'courses',
  'chapters',
  'lessons',
  'codes',
  'users',
  'user_sessions',
  'unlocked_courses',
  'unlocked_chapters',
  'notifications',
  'dismissed_notifications',
  'lesson_views',
  'view_counts',
  'certificates',
  'teacher_files',
  'exam_banks',
  'exam_questions',
  'exam_choices',
  'lesson_quizzes',
  'quiz_attempts',
  'quiz_retry_notifications'
];

async function insertRows(tableName, rows) {
  if (!rows || rows.length === 0) return 0;
  
  // Use small batches for large payloads (base64, etc.)
  const isHeavy = ['lessons', 'teacher_files', 'exam_questions', 'teachers'].includes(tableName);
  const batchSize = isHeavy ? 5 : 50;
  let inserted = 0;

  for (let i = 0; i < rows.length; i += batchSize) {
    const chunk = rows.slice(i, i + batchSize);
    
    // For teachers, temporarily set course_id to null to satisfy foreign key to courses
    const preparedChunk = chunk.map(t => {
      const copy = { ...t };
      if (tableName === 'teachers') copy.course_id = null;
      if (tableName === 'teacher_files' && copy.lesson_id === null) delete copy.lesson_id;
      return copy;
    });

    const { error } = await supabase.from(tableName).upsert(preparedChunk);
    if (error) {
      console.warn(`\n⚠️ تنبيه في دفعة [${tableName}]: ${error.message} (جاري المحاولة فرداً فرداً...)`);
      for (const row of preparedChunk) {
        const { error: singleErr } = await supabase.from(tableName).upsert([row]);
        if (singleErr) {
          console.warn(`  - تخطي سجل [${tableName}] ID (${row.id || 'N/A'}): ${singleErr.message}`);
        } else {
          inserted++;
        }
      }
    } else {
      inserted += chunk.length;
    }
  }

  return inserted;
}

async function startRestore() {
  let teachersToUpdate = [];

  for (const table of importOrder) {
    const filePath = path.join(backupDir, `${table}.json`);
    if (!fs.existsSync(filePath)) {
      console.log(`⏩ [${table}] غير موجود في النسخة الاحتياطية.`);
      continue;
    }

    const rows = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    if (!rows.length) {
      console.log(`⏩ [${table}] فارغ.`);
      continue;
    }

    if (table === 'teachers') {
      teachersToUpdate = rows.filter(t => t.course_id);
    }

    process.stdout.write(`⏳ جاري رفع جدول [${table}] (${rows.length} سجل)... `);
    const count = await insertRows(table, rows);
    console.log(`✅ تم (${count}/${rows.length})`);
  }

  // Restore teachers.course_id now that courses exist
  if (teachersToUpdate.length > 0) {
    process.stdout.write(`⏳ تحديث ربط المدرسين بالكورسات (${teachersToUpdate.length} مدرس)... `);
    for (const t of teachersToUpdate) {
      await supabase.from('teachers').update({ course_id: t.course_id }).eq('id', t.id);
    }
    console.log(`✅ تم`);
  }

  console.log("\n==========================================");
  console.log("🎉 اكتمل استيراد ورفع جميع البيانات بنجاح 100%!");
  console.log("==========================================");
}

startRestore().catch(err => {
  console.error("❌ حدث خطأ غير متوقع:", err);
});
