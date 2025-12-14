export default function About() {
    return (
        <section className="py-20 bg-gray-50 overflow-hidden">
            <div className="max-w-7xl mx-auto px-6">
                <div className="flex flex-col lg:flex-row items-center gap-16">
                    {/* Text Content */}
                    <div className="flex-1 space-y-8">
                        <div>
                            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6 leading-tight">
                                Built for Organizations That <br />
                                Value Efficiency
                            </h2>
                            <p className="text-lg text-gray-600 leading-relaxed">
                                FormCraft was created to solve the frustration of building professional forms from scratch.
                                Whether you're an HR manager processing hundreds of applications or a small business owner
                                creating client intake forms, we've got you covered.
                            </p>
                        </div>

                        <div className="space-y-6">
                            {[
                                {
                                    title: "Used by 10,000+ Organizations",
                                    desc: "From Fortune 500 companies to local businesses and educational institutions."
                                },
                                {
                                    title: "500,000+ Forms Created",
                                    desc: "Job applications, admissions, account openings, and more processed daily."
                                },
                                {
                                    title: "99.9% Uptime Guarantee",
                                    desc: "Enterprise-grade infrastructure with 24/7 monitoring and support."
                                }
                            ].map((item, idx) => (
                                <div key={idx} className="flex gap-4">
                                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-green-100 flex items-center justify-center mt-1">
                                        <svg className="w-4 h-4 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h4 className="text-base font-semibold text-gray-900">{item.title}</h4>
                                        <p className="text-sm text-gray-500 mt-1">{item.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Image Grid - Using placeholders for demo */}
                    <div className="flex-1 w-full">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-4 pt-8">
                                <div className="aspect-[4/3] bg-gray-200 rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300 transform hover:-translate-y-1">
                                    <div className="w-full h-full bg-linear-to-br from-blue-100 to-blue-50 flex items-center justify-center text-blue-300">
                                        Team
                                    </div>
                                </div>
                                <div className="aspect-[4/3] bg-gray-200 rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300 transform hover:-translate-y-1">
                                    <div className="w-full h-full bg-linear-to-br from-indigo-100 to-indigo-50 flex items-center justify-center text-indigo-300">
                                        Analytics
                                    </div>
                                </div>
                            </div>
                            <div className="space-y-4">
                                <div className="aspect-[4/3] bg-gray-200 rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300 transform hover:-translate-y-1">
                                    <div className="w-full h-full bg-linear-to-br from-purple-100 to-purple-50 flex items-center justify-center text-purple-300">
                                        Workflow
                                    </div>
                                </div>
                                <div className="aspect-[4/3] bg-gray-200 rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300 transform hover:-translate-y-1">
                                    <div className="w-full h-full bg-linear-to-br from-pink-100 to-pink-50 flex items-center justify-center text-pink-300">
                                        Growth
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
