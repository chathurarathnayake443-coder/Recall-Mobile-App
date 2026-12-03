import {
  collection,
  addDoc,
  doc,
  updateDoc,
  deleteDoc
} from "firebase/firestore"
import { db } from "./firebase"
import { Friend } from "@/types/friend"

export type EditableFields = Pick<
  Friend,
  | "name"
  | "nickname"
  | "phone"
  | "birthday"
  | "metPlace"
  | "remarks"
  | "tags"
  | "photoUrl"
>

export const addFriend = async (uid: string, data: EditableFields) => {
  await addDoc(collection(db, "users", uid, "friends"), {
    ...data,
    createdAt: Date.now()
  })
}

export const updateFriend = async (
  uid: string,
  friendId: string,
  data: Partial<EditableFields>
) => {
  await updateDoc(doc(db, "users", uid, "friends", friendId), data)
}

export const deleteFriend = async (uid: string, friendId: string) => {
  await deleteDoc(doc(db, "users", uid, "friends", friendId))
}