import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import type { UploadAsset } from "./upload";

function normalizeMimeType(uri: string, fallback: string) {
  if (fallback) {
    return fallback;
  }

  if (uri.endsWith(".pdf")) {
    return "application/pdf";
  }
  if (uri.endsWith(".png")) {
    return "image/png";
  }
  if (uri.endsWith(".webp")) {
    return "image/webp";
  }
  return "image/jpeg";
}

export async function pickDocumentAsset() {
  const result = await DocumentPicker.getDocumentAsync({
    type: ["image/*", "application/pdf"],
    multiple: false,
    copyToCacheDirectory: true,
  });

  if (result.canceled || result.assets.length === 0) {
    return undefined;
  }

  const asset = result.assets[0];
  return {
    uri: asset.uri,
    name: asset.name,
    type: normalizeMimeType(asset.uri, asset.mimeType || ""),
  } satisfies UploadAsset;
}

export async function pickSingleImageAsset() {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    throw new Error("Нужен доступ к галерее устройства.");
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    allowsEditing: true,
    quality: 0.8,
    mediaTypes: ["images"],
  });

  if (result.canceled || result.assets.length === 0) {
    return undefined;
  }

  const asset = result.assets[0];
  return {
    uri: asset.uri,
    name: asset.fileName || `image-${Date.now()}.jpg`,
    type: normalizeMimeType(asset.uri, asset.mimeType || ""),
  } satisfies UploadAsset;
}

export async function pickMultipleImageAssets(maxCount = 5) {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    throw new Error("Нужен доступ к галерее устройства.");
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    allowsMultipleSelection: true,
    quality: 0.8,
    selectionLimit: maxCount,
    mediaTypes: ["images"],
  });

  if (result.canceled || result.assets.length === 0) {
    return [];
  }

  return result.assets.slice(0, maxCount).map((asset, index) => ({
    uri: asset.uri,
    name: asset.fileName || `image-${Date.now()}-${index}.jpg`,
    type: normalizeMimeType(asset.uri, asset.mimeType || ""),
  })) satisfies UploadAsset[];
}
