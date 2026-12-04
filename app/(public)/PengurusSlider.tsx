"use client";

import { useState, useEffect } from "react";
import Image from "next/image";

export const pengurusPhotos = [
  { src: '/images/pengurus/Jrengik-Torjun.jpeg', alt: 'Jrengik & Torjun' },
  { src: '/images/pengurus/Karang-Penang.jpeg', alt: 'Karang Penang' },
  { src: '/images/pengurus/Kedungdung.jpeg', alt: 'Kedungdung' },
  { src: '/images/pengurus/robatal.jpeg', alt: 'robatal' },
  { src: '/images/pengurus/Sreseh.jpeg', alt: 'Sreseh' },
  { src: '/images/pengurus/Tambelangan.jpeg', alt: 'Tambelangan' },
];

export default function PengurusSlider() {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prevIndex) =>
        prevIndex === pengurusPhotos.length - 1 ? 0 : prevIndex + 1
      );
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  if (pengurusPhotos.length === 0) return null;

  return (
    {/* Rasio dinamis: 4:3 di HP, 16:9 di Tablet, 21:9 di Desktop */}
    <div className="relative w-full overflow-hidden rounded-3xl bg-slate-100 shadow-lg aspect-[4/3] sm:aspect-video md:aspect-[21/9]">
      <div
        className="flex transition-transform duration-700 ease-in-out h-full"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {pengurusPhotos.map((foto, index) => (
          <div key={index} className="w-full h-full shrink-0 relative">
            <Image
              src={foto.src}
              alt={foto.alt}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              priority={index === 0}
            />
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-6 pt-20">
              <p className="text-white font-bold text-xl md:text-2xl text-center drop-shadow-lg">
                {foto.alt}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Navigasi Titik: Visual kecil di mobile, tapi area klik tetap luas */}
      <div className="absolute bottom-1 sm:bottom-4 left-0 right-0 flex justify-center gap-0.5 sm:gap-1">
        {pengurusPhotos.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className="w-6 h-6 sm:w-10 sm:h-10 flex items-center justify-center focus:outline-none group"
            aria-label={`Go to slide ${index + 1}`}
          >
            <div
              className={`w-1.5 h-1.5 sm:w-2.5 sm:h-2.5 rounded-full transition-all duration-300 ${
                index === currentIndex
                  ? "bg-white scale-125"
                  : "bg-white/40 group-hover:bg-white/80"
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
