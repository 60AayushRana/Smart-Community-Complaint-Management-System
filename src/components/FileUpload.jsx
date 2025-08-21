import { useState, useRef } from 'react';
import { CloudArrowUpIcon, XMarkIcon, DocumentIcon, PhotoIcon } from '@heroicons/react/24/outline';

function FileUpload({
  multiple = false,
  accept = '*/*',
  maxSize = 5, // in MB
  maxFiles = 5,
  value = [],
  onChange,
  onError,
  className = '',
  disabled = false,
  preview = true,
  previewSize = 'medium', // 'small', 'medium', 'large'
}) {
  const [dragActive, setDragActive] = useState(false);
  const [files, setFiles] = useState(value || []);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  // Handle file selection
  const handleFiles = (selectedFiles) => {
    if (disabled) return;
    
    // Convert FileList to Array
    const fileArray = Array.from(selectedFiles);
    
    // Check number of files
    if (!multiple && fileArray.length > 1) {
      const errorMsg = 'Only one file can be uploaded';
      setError(errorMsg);
      if (onError) onError(errorMsg);
      return;
    }
    
    // Check if max files limit is exceeded
    if (multiple && files.length + fileArray.length > maxFiles) {
      const errorMsg = `Maximum ${maxFiles} files allowed`;
      setError(errorMsg);
      if (onError) onError(errorMsg);
      return;
    }
    
    // Validate file size and type
    const validFiles = fileArray.filter(file => {
      // Check file size
      if (file.size > maxSize * 1024 * 1024) {
        const errorMsg = `File ${file.name} exceeds maximum size of ${maxSize}MB`;
        setError(errorMsg);
        if (onError) onError(errorMsg);
        return false;
      }
      
      // Check file type if accept is specified
      if (accept !== '*/*') {
        const acceptedTypes = accept.split(',').map(type => type.trim());
        const fileType = file.type;
        const fileExtension = `.${file.name.split('.').pop()}`;
        
        const isAccepted = acceptedTypes.some(type => {
          if (type.startsWith('.')) {
            // Check by extension
            return fileExtension.toLowerCase() === type.toLowerCase();
          } else if (type.includes('*')) {
            // Check by MIME type with wildcard
            const [mainType, subType] = type.split('/');
            const [fileMainType, fileSubType] = fileType.split('/');
            return mainType === '*' || (mainType === fileMainType && (subType === '*' || subType === fileSubType));
          } else {
            // Check by exact MIME type
            return fileType === type;
          }
        });
        
        if (!isAccepted) {
          const errorMsg = `File ${file.name} has an invalid file type`;
          setError(errorMsg);
          if (onError) onError(errorMsg);
          return false;
        }
      }
      
      return true;
    });
    
    // Update files state
    const newFiles = multiple ? [...files, ...validFiles] : validFiles;
    setFiles(newFiles);
    setError('');
    
    // Call onChange callback
    if (onChange) {
      onChange(newFiles);
    }
  };

  // Handle file input change
  const handleChange = (e) => {
    e.preventDefault();
    handleFiles(e.target.files);
  };

  // Handle drag events
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  // Handle drop event
  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  // Handle button click
  const handleButtonClick = () => {
    if (disabled) return;
    fileInputRef.current.click();
  };

  // Handle file removal
  const handleRemoveFile = (index) => {
    if (disabled) return;
    const newFiles = [...files];
    newFiles.splice(index, 1);
    setFiles(newFiles);
    
    // Call onChange callback
    if (onChange) {
      onChange(newFiles);
    }
  };

  // Get preview size classes
  const getPreviewSizeClasses = () => {
    switch (previewSize) {
      case 'small':
        return 'h-12 w-12';
      case 'large':
        return 'h-24 w-24';
      case 'medium':
      default:
        return 'h-16 w-16';
    }
  };

  // Check if file is an image
  const isImage = (file) => {
    return file.type.startsWith('image/');
  };

  // Get file icon based on type
  const getFileIcon = (file) => {
    if (isImage(file)) {
      return <PhotoIcon className="h-6 w-6 text-gray-400" />;
    }
    return <DocumentIcon className="h-6 w-6 text-gray-400" />;
  };

  // Get file preview
  const getFilePreview = (file, index) => {
    const previewSizeClasses = getPreviewSizeClasses();
    
    return (
      <div key={index} className="relative group">
        <div className={`${previewSizeClasses} rounded-md border border-gray-200 overflow-hidden flex items-center justify-center bg-gray-50`}>
          {isImage(file) && preview ? (
            <img
              src={URL.createObjectURL(file)}
              alt={file.name}
              className="object-cover h-full w-full"
              onLoad={() => URL.revokeObjectURL(file)}
            />
          ) : (
            getFileIcon(file)
          )}
        </div>
        <button
          type="button"
          onClick={() => handleRemoveFile(index)}
          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
          disabled={disabled}
        >
          <XMarkIcon className="h-4 w-4" />
        </button>
        <p className="mt-1 text-xs text-gray-500 truncate max-w-[100px]">
          {file.name}
        </p>
      </div>
    );
  };

  return (
    <div className={className}>
      <div
        className={`relative border-2 border-dashed rounded-md p-6 ${dragActive ? 'border-primary bg-primary/5' : 'border-gray-300'} ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={handleButtonClick}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple={multiple}
          accept={accept}
          onChange={handleChange}
          className="hidden"
          disabled={disabled}
        />
        <div className="space-y-2 text-center">
          <CloudArrowUpIcon className="mx-auto h-12 w-12 text-gray-400" />
          <div className="text-sm text-gray-600">
            <label
              htmlFor="file-upload"
              className={`relative font-medium ${disabled ? 'text-gray-400' : 'text-primary hover:text-primary/90'}`}
            >
              <span>Upload {multiple ? 'files' : 'a file'}</span>
            </label>
            <p className="pl-1">or drag and drop</p>
          </div>
          <p className="text-xs text-gray-500">
            {accept === '*/*' ? 'Any file format' : `${accept.split(',').join(', ')}`} up to {maxSize}MB
            {multiple && ` (max ${maxFiles} files)`}
          </p>
        </div>
      </div>

      {error && (
        <p className="mt-2 text-sm text-red-600">{error}</p>
      )}

      {files.length > 0 && (
        <div className="mt-4">
          <div className="flex flex-wrap gap-4">
            {files.map((file, index) => getFilePreview(file, index))}
          </div>
        </div>
      )}
    </div>
  );
}

export default FileUpload;