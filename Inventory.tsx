/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { CARS_DATA, formatNaira, getWhatsAppLink, getCarImages } from './cars';
import CarCard from './CarCard';
import Filters from './Filters';
import { Car, CarType, CarCondition } from './types';
import { X, MessageCircle, Calendar, Gauge, Cog, Fuel, MapPin, Eye, Compass, HeartPulse, ArrowUpDown, ChevronLeft, ChevronRight, Heart } from 'lucide-react';

interface InventoryProps {
  onSelectCar: (car: Car) => void;
  selectedCarFromHome?: Car | null;
  clearSelectedCar?: () => void;
  favorites: string[];
  onToggleFavorite: (car: Car) => void;
}

export default function Inventory({ onSelectCar, selectedCarFromHome, clearSelectedCar, favorites, onToggleFavorite }: InventoryProps) {
  // Filters State
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedCondition, setSelectedCondition] = useState('');
  const [selectedMake, setSelectedMake] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortBy, setSortBy] = useState('featured');

  // Detail Modal State
  const [selectedCar, setSelectedCar] = useState<Car | null>(selectedCarFromHome || null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Compare State System
  const [comparedCars, setComparedCars] = useState<Car[]>([]);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [compareError, setCompareError] = useState<string | null>(null);

  const handleToggleCompare = (car: Car) => {
    setComparedCars((prev) => {
      const isAlreadyAdded = prev.some((c) => c.id === car.id);
      if (isAlreadyAdded) {
        setCompareError(null);
        return prev.filter((c) => c.id !== car.id);
      }
      if (prev.length >= 3) {
        setCompareError("Limit: 3 cars selected");
        return prev;
      }
      setCompareError(null);
      return [...prev, car];
    });
  };

  // Filter & Sort Logic
  const filteredCars = CARS_DATA.filter((car) => {
    // 1. Text Search
    const searchString = `${car.make} ${car.model} ${car.year} ${car.engine} ${car.features.join(' ')}`.toLowerCase();
    const matchesSearch = searchString.includes(search.toLowerCase());

    // 2. Type Filter
    const matchesType = selectedType === 'all' || car.type === selectedType;

    // 3. Condition Filter (case-insensitive substring)
    const matchesCondition = !selectedCondition || car.condition.toLowerCase().includes(selectedCondition.toLowerCase().trim());

    // 4. Make Filter (case-insensitive substring)
    const matchesMake = !selectedMake || car.make.toLowerCase().includes(selectedMake.toLowerCase().trim());

    // 5. Custom Price Range Filter (min/max in NGN Millions)
    let matchesPrice = true;
    const priceInMillions = car.price / 1000000;
    if (minPrice) {
      const minVal = parseFloat(minPrice);
      if (!isNaN(minVal)) {
        matchesPrice = matchesPrice && priceInMillions >= minVal;
      }
    }
    if (maxPrice) {
      const maxVal = parseFloat(maxPrice);
      if (!isNaN(maxVal)) {
        matchesPrice = matchesPrice && priceInMillions <= maxVal;
      }
    }

    return matchesSearch && matchesType && matchesCondition && matchesMake && matchesPrice;
  }).sort((a, b) => {
    // Sorting Logic
    if (sortBy === 'price-asc') {
      return a.price - b.price;
    }
    if (sortBy === 'price-desc') {
      return b.price - a.price;
    }
    if (sortBy === 'year-desc') {
      return b.year - a.year;
    }
    // Featured / default sorting
    return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
  });

  const [isVideoActive, setIsVideoActive] = useState(false);
  const [isModalImageLoaded, setIsModalImageLoaded] = useState(false);

  const handleCloseModal = () => {
    setSelectedCar(null);
    setActiveImageIndex(0);
    setIsVideoActive(false);
    setIsModalImageLoaded(false);
    if (clearSelectedCar) clearSelectedCar();
  };

  const handleViewDetails = (car: Car) => {
    setSelectedCar(car);
    setActiveImageIndex(0);
    setIsVideoActive(!!car.videoUrl);
    setIsModalImageLoaded(false);
    onSelectCar(car);
  };

  useEffect(() => {
    setIsModalImageLoaded(false);
  }, [activeImageIndex, selectedCar]);

  const modalImages = selectedCar ? getCarImages(selectedCar) : [];

  return (
    <div id="inventory-page" className="bg-[#0a0a0a] min-h-screen text-stone-300 py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        
        {/* Page Header */}
        <div className="mb-16 text-left">
          <span className="text-xs font-mono tracking-[0.3em] text-[#8b5e3c] uppercase font-bold">
            Abuja Showroom Lots
          </span>
          <h1 className="text-3xl sm:text-5xl font-serif font-light tracking-tight text-stone-100 mt-3">
            Explore Current <span className="italic text-[#a67c52]">Vehicle Inventory</span>
          </h1>
          <p className="text-stone-500 font-sans text-xs mt-3 leading-relaxed">
            Browse fully custom-checked, premium verified cars available for immediate pickup or delivery.
          </p>
        </div>

        {/* Search Filtration Component */}
        <div className="mb-8">
          <Filters
            search={search}
            setSearch={setSearch}
            selectedType={selectedType}
            setSelectedType={setSelectedType}
            selectedCondition={selectedCondition}
            setSelectedCondition={setSelectedCondition}
            selectedMake={selectedMake}
            setSelectedMake={setSelectedMake}
            minPrice={minPrice}
            setMinPrice={setMinPrice}
            maxPrice={maxPrice}
            setMaxPrice={setMaxPrice}
            sortBy={sortBy}
            setSortBy={setSortBy}
          />
        </div>

        {/* Counter Summary */}
        <div className="flex items-center justify-between text-stone-500 text-xs font-mono tracking-widest mb-6 border-b border-stone-800 pb-3 uppercase">
          <span>Displaying {filteredCars.length} Verified Cars</span>
          {minPrice || maxPrice || selectedMake || selectedCondition || selectedType !== 'all' ? (
            <span className="text-[#8b5e3c] font-bold">Filters Active</span>
          ) : (
            <span>All Lots</span>
          )}
        </div>

        {/* Main Grid */}
        {filteredCars.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-fadeIn" id="inventory-cars-grid">
            {filteredCars.map((car) => (
              <CarCard
                key={car.id}
                car={car}
                onViewDetails={handleViewDetails}
                onToggleCompare={handleToggleCompare}
                isCompared={comparedCars.some((c) => c.id === car.id)}
                isFavorite={favorites.includes(car.id)}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </div>
        ) : (
          /* Empty Search and filtration state */
          <div className="bg-[#0b0b0b] rounded-sm p-12 border border-stone-800 text-center max-w-xl mx-auto my-12" id="inventory-empty-state">
            <Compass className="w-12 h-12 text-[#8b5e3c] mx-auto mb-4 animate-spin" style={{ animationDuration: '6s' }} />
            <h3 className="text-lg font-serif font-light text-stone-100">No Matching Vehicles Found</h3>
            <p className="text-xs text-stone-500 mt-2 leading-relaxed font-sans">
              We couldn't locate any cars matching your precise filters. Try broadening your keywords, choosing different body types, or lowering pricing limitations.
            </p>
            <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => {
                  setSearch('');
                  setSelectedType('all');
                  setSelectedCondition('');
                  setSelectedMake('');
                  setMinPrice('');
                  setMaxPrice('');
                  setSortBy('featured');
                }}
                className="bg-[#161616] hover:bg-stone-800 text-stone-300 font-mono text-[10px] tracking-widest uppercase px-4 py-2.5 rounded-sm transition-colors cursor-pointer border border-stone-800"
              >
                Reset All Filters
              </button>
              <a
                href="https://wa.me/2347058099349?text=Hello%20Bako%20Cars,%20I'm%20looking%20for%20a%20car%20that%20isn't%20listed%20on%20your%20inventory%20page.%20Can%20you%20help%20me%20source%20it?"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#8b5e3c] hover:bg-[#a67c52] text-black font-extrabold font-mono tracking-widest text-[10px] uppercase px-4 py-2.5 rounded-sm flex items-center justify-center space-x-1.5 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Request Custom Sourcing</span>
              </a>
            </div>
          </div>
        )}

        {/* Detailed Car Specifications Overlay Modal */}
        {selectedCar && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm overflow-y-auto animate-fadeIn" id="car-specs-modal">
            <div className="bg-[#0a0a0a] border border-stone-800 rounded-sm overflow-hidden max-w-4xl w-full flex flex-col md:flex-row shadow-2xl relative my-8 h-auto md:h-[620px]">
              
              {/* Close Button */}
              <button
                onClick={handleCloseModal}
                className="absolute top-3 right-3 md:top-4 md:right-4 z-30 bg-black/60 hover:bg-black/80 text-stone-300 hover:text-white p-2 border border-stone-800 rounded-none transition-colors cursor-pointer"
                aria-label="Close specifications panel"
                id="close-specs-modal"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Specification Visual Side */}
              <div className="md:w-1/2 bg-stone-950 flex flex-col justify-between border-b md:border-b-0 md:border-r border-stone-850 h-auto md:h-full">
                
                {/* Main Visual Viewport */}
                <div className="relative w-full h-[45vh] md:h-auto md:flex-grow bg-black flex items-center justify-center overflow-hidden md:min-h-0">
                  {!isVideoActive && !isModalImageLoaded && (
                    <div className="absolute inset-0 bg-stone-950 flex flex-col items-center justify-center animate-pulse z-20">
                      <div className="w-10 h-10 rounded-full border-2 border-[#8b5e3c]/10 border-t-[#8b5e3c] animate-spin mb-3" />
                      <span className="text-[9px] font-mono tracking-widest text-[#a67c52] uppercase font-semibold">Loading High-Res Lot Asset...</span>
                    </div>
                  )}
                  {isVideoActive && selectedCar.videoUrl ? (
                    <video
                      src={selectedCar.videoUrl}
                      className="w-full h-full object-cover absolute inset-0 brightness-95"
                      controls
                      autoPlay
                      muted
                      playsInline
                      loop
                    />
                  ) : (
                    <img
                      src={modalImages[activeImageIndex]}
                      alt={`${selectedCar.make} ${selectedCar.model} view ${activeImageIndex + 1}`}
                      referrerPolicy="no-referrer"
                      onLoad={() => setIsModalImageLoaded(true)}
                      className={`w-full h-full object-cover absolute inset-0 brightness-90 transition-all duration-300 ${
                        isModalImageLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-98'
                      }`}
                    />
                  )}
                  
                  {/* Visual Gradient covers */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

                  {/* Left/Right control buttons inside overlay modal */}
                  {!isVideoActive && modalImages.length > 1 && (
                    <>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveImageIndex((prev) => (prev === 0 ? modalImages.length - 1 : prev - 1));
                        }}
                        className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/70 hover:bg-black border border-stone-850 hover:border-[#8b5e3c] text-white p-2 transition-colors cursor-pointer z-10 animate-fadeIn"
                        aria-label="Previous view"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveImageIndex((prev) => (prev === modalImages.length - 1 ? 0 : prev + 1));
                        }}
                        className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/70 hover:bg-black border border-stone-850 hover:border-[#8b5e3c] text-white p-2 transition-colors cursor-pointer z-10 animate-fadeIn"
                        aria-label="Next view"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </>
                  )}

                  {/* Small indicator dots for multiple images */}
                  {!isVideoActive && modalImages.length > 1 && (
                    <div className="absolute top-4 left-4 hidden sm:flex space-x-1.5 bg-black/60 backdrop-blur-md px-3 py-1.5 border border-stone-850 z-10 font-mono text-[9px] text-stone-300">
                      <span>VIEW {activeImageIndex + 1} OF {modalImages.length}</span>
                    </div>
                  )}

                  {/* Small video badge indicator */}
                  {selectedCar.videoUrl && !isVideoActive && (
                    <div className="absolute top-4 right-14 hidden sm:flex space-x-1.5 bg-[#8b5e3c] px-3 py-1.5 z-10 font-mono text-[9px] text-black font-extrabold uppercase">
                      <span className="animate-pulse mr-1">▶</span> VIDEO TOUR AVAILABLE
                    </div>
                  )}
                </div>

                {/* Thumbnails list row statically separated at the bottom of the visual stage */}
                {(modalImages.length + (selectedCar.videoUrl ? 1 : 0)) > 1 && (
                  <div className="bg-[#070707] p-4 border-t border-stone-850 flex gap-2 overflow-x-auto scrollbar-hide w-full shrink-0">
                    {modalImages.map((img, i) => (
                      <button
                        key={i}
                        onClick={() => {
                          setActiveImageIndex(i);
                          setIsVideoActive(false);
                        }}
                        className={`w-14 h-10 border transition-all shrink-0 cursor-pointer overflow-hidden relative ${
                          !isVideoActive && i === activeImageIndex ? 'border-[#8b5e3c] scale-105' : 'border-stone-850 opacity-60 hover:opacity-100'
                        }`}
                      >
                        <img src={img} alt="" className="w-full h-full object-cover animate-fadeIn" referrerPolicy="no-referrer" />
                      </button>
                    ))}
                    {selectedCar.videoUrl && (
                      <button
                        type="button"
                        onClick={() => setIsVideoActive(true)}
                        className={`w-14 h-10 border transition-all shrink-0 cursor-pointer flex flex-col items-center justify-center bg-[#8b5e3c]/20 font-mono text-[8.5px] uppercase tracking-wider font-extrabold relative ${
                          isVideoActive ? 'border-[#8b5e3c] text-[#8b5e3c] scale-105' : 'border-[#291e14] text-stone-300 hover:text-white hover:border-[#8b5e3c] opacity-80 hover:opacity-100'
                        }`}
                        aria-label="Watch Walkaround Video"
                      >
                        <span className="text-[10px] mb-0.5 text-[#8b5e3c] animate-pulse">▶</span>
                        <span className="text-[7px] leading-none tracking-widest font-bold">VIDEO</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Data Specifications Side */}
              <div className="md:w-1/2 p-6 md:p-8 flex flex-col justify-between overflow-y-auto max-h-[90vh] md:max-h-full text-left bg-[#0a0a0a]">
                <div>
                  {/* Premium Brand Header Block */}
                  <div className="mb-6">
                    <div className="flex items-center space-x-2.5 mb-3.5">
                      <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-black bg-[#8b5e3c] py-0.5 px-2">
                        {selectedCar.condition}
                      </span>
                      <span className="text-[9px] font-mono tracking-[0.2em] text-stone-500 uppercase font-bold">
                        Stock Lot #{selectedCar.id.toUpperCase()}
                      </span>
                    </div>
                    <h2 className="text-3xl font-serif font-light tracking-tight text-stone-100 leading-none">
                      {selectedCar.year} {selectedCar.make}
                      <span className="block text-[#a67c52] mt-2.5 font-bold tracking-tight text-3xl font-serif">{selectedCar.model}</span>
                    </h2>
                    <p className="text-stone-400 text-xs flex items-center mt-3.5 font-sans">
                      <MapPin className="w-4 h-4 text-[#8b5e3c] mr-1.5 shrink-0" />
                      <span className="tracking-wide text-stone-400 font-mono text-[10px] uppercase">{selectedCar.location}</span>
                    </p>
                  </div>

                  <div className="flex items-baseline justify-between mb-5 border-t border-b border-stone-850 py-4">
                    <span className="text-2xl font-serif text-[#a67c52] tracking-tight font-semibold">
                      {formatNaira(selectedCar.price)}
                    </span>
                    <span className="text-[10px] font-mono text-stone-500 font-semibold uppercase tracking-wider">Custom Duty Cleared</span>
                  </div>

                  {selectedCar.description && (
                    <div className="mb-6 p-4 bg-stone-900/40 border-l border-[#a67c52] text-stone-300 font-sans text-xs leading-relaxed whitespace-pre-line">
                      {selectedCar.description}
                    </div>
                  )}

                  {/* Secondary specs listing */}
                  <div className="grid grid-cols-2 gap-3 text-xs font-sans text-stone-300 mb-6">
                    <div className="bg-[#0b0b0b] p-3 rounded-none border border-stone-800">
                      <span className="block text-stone-500 text-[9px] font-mono uppercase tracking-widest mb-1">Odometer Mileage</span>
                      <div className="flex items-center space-x-1.5 text-stone-200 font-bold">
                        <Gauge className="w-4 h-4 text-[#8b5e3c]" />
                        <span>{selectedCar.mileage !== undefined && selectedCar.mileage !== null ? `${selectedCar.mileage.toLocaleString()} km` : "—"}</span>
                      </div>
                    </div>
                    <div className="bg-[#0b0b0b] p-3 rounded-none border border-stone-800">
                      <span className="block text-stone-500 text-[9px] font-mono uppercase tracking-widest mb-1">Transmission Box</span>
                      <div className="flex items-center space-x-1.5 text-stone-200 font-bold">
                        <Cog className="w-4 h-4 text-[#8b5e3c]" />
                        <span>{selectedCar.transmission}</span>
                      </div>
                    </div>
                    <div className="bg-[#0b0b0b] p-3 rounded-none border border-stone-800">
                      <span className="block text-stone-500 text-[9px] font-mono uppercase tracking-widest mb-1">Fuel Style</span>
                      <div className="flex items-center space-x-1.5 text-stone-200 font-bold">
                        <Fuel className="w-4 h-4 text-[#8b5e3c]" />
                        <span>{selectedCar.fuel}</span>
                      </div>
                    </div>
                    <div className="bg-[#0b0b0b] p-3 rounded-none border border-stone-800">
                      <span className="block text-stone-500 text-[9px] font-mono uppercase tracking-widest mb-1">Cylinder Engine</span>
                      <div className="flex items-center space-x-1.5 text-stone-200 font-bold">
                        <Calendar className="w-4 h-4 text-[#8b5e3c]" />
                        <span>{selectedCar.engine}</span>
                      </div>
                    </div>
                    <div className="bg-[#0b0b0b] p-3 rounded-none border border-stone-800">
                      <span className="block text-stone-500 text-[9px] font-mono uppercase tracking-widest mb-1">Exterior Finish</span>
                      <span className="block text-stone-200 font-medium font-sans mt-0.5 truncate">{selectedCar.exteriorColor}</span>
                    </div>
                    <div className="bg-[#0b0b0b] p-3 rounded-none border border-stone-800">
                      <span className="block text-stone-500 text-[9px] font-mono uppercase tracking-widest mb-1">Interior Leather</span>
                      <span className="block text-stone-200 font-medium font-sans mt-0.5 truncate">{selectedCar.interiorColor}</span>
                    </div>
                  </div>

                  {/* Certified Features checks listing */}
                  <div className="mb-6">
                    <h4 className="text-[9px] font-mono uppercase tracking-widest text-stone-500 mb-3 block">
                      Premium Features Included:
                    </h4>
                    <div className="grid grid-cols-2 gap-2 text-[10px] font-sans text-stone-400">
                      {selectedCar.features.map((feature, idx) => (
                        <div key={idx} className="flex items-center space-x-1.5 bg-[#0b0b0b] border border-stone-800/60 px-2 py-1 rounded-none whitespace-nowrap overflow-hidden text-ellipsis">
                          <div className="w-1 h-1 bg-[#8b5e3c] rounded-full shrink-0" />
                          <span className="truncate">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Color switcher directly on top of Inquiry Button */}
                {(() => {
                  const otherColors = CARS_DATA.filter(
                    (c) => c.make === selectedCar.make && c.model === selectedCar.model && c.id !== selectedCar.id
                  );
                  
                  if (otherColors.length === 0) return null;

                  return (
                    <div className="mb-5 bg-[#0e0e0e] p-4 border border-stone-850 rounded-none">
                      <span className="block text-stone-500 text-[10px] font-mono uppercase tracking-[0.2em] mb-3 font-bold">
                        Other Colors Available in Stock:
                      </span>
                      <div className="flex flex-col gap-2">
                        {otherColors.map((colorCar) => (
                          <button
                            key={colorCar.id}
                            type="button"
                            onClick={() => {
                              setSelectedCar(colorCar);
                              setActiveImageIndex(0);
                              setIsVideoActive(!!colorCar.videoUrl);
                              if (onSelectCar) onSelectCar(colorCar);
                            }}
                            className="w-full text-left flex items-center justify-between bg-[#151515] hover:bg-[#1c1c1c] border border-stone-800 hover:border-[#a67c52] transition-all duration-150 px-4 py-3 rounded-none text-xs font-mono cursor-pointer group text-stone-200"
                            title={`Switch view to ${colorCar.exteriorColor}`}
                          >
                            <span className="font-sans font-medium text-stone-300 group-hover:text-[#a67c52] transition-colors flex items-center">
                              <span className="w-1.5 h-1.5 bg-[#8b5e3c] rounded-full mr-2"></span>
                              View {colorCar.exteriorColor} Edition
                            </span>
                            <span className="text-[#a67c52] font-semibold group-hover:text-amber-500 transition-colors">
                              {formatNaira(colorCar.price)}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                {/* Confirm WhatsApp booking CTA */}
                <div className="space-y-2">
                  <a
                    href={getWhatsAppLink(selectedCar, '07058099349')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full bg-[#8b5e3c] hover:bg-[#a67c52] text-black text-center font-bold font-mono tracking-widest text-xs uppercase py-3.5 rounded-none flex items-center justify-center space-x-2 transition-all cursor-pointer shadow-lg"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>INQUIRE / SECURE VEHICLE NOW</span>
                  </a>
                  <p className="text-[10px] font-mono text-center text-stone-600 leading-normal uppercase tracking-wide">
                    This prompts sales regarding stock item ID #{selectedCar.id}. Delivery is fully trackable.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 1. Sticky Comparison Selector Hub bottom drawer */}
        {comparedCars.length > 0 && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-[#0d0d0d] border border-stone-800 p-4 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4 max-w-2xl w-[92%] animate-fadeIn" id="compare-selection-hub">
            <div className="text-left w-full sm:w-auto">
              <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#8b5e3c] font-bold block mb-1">
                Automobile Compare Hub
              </span>
              <div className="flex items-center space-x-2">
                <span className="text-xs text-stone-200 font-medium font-sans">
                  {comparedCars.length} of 3 selected
                </span>
                {compareError && (
                  <span className="text-[10px] text-amber-500 font-mono font-medium">
                    ({compareError})
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto max-w-full pb-1 sm:pb-0 shrink-0">
              {comparedCars.map((c) => (
                <div key={c.id} className="relative bg-[#121212] border border-stone-800 px-3 py-1.5 flex items-center space-x-2 text-[11px] text-stone-300 shrink-0">
                  <span className="truncate max-w-[105px] font-sans font-medium">{c.make} {c.model}</span>
                  <button
                    onClick={() => handleToggleCompare(c)}
                    className="text-stone-500 hover:text-red-400 font-bold text-xs"
                    title="Remove item"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex gap-2 w-full sm:w-auto mt-2 sm:mt-0 shrink-0 justify-end">
              <button
                onClick={() => {
                  setComparedCars([]);
                  setCompareError(null);
                }}
                className="px-4 py-2 bg-transparent text-stone-400 hover:text-stone-200 border border-stone-850 hover:border-stone-750 font-mono text-[9px] uppercase tracking-wider cursor-pointer"
              >
                Clear
              </button>
              <button
                onClick={() => setShowCompareModal(true)}
                disabled={comparedCars.length < 1}
                className="px-5 py-2 bg-[#8b5e3c] hover:bg-[#a67c52] text-black font-extrabold font-mono text-[9.5px] uppercase tracking-wider flex items-center space-x-1.5 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ArrowUpDown className="w-3.5 h-3.5 text-black" />
                <span>COMPARE NOW</span>
              </button>
            </div>
          </div>
        )}

        {/* 2. Compare Side-by-Side Spec Matrix Modal */}
        {showCompareModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-md overflow-y-auto animate-fadeIn" id="compare-matrix-modal">
            <div className="bg-[#0a0a0a] border border-stone-800 rounded-sm overflow-hidden max-w-5xl w-full flex flex-col shadow-2xl relative my-8 p-6 md:p-8">
              
              {/* Modal Header */}
              <div className="flex items-start justify-between border-b border-stone-850 pb-5 mb-6">
                <div>
                  <span className="text-xs font-mono tracking-[0.25em] text-[#8b5e3c] uppercase font-bold block mb-1">
                    Side-by-Side Comparison
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-serif font-light text-stone-100 tracking-tight leading-none">
                    Certified <span className="italic text-[#a67c52]">Car Specs Matrix</span>
                  </h2>
                </div>
                
                {/* Close Button */}
                <button
                  onClick={() => setShowCompareModal(false)}
                  className="bg-black/60 hover:bg-stone-900 border border-stone-850 text-stone-400 hover:text-white p-2.5 rounded-none transition-colors cursor-pointer"
                  aria-label="Close comparison matrix"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Comparison Sheet Container */}
              <div className="overflow-x-auto select-none scrollbar-hide">
                <table className="w-full text-left font-sans text-xs text-stone-300 border-collapse">
                  <thead>
                    <tr className="border-b border-stone-800">
                      <th className="py-4 px-3 text-stone-500 font-mono text-[9px] uppercase tracking-widest w-1/4">Specification Fields</th>
                      {comparedCars.map((compCar) => (
                        <th key={compCar.id} className="py-4 px-4 w-1/4 align-top">
                          <div className="relative overflow-hidden bg-[#0d0d0d] border border-stone-850 p-3 text-stone-200">
                            <img
                              src={compCar.image || 'https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=400&q=80'}
                              alt={compCar.model}
                              className="w-full h-24 object-cover mb-2"
                              referrerPolicy="no-referrer"
                            />
                            <h3 className="font-serif font-bold text-stone-100 mt-1.5 leading-tight text-sm truncate">
                              {compCar.year} {compCar.make}
                              <span className="block text-[#a67c52] font-semibold text-xs truncate mt-0.5">{compCar.model}</span>
                            </h3>
                            <p className="text-[#a67c52] font-mono font-bold mt-2 text-sm">{formatNaira(compCar.price)}</p>
                            
                            {/* Fast direct Whatsapp */}
                            <a
                              href={getWhatsAppLink(compCar, '07058099349')}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-4 block w-full bg-[#8b5e3c]/10 hover:bg-[#8b5e3c] text-[#a67c52] hover:text-black font-semibold font-mono text-[9px] text-center tracking-wider uppercase py-2 transition-all"
                            >
                              Inquire Stock
                            </a>
                            
                            {/* Column deletion btn */}
                            <button
                              onClick={() => {
                                handleToggleCompare(compCar);
                              }}
                              className="absolute top-2 right-2 bg-black/80 hover:bg-red-950 text-stone-400 hover:text-red-300 p-1 border border-stone-800 transition-colors"
                              title="Delete column"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        </th>
                      ))}
                      {/* Placeholders for visual comfort until 3 columns */}
                      {comparedCars.length < 3 && Array.from({ length: 3 - comparedCars.length }).map((_, index) => (
                        <th key={`placeholder-${index}`} className="py-4 px-4 text-center border border-dashed border-stone-850/40 text-stone-600 font-mono text-[10px] font-light w-1/4">
                          <div className="py-12 flex flex-col items-center justify-center">
                            <span className="text-[9px] text-stone-500 uppercase tracking-widest font-bold">Unfilled Block</span>
                            <p className="text-[9px] text-stone-700 font-sans tracking-tight mt-1 max-w-[130px] mx-auto">Select another vehicle from the lot to start matchmaking specs</p>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {/* Make Maker */}
                    <tr className="border-b border-stone-850 hover:bg-stone-900/10">
                      <td className="py-3 px-3 font-mono text-[9px] uppercase tracking-widest text-stone-500">Brand Maker</td>
                      {comparedCars.map((compCar) => (
                        <td key={compCar.id} className="py-3 px-4 font-bold text-stone-100">{compCar.make}</td>
                      ))}
                      {comparedCars.length < 3 && Array.from({ length: 3 - comparedCars.length }).map((_, index) => (
                        <td key={`placeholder-m-${index}`} className="py-3 px-4 text-stone-700 italic">-</td>
                      ))}
                    </tr>
                    {/* Model Type */}
                    <tr className="border-b border-stone-850 hover:bg-stone-900/10">
                      <td className="py-3 px-3 font-mono text-[9px] uppercase tracking-widest text-stone-500">Model Edition</td>
                      {comparedCars.map((compCar) => (
                        <td key={compCar.id} className="py-3 px-4 font-semibold text-stone-350">{compCar.model}</td>
                      ))}
                      {comparedCars.length < 3 && Array.from({ length: 3 - comparedCars.length }).map((_, index) => (
                        <td key={`placeholder-mod-${index}`} className="py-3 px-4 text-stone-700 italic">-</td>
                      ))}
                    </tr>
                    {/* Year of manufacture */}
                    <tr className="border-b border-stone-850 hover:bg-stone-900/10">
                      <td className="py-3 px-3 font-mono text-[9px] uppercase tracking-widest text-stone-500">Production Year</td>
                      {comparedCars.map((compCar) => (
                        <td key={compCar.id} className="py-3 px-4 font-mono text-stone-400">{compCar.year}</td>
                      ))}
                      {comparedCars.length < 3 && Array.from({ length: 3 - comparedCars.length }).map((_, index) => (
                        <td key={`placeholder-yr-${index}`} className="py-3 px-4 text-stone-700 italic">-</td>
                      ))}
                    </tr>
                    {/* Quality and import type */}
                    <tr className="border-b border-stone-850 hover:bg-stone-900/10">
                      <td className="py-3 px-3 font-mono text-[9px] uppercase tracking-widest text-stone-500">Condition Grade</td>
                      {comparedCars.map((compCar) => (
                        <td key={compCar.id} className="py-3 px-4 font-medium text-[#a67c52]">{compCar.condition}</td>
                      ))}
                      {comparedCars.length < 3 && Array.from({ length: 3 - comparedCars.length }).map((_, index) => (
                        <td key={`placeholder-c-${index}`} className="py-3 px-4 text-stone-700 italic">-</td>
                      ))}
                    </tr>
                    {/* Distance / Km */}
                    <tr className="border-b border-stone-850 hover:bg-stone-900/10">
                      <td className="py-3 px-3 font-mono text-[9px] uppercase tracking-widest text-stone-500">Odometer Run</td>
                      {comparedCars.map((compCar) => (
                        <td key={compCar.id} className="py-3 px-4 font-mono text-stone-200">
                          {compCar.mileage !== undefined && compCar.mileage !== null ? `${compCar.mileage.toLocaleString()} km` : "—"}
                        </td>
                      ))}
                      {comparedCars.length < 3 && Array.from({ length: 3 - comparedCars.length }).map((_, index) => (
                        <td key={`placeholder-mil-${index}`} className="py-3 px-4 text-stone-700 italic">-</td>
                      ))}
                    </tr>
                    {/* Transmission gear box */}
                    <tr className="border-b border-stone-850 hover:bg-stone-900/10">
                      <td className="py-3 px-3 font-mono text-[9px] uppercase tracking-widest text-stone-500">Transmission</td>
                      {comparedCars.map((compCar) => (
                        <td key={compCar.id} className="py-3 px-4 text-stone-300 font-medium">{compCar.transmission}</td>
                      ))}
                      {comparedCars.length < 3 && Array.from({ length: 3 - comparedCars.length }).map((_, index) => (
                        <td key={`placeholder-tr-${index}`} className="py-3 px-4 text-stone-700 italic">-</td>
                      ))}
                    </tr>
                    {/* Fuel details */}
                    <tr className="border-b border-stone-850 hover:bg-stone-900/10">
                      <td className="py-3 px-3 font-mono text-[9px] uppercase tracking-widest text-stone-500">Fuel Mix</td>
                      {comparedCars.map((compCar) => (
                        <td key={compCar.id} className="py-3 px-4 text-stone-300">{compCar.fuel}</td>
                      ))}
                      {comparedCars.length < 3 && Array.from({ length: 3 - comparedCars.length }).map((_, index) => (
                        <td key={`placeholder-f-${index}`} className="py-3 px-4 text-stone-700 italic">-</td>
                      ))}
                    </tr>
                    {/* Engine Displacement */}
                    <tr className="border-b border-stone-850 hover:bg-stone-900/10">
                      <td className="py-3 px-3 font-mono text-[9px] uppercase tracking-widest text-stone-500">Engine displacement</td>
                      {comparedCars.map((compCar) => (
                        <td key={compCar.id} className="py-3 px-4 text-stone-400 font-mono truncate max-w-[150px]">{compCar.engine}</td>
                      ))}
                      {comparedCars.length < 3 && Array.from({ length: 3 - comparedCars.length }).map((_, index) => (
                        <td key={`placeholder-e-${index}`} className="py-3 px-4 text-stone-700 italic">-</td>
                      ))}
                    </tr>
                    {/* Color finishes options */}
                    <tr className="border-b border-stone-850 hover:bg-stone-900/10">
                      <td className="py-3 px-3 font-mono text-[9px] uppercase tracking-widest text-stone-500">Exterior Finishes</td>
                      {comparedCars.map((compCar) => (
                        <td key={compCar.id} className="py-3 px-4 text-stone-300 text-[11px] font-sans truncate max-w-[150px]">{compCar.exteriorColor}</td>
                      ))}
                      {comparedCars.length < 3 && Array.from({ length: 3 - comparedCars.length }).map((_, index) => (
                        <td key={`placeholder-col-${index}`} className="py-3 px-4 text-stone-700 italic">-</td>
                      ))}
                    </tr>
                    {/* Major comfort lists */}
                    <tr className="border-b border-stone-800 hover:bg-stone-900/10">
                      <td className="py-4 px-3 font-mono text-[9px] uppercase tracking-widest text-stone-500">Key features list</td>
                      {comparedCars.map((compCar) => (
                        <td key={compCar.id} className="py-4 px-4">
                          <div className="flex flex-col gap-1.5 max-h-[140px] overflow-y-auto scrollbar-hide">
                            {compCar.features.map((feat, index) => (
                              <div key={index} className="flex items-center space-x-1 border border-stone-850 bg-stone-950 p-1 text-[9px] font-mono text-stone-400">
                                <span className="w-1 h-1 bg-[#8b5e3c] rounded-full"></span>
                                <span className="truncate">{feat}</span>
                              </div>
                            ))}
                          </div>
                        </td>
                      ))}
                      {comparedCars.length < 3 && Array.from({ length: 3 - comparedCars.length }).map((_, index) => (
                        <td key={`placeholder-feat-${index}`} className="py-4 px-4 text-stone-700 italic">-</td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
