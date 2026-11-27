import { apiRequest } from './api';

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png']);
const MAX_FILE_BYTES = 5 * 1024 * 1024;

export const uploadService = {
  async uploadComplaintImage(file) {
    if (!file) {
      throw new Error('Please select an image file to upload.');
    }

    const mime = String(file.type || '').toLowerCase();
    if (!ALLOWED_TYPES.has(mime)) {
      throw new Error('Only JPG, JPEG, and PNG image formats are supported.');
    }

    if (file.size > MAX_FILE_BYTES) {
      throw new Error('Image file must be 5 MB or smaller.');
    }

    const formData = new FormData();
    formData.append('image', file, file.name || 'complaint-photo.jpg');

    return apiRequest('/api/uploads/image', {
      method: 'POST',
      body: formData,
    });
  },
};
