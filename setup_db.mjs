import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://qebvufgyqzdklfstzplc.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFlYnZ1Zmd5cXpka2xmc3R6cGxjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ1MjA2NzQsImV4cCI6MjA5MDA5NjY3NH0.W3faAZNjxyM-mmHvvcgxFwj-hvc1WQCnNMedb_ZLZdI'

const supabase = createClient(supabaseUrl, supabaseKey)

// Test connection
const { data, error } = await supabase.from('categories').select('count(*)')
if (error) {
  console.log('Tables do not exist. Please run the SQL schema manually in Supabase SQL Editor.')
  console.log('Error:', error.message)
  console.log('\nSQL file is at: supabase_schema.sql')
  console.log('Go to: https://supabase.com/dashboard/project/qebvufgyqzdklfstzplc/sql/new')
} else {
  console.log('Tables exist!', data)
}
