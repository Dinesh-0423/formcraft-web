import Link from 'next/link';

export default function CTA() {
    return (
        <section className="bg-white">
            <div className="max-w-7xl mx-auto px-6 py-16 md:py-24">
                <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-16 md:px-16 md:py-20 text-center shadow-2xl">
                    {/* Background Decorative Circles */}
                    <div className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-white opacity-10 rounded-full blur-3xl"></div>
                    <div className="absolute bottom-0 right-0 translate-x-1/2 translate-y-1/2 w-64 h-64 bg-white opacity-10 rounded-full blur-3xl"></div>

                    <div className="relative z-10 max-w-3xl mx-auto space-y-8">
                        <h2 className="text-3xl md:text-5xl font-bold text-white tracking-tight">
                            Ready to Transform Your Form Workflow?
                        </h2>
                        <p className="text-lg md:text-xl text-blue-100 max-w-2xl mx-auto">
                            Join thousands of organizations already using FormCraft to streamline their processes.
                        </p>

                        <div className="pt-4">
                            <Link
                                href="/builder"
                                className="inline-flex items-center justify-center bg-white text-blue-600 font-bold text-lg px-8 py-4 rounded-xl hover:bg-gray-50 hover:shadow-lg hover:scale-105 transition-all duration-300"
                            >
                                Start Your Free Trial
                                <svg className="w-5 h-5 ml-2 -mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                </svg>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
