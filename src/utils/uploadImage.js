import { storage } from '../services/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import imageCompression from 'browser-image-compression';
import { apiFetch } from '../services/api';

/**
 * Uploads an image to Firebase Storage, compresses it to WebP, and registers it in the MySQL database.
 * @param {File} file - The image file to upload
 * @param {string} category - The category to assign to the image in the gallery (e.g., 'logo', 'cover', 'general', or catalogId)
 * @returns {Promise<string>} The download URL of the uploaded image
 */
export const uploadImageToFirebase = async (file, category = 'general') => {
  if (!file) throw new Error("No file provided");

  const compressionOptions = {
    maxSizeMB: 0.4,
    maxWidthOrHeight: 1600,
    useWebWorker: true,
    fileType: 'image/webp',
    initialQuality: 0.88
  };

  let finalFile = file;
  try {
    const comp = await imageCompression(file, compressionOptions);
    const cleanBase = file.name.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9_-]/g, "_");
    finalFile = new File([comp], `${cleanBase}.webp`, { type: 'image/webp' });
  } catch (err) {
    console.warn("Fallo compresión:", err);
  }

  const cleanName = finalFile.name.replace(/[^a-zA-Z0-9.-]/g, '_');
  const storagePath = `media_gallery/${Date.now()}_${Math.random().toString(36).substring(7)}_${cleanName}`;
  const imageRef = ref(storage, storagePath);
  
  await uploadBytes(imageRef, finalFile, { contentType: 'image/webp' });
  const downloadUrl = await getDownloadURL(imageRef);

  // Registrar en MySQL
  try {
    await apiFetch('media/register', {
      method: 'POST',
      body: JSON.stringify({
        file_path: downloadUrl,
        thumbnail_path: downloadUrl,
        medium_path: downloadUrl,
        original_name: file.name,
        file_size: finalFile.size,
        mime_type: 'image/webp',
        category: category
      })
    });
  } catch (dbError) {
    console.error("Error registering media in DB, but uploaded to Firebase successfully", dbError);
    // We still return the download URL because it's uploaded to Firebase
  }

  return downloadUrl;
};
