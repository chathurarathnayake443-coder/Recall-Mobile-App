export type AppNotification = {
  id: string
  friendId: string
  friendName: string
  title: string
  body: string
  createdAt: number 
  read?: boolean    
}