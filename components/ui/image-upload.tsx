/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/set-state-in-effect */
// "use client";

// import { CldUploadWidget } from "next-cloudinary";
// import { useEffect, useState } from "react";
// import { ImagePlus, Trash } from "lucide-react";
// import Image from "next/image";

// interface ImageUploadProps {
//     disabled?: boolean;
//     onChange: (value: string) => void;
//     onRemove: (value: string) => void;
//     value: string[];
// }

// export default function ImageUpload({
//     disabled,
//     onChange,
//     onRemove,
//     value,
// }: ImageUploadProps) {
//     const [isMounted, setIsMounted] = useState(false);

//     useEffect(() => {
//         // eslint-disable-next-line
//         setIsMounted(true);
//     }, []);

//     // Prevent hydration mismatch
//     if (!isMounted) {
//         return null;
//     }

//     const onUpload = (result: any) => { // eslint-disable-line @typescript-eslint/no-explicit-any
//         onChange(result.info.secure_url);
//     };

//     return (
//         <div>
//             <div className="mb-4 flex items-center gap-4">
//                 {value.map((url) => (
//                     <div
//                         key={url}
//                         className="relative w-[200px] h-[200px] rounded-md overflow-hidden"
//                     >
//                         <div className="z-10 absolute top-2 right-2">
//                             <button
//                                 type="button"
//                                 onClick={() => onRemove(url)}
//                                 className="bg-red-500 hover:bg-red-600 text-white p-1 rounded-md transition-colors"
//                                 disabled={disabled}
//                             >
//                                 <Trash className="h-4 w-4" />
//                             </button>
//                         </div>
//                         <Image fill className="object-cover" alt="Image" src={url} />
//                     </div>
//                 ))}
//             </div>
//             <CldUploadWidget
//                 onSuccess={onUpload} // Changed from onUpload to onSuccess for newer versions if applicable, but typical is onSuccess or onUpload depending on version. Sticking to standard usage. Actually CldUploadWidget props: onUpload or onSuccess. Let's use onSuccess to be safe with newer types.
//                 uploadPreset="splendid_preset" // I'll use a placeholder preset name. User needs to configure this.
//                 options={{
//                     maxFiles: 1,
//                 }}
//             >
//                 {({ open }) => {
//                     const onClick = () => {
//                         open();
//                     };

//                     return (
//                         <button
//                             type="button"
//                             disabled={disabled}
//                             onClick={onClick}
//                             className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-600 px-4 py-2 rounded-md transition-colors border border-gray-300 border-dashed"
//                         >
//                             <ImagePlus className="h-4 w-4" />
//                             Upload an Image
//                         </button>
//                     );
//                 }}
//             </CldUploadWidget>
//         </div>
//     );
// }

"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ImagePlus, Trash } from "lucide-react";
import Image from "next/image";
import { CldUploadWidget } from "next-cloudinary";

interface ImageUploadProps {
  disabled?: boolean;
  // onChange: (value: string[]) => void;
  onChange: (value: string) => void; // 👈 CHANGE: Ab ye String lega, Array nahi
  onRemove: (value: string) => void;
  value: string[];
}

export default function ImageUpload({
  disabled,
  onChange,
  onRemove,
  value,
}: ImageUploadProps) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Hydration error se bachne ke liye
  if (!isMounted) {
    return null;
  }

  const onUpload = (result: any) => {
    // 🟢 MAIN LOGIC: Purani images (...value) + Nayi image
    // onChange([...value, result.info.secure_url]);

    // 👇 CHANGE: Hum purani list nahi jodenge, bas nayi image bhejenge
    // Jod ne ka kaam Parent component karega "getValues" use karke
    onChange(result.info.secure_url);
  };

  return (
    <div>
      {/* --- PREVIEW SECTION --- */}
      <div className="mb-4 flex items-center gap-4 flex-wrap">
        {value.map((url) => (
          <div
            key={url}
            className="relative w-[200px] h-[200px] rounded-md overflow-hidden border border-gray-200 shadow-sm"
          >
            {/* 🔴 DELETE BUTTON (Top Right Corner) */}
            <div className="z-10 absolute top-2 right-2">
              <Button
                type="button"
                onClick={() => onRemove(url)}
                variant="destructive"
                size="icon"
                className="h-8 w-8 rounded-full bg-red-500 hover:bg-red-600 text-white shadow-md transition-all hover:scale-110"
              >
                <Trash className="h-4 w-4" />
              </Button>
            </div>

            {/* IMAGE PREVIEW */}
            <Image fill className="object-cover" alt="Image" src={url} />
          </div>
        ))}
      </div>

      {/* --- UPLOAD BUTTON (Cloudinary) --- */}
      <CldUploadWidget
        onSuccess={onUpload}
        uploadPreset="splendid_preset" // ⚠️ Yahan apna Cloudinary Preset name daalna
        options={{
          multiple: true, // ✅ Multiple Selection Enabled
          maxFiles: 10,
        }}
      >
        {({ open }) => {
          const onClick = () => {
            open();
          };

          return (
            <Button
              type="button"
              disabled={disabled}
              variant="secondary"
              onClick={onClick}
              className="bg-gray-100 border border-gray-300 hover:bg-gray-200"
            >
              <ImagePlus className="h-4 w-4 mr-2" />
              Upload Images
            </Button>
          );
        }}
      </CldUploadWidget>
    </div>
  );
}
