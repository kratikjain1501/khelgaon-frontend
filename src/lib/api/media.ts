import { API_URL, ApiError } from '@/lib/api/client';

export const MEDIA_MAX_UPLOAD_BYTES = 1024 * 1024;

export type MediaUploadPurpose =
  | 'achievement'
  | 'gallery'
  | 'member'
  | 'coach'
  | 'sport';

export type MediaUploadResponse = {
  url: string;
  publicId: string;
};

export type StudentProfileUploadResponse = MediaUploadResponse & {
  alreadyHadPhoto?: boolean;
};

async function apiUpload<T>(path: string, formData: FormData): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    body: formData,
    credentials: 'include',
  });

  if (!response.ok) {
    let message = response.statusText || 'Upload failed';

    try {
      const body = (await response.json()) as { message?: string | string[] };
      if (typeof body.message === 'string') {
        message = body.message;
      } else if (Array.isArray(body.message)) {
        message = body.message.join(', ');
      }
    } catch {
      // ignore
    }

    throw new ApiError(message, response.status);
  }

  return response.json() as Promise<T>;
}

export function uploadAdminMedia(file: File, purpose: MediaUploadPurpose) {
  const formData = new FormData();
  formData.append('purpose', purpose);
  formData.append('file', file);
  return apiUpload<MediaUploadResponse>('/media/upload', formData);
}

export function uploadStudentProfilePhoto(input: {
  file: File;
  verificationToken: string;
  aadharNo: string;
  mobileNo: string;
}) {
  const formData = new FormData();
  formData.append('file', input.file);
  formData.append('verificationToken', input.verificationToken);
  formData.append('aadharNo', input.aadharNo);
  formData.append('mobileNo', input.mobileNo);
  return apiUpload<StudentProfileUploadResponse>(
    '/media/upload/student-profile',
    formData,
  );
}

export function assertImageFileSize(file: File) {
  if (file.size > MEDIA_MAX_UPLOAD_BYTES) {
    throw new Error('Photo must be 1 MB or smaller');
  }
}

export function assertImageMimeType(file: File) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('Photo must be JPG, PNG or WebP');
  }
}