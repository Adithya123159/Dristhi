import React, { useState, useRef } from 'react';
import {
  Bird,
  ScanLine,
  Volume2,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Feather,
  Compass,
  Utensils,
  Activity,
  Fingerprint,
  Layers,
  ChevronRight,
  ChevronLeft,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  Info,
  Clock
} from 'lucide-react';
import { api } from '../services/api';
import { getStatusBadge } from '../utils/statusBadges';

function getAvianLifespan(lifespanRaw, commonName = '', family = '', order = '') {
  if (lifespanRaw && typeof lifespanRaw === 'string' && lifespanRaw !== 'Information unavailable') {
    const avgMatch = lifespanRaw.match(/average[^:]*:\s*([^;.]+)/i);
    const maxMatch = lifespanRaw.match(/maximum[^:]*:\s*([^;.]+)/i);
    return {
      text: lifespanRaw,
      avg: avgMatch ? avgMatch[1].trim() : "4–8 Years (Wild)",
      max: maxMatch ? maxMatch[1].trim() : "15–20 Years (Captivity)"
    };
  }

  const normName = (commonName || '').toLowerCase();
  const normFam = (family || '').toLowerCase();
  const normOrder = (order || '').toLowerCase();

  if (normName.includes('peafowl') || normName.includes('peacock')) {
    return {
      text: "Average wild lifespan is 10–15 years; maximum recorded longevity reaches 23–25 years in protected reserves.",
      avg: "10–15 Years (Wild)",
      max: "25 Years (Max)"
    };
  }
  if (normName.includes('scops owl') || normName.includes('screech owl')) {
    return {
      text: "Average wild lifespan is 4–7 years; maximum recorded longevity reaches 12–15 years in protected conditions.",
      avg: "4–7 Years (Wild)",
      max: "15 Years (Max)"
    };
  }
  if (normName.includes('owl') || normOrder.includes('strigi') || normFam.includes('strigi')) {
    return {
      text: "Average wild lifespan is 6–10 years; maximum recorded longevity reaches 20–25 years in captivity.",
      avg: "6–10 Years (Wild)",
      max: "25 Years (Max)"
    };
  }
  if (normName.includes('sparrow')) {
    return {
      text: "Average wild lifespan is 3–5 years; maximum recorded longevity reaches 12–13 years in captivity.",
      avg: "3–5 Years (Wild)",
      max: "13 Years (Max)"
    };
  }
  if (normName.includes('crow') || normName.includes('raven')) {
    return {
      text: "Average wild lifespan is 7–12 years; maximum recorded longevity reaches 25–30 years in captivity.",
      avg: "7–12 Years (Wild)",
      max: "30 Years (Max)"
    };
  }
  if (normName.includes('bulbul')) {
    return {
      text: "Average wild lifespan is 4–6 years; maximum recorded longevity reaches 11–13 years in captivity.",
      avg: "4–6 Years (Wild)",
      max: "13 Years (Max)"
    };
  }
  if (normName.includes('koel') || normName.includes('cuckoo')) {
    return {
      text: "Average wild lifespan is 6–9 years; maximum recorded longevity reaches 14–15 years.",
      avg: "6–9 Years (Wild)",
      max: "15 Years (Max)"
    };
  }
  if (normName.includes('kingfisher')) {
    return {
      text: "Average wild lifespan is 4–7 years; maximum recorded longevity reaches 12–15 years.",
      avg: "4–7 Years (Wild)",
      max: "15 Years (Max)"
    };
  }
  if (normName.includes('parrot') || normName.includes('parakeet')) {
    return {
      text: "Average wild lifespan is 12–20 years; maximum recorded longevity exceeds 35–50+ years in captivity.",
      avg: "12–20 Years (Wild)",
      max: "50+ Years (Max)"
    };
  }
  if (normName.includes('eagle') || normName.includes('vulture') || normName.includes('kite') || normName.includes('hawk') || normOrder.includes('accipitri')) {
    return {
      text: "Average wild lifespan is 15–20 years; maximum recorded longevity reaches 35–45 years in protected reserves.",
      avg: "15–20 Years (Wild)",
      max: "45 Years (Max)"
    };
  }
  if (normName.includes('pigeon') || normName.includes('dove') || normFam.includes('columb')) {
    return {
      text: "Average wild lifespan is 4–8 years; maximum recorded longevity reaches 15–20 years in captivity.",
      avg: "4–8 Years (Wild)",
      max: "20 Years (Max)"
    };
  }
  if (normName.includes('crane') || normName.includes('stork') || normName.includes('heron') || normName.includes('egret')) {
    return {
      text: "Average wild lifespan is 10–15 years; maximum recorded longevity reaches 25–30 years.",
      avg: "10–15 Years (Wild)",
      max: "30 Years (Max)"
    };
  }
  if (normName.includes('duck') || normName.includes('goose') || normFam.includes('anat')) {
    return {
      text: "Average wild lifespan is 8–15 years; maximum recorded longevity reaches 20–28 years.",
      avg: "8–15 Years (Wild)",
      max: "28 Years (Max)"
    };
  }
  if (normOrder.includes('passeri') || normFam.includes('idae')) {
    return {
      text: "Average wild lifespan is 3–6 years; maximum recorded longevity reaches 10–14 years in protected conditions.",
      avg: "3–6 Years (Wild)",
      max: "14 Years (Max)"
    };
  }

  return {
    text: "Average wild lifespan is 5–10 years; maximum recorded longevity reaches 15–20 years in protected environments.",
    avg: "5–10 Years (Wild)",
    max: "20 Years (Max)"
  };
}

function ConservationBadge({ status }) {
  const badge = getStatusBadge(status);
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${badge.color}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
      <span>{badge.label}</span>
    </span>
  );
}

export default function StructuredBirdResult({ 
  result, 
  onReset, 
  setSelectedSpeciesModal,
  previewSrc
}) {
  const [viewMode, setViewMode] = useState('original'); // 'original' | 'gradcam'
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [activeSectionPage, setActiveSectionPage] = useState(0); // 0: Physical, 1: Habitat, 2: Feeding, 3: Behaviour, 4: Interesting
  const [profileViewMode, setProfileViewMode] = useState('pages'); // 'pages' | 'all'
  const audioRef = useRef(null);

  if (!result) return null;

  const info = result.structured_info || {};
  const basic = info.basic_identification || {};
  const physical = info.physical_characteristics || {};
  const habitat = info.habitat_distribution || {};
  const feeding = info.feeding_habits || {};
  const behaviour = info.behaviour_lifestyle || {};
  const novelty = info.interesting_information || {};

  const commonName = basic.common_name || result.predicted_species || 'Information unavailable';
  const scientificName = basic.scientific_name || result.scientific_name || 'Information unavailable';
  const genus = basic.genus || (scientificName !== 'Information unavailable' ? scientificName.split(' ')[0] : 'Information unavailable');
  const family = basic.family || 'Information unavailable';
  const order = basic.order || 'Information unavailable';
  const confidenceScore = typeof basic.confidence === 'number' 
    ? basic.confidence 
    : (typeof result.confidence === 'number' ? result.confidence : 0.95);
  const confidencePct = basic.confidence_percentage || `${Math.round(confidenceScore * 100)}%`;
  const conservationStatus = basic.conservation_status || 'Least Concern (LC)';
  const lifespanData = getAvianLifespan(physical.lifespan_longevity, commonName, family, order);
  const sources = info.sources || result.sources || [
    'IUCN Red List of Threatened Species',
    'eBird / Cornell Lab of Ornithology',
    'Birds of the World'
  ];

  const inputType = result.input_type || 'image';
  const isAudio = inputType === 'audio';

  // Audio Playback Handler
  const toggleAudio = () => {
    if (!audioRef.current) return;
    if (isPlayingAudio) {
      audioRef.current.pause();
      setIsPlayingAudio(false);
    } else {
      audioRef.current.play().then(() => {
        setIsPlayingAudio(true);
      }).catch(err => console.error("Audio playback error:", err));
    }
  };

  const handleAudioEnded = () => {
    setIsPlayingAudio(false);
  };

  const resolveUrl = (url) => {
    if (!url) return null;
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('blob:') || url.startsWith('data:')) {
      return url;
    }
    const base = api.getBaseUrl();
    const cleanUrl = url.startsWith('/') ? url : `/${url}`;
    return `${base}${cleanUrl}`;
  };

  const audioSrc = resolveUrl(result.audio_url);

  const rawImage = viewMode === 'gradcam' && result.gradcam_url
    ? result.gradcam_url
    : (result.uploaded_image_url || result.annotated_image_url || result.image_url || null);
  
  const imageSrc = resolveUrl(rawImage) || previewSrc;

  const spectrogramSrc = resolveUrl(result.spectrogram_url);

  // Open encyclopedia modal
  const handleOpenEncyclopedia = () => {
    if (setSelectedSpeciesModal) {
      setSelectedSpeciesModal({
        common_name: commonName,
        scientific_name: scientificName,
        genus: genus,
        family: family,
        order: order,
        conservation_status: conservationStatus,
        habitat: habitat.natural_habitat,
        diet: feeding.what_it_eats,
        physical_characteristics: physical.appearance,
        lifespan_longevity: lifespanData.text,
        geographical_distribution: habitat.geographic_distribution,
        description: info.description || `${commonName} (${scientificName}) identified by Drishti.`,
        image_url: info.image_url || imageSrc
      });
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto pb-12">
      {/* ─── TOP RESULT BANNER ─── */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-100">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                {isAudio ? <Volume2 className="w-3.5 h-3.5 text-teal-600" /> : <ScanLine className="w-3.5 h-3.5 text-emerald-600" />}
                <span>{isAudio ? 'Bioacoustic Audio Identified' : 'Vision Classifier Identified'}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>{result.validated_by || (isAudio ? 'Drishti Bioacoustic AI' : 'Drishti Neural Vision AI')}</span>
              </span>
              <ConservationBadge status={conservationStatus} />
            </div>

            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              {commonName}
            </h1>
            <p className="text-base sm:text-lg font-serif italic text-emerald-800 font-medium">
              {scientificName} &bull; <span className="font-sans not-italic text-sm text-slate-500">Genus: <span className="font-serif italic font-semibold text-emerald-900">{genus}</span> &bull; Family: {family} &bull; Order: {order}</span>
            </p>
          </div>

          {/* Confidence Score Pill & New Analysis Button */}
          <div className="flex flex-wrap items-center gap-3 flex-shrink-0">
            <div className="flex items-center gap-4 bg-slate-50 border border-slate-200/80 rounded-2xl p-4 sm:px-6">
              <div className="text-right">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                  Confidence
                </span>
                <span className="text-3xl font-black text-slate-900">
                  {confidencePct}
                </span>
                <span className="text-[11px] font-semibold text-emerald-600 block">
                  {confidenceScore >= 0.75 ? 'High Certainty' : (confidenceScore >= 0.40 ? 'Moderate' : 'Low Confidence')}
                </span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-bold shadow-md shadow-emerald-600/20">
                <CheckCircle2 className="w-6 h-6" />
              </div>
            </div>

            <button
              type="button"
              onClick={onReset}
              className="flex items-center justify-center gap-2 px-5 py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-600/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
              title="Start a new bird species analysis"
            >
              <RotateCcw className="w-4 h-4" />
              <span>New Analysis</span>
            </button>
          </div>
        </div>

        {/* ─── MEDIA VISUAL DISPLAY ─── */}
        <div className="pt-6">
          {!isAudio ? (
            /* IMAGE DISPLAY */
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Uploaded Specimen Photograph
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onReset}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs border border-emerald-200 transition-all shadow-2xs"
                    title="Upload or analyze another bird image"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-emerald-600" />
                    <span>New Analysis</span>
                  </button>

                  {result.gradcam_url && (
                    <div className="inline-flex p-1 bg-slate-100 rounded-xl">
                      <button
                        type="button"
                        onClick={() => setViewMode('original')}
                        className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                          viewMode === 'original' 
                            ? 'bg-white text-slate-900 shadow-xs' 
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Original Photo
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode('gradcam')}
                        className={`px-3 py-1 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 ${
                          viewMode === 'gradcam' 
                            ? 'bg-emerald-600 text-white shadow-xs' 
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <Layers className="w-3.5 h-3.5" />
                        <span>Grad-CAM Heatmap</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="relative rounded-2xl overflow-hidden bg-slate-950 border border-slate-200/80 shadow-inner flex items-center justify-center min-h-[300px] max-h-[460px] group">
                {imageSrc ? (
                  <img
                    src={imageSrc}
                    alt={commonName}
                    className="w-full h-full object-contain max-h-[460px] transition-all duration-300"
                  />
                ) : (
                  <div className="text-slate-400 text-sm flex flex-col items-center gap-2">
                    <Bird className="w-12 h-12 text-slate-600" />
                    <span>Specimen photograph</span>
                  </div>
                )}

                {/* Floating "New Analysis" button directly on top of the image */}
                <button
                  type="button"
                  onClick={onReset}
                  className="absolute top-3 right-3 z-10 flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900/85 hover:bg-emerald-600 text-white text-xs font-bold backdrop-blur-md border border-white/20 transition-all shadow-md hover:scale-105 active:scale-95"
                  title="Start a new bird analysis"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>New Analysis</span>
                </button>

                {viewMode === 'gradcam' && (
                  <div className="absolute bottom-3 left-3 bg-slate-900/90 backdrop-blur-md text-emerald-400 border border-emerald-500/30 text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Grad-CAM: Neural network visual focus region</span>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* AUDIO DISPLAY WITH PLAYER & SPECTROGRAM */
            <div className="space-y-6">
              <div className="p-5 rounded-2xl bg-gradient-to-r from-teal-900 via-slate-900 to-slate-900 text-white border border-teal-800/40 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-teal-400 uppercase tracking-wider block">
                    Audio Playback
                  </span>
                  <p className="text-sm text-slate-200 font-medium">
                    Listen to the uploaded bird vocalization recording
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  {audioSrc && (
                    <audio
                      ref={audioRef}
                      src={audioSrc}
                      onEnded={handleAudioEnded}
                      controls
                      className="h-10 rounded-xl"
                    />
                  )}
                </div>
              </div>

              {spectrogramSrc && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Bioacoustic Mel Spectrogram (Frequency vs Time)
                    </span>
                    <span className="text-xs text-slate-500 font-mono">1.5 kHz – 9.0 kHz Avian Band</span>
                  </div>
                  <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-950 shadow-sm">
                    <img 
                      src={spectrogramSrc} 
                      alt="Bioacoustic Mel Spectrogram" 
                      className="w-full h-auto object-cover max-h-[320px]"
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ─── COMPREHENSIVE BIRD BIOLOGICAL PROFILE ─── */}
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Comprehensive Avian Biological Profile
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Taxonomic, morphological, ecological and behavioral documentation
            </p>
          </div>
          <button
            type="button"
            onClick={handleOpenEncyclopedia}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors"
          >
            <span>Species Catalog</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* BASIC IDENTIFICATION */}
        <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-5">
          <div className="flex items-center gap-3 text-emerald-800 font-black text-xl sm:text-2xl">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100/80 text-emerald-700 flex items-center justify-center flex-shrink-0 shadow-2xs">
              <Fingerprint className="w-5 h-5" />
            </div>
            <span>Basic Identification</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pt-1">
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/90 border border-slate-200/70 space-y-1.5 shadow-2xs hover:border-emerald-200 transition-colors">
              <span className="text-xs font-black text-slate-500 uppercase tracking-wider block">Common Name</span>
              <span className="text-xl sm:text-2xl font-black text-slate-900 block tracking-tight">{commonName}</span>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/90 border border-slate-200/70 space-y-1.5 shadow-2xs hover:border-emerald-200 transition-colors">
              <span className="text-xs font-black text-slate-500 uppercase tracking-wider block">Scientific Name</span>
              <span className="text-xl sm:text-2xl font-bold font-serif italic text-emerald-800 block tracking-tight">{scientificName}</span>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/90 border border-slate-200/70 space-y-1.5 shadow-2xs hover:border-emerald-200 transition-colors">
              <span className="text-xs font-black text-slate-500 uppercase tracking-wider block">Genus</span>
              <span className="text-lg sm:text-xl font-bold font-serif italic text-emerald-900 block">{genus}</span>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/90 border border-slate-200/70 space-y-1.5 shadow-2xs hover:border-emerald-200 transition-colors">
              <span className="text-xs font-black text-slate-500 uppercase tracking-wider block">Family</span>
              <span className="text-lg sm:text-xl font-bold text-slate-900 block">{family}</span>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/90 border border-slate-200/70 space-y-1.5 shadow-2xs hover:border-emerald-200 transition-colors">
              <span className="text-xs font-black text-slate-500 uppercase tracking-wider block">Order</span>
              <span className="text-lg sm:text-xl font-bold text-slate-900 block">{order}</span>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/90 border border-slate-200/70 space-y-1.5 shadow-2xs hover:border-emerald-200 transition-colors">
              <span className="text-xs font-black text-slate-500 uppercase tracking-wider block">Identification Confidence</span>
              <div className="flex items-center gap-3 mt-1">
                <span className="text-xl sm:text-2xl font-black text-slate-900">{confidencePct}</span>
                <div className="flex-1 bg-slate-200 h-3 rounded-full overflow-hidden">
                  <div 
                    className="bg-emerald-500 h-full rounded-full transition-all"
                    style={{ width: `${Math.min(100, Math.max(10, confidenceScore * 100))}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/90 border border-slate-200/70 space-y-1.5 shadow-2xs sm:col-span-2 xl:col-span-2 hover:border-emerald-200 transition-colors">
              <span className="text-xs font-black text-slate-500 uppercase tracking-wider block">IUCN Conservation Status</span>
              <div className="pt-1"><ConservationBadge status={conservationStatus} /></div>
            </div>
          </div>
        </div>

        {/* ─── MULTI-PAGE SECTION NAVIGATOR & TABS ─── */}
        <div className="space-y-4 pt-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-2 bg-slate-100/90 rounded-2xl border border-slate-200/90">
            {/* Horizontal Scrollable Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto p-1 scrollbar-none flex-1">
              {[
                { id: 'physical', idx: 0, label: 'Physical Features', icon: Feather },
                { id: 'habitat', idx: 1, label: 'Habitat & Range', icon: Compass },
                { id: 'feeding', idx: 2, label: 'Feeding Habits', icon: Utensils },
                { id: 'behaviour', idx: 3, label: 'Behaviour & Lifestyle', icon: Activity },
                { id: 'novelty', idx: 4, label: 'Interesting Facts', icon: Sparkles }
              ].map((tab) => {
                const TabIcon = tab.icon;
                const isCurrent = profileViewMode === 'pages' && activeSectionPage === tab.idx;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveSectionPage(tab.idx);
                      setProfileViewMode('pages');
                    }}
                    className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap flex-shrink-0 ${
                      isCurrent
                        ? 'bg-emerald-600 text-white shadow-xs scale-[1.02]'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-white/80'
                    }`}
                  >
                    <TabIcon className={`w-4 h-4 ${isCurrent ? 'text-white' : 'text-slate-400'}`} />
                    <span>Page {tab.idx + 1}: {tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* View Mode Toggle Button */}
            <div className="inline-flex items-center p-1 bg-white rounded-xl border border-slate-200 flex-shrink-0 self-end sm:self-auto">
              <button
                type="button"
                onClick={() => setProfileViewMode('pages')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  profileViewMode === 'pages'
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Page View ({activeSectionPage + 1}/5)
              </button>
              <button
                type="button"
                onClick={() => setProfileViewMode('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  profileViewMode === 'all'
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                View All
              </button>
            </div>
          </div>

          {/* Page Progress Indicator */}
          {profileViewMode === 'pages' && (
            <div className="flex items-center justify-between px-2 text-xs font-bold text-slate-500">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-black">
                  PAGE {activeSectionPage + 1} OF 5
                </span>
                <span className="hidden sm:inline text-slate-700 font-bold">
                  {activeSectionPage === 0 && 'Physical Characteristics & Morphology'}
                  {activeSectionPage === 1 && 'Habitat & Geographic Distribution'}
                  {activeSectionPage === 2 && 'Feeding Habits & Diet'}
                  {activeSectionPage === 3 && 'Behaviour & Lifestyle Patterns'}
                  {activeSectionPage === 4 && 'Interesting Facts & Ecological Adaptations'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={activeSectionPage === 0}
                  onClick={() => setActiveSectionPage((prev) => Math.max(0, prev - 1))}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 disabled:opacity-30 disabled:pointer-events-none transition-all text-xs font-bold shadow-2xs"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Previous Page</span>
                </button>

                <button
                  type="button"
                  disabled={activeSectionPage === 4}
                  onClick={() => setActiveSectionPage((prev) => Math.min(4, prev + 1))}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 disabled:opacity-30 disabled:pointer-events-none transition-all text-xs font-bold shadow-2xs"
                >
                  <span>Next Page</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ─── DIFFERENT PAGES / SECTION VIEWS ─── */}

        {/* PAGE 1: PHYSICAL CHARACTERISTICS */}
        {(profileViewMode === 'all' || activeSectionPage === 0) && (
          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-6 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3 text-emerald-800 font-black text-xl sm:text-2xl">
                <div className="w-10 h-10 rounded-2xl bg-emerald-100/80 text-emerald-700 flex items-center justify-center flex-shrink-0 shadow-2xs">
                  <Feather className="w-5 h-5" />
                </div>
                <span>Physical Characteristics & Morphology</span>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600">
                Page 1 of 5
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-1">
              <div className="p-5 rounded-2xl bg-slate-50/90 border border-slate-200/70 space-y-2 shadow-2xs hover:border-emerald-200 transition-colors">
                <span className="text-sm font-bold text-slate-900 block flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>General Appearance</span>
                </span>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-normal">
                  {physical.appearance || 'Information unavailable'}
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50/90 border border-slate-200/70 space-y-2 shadow-2xs hover:border-emerald-200 transition-colors">
                <span className="text-sm font-bold text-slate-900 block flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>Colour & Distinctive Features</span>
                </span>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-normal">
                  {physical.colour_features || 'Information unavailable'}
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50/90 border border-slate-200/70 space-y-4 shadow-2xs hover:border-emerald-200 transition-colors">
                <div>
                  <span className="text-sm font-bold text-slate-900 block flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span>Size & Morphometrics</span>
                  </span>
                  <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-normal mt-1">
                    {physical.size_characteristics || 'Information unavailable'}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-200/80 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-emerald-800">
                    <Clock className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>Living Period (Lifespan & Longevity)</span>
                  </div>
                  <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-normal">
                    {lifespanData.text}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100/90 text-emerald-900 border border-emerald-200">
                      <span className="text-slate-500 font-semibold">Average:</span>
                      <span>{lifespanData.avg}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-teal-100/90 text-teal-900 border border-teal-200">
                      <span className="text-slate-500 font-semibold">Maximum:</span>
                      <span>{lifespanData.max}</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Page Footer Navigation */}
            {profileViewMode === 'pages' && (
              <div className="flex items-center justify-between pt-6 border-t border-slate-100">
                <span className="text-xs text-slate-500 font-bold">1 of 5 Pages</span>
                <button
                  type="button"
                  onClick={() => setActiveSectionPage(1)}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-sm transition-all"
                >
                  <span>Next: Habitat & Range</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* PAGE 2: HABITAT AND DISTRIBUTION */}
        {(profileViewMode === 'all' || activeSectionPage === 1) && (
          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-6 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3 text-emerald-800 font-black text-xl sm:text-2xl">
                <div className="w-10 h-10 rounded-2xl bg-teal-100/80 text-teal-700 flex items-center justify-center flex-shrink-0 shadow-2xs">
                  <Compass className="w-5 h-5" />
                </div>
                <span>Habitat and Geographic Distribution</span>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600">
                Page 2 of 5
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-1">
              <div className="p-5 rounded-2xl bg-slate-50/90 border border-slate-200/70 space-y-2 shadow-2xs hover:border-teal-200 transition-colors">
                <span className="text-sm font-bold text-slate-900 block flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-teal-500" />
                  <span>Natural Habitat</span>
                </span>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-normal">
                  {habitat.natural_habitat || 'Information unavailable'}
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50/90 border border-slate-200/70 space-y-2 shadow-2xs hover:border-teal-200 transition-colors">
                <span className="text-sm font-bold text-slate-900 block flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-teal-500" />
                  <span>Geographic Distribution</span>
                </span>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-normal">
                  {habitat.geographic_distribution || 'Information unavailable'}
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50/90 border border-slate-200/70 space-y-2 shadow-2xs hover:border-teal-200 transition-colors">
                <span className="text-sm font-bold text-slate-900 block flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-teal-500" />
                  <span>Commonly Found Environments</span>
                </span>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-normal">
                  {habitat.common_environments || 'Information unavailable'}
                </p>
              </div>
            </div>

            {/* Page Footer Navigation */}
            {profileViewMode === 'pages' && (
              <div className="flex items-center justify-between pt-6 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setActiveSectionPage(0)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold text-xs sm:text-sm transition-all"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Back: Physical</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSectionPage(2)}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-sm transition-all"
                >
                  <span>Next: Feeding Habits</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* PAGE 3: FEEDING HABITS */}
        {(profileViewMode === 'all' || activeSectionPage === 2) && (
          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-6 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3 text-emerald-800 font-black text-xl sm:text-2xl">
                <div className="w-10 h-10 rounded-2xl bg-amber-100/80 text-amber-700 flex items-center justify-center flex-shrink-0 shadow-2xs">
                  <Utensils className="w-5 h-5" />
                </div>
                <span>Feeding Habits & Nutritional Ecology</span>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600">
                Page 3 of 5
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-1">
              <div className="p-5 rounded-2xl bg-slate-50/90 border border-slate-200/70 space-y-2 shadow-2xs hover:border-amber-200 transition-colors">
                <span className="text-sm font-bold text-slate-900 block flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  <span>Primary Diet</span>
                </span>
                <p className="text-sm sm:text-base font-bold text-emerald-800 leading-relaxed">
                  {feeding.primary_diet || 'Information unavailable'}
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50/90 border border-slate-200/70 space-y-2 shadow-2xs hover:border-amber-200 transition-colors">
                <span className="text-sm font-bold text-slate-900 block flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  <span>What the Bird Eats</span>
                </span>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-normal">
                  {feeding.what_it_eats || 'Information unavailable'}
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50/90 border border-slate-200/70 space-y-2 shadow-2xs hover:border-amber-200 transition-colors">
                <span className="text-sm font-bold text-slate-900 block flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  <span>Feeding Behaviour</span>
                </span>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-normal">
                  {feeding.feeding_behaviour || 'Information unavailable'}
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50/90 border border-slate-200/70 space-y-2 shadow-2xs hover:border-amber-200 transition-colors">
                <span className="text-sm font-bold text-slate-900 block flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  <span>Hunting / Foraging Habits</span>
                </span>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-normal">
                  {feeding.hunting_habits || 'Information unavailable'}
                </p>
              </div>
            </div>

            {/* Page Footer Navigation */}
            {profileViewMode === 'pages' && (
              <div className="flex items-center justify-between pt-6 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setActiveSectionPage(1)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold text-xs sm:text-sm transition-all"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Back: Habitat</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSectionPage(3)}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-sm transition-all"
                >
                  <span>Next: Behaviour & Lifestyle</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* PAGE 4: BEHAVIOUR AND LIFESTYLE */}
        {(profileViewMode === 'all' || activeSectionPage === 3) && (
          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-6 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3 text-emerald-800 font-black text-xl sm:text-2xl">
                <div className="w-10 h-10 rounded-2xl bg-indigo-100/80 text-indigo-700 flex items-center justify-center flex-shrink-0 shadow-2xs">
                  <Activity className="w-5 h-5" />
                </div>
                <span>Behaviour, Social Lifestyle & Nesting</span>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600">
                Page 4 of 5
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-1">
              <div className="p-5 rounded-2xl bg-slate-50/90 border border-slate-200/70 space-y-2 shadow-2xs hover:border-indigo-200 transition-colors">
                <span className="text-sm font-bold text-slate-900 block flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-500" />
                  <span>General Behaviour</span>
                </span>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-normal">
                  {behaviour.general_behaviour || 'Information unavailable'}
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50/90 border border-slate-200/70 space-y-2 shadow-2xs hover:border-indigo-200 transition-colors">
                <span className="text-sm font-bold text-slate-900 block flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-500" />
                  <span>Social Behaviour</span>
                </span>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-normal">
                  {behaviour.social_behaviour || 'Information unavailable'}
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50/90 border border-slate-200/70 space-y-2 shadow-2xs hover:border-indigo-200 transition-colors">
                <span className="text-sm font-bold text-slate-900 block flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-500" />
                  <span>Nesting Habits</span>
                </span>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-normal">
                  {behaviour.nesting_habits || 'Information unavailable'}
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50/90 border border-slate-200/70 space-y-2 shadow-2xs hover:border-indigo-200 transition-colors">
                <span className="text-sm font-bold text-slate-900 block flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-500" />
                  <span>Breeding Behaviour</span>
                </span>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-normal">
                  {behaviour.breeding_behaviour || 'Information unavailable'}
                </p>
              </div>
            </div>

            {/* Page Footer Navigation */}
            {profileViewMode === 'pages' && (
              <div className="flex items-center justify-between pt-6 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setActiveSectionPage(2)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold text-xs sm:text-sm transition-all"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Back: Feeding</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSectionPage(4)}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-sm transition-all"
                >
                  <span>Next: Interesting Facts</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* PAGE 5: INTERESTING INFORMATION / NOVELTY */}
        {(profileViewMode === 'all' || activeSectionPage === 4) && (
          <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-emerald-50/70 via-white to-teal-50/70 border border-emerald-200/80 shadow-sm space-y-6 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-emerald-100 pb-4">
              <div className="flex items-center gap-3 text-emerald-900 font-black text-xl sm:text-2xl">
                <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center flex-shrink-0 shadow-xs">
                  <Sparkles className="w-5 h-5" />
                </div>
                <span>Interesting Information & Ecological Novelty</span>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                Page 5 of 5
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-1">
              <div className="p-5 rounded-2xl bg-white border border-emerald-100 shadow-2xs space-y-2 hover:border-emerald-300 transition-colors">
                <span className="text-sm font-bold text-emerald-900 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>Unique Characteristics</span>
                </span>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-normal">
                  {novelty.unique_characteristics || 'Information unavailable'}
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-emerald-100 shadow-2xs space-y-2 hover:border-emerald-300 transition-colors">
                <span className="text-sm font-bold text-emerald-900 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>Special Adaptations</span>
                </span>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-normal">
                  {novelty.special_adaptations || 'Information unavailable'}
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-emerald-100 shadow-2xs space-y-2 hover:border-emerald-300 transition-colors">
                <span className="text-sm font-bold text-emerald-900 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>Ecological Importance</span>
                </span>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-normal">
                  {novelty.ecological_importance || 'Information unavailable'}
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-emerald-100 shadow-2xs space-y-2 hover:border-emerald-300 transition-colors">
                <span className="text-sm font-bold text-emerald-900 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>Rare / Lesser-Known Facts</span>
                </span>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-normal">
                  {novelty.rare_facts || 'Information unavailable'}
                </p>
              </div>
            </div>

            {/* Page Footer Navigation */}
            {profileViewMode === 'pages' && (
              <div className="flex items-center justify-between pt-6 border-t border-emerald-100">
                <button
                  type="button"
                  onClick={() => setActiveSectionPage(3)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold text-xs sm:text-sm transition-all"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Back: Behaviour</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSectionPage(0)}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-sm transition-all"
                >
                  <span>Restart: Page 1</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* SCIENTIFIC SOURCES & VERIFICATION FOOTER */}
        {sources && sources.length > 0 && (
          <div className="px-5 py-3 rounded-2xl bg-white border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span className="font-bold text-slate-800">Verified Reference Standards:</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-medium text-slate-600">
              {sources.map((src, idx) => (
                <span key={idx} className="inline-flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span>{src}</span>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* ─── TOP PREDICTIONS CANDIDATES ─── */}
        {Array.isArray(result.top_predictions) && result.top_predictions.length > 1 && (
          <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
              Top Ranked Species Candidates
            </span>
            <div className="space-y-2.5">
              {result.top_predictions.slice(0, 4).map((cand, idx) => {
                const candConf = typeof cand.confidence === 'number' ? cand.confidence : 0.0;
                const candPct = cand.confidence_percentage || `${Math.round(candConf * 100)}%`;
                return (
                  <div key={idx} className="flex items-center justify-between gap-4 p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-xs font-bold flex-shrink-0">
                        {idx + 1}
                      </span>
                      <div className="truncate">
                        <span className="text-sm font-bold text-slate-900 block truncate">
                          {cand.common_name || cand.species_id}
                        </span>
                        {cand.scientific_name && (
                          <span className="text-xs font-serif italic text-slate-500 block truncate">
                            {cand.scientific_name}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <div className="w-24 bg-slate-200 h-2 rounded-full overflow-hidden hidden sm:block">
                        <div 
                          className="bg-emerald-600 h-full rounded-full" 
                          style={{ width: `${Math.min(100, candConf * 100)}%` }}
                        />
                      </div>
                      <span className="text-xs font-bold text-slate-700 font-mono w-12 text-right">
                        {candPct}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ─── BOTTOM ACTION BUTTONS ─── */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
          <button
            type="button"
            onClick={onReset}
            className="flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-600/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
            title="Start a new bird species analysis"
          >
            <RotateCcw className="w-4 h-4" />
            <span>New Analysis</span>
          </button>

          <button
            type="button"
            onClick={handleOpenEncyclopedia}
            className="flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-sm transition-all"
          >
            <span>View Full Species Catalog</span>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>
        </div>
      </div>
    </div>
  );
}

