"use client";

import { useState, useEffect } from "react";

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

  // Auto-play: Bergeser setiap 4 detik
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
    <div className="relative w-full overflow-hidden rounded-3xl bg-slate-100 shadow-lg aspect-[16/9] md:aspect-[21/9]">
      {/* Slides Container */}
      <div 
        className="flex transition-transform duration-700 ease-in-out h-full"
        style={{ transform: \	ranslateX(-\%)\ }}
      >
        {pengurusPhotos.map((foto, index) => (
          <div key={index} className="w-full h-full shrink-0 relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={foto.src}
              alt={foto.alt}
              className="w-full h-full object-cover"
            />
            {/* Overlay Keterangan */}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-6 pt-20">
              <p className="text-white font-bold text-xl md:text-2xl text-center drop-shadow-lg">
                {foto.alt}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Indikator Titik (Dots) */}
      <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2">
        {pengurusPhotos.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={\w-2.5 h-2.5 rounded-full transition-all duration-300 \\}
            aria-label={\Go to slide \\}
          />
        ))}
      </div>
    </div>
  );
}
