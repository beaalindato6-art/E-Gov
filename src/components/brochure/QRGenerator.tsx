import React from 'react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

interface QRGeneratorProps {
  contactInfo: string;
}

export function QRGenerator({ contactInfo }: QRGeneratorProps) {
  const qrPlaceholder = PlaceHolderImages.find(img => img.id === 'qr-code-placeholder');

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-16 h-16">
        {qrPlaceholder && (
          <Image
            src={qrPlaceholder.imageUrl}
            alt="QR Code"
            width={64}
            height={64}
            className="rounded shadow-sm"
          />
        )}
      </div>
      <p className="text-[8px] font-black text-primary uppercase tracking-widest text-center leading-none">
        SCAN ME<br/><span className="text-[6px] font-medium text-muted-foreground">to visit portal</span>
      </p>
    </div>
  );
}
