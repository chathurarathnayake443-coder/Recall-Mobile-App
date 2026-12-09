import { Friend } from "@/types/friend"
import { DateRange, FriendQuery } from "@/types/query"
import { fromDateString } from "@/utils/date"

const clean = (s?: string) => (s ?? "").toLowerCase().replace(/\s+/g, " ").trim()

const editDistance = (a: string, b: string) => {
  const dp: number[][] = Array.from({ length: a.length + 1 }, (_, i) => {
    const row = new Array<number>(b.length + 1).fill(0)
    row[0] = i
    return row
  })
  for (let j = 1; j <= b.length; j++) dp[0][j] = j
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      )
    }
  }
  return dp[a.length][b.length]
}

const tokenMatches = (haystack: string, token: string) => {
  if (haystack.includes(token)) return true
  if (token.length < 4) return false
  const allowed = token.length >= 8 ? 2 : 1
  return haystack
    .split(/[\s,.;:!?()/-]+/)
    .some((w) => w.length >= 3 && editDistance(w, token) <= allowed)
}

const textMatches = (haystack: string, phrase?: string) => {
  const tokens = clean(phrase).split(" ").filter(Boolean)
  return tokens.length > 0 && tokens.every((t) => tokenMatches(haystack, t))
}

const MD = /^\d{2}-\d{2}$/
const monthDay = (s: string) => {
  const [m, d] = s.slice(-5).split("-").map(Number)
  return m * 100 + d
}

const birthdayInRange = (birthday: string, r: DateRange) => {
  if (!MD.test(r.from) || !MD.test(r.to)) return false
  const v = monthDay(birthday)
  const from = monthDay(r.from)
  const to = monthDay(r.to)
  return from <= to ? v >= from && v <= to : v >= from || v <= to 
}

const addedInRange = (createdAt: number | undefined, r: DateRange) => {
  if (!createdAt) return false
  const from = fromDateString(r.from).getTime()
  const to = fromDateString(r.to).getTime() + 24 * 60 * 60 * 1000 - 1
  return !Number.isNaN(from) && !Number.isNaN(to) && createdAt >= from && createdAt <= to
}

const untilNextBirthday = (birthday: string) => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const [m, d] = birthday.slice(-5).split("-").map(Number)
  let next = new Date(today.getFullYear(), m - 1, d)
  if (next < today) next = new Date(today.getFullYear() + 1, m - 1, d)
  return next.getTime() - today.getTime()
}

export const applyQuery = (friends: Friend[], q: FriendQuery): Friend[] => {
  const results = friends.filter((f) => {
    const tags = (f.tags ?? []).join(" ")

    if (q.name && !textMatches(clean(`${f.name} ${f.nickname ?? ""}`), q.name)) return false

    if (q.place) {
      const hay = clean(`${f.metPlace ?? ""} ${tags} ${f.remarks ?? ""}`)
      if (!textMatches(hay, q.place)) return false
    }

    if (q.keywords?.length) {
      const hay = clean(`${tags} ${f.remarks ?? ""} ${f.nickname ?? ""} ${f.metPlace ?? ""}`)
      if (!q.keywords.some((k) => textMatches(hay, k))) return false
    }

    if (q.hasBirthday !== undefined && !!f.birthday !== q.hasBirthday) return false
    if (q.hasPhone !== undefined && !!f.phone?.trim() !== q.hasPhone) return false
    if (q.birthday && !(f.birthday && birthdayInRange(f.birthday, q.birthday))) return false
    if (q.addedBetween && !addedInRange(f.createdAt, q.addedBetween)) return false

    return true
  })

  const sort = q.sort ?? (q.birthday ? "birthday" : undefined)
  if (sort === "name") results.sort((a, b) => a.name.localeCompare(b.name))
  if (sort === "newest") results.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0))
  if (sort === "oldest") results.sort((a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0))
  if (sort === "birthday") {
    results.sort(
      (a, b) =>
        (a.birthday ? untilNextBirthday(a.birthday) : Infinity) -
        (b.birthday ? untilNextBirthday(b.birthday) : Infinity)
    )
  }

  return results
}