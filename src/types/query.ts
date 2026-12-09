export type DateRange = { from: string; to: string }

export type FriendQuery = {
  transcript: string          // what Gemini heard
  summary: string             // plain-English description of the search
  name?: string
  place?: string             
  keywords?: string[]         // topics to look for in tags and remarks
  birthday?: DateRange       
  addedBetween?: DateRange   
  hasBirthday?: boolean
  hasPhone?: boolean
  sort?: "name" | "newest" | "oldest" | "birthday"
  unsupported?: boolean
}