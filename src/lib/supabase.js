
import { createClient } from '@supabase/supabase-js'
const supabaseUrl = 'https://htblbwfkefslsqcpcqbo.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh0Ymxid2ZrZWZzbHNxY3BjcWJvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc5NzQxNTMsImV4cCI6MjA5MzU1MDE1M30.bPpkJ7bgjmcWF1jSyxbeXd2O_tw8ExZl7RX42pOA8M4'
export const supabase = createClient(supabaseUrl, supabaseKey)