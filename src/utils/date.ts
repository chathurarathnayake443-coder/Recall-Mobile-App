export const toDateString = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`

export const fromDateString = (s: string) => {
  const [y, m, d] = s.split("-").map(Number)
  return new Date(y, m - 1, d)
}

export const formatBirthday = (s: string) =>
  fromDateString(s).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric"
  })