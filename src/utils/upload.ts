export type UploadAsset = {
  uri: string;
  name: string;
  type: string;
};

export function toUploadPart(asset: UploadAsset) {
  return {
    uri: asset.uri,
    name: asset.name,
    type: asset.type,
  } as const;
}
