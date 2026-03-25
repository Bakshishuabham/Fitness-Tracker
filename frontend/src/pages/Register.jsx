import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
// If this line causes a crash, run: npm install lucide-react
import { User, Mail, Lock, ArrowRight, Activity } from 'lucide-react';

const Register = () => {
    const [formData, setFormData] = useState({ displayName: '', email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await fetch('http://localhost:5000/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });
            const data = await response.json();

            if (data.success) {
                alert("Success! Account created.");
                navigate('/login');
            } else {
                alert(data.message || "Registration failed");
            }
        } catch (err) {
            alert("Server error. Is your backend running on port 5000?");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">

                {/* Logo Section */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-500/10 rounded-full mb-4">
                        <Activity className="w-8 h-8 text-emerald-500" />
                    </div>
                    <h2 className="text-3xl font-bold text-white tracking-tight">
                        Create <span className="text-emerald-500">Account</span>
                    </h2>
                    <p className="text-slate-400 mt-2">Join FitPulse and track your progress</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Name Input */}
                    <div className="relative">
                        <User className="absolute left-3 top-3.5 text-slate-500 w-5 h-5" />
                        <input
                            type="text"
                            placeholder="Full Name"
                            required
                            className="w-full bg-slate-800/50 border border-slate-700 rounded-xl py-3 pl-10 pr-4 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
                            onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                        />
                    </div>

                    {/* Email Input */}
                    <div className="relative">
                        <Mail className="absolute left-3 top-3.5 text-slate-500 w-5 h-5" />
                        <input
                            type="email"
                            placeholder="Email address"
                            required
                            className="w-full bg-slate-800/50 border border-slate-700 rounded-xl py-3 pl-10 pr-4 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        />
                    </div>

                    {/* Password Input */}
                    <div className="relative">
                        <Lock className="absolute left-3 top-3.5 text-slate-500 w-5 h-5" />
                        <input
                            type="password"
                            placeholder="Create password"
                            required
                            className="w-full bg-slate-800/50 border border-slate-700 rounded-xl py-3 pl-10 pr-4 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95 shadow-lg shadow-emerald-900/20"
                    >
                        {loading ? "Creating..." : "Sign Up"} <ArrowRight className="w-5 h-5" />
                    </button>
                </form>

                <div className="mt-8 text-center">
                    <p className="text-slate-400">
                        Already have an account?{' '}
                        <Link to="/login" className="text-emerald-500 font-medium hover:text-emerald-400 transition-colors">
                            Log in
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Register;