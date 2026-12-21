import { useCallback, useEffect, useRef, useState } from 'react';

export type PickedImage = {
  file: File;
  previewUrl: string;
};

/** Holds a locally chosen photo and a preview URL that is released when replaced or unmounted. */
export function usePickedImage() {
  const [pickedImage, setPickedImage] = useState<PickedImage | null>(null);
  const previewUrlRef = useRef<string | null>(null);

  const releasePreview = useCallback(() => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
  }, []);

  const pickImage = useCallback(
    (file: File | null) => {
      releasePreview();

      if (!file) {
        setPickedImage(null);
        return;
      }

      const previewUrl = URL.createObjectURL(file);
      previewUrlRef.current = previewUrl;
      setPickedImage({ file, previewUrl });
    },
    [releasePreview],
  );

  useEffect(() => releasePreview, [releasePreview]);

  return { pickedImage, pickImage };
}
