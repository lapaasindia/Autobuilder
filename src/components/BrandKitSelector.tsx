import { useState } from "react";
import { useChatStore } from "../stores/chatStore";

// UI Kit options
const UI_KITS = [
    {
        id: "shadcn",
        name: "shadcn/ui",
        description: "Beautiful components built on Radix",
        preview: "📦",
        colors: ["#000000", "#ffffff", "#6366f1"],
    },
    {
        id: "daisyui",
        name: "DaisyUI",
        description: "Tailwind CSS component library",
        preview: "🌼",
        colors: ["#570df8", "#f000b8", "#37cdbe"],
    },
    {
        id: "flowbite",
        name: "Flowbite",
        description: "Tailwind components with dark mode",
        preview: "🌊",
        colors: ["#1a56db", "#7e3af2", "#0694a2"],
    },
    {
        id: "headlessui",
        name: "Headless UI",
        description: "Unstyled, accessible components",
        preview: "🎯",
        colors: ["#6366f1", "#8b5cf6", "#a855f7"],
    },
    {
        id: "radix",
        name: "Radix",
        description: "Low-level UI primitives",
        preview: "⚡",
        colors: ["#000000", "#3b82f6", "#10b981"],
    },
    {
        id: "parkui",
        name: "Park UI",
        description: "Styled components on Ark UI",
        preview: "🏞️",
        colors: ["#09090b", "#0ea5e9", "#f97316"],
    },
    {
        id: "material",
        name: "Material Design 3",
        description: "Google's latest design system",
        preview: "🎨",
        colors: ["#6750A4", "#625B71", "#7D5260"],
    },
];

// Color palettes
const COLOR_PALETTES = [
    { id: "ocean", name: "Ocean", emoji: "🌊", primary: "#0ea5e9", secondary: "#0284c7", accent: "#38bdf8" },
    { id: "forest", name: "Forest", emoji: "🌲", primary: "#22c55e", secondary: "#16a34a", accent: "#4ade80" },
    { id: "bloom", name: "Bloom", emoji: "🌸", primary: "#ec4899", secondary: "#db2777", accent: "#f472b6" },
    { id: "midnight", name: "Midnight", emoji: "🌙", primary: "#8b5cf6", secondary: "#7c3aed", accent: "#a78bfa" },
    { id: "ember", name: "Ember", emoji: "🔥", primary: "#f97316", secondary: "#ea580c", accent: "#fb923c" },
    { id: "electric", name: "Electric", emoji: "⚡", primary: "#06b6d4", secondary: "#0891b2", accent: "#22d3ee" },
];

// Font pairings
const FONT_PAIRINGS = [
    { id: "inter", heading: "Inter", body: "Inter", style: "Clean & Modern" },
    { id: "poppins", heading: "Poppins", body: "Open Sans", style: "Friendly & Professional" },
    { id: "playfair", heading: "Playfair Display", body: "Lato", style: "Elegant & Classic" },
    { id: "space", heading: "Space Grotesk", body: "DM Sans", style: "Tech & Bold" },
    { id: "outfit", heading: "Outfit", body: "Nunito", style: "Rounded & Approachable" },
];

const BrandKitSelector = () => {
    const { buildPhase, setBrandKit, skipBranding } = useChatStore();

    const [selectedKit, setSelectedKit] = useState("shadcn");
    const [selectedPalette, setSelectedPalette] = useState("ocean");
    const [selectedFont, setSelectedFont] = useState("inter");
    const [step, setStep] = useState(1);

    if (buildPhase !== "branding") {
        return null;
    }

    const currentPalette = COLOR_PALETTES.find(p => p.id === selectedPalette) || COLOR_PALETTES[0];
    const currentFont = FONT_PAIRINGS.find(f => f.id === selectedFont) || FONT_PAIRINGS[0];

    const handleContinue = () => {
        if (step < 3) {
            setStep(step + 1);
        } else {
            // Save selections and proceed
            setBrandKit({
                uiKit: selectedKit,
                colors: {
                    primary: currentPalette.primary,
                    secondary: currentPalette.secondary,
                    accent: currentPalette.accent,
                },
                fonts: {
                    heading: currentFont.heading,
                    body: currentFont.body,
                },
            });
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />

            {/* Modal */}
            <div className="relative w-full max-w-4xl mx-4 bg-[#1a1a1a] rounded-2xl shadow-2xl border border-[#333] overflow-hidden flex flex-col max-h-[85vh]">
                {/* Header */}
                <div className="px-10 py-8 border-b border-white/5 bg-white/5">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                                🎨 Brand Identity
                            </h2>
                            <p className="text-sm text-gray-500 mt-1 font-medium">
                                Step {step} of 3: {step === 1 ? "Component Library" : step === 2 ? "Color Environment" : "Typography & Style"}
                            </p>
                        </div>

                        {/* Progress bar */}
                        <div className="flex items-center gap-2">
                            {[1, 2, 3].map((s) => (
                                <div
                                    key={s}
                                    className={`h-1.5 rounded-full transition-all duration-500 ${s === step
                                        ? "w-8 bg-violet-500 shadow-[0_0_8px_rgba(139,92,246,0.4)]"
                                        : s < step
                                            ? "w-4 bg-green-500/50"
                                            : "w-4 bg-white/10"
                                        }`}
                                />
                            ))}
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
                    {/* Step 1: UI Kit */}
                    {step === 1 && (
                        <div className="space-y-6 animate-slide-up">
                            <p className="text-gray-400 text-sm font-medium">
                                Select the core component library that will power your application's UI:
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {UI_KITS.map((kit) => (
                                    <button
                                        key={kit.id}
                                        onClick={() => setSelectedKit(kit.id)}
                                        className={`p-5 rounded-2xl border-2 text-left transition-all relative group ${selectedKit === kit.id
                                            ? "border-violet-500 bg-violet-500/5 shadow-lg shadow-violet-500/10"
                                            : "border-white/5 bg-white/5 hover:border-white/10 hover:bg-white/[0.07]"
                                            }`}
                                    >
                                        <div className="flex items-start gap-4">
                                            <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                                                {kit.preview}
                                            </div>
                                            <div className="flex-1">
                                                <div className="font-bold text-white text-lg pr-8 truncate">
                                                    {kit.name}
                                                </div>
                                                <div className="text-xs text-gray-500 mt-1 leading-relaxed">{kit.description}</div>
                                                <div className="flex gap-1.5 mt-3">
                                                    {kit.colors.map((color, i) => (
                                                        <div
                                                            key={i}
                                                            className="w-5 h-1.5 rounded-full opacity-60"
                                                            style={{ backgroundColor: color }}
                                                        />
                                                    ))}
                                                </div>
                                            </div>
                                            {selectedKit === kit.id && (
                                                <div className="absolute top-4 right-4 w-6 h-6 rounded-full bg-violet-500 flex items-center justify-center shadow-lg animate-fade-in">
                                                    <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                                    </svg>
                                                </div>
                                            )}
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Step 2: Colors */}
                    {step === 2 && (
                        <div className="space-y-8 animate-slide-up">
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                {COLOR_PALETTES.map((palette) => (
                                    <button
                                        key={palette.id}
                                        onClick={() => setSelectedPalette(palette.id)}
                                        className={`p-6 rounded-[24px] border-2 transition-all relative group ${selectedPalette === palette.id
                                            ? "border-violet-500 bg-violet-500/5"
                                            : "border-white/5 bg-white/5 hover:border-white/10"
                                            }`}
                                    >
                                        <div className="text-center">
                                            <div className="w-16 h-16 mx-auto rounded-2xl bg-white/5 flex items-center justify-center text-4xl mb-3 group-hover:scale-110 transition-transform">
                                                {palette.emoji}
                                            </div>
                                            <div className="font-bold text-white text-lg">{palette.name}</div>
                                            <div className="flex justify-center gap-2 mt-4">
                                                <div className="w-8 h-2 rounded-full shadow-sm" style={{ backgroundColor: palette.primary }} />
                                                <div className="w-4 h-2 rounded-full opacity-50" style={{ backgroundColor: palette.secondary }} />
                                            </div>
                                        </div>
                                    </button>
                                ))}
                            </div>

                            {/* Preview */}
                            <div className="p-10 rounded-[24px] bg-white/5 border border-white/10 shadow-inner">
                                <div className="text-[10px] uppercase font-bold tracking-widest text-gray-500 mb-6 px-1">Mock Interface Preview</div>
                                <div className="flex flex-col gap-6">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-full" style={{ backgroundColor: currentPalette.primary }} />
                                        <div className="flex-1 space-y-2">
                                            <div className="h-2 w-24 rounded-full bg-white/10" />
                                            <div className="h-1.5 w-40 rounded-full bg-white/5" />
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <button
                                            className="px-6 py-3 rounded-xl text-white text-sm font-bold shadow-lg transition-transform active:scale-95"
                                            style={{ backgroundColor: currentPalette.primary, boxShadow: `0 8px 16px -4px ${currentPalette.primary}66` }}
                                        >
                                            Get Started
                                        </button>
                                        <button
                                            className="px-6 py-3 rounded-xl text-white text-sm font-bold opacity-80"
                                            style={{ backgroundColor: currentPalette.secondary }}
                                        >
                                            Learn More
                                        </button>
                                        <span
                                            className="text-sm font-bold italic ml-auto"
                                            style={{ color: currentPalette.accent }}
                                        >
                                            #Trending
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Step 3: Fonts */}
                    {step === 3 && (
                        <div className="space-y-4">
                            <p className="text-gray-300 mb-4">
                                Select a font pairing for your app:
                            </p>
                            <div className="space-y-3">
                                {FONT_PAIRINGS.map((font) => (
                                    <button
                                        key={font.id}
                                        onClick={() => setSelectedFont(font.id)}
                                        className={`w-full p-4 rounded-xl border-2 text-left transition-all ${selectedFont === font.id
                                            ? "border-blue-500 bg-blue-500/10"
                                            : "border-[#333] bg-[#252525] hover:border-[#444]"
                                            }`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <div
                                                    className="text-xl font-bold text-white"
                                                    style={{ fontFamily: font.heading }}
                                                >
                                                    Aa {font.heading}
                                                </div>
                                                <div
                                                    className="text-sm text-gray-400 mt-1"
                                                    style={{ fontFamily: font.body }}
                                                >
                                                    Body: {font.body} — {font.style}
                                                </div>
                                            </div>
                                            {selectedFont === font.id && (
                                                <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center">
                                                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                                    </svg>
                                                </div>
                                            )}
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between px-10 py-6 border-t border-white/5 bg-white/[0.02]">
                    <button
                        onClick={skipBranding}
                        className="px-6 py-3 text-gray-500 hover:text-white hover:bg-white/5 rounded-2xl transition-all text-sm font-bold mb-2"
                    >
                        Skip for now
                    </button>

                    <div className="flex items-center gap-4 mb-2">
                        {step > 1 && (
                            <button
                                onClick={() => setStep(step - 1)}
                                className="px-6 py-3 text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 rounded-2xl transition-all text-sm font-bold"
                            >
                                Previous
                            </button>
                        )}
                        <button
                            onClick={handleContinue}
                            className="px-8 py-3 bg-white text-black rounded-2xl hover:bg-white/90 transition-all shadow-xl active:scale-95 text-sm font-bold flex items-center gap-3 group"
                        >
                            {step === 3 ? "Complete Brand Kit" : "Continue"}
                            <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BrandKitSelector;
