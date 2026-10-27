import React, { useState } from 'react';
import {
  Sparkles,
  ArrowRight,
  Camera,
  Layers,
  ArrowLeft,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

interface EditorialLook {
  id: string;
  title: string;
  tagline: string;
  season: string;
  brandName: string;
  brandId: string;
  photographer: string;
  location: string;
  heroImage: string;
  detailImages: string[];
  description: string;
  featuredProductIds: string[];
}

const EDITORIAL_LOOKS: EditorialLook[] = [
  {
    id: 'look_1',
    title: 'THE LAGOS ISLAND VANGUARD',
    tagline: 'Raw concrete brutalism meets heavy-weight 480GSM fleece drops.',
    season: 'Autumn / Harmattan 2025',
    brandName: 'Severe Nature',
    brandId: 'brand_severenature',
    photographer: 'Yinka Cole, Lagos',
    location: 'Tafawa Balewa Square & CMS Jetty, Lagos',
    heroImage: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=1200&auto=format&fit=crop&q=80',
    detailImages: [
      'https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&auto=format&fit=crop&q=80',
    ],
    description:
      'Captured in the pulsating heart of Lagos Island, this editorial explores the synthesis of West African high-street silhouettes with technical outdoor hardware. Each piece is constructed for durability under equatorial heat and midnight city strolls.',
    featuredProductIds: ['prod_sn_hoodie_01'],
  },
  {
    id: 'look_2',
    title: 'SURULERE SKATE RESISTANCE',
    tagline: 'Afro-skate movement fusing custom Nigerian patterns with loose relaxed denim.',
    season: 'Permanent Drop Collection',
    brandName: 'Wafflesncream',
    brandId: 'brand_wafflesncream',
    photographer: 'Babatunde Studios',
    location: 'National Stadium Ramp, Surulere',
    heroImage: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=1200&auto=format&fit=crop&q=80',
    detailImages: [
      'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=800&auto=format&fit=crop&q=80',
    ],
    description:
      'Wafflesncream documents Surulere youth subculture through heavy-knit thermals, raw-hem henleys, and hand-embroidered corduroy caps made in limited drops.',
    featuredProductIds: ['prod_waf_henley_01'],
  },
  {
    id: 'look_3',
    title: 'YORUBA INDIGO ELEKO',
    tagline: 'Fermented indigo leaf dyeing on structured boxy chore jackets.',
    season: 'Heritage Craft Series',
    brandName: 'Adire Atelier Lagos',
    brandId: 'brand_adire_studio',
    photographer: 'Folake Adeleke, Abeokuta',
    location: 'Itoku Market Indigo Pits, Ogun & Yaba',
    heroImage: 'https://images.unsplash.com/photo-1509967419530-da38b4704bc6?w=1200&auto=format&fit=crop&q=80',
    detailImages: [
      'https://images.unsplash.com/photo-1544441893-675973e31985?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&auto=format&fit=crop&q=80',
    ],
    description:
      'Preserving centuries of Yoruba Adire artisanal craft. Every meter of fabric undergoes multiple immersions in fermented organic indigo vats in Southwestern Nigeria before being tailored into modern jackets.',
    featuredProductIds: ['prod_adire_jacket_01'],
  },
];

export const LookbookView: React.FC = () => {
  const { setFilters, setActiveView } = useStore();
  const [activeLook, setActiveLook] = useState(EDITORIAL_LOOKS[0]);

  return (
    <div className="relative z-10 py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
      <button
        onClick={() => setActiveView('home')}
        className="inline-flex items-center gap-2 text-xs font-semibold text-[#D4AF37] hover:text-[#E8CB7A] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Home</span>
      </button>

      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 glass-pill px-4 py-1.5 border-[#D4AF37]/40 text-[#D4AF37] text-xs font-bold uppercase tracking-widest">
          <Sparkles className="w-3.5 h-3.5" />
          <span>FITSz Style Gazette</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-serif font-bold text-[#F4EBDD]">
          The Nigerian Style Gazette
        </h1>

        <p className="text-xs sm:text-sm text-[#CDBBA8]">
          A curated visual celebration of contemporary Nigerian streetwear, Yoruba artisanal dye heritage,
          and the creators driving West African fashion.
        </p>
      </div>

      {/* Lookbook Navigation Tabs */}
      <div className="flex items-center justify-center gap-3 overflow-x-auto pb-2">
        {EDITORIAL_LOOKS.map((look) => {
          const isSelected = activeLook.id === look.id;
          return (
            <button
              key={look.id}
              onClick={() => setActiveLook(look)}
              className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all whitespace-nowrap min-h-[40px] ${
                isSelected
                  ? 'bg-gradient-to-r from-[#EFD78A] via-[#D4AF37] to-[#B08A25] text-[#1A0A0F] shadow-lg shadow-[#D4AF37]/20 scale-105'
                  : 'glass-pill text-[#CDBBA8] hover:text-[#F4EBDD]'
              }`}
            >
              {look.brandName} • {look.title.slice(0, 18)}
            </button>
          );
        })}
      </div>

      {/* Featured Editorial Stage */}
      <div className="glass-card rounded-[32px] overflow-hidden border-[#D4AF37]/35 shadow-2xl">
        <div className="relative h-[420px] sm:h-[540px] overflow-hidden">
          <img
            src={activeLook.heroImage}
            alt={activeLook.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0506] via-[#0A0506]/40 to-transparent" />

          {/* Floating Editorial Badges */}
          <div className="absolute bottom-8 left-6 sm:left-12 right-6 sm:right-12 space-y-3">
            <div className="flex items-center gap-3">
              <span className="glass-pill px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#D4AF37] border-[#D4AF37]/40">
                {activeLook.season}
              </span>
              <span className="text-xs text-[#CDBBA8] font-semibold flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>{activeLook.photographer}</span>
              </span>
            </div>

            <h2 className="text-2xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#F4EBDD] leading-tight max-w-3xl">
              {activeLook.title}
            </h2>

            <p className="text-xs sm:text-sm text-[#CDBBA8] max-w-2xl leading-relaxed">
              {activeLook.tagline}
            </p>
          </div>
        </div>

        {/* Story and Gallery Split */}
        <div className="p-6 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center border-t border-[#D4AF37]/20">
          <div className="lg:col-span-6 space-y-4">
            <div className="eyebrow-label text-xs">Editorial Story & Craft Context</div>
            <p className="text-xs sm:text-sm text-[#CDBBA8] leading-relaxed">
              {activeLook.description}
            </p>

            <div className="pt-2">
              <button
                onClick={() => {
                  setFilters((prev) => ({
                    ...prev,
                    brandIds: [activeLook.brandId],
                  }));
                  setActiveView('catalog');
                }}
                className="btn-gold px-6 py-3 text-xs font-bold uppercase min-h-[44px] gap-2 tracking-wider"
              >
                <span>Shop {activeLook.brandName} Drops</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            {activeLook.detailImages.map((img, idx) => (
              <div
                key={idx}
                className="rounded-2xl overflow-hidden aspect-[3/4] bg-[#1E080F] border border-white/10 shadow-lg group relative"
              >
                <img
                  src={img}
                  alt="Detail shot"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
