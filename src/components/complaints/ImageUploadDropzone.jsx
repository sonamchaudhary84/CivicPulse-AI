import { useRef, useState } from 'react';
import { ImagePlus, Trash2, Upload } from 'lucide-react';

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png']);

function prepareImageFile(file, maxDimension = 1400, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const originalDataUrl = reader.result;
      if (file.size < 250 * 1024) {
        resolve({ file, dataUrl: originalDataUrl, compressedSize: file.size });
        return;
      }

      const img = new Image();
      img.onerror = () => resolve({ file, dataUrl: originalDataUrl, compressedSize: file.size });
      img.onload = () => {
        try {
          let { width, height } = img;
          if (width > maxDimension || height > maxDimension) {
            const ratio = Math.min(maxDimension / width, maxDimension / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve({ file, dataUrl: originalDataUrl, compressedSize: file.size });
            return;
          }

          ctx.drawImage(img, 0, 0, width, height);
          const outputMime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
          canvas.toBlob(
            (blob) => {
              if (!blob || blob.size >= file.size) {
                resolve({ file, dataUrl: originalDataUrl, compressedSize: file.size });
                return;
              }
              const nextName = file.name.replace(/\.[^.]+$/, '') + (outputMime === 'image/png' ? '.png' : '.jpg');
              const compressedFile = new File([blob], nextName, { type: outputMime });
              const previewReader = new FileReader();
              previewReader.onload = () => {
                resolve({
                  file: compressedFile,
                  dataUrl: previewReader.result || originalDataUrl,
                  compressedSize: compressedFile.size,
                });
              };
              previewReader.onerror = () => {
                resolve({
                  file: compressedFile,
                  dataUrl: originalDataUrl,
                  compressedSize: compressedFile.size,
                });
              };
              previewReader.readAsDataURL(compressedFile);
            },
            outputMime,
            quality
          );
        } catch {
          resolve({ file, dataUrl: originalDataUrl, compressedSize: file.size });
        }
      };
      img.src = originalDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export default function ImageUploadDropzone({ value, onChange, error }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [localError, setLocalError] = useState('');
  const [processing, setProcessing] = useState(false);

  const handleFile = async (file) => {
    if (!file) return;
    setLocalError('');

    const mime = String(file.type || '').toLowerCase();
    if (!ALLOWED_MIME_TYPES.has(mime)) {
      setLocalError('Please select a valid JPG, JPEG, or PNG image file.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setLocalError('Image file must be 5 MB or smaller.');
      return;
    }

    setProcessing(true);
    try {
      const { file: readyFile, dataUrl, compressedSize } = await prepareImageFile(file);
      onChange({
        file: readyFile,
        dataUrl,
        fileName: readyFile.name,
        fileSize: compressedSize,
      });
    } catch (err) {
      setLocalError(err.message || 'Could not process the selected image.');
    } finally {
      setProcessing(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer?.files?.[0];
    handleFile(file);
  };

  return (
    <div className="space-y-2">
      {value?.dataUrl ? (
        <div className="border border-[#E3E8EF] rounded-xl overflow-hidden bg-white">
          <div className="relative aspect-[16/10] bg-[#F5F7FA]">
            <img
              src={value.dataUrl}
              alt="Uploaded civic issue preview"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="px-4 py-3 flex items-center justify-between gap-3 border-t border-[#E3E8EF]">
            <div className="min-w-0">
              <p className="text-sm font-medium text-[#263445] truncate">
                {value.fileName || 'Uploaded evidence photograph'}
              </p>
              {value.fileSize && (
                <p className="text-xs text-[#718096] tabular-nums">
                  {(value.fileSize / 1024).toFixed(0)} KB
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                onChange(null);
                if (inputRef.current) inputRef.current.value = '';
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#D94848] border border-[#D94848]/30 rounded-lg hover:bg-[#D94848]/5 transition-colors shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Remove Image</span>
            </button>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-xl p-6 sm:p-8 text-center transition-colors ${
            dragging
              ? 'border-[#168C85] bg-[#168C85]/5'
              : error || localError
              ? 'border-[#D94848]/60 bg-[#D94848]/5'
              : 'border-[#E3E8EF] bg-[#F5F7FA] hover:border-[#168C85]/60'
          }`}
        >
          <div className="mx-auto w-11 h-11 rounded-lg bg-white border border-[#E3E8EF] flex items-center justify-center text-[#183153] mb-3">
            <ImagePlus className="w-5 h-5 text-[#168C85]" />
          </div>
          <p className="text-sm font-semibold text-[#263445]">
            {processing ? 'Preparing image preview...' : 'Drag and drop a photograph of the issue'}
          </p>
          <p className="text-xs text-[#718096] mt-1">
            JPG, JPEG, or PNG up to 5 MB. Clear daylight photos assist municipal inspection.
          </p>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png"
            onChange={(e) => handleFile(e.target.files?.[0])}
            className="sr-only"
            id="civic-image-upload"
          />
          <button
            type="button"
            disabled={processing}
            onClick={() => inputRef.current?.click()}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#183153] bg-white border border-[#E3E8EF] rounded-lg hover:bg-[#F5F7FA] disabled:opacity-60 transition-colors"
          >
            <Upload className="w-4 h-4 text-[#168C85]" />
            <span>{processing ? 'Processing...' : 'Browse Files'}</span>
          </button>
        </div>
      )}

      {(localError || error) && (
        <p className="text-xs font-medium text-[#D94848]">{localError || error}</p>
      )}
    </div>
  );
}
