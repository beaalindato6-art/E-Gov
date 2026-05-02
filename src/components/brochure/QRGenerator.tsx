import React from 'react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

interface QRGeneratorProps {
  contactInfo: string;
}

export function QRGenerator({ contactInfo }: QRGeneratorProps) {
  const qrPlaceholder = PlaceHolderImages.find(img => img.id === 'qr-code-placeholder');

  return (
    <div className="flex flex-col items-center gap-2 p-4 bg-white rounded-lg border border-dashed border-primary/30">
      <div className="relative w-24 h-24">
        {qrPlaceholder && (
          <Image
            src={qrPlaceholder.imageUrl}
            alt="QR Code"
            width={96}
            height={96}
            className="rounded shadow-sm"
          />
        )}
      </div>
      <div className="text-center">
        <p className="text-[10px] font-bold text-primary uppercase tracking-wider">Scan for access</p>
        <p className="text-[10px] text-muted-foreground mt-1 whitespace-pre-line">{contactInfo || 'www.portal.gov'}</p>
      </div>
    </div>
  );
}
