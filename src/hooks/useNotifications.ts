import { useEffect, useState } from "react"
import { collection, onSnapshot, orderBy, query } from "firebase/firestore"
import { db } from "@/service/firebase"
import { useAuth } from "@/hooks/useAuth"
import { AppNotification } from "@/types/notification"

export const useNotifications = () => {
  const { user } = useAuth()
  const [items, setItems] = useState<AppNotification[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setItems([])
      setLoading(false)
      return
    }

    const q = query(
      collection(db, "users", user.uid, "notifications"),
      orderBy("createdAt", "desc") 
    )

    return onSnapshot(
      q,
      (snap) => {
        setItems(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as AppNotification))
        setLoading(false)
      },
      (err) => {
        console.error(err)
        setLoading(false)
      }
    )
  }, [user])

  const unread = items.filter((n) => !n.read).length
  return { items, loading, unread }
}