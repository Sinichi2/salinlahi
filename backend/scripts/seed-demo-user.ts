import { getSupabaseAdmin } from '../src/lib/supabase'
import {
  DEMO_EMAIL,
  DEMO_PASSWORD,
  DEMO_POINTS,
  DEMO_QUEST_PROGRESS,
  DEMO_USER_ID,
  DEMO_USER_METADATA,
} from '../src/demo/constants'

function formatDate(date: Date): string {
  return date.toISOString().slice(0, 10)
}

function getDailyPeriod(): { start: string; end: string } {
  const today = formatDate(new Date())
  return { start: today, end: today }
}

function getWeeklyPeriod(): { start: string; end: string } {
  const now = new Date()
  const day = now.getDay()
  const monday = new Date(now)
  monday.setDate(now.getDate() - (day === 0 ? 6 : day - 1))
  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)
  return { start: formatDate(monday), end: formatDate(sunday) }
}

async function ensureDemoUser() {
  const supabase = getSupabaseAdmin()

  const { data: existingById, error: lookupError } =
    await supabase.auth.admin.getUserById(DEMO_USER_ID)

  if (existingById?.user) {
    const { error: updateError } = await supabase.auth.admin.updateUserById(
      DEMO_USER_ID,
      {
        email: DEMO_EMAIL,
        password: DEMO_PASSWORD,
        email_confirm: true,
        user_metadata: DEMO_USER_METADATA,
      },
    )
    if (updateError) throw updateError
    console.log('Demo user already exists — password and metadata refreshed.')
    return
  }

  if (lookupError && lookupError.status !== 404) {
    throw lookupError
  }

  const { error: createError } = await supabase.auth.admin.createUser({
    id: DEMO_USER_ID,
    email: DEMO_EMAIL,
    password: DEMO_PASSWORD,
    email_confirm: true,
    user_metadata: DEMO_USER_METADATA,
  })

  if (createError) throw createError
  console.log('Demo user created.')
}

async function seedProfileAndQuests() {
  const supabase = getSupabaseAdmin()

  const { error: profileError } = await supabase
    .from('profiles')
    .update({ points: DEMO_POINTS })
    .eq('id', DEMO_USER_ID)

  if (profileError) throw profileError

  const { data: quests, error: questsError } = await supabase
    .from('quests')
    .select('id, slug, quest_type')

  if (questsError) throw questsError
  if (!quests?.length) {
    throw new Error('No quests found. Run supabase/schema.sql first.')
  }

  for (const quest of quests) {
    const progress = DEMO_QUEST_PROGRESS[quest.slug]
    if (progress === undefined) continue

    const period =
      quest.quest_type === 'weekly' ? getWeeklyPeriod() : getDailyPeriod()

    const { error } = await supabase.from('user_quests').upsert(
      {
        user_id: DEMO_USER_ID,
        quest_id: quest.id,
        progress,
        period_start: period.start,
        period_end: period.end,
        completed_at: null,
      },
      { onConflict: 'user_id,quest_id,period_start' },
    )

    if (error) throw error
  }

  console.log('Demo profile points and quest progress seeded.')
}

async function main() {
  await ensureDemoUser()
  await seedProfileAndQuests()
  console.log('\nDemo account ready:')
  console.log(`  Email:    ${DEMO_EMAIL}`)
  console.log(`  Password: ${DEMO_PASSWORD}`)
  console.log(`  Phone:    ${DEMO_USER_METADATA.phone}`)
}

main().catch((error) => {
  console.error('Failed to seed demo user:', error)
  process.exit(1)
})
