import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Upload, Trash2, Copy, Check, FileImage, Image as ImageIcon, Sparkles, Loader2, Search } from 'lucide-react';
import { fetchMediaItems, saveMediaItem, deleteMediaItem, MediaItem } from '../../lib/firebaseService';

interface AdminMediaLibraryProps {
  onSelectImage?: (url: string) => void;
  closeOnSelect?: boolean;
}

export default function AdminMediaLibrary({ onSelectImage, closeOnSelect = false }: AdminMediaLibraryProps) {
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    loadMedia();
  }, []);

  const loadMedia = async () => {
    setIsLoading(true);
    try {
      const items = await fetchMediaItems();
      setMediaItems(items);
    } catch (e) {
      console.error('Failed to load media items:', e);
    } finally {
      setIsLoading(false);
    }
  };

  // Professional Client-Side Web-Optimization Image Compression
  const compressImageAndGetBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          // Target maximum size of 1200px width/height for web optimized layouts
          const MAX_SIZE = 1200;
          if (width > height) {
            if (width > MAX_SIZE) {
              height *= MAX_SIZE / width;
              width = MAX_SIZE;
            }
          } else {
            if (height > MAX_SIZE) {
              width *= MAX_SIZE / height;
              height = MAX_SIZE;
            }
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(event.target?.result as string); // fallback to raw Base64 if canvas context fails
            return;
          }

          ctx.drawImage(img, 0, 0, width, height);
          
          // Export as compressed progressive JPEG (0.75 quality is perfect for gorgeous look + ultra-small size)
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.75);
          resolve(compressedBase64);
        };
        img.onerror = (err) => reject(err);
      };
      reader.onerror = (err) => reject(err);
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (!file.type.startsWith('image/')) {
          alert(`File "${file.name}" is not an image.`);
          continue;
        }

        // Compress file
        const compressedBase64 = await compressImageAndGetBase64(file);

        const newItem: MediaItem = {
          id: `media-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          name: file.name.replace(/\.[^/.]+$/, ""), // remove extension
          url: compressedBase64,
          type: 'image/jpeg',
          size: Math.round(compressedBase64.length * 0.75), // rough estimate of bytes
          date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
        };

        await saveMediaItem(newItem);
      }
      await loadMedia();
    } catch (err) {
      console.error('Failed to compress/upload image:', err);
      alert('Failed to upload image.');
    } finally {
      setIsUploading(false);
      if (e.target) e.target.value = ''; // reset file input
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to permanently delete this media asset?')) {
      try {
        await deleteMediaItem(id);
        await loadMedia();
      } catch (err) {
        console.error('Failed to delete media asset:', err);
      }
    }
  };

  const handleCopy = (url: string, id: string, type: 'url' | 'embed', e: React.MouseEvent) => {
    e.stopPropagation();
    const textToCopy = type === 'embed' ? `[image:${url}|Insert Caption]` : url;
    
    navigator.clipboard.writeText(textToCopy).then(() => {
      setCopiedId(`${id}-${type}`);
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  const filteredItems = mediaItems.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Upload & Search header bar */}
      <div className="grid sm:grid-cols-2 gap-4 bg-white border border-earth-beige/50 p-4 rounded-2xl shadow-sm items-center">
        {/* Search */}
        <div className="relative">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sage-dark/40">
            <Search size={15} />
          </span>
          <input
            type="text"
            placeholder="Search media library..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-earth-beige/10 border border-earth-beige focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-xs sm:text-sm font-sans focus:outline-none placeholder:text-sage-dark/30 text-earth-dark"
          />
        </div>

        {/* Upload Button */}
        <div className="flex justify-end">
          <label className="inline-flex items-center gap-2 px-4 py-2 bg-sage-dark hover:bg-sage-deep text-earth-sand rounded-xl font-sans text-xs sm:text-sm font-semibold tracking-wide transition-all duration-300 cursor-pointer shadow-sm">
            {isUploading ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                <span>Optimizing & Uploading...</span>
              </>
            ) : (
              <>
                <Upload size={14} />
                <span>Upload Media Asset</span>
              </>
            )}
            <input
              type="file"
              multiple
              accept="image/*"
              disabled={isUploading}
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Media Grid */}
      {isLoading ? (
        <div className="py-20 text-center space-y-3">
          <Loader2 size={24} className="animate-spin text-sage-medium mx-auto" />
          <p className="font-sans text-xs text-sage-dark/50">Loading assets...</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              onClick={() => onSelectImage && onSelectImage(item.url)}
              className={`group relative bg-white border border-earth-beige/50 rounded-2xl overflow-hidden shadow-sm transition-all duration-300 hover:shadow-md hover:border-sage-medium/20 flex flex-col justify-between ${
                onSelectImage ? 'cursor-pointer' : ''
              }`}
            >
              {/* Aspect Ratio Image Container */}
              <div className="aspect-square bg-earth-beige/10 relative overflow-hidden flex items-center justify-center">
                <img
                  src={item.url}
                  alt={item.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                
                {/* Actions overlay */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2">
                  {onSelectImage ? (
                    <button className="px-3 py-1.5 bg-sage-dark text-earth-sand text-[10px] uppercase tracking-wider font-semibold rounded-lg font-sans shadow hover:bg-sage-deep transition-all">
                      Select Asset
                    </button>
                  ) : (
                    <>
                      <button
                        onClick={(e) => handleCopy(item.url, item.id, 'embed', e)}
                        className="p-2 bg-white text-sage-dark hover:text-earth-dark rounded-xl transition-all shadow"
                        title="Copy Inline Image Code [image:URL]"
                      >
                        {copiedId === `${item.id}-embed` ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
                      </button>
                      <button
                        onClick={(e) => handleDelete(item.id, e)}
                        className="p-2 bg-white text-sage-dark hover:text-red-600 rounded-xl transition-all shadow"
                        title="Delete Permanently"
                      >
                        <Trash2 size={13} />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Title & Metadata */}
              <div className="p-3 space-y-1">
                <span className="block font-serif font-semibold text-earth-dark text-xs truncate" title={item.name}>
                  {item.name}
                </span>
                <div className="flex justify-between items-center text-[9px] font-mono text-sage-dark/50">
                  <span>{item.date}</span>
                  <span>{item.size > 1024 * 1024 ? `${(item.size / (1024 * 1024)).toFixed(1)} MB` : `${Math.round(item.size / 1024)} KB`}</span>
                </div>
              </div>
            </div>
          ))}

          {filteredItems.length === 0 && (
            <div className="col-span-full py-16 text-center border-2 border-dashed border-earth-beige/55 rounded-2xl bg-earth-beige/5 space-y-3">
              <ImageIcon size={24} className="text-sage-medium/40 mx-auto" />
              <div>
                <p className="font-serif font-bold text-earth-dark text-sm">Media library is empty</p>
                <p className="font-sans text-[11px] text-sage-dark/60 font-light mt-0.5">Upload photos from your camera or local drives.</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
