import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Upload, Link as LinkIcon, Image as ImageIcon } from "lucide-react";
import { ObjectUploader } from "./object-uploader";
import type { UploadResult } from "@uppy/core";

interface ImageUploadProps {
  label?: string;
  placeholder?: string;
  value?: string;
  onChange?: (url: string) => void;
  className?: string;
  "data-testid"?: string;
}

export function ImageUpload({
  label = "Image",
  placeholder = "https://example.com/image.jpg",
  value = "",
  onChange,
  className,
  "data-testid": testId,
}: ImageUploadProps) {
  const [urlInput, setUrlInput] = useState(value);
  const [isUploading, setIsUploading] = useState(false);

  const handleUrlSubmit = () => {
    if (urlInput && onChange) {
      onChange(urlInput);
    }
  };

  const handleGetUploadParameters = async () => {
    const response = await fetch('/api/v1/objects/upload', {
      method: 'POST',
      credentials: 'include',
    });
    
    if (!response.ok) {
      throw new Error('Failed to get upload URL');
    }
    
    const { uploadURL } = await response.json();
    return {
      method: 'PUT' as const,
      url: uploadURL,
    };
  };

  const handleUploadComplete = (result: UploadResult<Record<string, unknown>, Record<string, unknown>>) => {
    setIsUploading(false);
    if (result.successful && result.successful.length > 0 && onChange) {
      const uploadedFile = result.successful[0];
      const uploadURL = uploadedFile.uploadURL;
      if (uploadURL) {
        onChange(uploadURL);
      }
    }
  };

  return (
    <div className={className}>
      <Label className="text-sm font-medium">{label}</Label>
      
      <Tabs defaultValue="url" className="mt-2">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="url" className="flex items-center gap-2">
            <LinkIcon className="w-4 h-4" />
            URL
          </TabsTrigger>
          <TabsTrigger value="upload" className="flex items-center gap-2">
            <Upload className="w-4 h-4" />
            Upload
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="url" className="space-y-3">
          <div className="flex gap-2">
            <Input
              type="url"
              placeholder={placeholder}
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              data-testid={testId ? `${testId}-url-input` : undefined}
            />
            <Button 
              onClick={handleUrlSubmit}
              disabled={!urlInput}
              data-testid={testId ? `${testId}-url-submit` : undefined}
            >
              <LinkIcon className="w-4 h-4" />
            </Button>
          </div>
        </TabsContent>
        
        <TabsContent value="upload" className="space-y-3">
          <div className="flex flex-col gap-3">
            <ObjectUploader
              maxNumberOfFiles={1}
              maxFileSize={10485760} // 10MB
              onGetUploadParameters={handleGetUploadParameters}
              onComplete={handleUploadComplete}
              buttonClassName="w-full"
            >
              <div className="flex items-center justify-center gap-2 py-2">
                <Upload className="w-4 h-4" />
                {isUploading ? "Uploading..." : "Choose Image File"}
              </div>
            </ObjectUploader>
            <p className="text-xs text-muted-foreground">
              Maximum file size: 10MB. Supported formats: JPG, PNG, GIF, WebP
            </p>
          </div>
        </TabsContent>
      </Tabs>

      {/* Image Preview */}
      {value && (
        <div className="mt-3 p-3 border rounded-lg bg-muted/20">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center overflow-hidden">
              <img 
                src={value} 
                alt="Preview" 
                className="w-full h-full object-cover"
                onError={(e) => {
                  // Show fallback icon if image fails to load
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  const fallback = target.nextElementSibling as HTMLElement;
                  if (fallback) fallback.style.display = 'flex';
                }}
              />
              <ImageIcon className="w-6 h-6 text-muted-foreground hidden" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">Image Preview</p>
              <p className="text-xs text-muted-foreground truncate">
                {value.startsWith('/objects/') ? 'Uploaded file' : 'External URL'}
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onChange && onChange("")}
              data-testid={testId ? `${testId}-remove` : undefined}
            >
              Remove
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}