-- ==============================================================================
-- 🚀 تحديث عدادات الترقيم التلقائي (Sequences) لجميع الجداول
-- افتح هذا الملف في: Supabase -> SQL Editor -> الصق واضغط Run
-- ==============================================================================

SELECT setval(pg_get_serial_sequence('public.categories', 'id'), COALESCE(max(id), 1)) FROM public.categories;
SELECT setval(pg_get_serial_sequence('public.classes', 'id'), COALESCE(max(id), 1)) FROM public.classes;
SELECT setval(pg_get_serial_sequence('public.teachers', 'id'), COALESCE(max(id), 1)) FROM public.teachers;
SELECT setval(pg_get_serial_sequence('public.courses', 'id'), COALESCE(max(id), 1)) FROM public.courses;
SELECT setval(pg_get_serial_sequence('public.chapters', 'id'), COALESCE(max(id), 1)) FROM public.chapters;
SELECT setval(pg_get_serial_sequence('public.lessons', 'id'), COALESCE(max(id), 1)) FROM public.lessons;
SELECT setval(pg_get_serial_sequence('public.teacher_files', 'id'), COALESCE(max(id), 1)) FROM public.teacher_files;
SELECT setval(pg_get_serial_sequence('public.exam_banks', 'id'), COALESCE(max(id), 1)) FROM public.exam_banks;
SELECT setval(pg_get_serial_sequence('public.exam_questions', 'id'), COALESCE(max(id), 1)) FROM public.exam_questions;
SELECT setval(pg_get_serial_sequence('public.exam_choices', 'id'), COALESCE(max(id), 1)) FROM public.exam_choices;
SELECT setval(pg_get_serial_sequence('public.lesson_quizzes', 'id'), COALESCE(max(id), 1)) FROM public.lesson_quizzes;

