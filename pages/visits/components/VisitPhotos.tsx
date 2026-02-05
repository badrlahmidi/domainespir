import React, { useState } from 'react';
import {
  CloudArrowUpIcon,
  XMarkIcon,
  CheckIcon,
} from '@heroicons/react/24/outline';
import { supabase } from '../../../supabaseClient';

interface VisitPhotosProps {
  visitId: string;
  onPhotosUploaded?: (photos: string[]) => void;
  maxPhotos?: number;
}

const VisitPhotos: React.FC<VisitPhotosProps> = ({
  visitId,
  onPhotosUploaded,
  maxPhotos = 10,
}) => {
  const [photos, setPhotos] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(e.target.files);
    }
  };

  const handleFiles = (fileList: FileList) => {
    const newFiles = Array.from(fileList).filter(file =>
      file.type.startsWith('image/')
    );
    if (photos.length + newFiles.length > maxPhotos) {
      setError(`Maximum ${maxPhotos} photos allowed.`);
      return;
    }
    setPhotos(prev => [...prev, ...newFiles]);
    setError(null);
  };

  const removePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const uploadPhotos = async () => {
    if (photos.length === 0) {
      setError('Please select at least one photo');
      return;
    }
    setUploading(true);
    setError(null);
    setSuccess(false);
    try {
      const uploadedUrls: string[] = [];
      for (let i = 0; i < photos.length; i++) {
        const file = photos[i];
        const fileExt = file.name.split('.').pop();
        const fileName = `${visitId}_${Date.now()}_${i}.${fileExt}`;
        const filePath = `visit-photos/${visitId}/${fileName}`;
        const { error: uploadError } = await supabase.storage
          .from('visit-photos')
          .upload(filePath, file);
        if (uploadError) throw uploadError;
        const { data: publicData } = supabase.storage
          .from('visit-photos')
          .getPublicUrl(filePath);
        uploadedUrls.push(publicData.publicUrl);
        const { error: dbError } = await supabase
          .from('visit_photos')
          .insert([
            {
              visit_id: visitId,
              photo_url: publicData.publicUrl,
              file_path: filePath,
              uploaded_at: new Date().toISOString(),
            },
          ]);
        if (dbError) throw dbError;
        setUploadProgress(((i + 1) / photos.length) * 100);
      }
      setPhotos([]);
      setSuccess(true);
      setUploadProgress(0);
      if (onPhotosUploaded) onPhotosUploaded(uploadedUrls);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error('Error:', err);
      setError(err instanceof Error ? err.message : 'Error uploading');
      setUploadProgress(0);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-bold text-gray-900 mb-4">
        Upload Visit Photos
      </h3>
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-lg p-8 text-center ${dragActive ? 'border-lime-600 bg-lime-50' : 'border-gray-300 bg-gray-50'}`}
      >
        <CloudArrowUpIcon className="h-12 w-12 mx-auto text-gray-400 mb-4" />
        <p className="text-lg font-semibold text-gray-900 mb-2">
          Drag photos here or click
        </p>
        <p className="text-sm text-gray-600 mb-4">
          Support for JPG, PNG and other images
        </p>
        <label className="inline-block">
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handleChange}
            className="hidden"
            disabled={uploading}
          />
          <span className="inline-block px-6 py-2 bg-lime-600 text-white rounded-lg hover:bg-lime-700 cursor-pointer">
            Select Photos
          </span>
        </label>
      </div>
      {error && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-800">
          {error}
        </div>
      )}
      {success && (
        <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg text-green-800 flex items-center">
          <CheckIcon className="h-5 w-5 mr-2" />
          Photos uploaded!
        </div>
      )}
      {photos.length > 0 && (
        <div className="mt-6">
          <h4 className="font-semibold text-gray-900 mb-4">
            Selected ({photos.length}/{maxPhotos})
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {photos.map((file, i) => (
              <div key={i} className="relative">
                <img
                  src={URL.createObjectURL(file)}
                  alt="Preview"
                  className="w-full h-32 object-cover rounded-lg"
                />
                <button
                  onClick={() => removePhoto(i)}
                  disabled={uploading}
                  className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-1"
                >
                  <XMarkIcon className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
      {uploading && (
        <div className="mt-6">
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-lime-600 h-2 rounded-full"
              style={{ width: `${uploadProgress}%` }}
            ></div>
          </div>
        </div>
      )}
      {photos.length > 0 && (
        <button
          onClick={uploadPhotos}
          disabled={uploading}
          className="mt-6 w-full bg-lime-600 text-white px-6 py-3 rounded-lg hover:bg-lime-700 disabled:opacity-50 font-semibold"
        >
          Upload {photos.length} Photo{photos.length > 1 ? 's' : ''}
        </button>
      )}
    </div>
  );
};

export default VisitPhotos;
