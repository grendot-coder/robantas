import { ref, computed } from 'vue'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { teamInfo, rosterMembers as fallbackRoster } from '@/data/team'
import { newsItems as fallbackNews } from '@/data/news'
import { nextEvent as fallbackNextEvent, scheduleItems as fallbackSchedule } from '@/data/competitions'
import { primaryAchievement as fallbackAchievement } from '@/data/achievements'
import { refreshScrollTriggers } from '@/composables/useGsapMatchMedia'

const loading = ref(false)
const error = ref(null)
const hasFetched = ref(false)
const source = ref('local')

const siteSettings = ref({
  teamName: teamInfo.name,
  schoolName: teamInfo.school,
  address: teamInfo.address,
  email: teamInfo.email,
  heroEyebrow: 'EKSTRAKURIKULER ROBOTIK | SMK BRANTAS KARANGKATES',
  heroTitle: 'BRANTAS ROBOTICS',
  heroBrush: 'NEKO × LEKO',
  heroTeaser: 'TIM NEKO X TIM LEKO : NEXT COMP MENYUSUL',
  nextCompTitle: fallbackNextEvent.title,
  nextCompStatus: fallbackNextEvent.status,
  nextCompDate: fallbackNextEvent.targetDate,
  nextCompVenue: fallbackNextEvent.venue,
  nextCompDivision: fallbackNextEvent.division,
  nextCompNote: fallbackNextEvent.note
})

const rosterMembers = ref(fallbackRoster)
const newsItems = ref(fallbackNews)
const scheduleItems = ref(fallbackSchedule)
const achievementsList = ref([fallbackAchievement])

const nextEvent = computed(() => ({
  title: siteSettings.value.nextCompTitle,
  status: siteSettings.value.nextCompStatus,
  targetDate: siteSettings.value.nextCompDate,
  venue: siteSettings.value.nextCompVenue,
  division: siteSettings.value.nextCompDivision,
  note: siteSettings.value.nextCompNote
}))

const primaryAchievement = computed(
  () => achievementsList.value.find((item) => item.isFeatured) || achievementsList.value[0] || fallbackAchievement
)

function mapRosterRow(row) {
  return {
    id: String(row.id),
    num: row.num,
    squad: row.squad,
    squadLabel: row.squad_label,
    firstName: row.first_name,
    lastName: row.last_name,
    role: row.role,
    dept: row.dept,
    unit: row.unit,
    focus: row.focus,
    photoUrl: row.photo_url || null,
    avatarVariant: row.avatar_variant || 'visor'
  }
}

function mapNewsRow(row) {
  return {
    id: row.slug || String(row.id),
    title: row.title,
    category: row.category,
    date: row.date_label,
    excerpt: row.excerpt,
    body: row.body || null,
    imageUrl: row.image_url || null,
    visual: row.visual || null
  }
}

function mapScheduleRow(row) {
  return {
    id: String(row.id),
    squad: row.squad,
    date: row.date_label,
    tag: row.tag,
    title: row.title,
    meta: row.meta
  }
}

function mapAchievementRow(row) {
  return {
    id: String(row.id),
    score: row.score,
    maxScore: row.max_score,
    headline: row.headline,
    subtitle: row.subtitle,
    squads: row.squads,
    note: row.note,
    isFeatured: Boolean(row.is_featured)
  }
}

export async function loadTeamContent(force = false) {
  if (!isSupabaseConfigured || !supabase) {
    source.value = 'local'
    hasFetched.value = true
    return
  }

  if (loading.value || (hasFetched.value && !force)) return

  loading.value = true
  error.value = null

  try {
    const [settingsRes, rosterRes, newsRes, scheduleRes, achievementsRes] = await Promise.all([
      supabase.from('site_settings').select('*').eq('slug', 'default').maybeSingle(),
      supabase.from('roster_members').select('*').eq('is_active', true).order('sort_order', { ascending: true }).order('id', { ascending: true }),
      supabase.from('news_posts').select('*').eq('is_published', true).order('sort_order', { ascending: true }).order('published_at', { ascending: false }),
      supabase.from('comp_schedule').select('*').eq('is_active', true).order('sort_order', { ascending: true }).order('id', { ascending: true }),
      supabase.from('achievements').select('*').order('is_featured', { ascending: false }).order('sort_order', { ascending: true }).order('id', { ascending: true })
    ])

    const firstError =
      settingsRes.error ||
      rosterRes.error ||
      newsRes.error ||
      scheduleRes.error ||
      achievementsRes.error

    if (firstError) {
      throw firstError
    }

    if (settingsRes.data) {
      const s = settingsRes.data
      siteSettings.value = {
        teamName: s.team_name,
        schoolName: s.school_name,
        address: s.address,
        email: s.email,
        heroEyebrow: s.hero_eyebrow,
        heroTitle: s.hero_title,
        heroBrush: s.hero_brush,
        heroTeaser: s.hero_teaser,
        nextCompTitle: s.next_comp_title,
        nextCompStatus: s.next_comp_status,
        nextCompDate: s.next_comp_date,
        nextCompVenue: s.next_comp_venue,
        nextCompDivision: s.next_comp_division,
        nextCompNote: s.next_comp_note
      }
    }

    if (Array.isArray(rosterRes.data)) {
      const mappedRoster = rosterRes.data.map(mapRosterRow)
      const hasPembina = mappedRoster.some((m) => m.squad === 'pembina')
      const fallbackPembina = fallbackRoster.filter((m) => m.squad === 'pembina')
      rosterMembers.value = hasPembina ? mappedRoster : [...fallbackPembina, ...mappedRoster]
    }
    if (Array.isArray(newsRes.data)) {
      newsItems.value = newsRes.data.map(mapNewsRow)
    }
    if (Array.isArray(scheduleRes.data)) {
      scheduleItems.value = scheduleRes.data.map(mapScheduleRow)
    }
    if (Array.isArray(achievementsRes.data) && achievementsRes.data.length > 0) {
      achievementsList.value = achievementsRes.data.map(mapAchievementRow)
    }

    source.value = 'supabase'
    hasFetched.value = true
  } catch (err) {
    error.value = err?.message || 'Gagal memuat data dari Supabase. Menampilkan data lokal sementara.'
    source.value = 'local'
  } finally {
    loading.value = false
    setTimeout(() => refreshScrollTriggers(), 60)
  }
}

export function useTeamContent() {
  if (typeof window !== 'undefined' && !hasFetched.value && !loading.value) {
    loadTeamContent()
  }

  return {
    loading,
    error,
    source,
    isSupabaseConfigured,
    siteSettings,
    rosterMembers,
    newsItems,
    nextEvent,
    scheduleItems,
    achievementsList,
    primaryAchievement,
    refreshContent: () => loadTeamContent(true)
  }
}
