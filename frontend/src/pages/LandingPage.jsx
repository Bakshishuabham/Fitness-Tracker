import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, Activity, Heart, BarChart3, Utensils, ShieldCheck, ArrowRight } from 'lucide-react';

// Internal GoalRing for consistent styling
const GoalRing = ({ percentage = 0, label, color = "#10b981" }) => {
    const radius = 32;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;
    return (
        <div className="flex flex-col items-center gap-2">
            <div className="relative h-16 w-16">
                <svg className="h-full w-full" viewBox="0 0 100 100">
                    <circle className="text-slate-800 stroke-current" strokeWidth="10" cx="50" cy="50" r={radius} fill="transparent" />
                    <circle stroke={color} strokeWidth="10" strokeDasharray={circumference} style={{ strokeDashoffset }} strokeLinecap="round" cx="50" cy="50" r={radius} fill="transparent" />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-white">{percentage}%</div>
            </div>
            <span className="text-[10px] font-bold text-slate-500 uppercase">{label}</span>
        </div>
    );
};

const LandingPage = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-slate-900 text-white font-sans selection:bg-emerald-500/30">
            {/* --- NAVIGATION BAR --- */}
            <nav className="flex justify-between items-center px-8 py-6 border-b border-slate-800/50 backdrop-blur-md sticky top-0 z-50">
                <div className="flex items-center gap-2">
                    <div className="bg-emerald-500 p-1.5 rounded-lg">
                        <Activity size={20} className="text-slate-950" />
                    </div>
                    <span className="text-2xl font-bold italic tracking-tighter">FitPulse</span>
                </div>

                <div className="flex gap-4">
                    {/* UPDATED: Dashboard logic removed, permanent Login button added */}
                    <button
                        onClick={() => navigate('/login')}
                        className="px-6 py-2.5 bg-slate-800 text-white rounded-xl font-bold hover:bg-slate-700 transition-all border border-slate-700"
                    >
                        Login
                    </button>
                    <button
                        onClick={() => navigate('/register')}
                        className="px-6 py-2.5 bg-emerald-500 text-slate-950 rounded-xl font-bold hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/20"
                    >
                        Join Now
                    </button>
                </div>
            </nav>

            {/* --- HERO SECTION --- */}
            <section className="max-w-6xl mx-auto px-8 py-20 text-center">
                <h1 className="text-5xl md:text-7xl font-extrabold mb-6 leading-tight">
                    Track your peak <br />
                    <span className="text-emerald-500">performance.</span>
                </h1>
                <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
                    The all-in-one fitness intelligence platform. Monitor your nutrition, analyze workout volume, and hit your goals with precision.
                </p>
                <div className="flex flex-wrap justify-center gap-4">
                    <button onClick={() => navigate('/register')} className="px-8 py-4 bg-emerald-500 text-slate-950 rounded-2xl font-bold text-lg flex items-center gap-2 hover:scale-105 transition-transform">
                        Start Your Journey <ArrowRight size={20} />
                    </button>
                </div>
            </section>

            {/* --- FEATURE EXPLAINER --- */}
            <section className="max-w-6xl mx-auto px-8 py-20">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Feature 1 */}
                    <div className="bg-slate-900/50 border border-slate-800 p-8 rounded-3xl hover:border-emerald-500/50 transition-colors group">
                        <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-2xl w-fit mb-6 group-hover:bg-emerald-500 group-hover:text-slate-950 transition-all"><BarChart3 size={28} /></div>
                        <h3 className="text-xl font-bold mb-3">Live Analytics</h3>
                        <p className="text-slate-400 text-sm leading-relaxed mb-6">Visualize your weekly intensity with interactive charts. Track volume, heart rate, and active minutes in real-time.</p>
                        <div className="flex gap-2 opacity-40 grayscale scale-90 origin-left"><Zap size={16} /> <Activity size={16} /> <Heart size={16} /></div>
                    </div>

                    {/* Feature 2 */}
                    <div className="bg-slate-900/50 border border-slate-800 p-8 rounded-3xl hover:border-emerald-500/50 transition-colors group">
                        <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-2xl w-fit mb-6 group-hover:bg-emerald-500 group-hover:text-slate-950 transition-all"><Utensils size={28} /></div>
                        <h3 className="text-xl font-bold mb-3">Fuel Intake</h3>
                        <p className="text-slate-400 text-sm leading-relaxed mb-6">Master your macros. Our goal rings provide instant feedback on your protein, carb, and fat distribution.</p>
                        <div className="flex gap-4 scale-75 origin-left mt-2">
                            <GoalRing percentage={75} label="Prot" color="#10b981" />
                            <GoalRing percentage={40} label="Carb" color="#34d399" />
                        </div>
                    </div>

                    {/* Feature 3 */}
                    <div className="bg-slate-900/50 border border-slate-800 p-8 rounded-3xl hover:border-emerald-500/50 transition-colors group">
                        <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-2xl w-fit mb-6 group-hover:bg-emerald-500 group-hover:text-slate-950 transition-all"><ShieldCheck size={28} /></div>
                        <h3 className="text-xl font-bold mb-3">Goal Guardian</h3>
                        <p className="text-slate-400 text-sm leading-relaxed mb-6">Set personalized biometrics. Our system calculates your specific BMR and adjusts your targets automatically.</p>
                        <div className="mt-4 py-2 px-4 bg-slate-800 rounded-lg text-[10px] font-mono text-emerald-500 w-fit">STATUS: PROTECTED</div>
                    </div>
                </div>
            </section>

            {/* --- SOCIAL PROOF / CTA --- */}
            <section className="bg-emerald-500 mx-8 mb-20 rounded-[40px] py-16 px-8 text-center text-slate-950">
                <h2 className="text-3xl md:text-4xl font-black mb-4">Ready to unlock your full potential?</h2>
                <p className="text-slate-900 font-medium mb-8 max-w-xl mx-auto">Join the athletes who use FitPulse to optimize their training and nutrition every single day.</p>
                <button onClick={() => navigate('/register')} className="px-10 py-4 bg-slate-950 text-white rounded-2xl font-bold hover:scale-105 transition-transform shadow-2xl">
                    Create Your Free Account
                </button>
            </section>
        </div>
    );
};

export default LandingPage;