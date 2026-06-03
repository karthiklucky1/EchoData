-- EchoData Task Seeds
-- Run this in Supabase Dashboard → SQL Editor

INSERT INTO tasks (title, type, task_type, category, difficulty, time_estimate, base_pay, is_active)
VALUES
  -- Voice Recording tasks
  ('Read 20 Medical Sentences',          'Voice Recording', 'voice',   'Medical',  'Medium', '5 mins',  1.00, true),
  ('Read 20 Legal Sentences',            'Voice Recording', 'voice',   'Legal',    'Medium', '5 mins',  1.00, true),
  ('Read 20 Business Sentences',         'Voice Recording', 'voice',   'Business', 'Easy',   '4 mins',  0.90, true),
  ('Read 20 General Sentences',          'Voice Recording', 'voice',   'General',  'Easy',   '4 mins',  0.80, true),
  ('Read 20 News Sentences',             'Voice Recording', 'voice',   'News',     'Medium', '5 mins',  0.90, true),

  -- Reading Aloud tasks
  ('News Article Narration',             'Reading Aloud',   'voice',   'News',     'Medium', '6 mins',  1.20, true),
  ('Medical Report Reading',             'Reading Aloud',   'voice',   'Medical',  'Hard',   '8 mins',  1.50, true),
  ('Legal Document Reading',             'Reading Aloud',   'voice',   'Legal',    'Hard',   '8 mins',  1.50, true),

  -- Text / Translation tasks
  ('Translate 10 Phrases (EN → ES)',     'Text / Translation', 'text', 'General',  'Easy',   '3 mins',  0.80, true),
  ('Translate 10 Phrases (EN → HI)',     'Text / Translation', 'text', 'General',  'Easy',   '3 mins',  0.80, true),
  ('Translate 10 Business Phrases',      'Text / Translation', 'text', 'Business', 'Medium', '5 mins',  1.00, true),
  ('Translate 10 Medical Phrases',       'Text / Translation', 'text', 'Medical',  'Hard',   '6 mins',  1.20, true),

  -- Video Recording tasks
  ('Lip-Sync 3 General Phrases',         'Video Recording', 'video',   'General',  'Medium', '6 mins',  2.00, true),
  ('Lip-Sync 3 Business Phrases',        'Video Recording', 'video',   'Business', 'Medium', '7 mins',  2.25, true),
  ('Lip-Sync 3 News Phrases',            'Video Recording', 'video',   'News',     'Hard',   '8 mins',  2.50, true)
ON CONFLICT DO NOTHING;
