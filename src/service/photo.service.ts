import * as ImagePicker from "expo-image-picker"
import { ImageManipulator, SaveFormat } from "expo-image-manipulator"

export type PhotoSource = "camera" | "gallery"

export const pickFriendPhoto = async (
  source: PhotoSource
): Promise<{ uri: string | null; denied?: boolean }> => {
  const permission =
    source === "camera"
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync()

  if (!permission.granted) return { uri: null, denied: true }

  const options: ImagePicker.ImagePickerOptions = {
    mediaTypes: ["images"],
    allowsEditing: true, // the crop feature
    aspect: [1, 1],
    quality: 0.8
  }

  const result =
    source === "camera"
      ? await ImagePicker.launchCameraAsync(options)
      : await ImagePicker.launchImageLibraryAsync(options)

  if (result.canceled || !result.assets?.length) return { uri: null }

  const context = ImageManipulator.manipulate(result.assets[0].uri)
  context.resize({ width: 500 })
  const image = await context.renderAsync()
  const saved = await image.saveAsync({
    compress: 0.6,
    format: SaveFormat.JPEG,
    base64: true
  })

  return { uri: `data:image/jpeg;base64,${saved.base64}` }
}