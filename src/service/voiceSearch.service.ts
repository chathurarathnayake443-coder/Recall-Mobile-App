import "./firebase" 
import { getApp } from "firebase/app"
import { getAI, getGenerativeModel, GoogleAIBackend, Schema, type Part } from "firebase/ai"
import { Friend } from "@/types/friend"
import { FriendQuery } from "@/types/query"
import { toDateString } from "@/utils/date"

const MODEL = "gemini-3.5-flash-lite"

const range = () =>
  Schema.object({ properties: { from: Schema.string(), to: Schema.string() } })

const responseSchema = Schema.object({
  properties: {
    transcript: Schema.string(),
    summary: Schema.string(),
    name: Schema.string(),
    place: Schema.string(),
    keywords: Schema.array({ items: Schema.string() }),
    birthday: range(),
    addedBetween: range(),
    hasBirthday: Schema.boolean(),
    hasPhone: Schema.boolean(),
    sort: Schema.enumString({ enum: ["name", "newest", "oldest", "birthday"] }),
    unsupported: Schema.boolean()
  },
  optionalProperties: [
    "name", "place", "keywords", "birthday", "addedBetween",
    "hasBirthday", "hasPhone", "sort", "unsupported"
  ]
})

const ai = getAI(getApp(), { backend: new GoogleAIBackend() })
const model = getGenerativeModel(ai, {
  model: MODEL,
  generationConfig: { responseMimeType: "application/json", responseSchema }
})

export type Vocabulary = { places: string[]; tags: string[] }
export type SearchInput = { audioUri?: string; text?: string }

const unique = (values: (string | undefined)[]) => {
  const seen = new Set<string>()
  const out: string[] = []
  for (const v of values) {
    const t = v?.trim()
    if (!t) continue
    const key = t.toLowerCase()
    if (!seen.has(key)) {
      seen.add(key)
      out.push(t)
    }
  }
  return out
}

// Known places and tags, so Gemini can fix misheard words ("I J S E" -> "IJSE")
export const buildVocabulary = (friends: Friend[]): Vocabulary => ({
  places: unique(friends.map((f) => f.metPlace)).slice(0, 50),
  tags: unique(friends.flatMap((f) => f.tags ?? [])).slice(0, 50)
})

const buildPrompt = (vocab: Vocabulary) => {
  const now = new Date()
  const weekday = now.toLocaleDateString("en-US", { weekday: "long" })

  return `You turn a spoken or typed request about the user's friends into a JSON search filter.
Today is ${weekday}, ${toDateString(now)}.

Each friend record has ONLY these fields: name, nickname, phone, birthday, metPlace (where the user met them), tags (short labels), remarks (free-text notes), createdAt (when the friend was added to the app).

Return JSON with these fields. Leave out any field the user did not ask about:
- transcript: exactly what the user said or typed.
- summary: a short plain-English description of the search, like "Friends met at IJSE".
- name: part of a friend's name or nickname.
- place: a place, school, company or event where the user met the friend.
- keywords: topics, interests, traits or jobs to look for in tags and remarks. Lowercase. Add 2 to 4 closely related words (for "photography" also "photo", "camera").
- birthday: {from, to} as "MM-DD", both inclusive. For one day use the same value twice. It may wrap over new year, like from "12-28" to "01-03".
- addedBetween: {from, to} as "YYYY-MM-DD", for when the friend was ADDED to the app.
- hasBirthday / hasPhone: true or false, when the user asks for friends with or without that detail.
- sort: "birthday" (soonest first), "newest", "oldest" or "name".
- unsupported: true ONLY if the request is not about searching the friends list at all.

Rules:
- Dates are relative to today. "this week" = today through the coming Sunday. "next week" = the following Monday through Sunday. "this month" = the whole current month. "tomorrow" = tomorrow only.
- Words like "in", "from", "at", "who study at" usually mean place.
- Speech can be misheard. If a word sounds like one of these known values, use the known spelling.
  Known places: ${JSON.stringify(vocab.places)}
  Known tags: ${JSON.stringify(vocab.tags)}
- The user may speak English, Sinhala, Tamil or a mix. Always write JSON values in English letters.
- Output JSON only.`
}

const readBase64 = async (uri: string) => {
  const blob = await (await fetch(uri)).blob()
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = () => resolve(String(reader.result).split(",")[1])
    reader.onerror = () => reject(new Error("Could not read the recording"))
    reader.readAsDataURL(blob)
  })
}

export const parseCommand = async (
  input: SearchInput,
  vocab: Vocabulary
): Promise<FriendQuery> => {
  const parts: Part[] = [{ type: "text", text: buildPrompt(vocab) }]

  if (input.audioUri) {
    parts.push({
      type: "inlineData",
      inlineData: { mimeType: "audio/mp4", data: await readBase64(input.audioUri) }
    })
  } else {
    parts.push({
      type: "text",
      text: `The user typed: ${JSON.stringify(input.text ?? "")}`
    })
  }

  const result = await model.generateContent(parts)
  return JSON.parse(result.response.text()) as FriendQuery
}