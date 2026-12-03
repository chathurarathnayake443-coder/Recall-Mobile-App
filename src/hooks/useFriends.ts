import { useEffect, useState } from "react"
import { collection, onSnapshot, orderBy, query } from "firebase/firestore"
import { db } from "@/service/firebase"
import { useAuth } from "@/hooks/useAuth"
import { Friend } from "@/types/friend"

export const useFriends = () => {
  const { user } = useAuth()
  const [friends, setFriends] = useState<Friend[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    if (!user) {
      setFriends([])
      setLoading(false)
      return
    }

    const q = query(
      collection(db, "users", user.uid, "friends"),
      orderBy("createdAt", "asc")
    )

   // to reload when i add new friend
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setFriends(
          snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as Friend)
        )
        setLoading(false)
      },
      (err) => {
        console.error(err)
        setError("Could not load your friends.")
        setLoading(false)
      }
    )

    return unsubscribe
  }, [user])

  return { friends, loading, error }
}