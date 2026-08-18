import { useEffect, useRef, useState } from 'react';
import { Loader2Icon, UploadCloudIcon } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const checkFileType = (file: File): boolean => {
  const allowedTypes = ['text/plain'];
  return allowedTypes.includes(file.type);
};

const Test2 = () => {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const workerRef = useRef<Worker | null>(null);

  const handleFile = (file: File) => {
    if (!checkFileType(file)) {
      toast.error('Invalid file type. Please upload a .txt file.');
      return;
    }
    setIsProcessing(true);
    workerRef.current?.postMessage(file);
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (isProcessing) return;
    setIsDragging(true);
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (isProcessing) return;
    const file = event.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) handleFile(file);
    event.target.value = '';
  };

  const handleBrowse = () => {
    if (isProcessing) return;
    inputRef.current?.click();
  };

  useEffect(() => {
    workerRef.current = new Worker('/FileWorker.js');
    workerRef.current.onmessage = (event) => {
      const { success, message } = event.data;
      setIsProcessing(false);
      if (success) {
        toast.success(message);
      } else {
        toast.error(message);
      }
    };

    return () => {
      workerRef.current?.terminate();
    };
  }, []);

  return (
    <div className="flex flex-col gap-6 p-6">
      <div
        role="button"
        tabIndex={isProcessing ? -1 : 0}
        aria-busy={isProcessing}
        aria-disabled={isProcessing}
        onClick={handleBrowse}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          'flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed border-border p-10 text-center transition-colors outline-none',
          isProcessing
            ? 'cursor-not-allowed opacity-70'
            : 'cursor-pointer hover:border-primary/50 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring',
          isDragging && !isProcessing && 'border-primary bg-accent',
        )}
      >
        {isProcessing ? (
          <>
            <Loader2Icon className="size-10 animate-spin text-muted-foreground" />
            <div className="flex flex-col gap-1">
              <p className="text-sm font-medium">Processing file…</p>
              <p className="text-xs text-muted-foreground">
                Please wait a moment
              </p>
            </div>
          </>
        ) : (
          <>
            <UploadCloudIcon className="size-10 text-muted-foreground" />
            <div className="flex flex-col gap-1">
              <p className="text-sm font-medium">
                Drag &amp; drop a file here, or click to browse
              </p>
              <p className="text-xs text-muted-foreground">
                Supported file types: .txt
              </p>
            </div>
          </>
        )}
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          onChange={handleInputChange}
          accept="text/plain"
        />
      </div>
    </div>
  );
};

export default Test2;
