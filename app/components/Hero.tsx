import { Video } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export default function Hero() {
    return (
        <div className="max-w-7xl mx-auto px-6 py-12 md:py-20 flex flex-col md:flex-row items-center gap-12">
            <div className="flex-1 space-y-8">
                {/* Badge */}
                <div className="inline-block bg-blue-50 text-blue-600 text-xs font-medium px-4 py-2 rounded-full">
                    Trusted by 10,000+ organizations
                </div>

                {/* Headline */}
                <h1 className="text-5xl md:text-6xl font-bold text-gray-900 leading-tight">
                    Build Professional <br />
                    Forms in <span className="text-purple-600">Minutes</span>
                </h1>

                {/* Subheadline */}
                <p className="text-lg text-gray-600 max-w-lg leading-relaxed">
                    Create stunning forms with drag-and-drop simplicity. Save as templates, export as branded PDFs, and streamline your workflows instantly.
                </p>

                {/* CTA Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 pt-2">
                    <Link
                        href="/builder"
                        className="flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-3 rounded-lg transition-colors"
                    >
                        Start Free Trial
                        <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                    </Link>
                    <button className="flex items-center justify-center bg-white border border-gray-200 hover:border-gray-300 text-gray-700 font-medium px-6 py-3 rounded-lg transition-colors shadow-sm">
                        <svg className="w-4 h-4 mr-2 fill-current text-gray-800" viewBox="0 0 24 24">
                            <path d="M8 5v14l11-7z" />
                        </svg>
                        Watch Demo
                    </button>
                </div>

                {/* Footer Text */}
                <p className="text-xs text-gray-400">
                    No credit card required • 14-day free trial • Cancel anytime
                </p>
            </div>

            {/* Hero Image Side */}
            <div className="flex-1 relative w-full">
                {/* The design shows a card-like container for the image with a shadow */}
                <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-gray-100 bg-white p-2">
                    <div className="relative rounded-xl overflow-hidden aspect-video">
                        <video
                            src="/demo.mp4"
                            className="object-cover w-full h-full"
                            preload="metadata"
                            playsInline
                            controls
                        />

                    </div>
                </div>
            </div>
        </div>
    );
}
