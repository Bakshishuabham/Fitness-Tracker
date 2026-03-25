import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Loader2, Info } from 'lucide-react';
import { Button } from '../components/shared/Button';
import { Input } from '../components/shared/Input';
import { useDispatch } from 'react-redux';
import { updateHealthMetrics } from '../store/slices/authSlice';

// Added setUser to the props destructuring
const Onboarding = ({ user, setUser }) => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        age: '',
        height: '',
        weight: '',
        gender: 'male',
        activityLevel: 'moderate',
        goal: 'Maintenance'
    });

    const [results, setResults] = useState({ bmi: 0, bmr: 0, category: 'Normal' });
    const dispatch = useDispatch();

    // Live Calculation Logic
    useEffect(() => {
        if (formData.height > 50 && formData.weight > 10 && formData.age > 0) {
            const h = Number(formData.height);
            const w = Number(formData.weight);
            const a = Number(formData.age);

            const heightInMeters = h / 100;
            const bmi = (w / (heightInMeters * heightInMeters)).toFixed(1);

            // Mifflin-St Jeor Equation
            let bmr = (10 * w) + (6.25 * h) - (5 * a);
            bmr = formData.gender === 'male' ? bmr + 5 : bmr - 161;

            let cat = "Normal";
            if (bmi < 18.5) cat = "Underweight";
            else if (bmi >= 25 && bmi < 30) cat = "Overweight";
            else if (bmi >= 30) cat = "Obese";

            setResults({ bmi, bmr: Math.round(bmr), category: cat });
        }
    }, [formData]);

    const handleSubmit = async (e) => {
        if (e) e.preventDefault();
        setLoading(true);

        const token = localStorage.getItem('token'); // Grab the token



        try {
            const res = await fetch('http://localhost:5000/api/user/onboarding', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` // Send the token here
                },
                body: JSON.stringify({
                    healthProfile: {
                        age: Number(formData.age),
                        height: Number(formData.height),
                        weight: Number(formData.weight),
                        gender: formData.gender,
                        activityLevel: formData.activityLevel,
                        goal: formData.goal,
                        bmi: Number(results.bmi),
                        bmr: Number(results.bmr)
                    }
                })
                // credentials: 'include' is no longer needed for JWT
            });

            const data = await res.json();

            if (res.ok && data.success && data.user) {
                console.log("Onboarding successful:", data.user);
                dispatch(updateHealthMetrics(data.user.healthProfile));

                // Update Redux and Local state
                if (setUser) {
                    setUser(data.user);
                }

                // Dispatch to Redux (if you are using the slice provided earlier)
                dispatch(updateHealthMetrics(data.user.healthProfile || {}));

                // Redirect
                navigate('/dashboard', { replace: true });
            } else {
                alert(data.message || "Session expired. Please log in again.");
                if (res.status === 401) navigate('/login');
            }
        } catch (err) {
            console.error("Network error:", err);
            alert("Connection to server failed.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
            <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 bg-slate-900 rounded-[2.5rem] border border-slate-800 overflow-hidden shadow-2xl">

                {/* LEFT: FORM */}
                <div className="p-8 md:p-12 space-y-8">
                    <header>
                        <span className="text-emerald-500 font-black text-[10px] uppercase tracking-widest">Setup Phase</span>
                        <h1 className="text-3xl font-black text-white mt-2">Build Your <span className="text-emerald-500 italic">Profile</span></h1>
                    </header>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                            <Input label="Age" type="number" placeholder="25" value={formData.age} onChange={(e) => setFormData({ ...formData, age: e.target.value })} required />
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-500 uppercase">Gender</label>
                                <select
                                    className="w-full h-12 bg-slate-800 border border-slate-700 rounded-xl px-4 text-white outline-none focus:border-emerald-500 transition-colors appearance-none"
                                    value={formData.gender}
                                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                                >
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <Input label="Height (cm)" type="number" placeholder="175" value={formData.height} onChange={(e) => setFormData({ ...formData, height: e.target.value })} required />
                            <Input label="Weight (kg)" type="number" placeholder="70" value={formData.weight} onChange={(e) => setFormData({ ...formData, weight: e.target.value })} required />
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase">Primary Goal</label>
                            <div className="grid grid-cols-3 gap-2">
                                {['Weight Loss', 'Maintenance', 'Muscle Gain'].map((g) => (
                                    <button
                                        key={g}
                                        type="button"
                                        onClick={() => setFormData({ ...formData, goal: g })}
                                        className={`py-2 text-[10px] font-bold rounded-lg border transition-all ${formData.goal === g ? 'bg-emerald-500 border-emerald-500 text-slate-950' : 'border-slate-700 text-slate-400 hover:border-slate-500'}`}
                                    >
                                        {g}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <Button
                            type="submit"
                            variant="primary"
                            className="w-full h-14 bg-emerald-600 hover:bg-emerald-500 rounded-2xl font-bold group"
                            disabled={loading}
                        >
                            {loading ? <Loader2 className="animate-spin mx-auto" /> : (
                                <span className="flex items-center justify-center gap-2">
                                    Finalize Profile <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                </span>
                            )}
                        </Button>
                    </form>
                </div>

                {/* RIGHT: PREVIEW PANEL */}
                <div className="bg-slate-800/50 p-8 md:p-12 flex flex-col justify-center border-l border-slate-800">
                    <div className="space-y-8">
                        <div className="text-center">
                            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-2">Current Analytics</p>
                            <div className="inline-block p-4 bg-slate-900 rounded-full border-4 border-emerald-500/20">
                                <span className="text-5xl font-black text-white">{results.bmi || '--'}</span>
                            </div>
                            <p className="text-emerald-400 font-bold mt-2">BMI: {results.category}</p>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-slate-900 p-4 rounded-2xl border border-slate-700">
                                <p className="text-[10px] text-slate-500 font-bold uppercase mb-1">Daily BMR</p>
                                <p className="text-xl font-mono font-bold text-white">{results.bmr || '--'} <span className="text-[10px]">kcal</span></p>
                            </div>
                            <div className="bg-slate-900 p-4 rounded-2xl border border-slate-700">
                                <p className="text-[10px] text-slate-500 font-bold uppercase mb-1">Target</p>
                                <p className="text-sm font-bold text-white">{formData.goal}</p>
                            </div>
                        </div>

                        <div className="p-4 bg-blue-500/10 rounded-2xl border border-blue-500/20 flex gap-3">
                            <Info className="text-blue-400 shrink-0" size={20} />
                            <p className="text-[10px] text-blue-300 leading-relaxed">
                                We use the <strong>Mifflin-St Jeor</strong> equation.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Onboarding;