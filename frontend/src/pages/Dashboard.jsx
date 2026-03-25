import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Zap, Activity, Heart, Clock, LogOut, Flame,
    User as UserIcon, Scale, BarChart3, Dumbbell, ChevronRight, Plus
} from 'lucide-react';
import {
    BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import { GoalRing } from '../components/dashboard/GoalRing';

// --- SHARED SUB-COMPONENTS ---
const StatCard = ({ title, value, unit, icon, color }) => (
    <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-3xl flex items-center gap-4 hover:border-slate-700 transition-colors">
        <div className={`p-3 rounded-2xl bg-slate-950 ${color}`}>{icon}</div>
        <div>
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">{title}</p>
            <div className="flex items-baseline gap-1">
                <span className="text-2xl font-black">{value}</span>
                <span className="text-[10px] text-slate-500 uppercase">{unit}</span>
            </div>
        </div>
    </div>
);

const BiometricRow = ({ icon, label, value, unit, color }) => (
    <div className="flex justify-between items-center mb-4 last:mb-0">
        <div className="flex items-center gap-3">
            <div className={`p-2 bg-slate-950 rounded-xl ${color}`}>{icon}</div>
            <span className="text-slate-400 text-sm font-medium">{label}</span>
        </div>
        <span className="font-bold text-slate-200">{value || '--'} <small className="text-slate-600 text-[10px] font-black">{unit}</small></span>
    </div>
);

// --- MAIN DASHBOARD COMPONENT ---
const Dashboard = ({ isAuthenticated = false, user = null }) => {
    const navigate = useNavigate();
    const [fuelChartData, setFuelChartData] = useState([]);
    const [weeklyVolumeData, setWeeklyVolumeData] = useState([]);
    const [nutritionTotals, setNutritionTotals] = useState({ calories: 0, protein: 0, carbs: 0, fats: 0 });
    const [recentWorkouts, setRecentWorkouts] = useState([]);
    const [workoutVolume, setWorkoutVolume] = useState(0);
    const [muscleData, setMuscleData] = useState([]);
    const [showSuccess, setShowSuccess] = useState(false);

    // --- BIOMETRIC EDIT STATE (Updated for full-screen) ---
    const [isBiometricModalOpen, setIsBiometricModalOpen] = useState(false);
    // Initialize state with full data required, mirroring onboarding
    const [editProfile, setEditProfile] = useState({
        age: user?.healthProfile?.age || 25,
        gender: user?.healthProfile?.gender || 'Male',
        height: user?.healthProfile?.height || 175,
        weight: user?.healthProfile?.weight || 70,
        targetGoal: user?.healthProfile?.targetGoal || 'Maintenance',
        activityLevel: user?.healthProfile?.activityLevel || 'Moderate'
    });

    const calculatedBmi = ((editProfile.weight / (Math.pow(editProfile.height / 100, 2))).toFixed(1));

    const handleSaveBiometrics = async () => {
        const token = localStorage.getItem('token');
        // Construct the payload to match your Onboarding/User Schema
        const updateData = {
            healthProfile: {
                weight: Number(editProfile.weight),
                height: Number(editProfile.height),
                gender: editProfile.gender,
                targetGoal: editProfile.targetGoal,
                bmi: Number(calculatedBmi),
                // Add any other fields your backend requires
            }
        };
        try {
            // Include BMI and BMR updates derived from inputs
            const res = await fetch(`http://localhost:5000/api/user/profile`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ ...updateData })
            });
            if (res.ok) {
                setIsBiometricModalOpen(false);
                window.location.reload();
            }
            else {
                const errorData = await res.json();
                alert(`Error: ${errorData.message || 'Failed to update'}`);
            }
        } catch (err) { console.error("Update failed", err); }
    };

    // 1. Define Daily Targets
    const dailyGoals = {
        calories: user?.healthProfile?.targetCalories || 2000,
        protein: user?.healthProfile?.targetProtein || 150,
        carbs: user?.healthProfile?.targetCarbs || 250,
        fats: user?.healthProfile?.targetFats || 70
    };

    const getPercentage = (current, goal) => Math.round(Math.min((current / goal) * 100, 100));

    // 2. Persisted Session Logic (Prevents reset to 0)
    const [sessionStartTime] = useState(() => {
        const saved = localStorage.getItem('fitPulse_sessionStart');
        if (saved) return parseInt(saved);
        const now = Date.now();
        localStorage.setItem('fitPulse_sessionStart', now.toString());
        return now;
    });

    const [activeMins, setActiveMins] = useState(0);
    const [caloriesBurned, setCaloriesBurned] = useState(0);

    useEffect(() => {
        const updateStats = () => {
            const mins = Math.floor((Date.now() - sessionStartTime) / 60000);
            setActiveMins(mins);
            const weight = user?.healthProfile?.weight || 75;
            const burned = Math.round((6.0 * 3.5 * weight / 200) * mins);
            setCaloriesBurned(burned);
        };
        updateStats();
        const timer = setInterval(updateStats, 10000);
        return () => clearInterval(timer);
    }, [sessionStartTime, user]);

    const firstName = user?.displayName ? user.displayName.split(' ')[0] : 'Athlete';

    const handleUpdateBiometrics = async () => {
        const token = localStorage.getItem('token');
        try {
            const res = await fetch(`http://localhost:5000/api/user/profile`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(tempProfile)
            });
            if (res.ok) {
                setIsBiometricModalOpen(false);
                // Optionally: Trigger a re-fetch of user data here
            }
        } catch (err) { console.error("Update failed", err); }
    };

    // 3. Fetch All Dashboard Data
    useEffect(() => {
        const fetchDashboardData = async () => {
            if (!user?._id) return;

            // Define token once for the whole function scope
            const token = localStorage.getItem('token');
            const headers = {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            };

            try {
                const todayStr = new Date().toLocaleDateString('en-CA');

                // --- FETCH NUTRITION ---
                const nutRes = await fetch(`http://localhost:5000/api/nutrition/logs`, {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}` // Use the same pattern as your workout fetch
                    }
                });

                const nutData = await nutRes.json();

                if (nutRes.ok && nutData.logs) {
                    const todayStr = new Date().toLocaleDateString('en-CA');

                    // Calculate totals
                    const totals = nutData.logs.reduce((acc, log) => {
                        // Use a more robust date check if needed
                        const logDate = new Date(log.date).toLocaleDateString('en-CA');
                        if (logDate === todayStr) {
                            acc.calories += Number(log.calories) || 0;
                            acc.protein += Number(log.protein) || 0;
                            acc.carbs += Number(log.carbs) || 0;
                            acc.fats += Number(log.fats) || 0;
                        }
                        return acc;
                    }, { calories: 0, protein: 0, carbs: 0, fats: 0 });

                    setNutritionTotals(totals);

                    // Setup 7-day Fuel Chart
                    const fuelDays = [...Array(7)].map((_, i) => {
                        const d = new Date(); d.setDate(d.getDate() - i);
                        return { name: d.toLocaleDateString('en-US', { weekday: 'short' }), dateStr: d.toLocaleDateString('en-CA'), calories: 0 };
                    }).reverse();

                    nutData.logs.forEach(log => {
                        const logDate = new Date(log.date).toLocaleDateString('en-CA');
                        const dayMatch = fuelDays.find(d => d.dateStr === logDate);
                        if (dayMatch) dayMatch.calories += Number(log.calories);
                    });
                    setFuelChartData(fuelDays);
                }

                // --- FETCH WORKOUTS ---
                const workRes = await fetch(`http://localhost:5000/api/workout-data`, {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}` // Send the token here
                    }, credentials: 'include'
                });
                const workData = await workRes.json();

                if (workRes.ok && workData.workouts) {
                    // Update recent activity list
                    const sortedLogs = [...workData.workouts].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                    setRecentWorkouts(sortedLogs.slice(0, 3));

                    // Today's specific volume stat
                    const todayVolume = workData.workouts.reduce((acc, workout) => {
                        if (new Date(workout.createdAt || workout.date).toLocaleDateString('en-CA') === todayStr) {
                            const workoutSum = workout.sets?.reduce((s, set) => s + (Number(set.weight) * Number(set.reps) || 0), 0) || 0;
                            return acc + workoutSum;
                        }
                        return acc;
                    }, 0);
                    setWorkoutVolume(todayVolume);

                    // Setup 7-day Strength Volume Chart
                    const volumeDays = [...Array(7)].map((_, i) => {
                        const d = new Date(); d.setDate(d.getDate() - i);
                        return { name: d.toLocaleDateString('en-US', { weekday: 'short' }), dateStr: d.toLocaleDateString('en-CA'), volume: 0 };
                    }).reverse();

                    workData.workouts.forEach(workout => {
                        const logDate = new Date(workout.createdAt || workout.date).toLocaleDateString('en-CA');
                        const dayMatch = volumeDays.find(d => d.dateStr === logDate);
                        if (dayMatch) {
                            const workoutSum = workout.sets?.reduce((s, set) => s + (Number(set.weight) * Number(set.reps) || 0), 0) || 0;
                            dayMatch.volume += workoutSum;
                        }
                    });
                    setWeeklyVolumeData(volumeDays);
                }
            } catch (err) { console.error("Dashboard Sync Error:", err); }

            if (workRes.ok && workData.workouts) {
                const distribution = {
                    Push: 0,   // Chest, Shoulders, Triceps
                    Pull: 0,   // Back, Biceps
                    Legs: 0,   // Quads, Hamstrings, Calves
                    Core: 0,   // Abs
                    Other: 0
                };

                workData.workouts.forEach(workout => {
                    workout.sets?.forEach(set => {
                        const vol = (Number(set.weight) * Number(set.reps)) || 0;
                        // Map categories (adjust strings based on your DB naming)
                        const cat = workout.category?.toLowerCase() || '';
                        if (cat.includes('chest') || cat.includes('shoulder')) distribution.Push += vol;
                        else if (cat.includes('back') || cat.includes('bicep')) distribution.Pull += vol;
                        else if (cat.includes('leg')) distribution.Legs += vol;
                        else if (cat.includes('abs') || cat.includes('core')) distribution.Core += vol;
                        else distribution.Other += vol;
                    });
                });

                const formattedMuscleData = Object.keys(distribution).map(key => ({
                    subject: key,
                    A: distribution[key],
                    fullMark: Math.max(...Object.values(distribution)) + 100
                }));
                setMuscleData(formattedMuscleData);
            }
        };
        fetchDashboardData();
    }, [user]);

    const handleLogout = () => {
        localStorage.removeItem('fitPulse_sessionStart');
        navigate('/');
    };



    return (
        <div className="min-h-screen bg-slate-950 p-4 md:p-8 text-white font-sans">
            {/* NAV BAR */}
            <nav className="flex justify-between items-center mb-10 bg-slate-900/50 backdrop-blur-md p-4 px-6 rounded-2xl border border-slate-800">
                <div className="flex items-center gap-3">
                    <div className="bg-emerald-500 p-2 rounded-lg shadow-lg shadow-emerald-500/20">
                        <Activity size={20} className="text-slate-950" />
                    </div>
                    <h1 className="text-xl font-bold tracking-tight italic">FitPulse <span className="text-emerald-500">PRO</span></h1>
                </div>
                <div className="flex items-center gap-6">
                    <div className="hidden md:block text-right">
                        <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.2em]">Active User</p>
                        <p className="text-sm font-bold text-emerald-400">Welcome, {firstName}</p>
                    </div>
                    <button onClick={handleLogout} className="flex items-center gap-2 p-2 px-4 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-xl transition-all border border-red-500/20 shadow-lg shadow-red-500/5">
                        <span className="text-xs font-bold hidden sm:block">Logout</span>
                        <LogOut size={18} />
                    </button>
                </div>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* LEFT MAIN COLUMN */}
                <div className="lg:col-span-3 space-y-8">
                    {/* TOP STATS */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <StatCard title="Today's Fuel" value={nutritionTotals.calories} unit="kcal" icon={<Zap size={18} />} color="text-orange-400" />
                        <StatCard title="Active Time" value={activeMins} unit="min" icon={<Clock size={18} />} color="text-blue-400" />
                        <StatCard title="Daily Volume" value={workoutVolume.toLocaleString()} unit="kg" icon={<Dumbbell size={18} />} color="text-emerald-400" />
                        <StatCard title="Burned" value={caloriesBurned} unit="kcal" icon={<Flame size={18} />} color="text-red-400" />
                    </div>

                    {/* MACRO RINGS - Now bound to nutritionTotals state */}
                    <div className="bg-slate-900/50 border border-slate-800 p-8 rounded-[2.5rem]">
                        <div className="flex justify-between items-center mb-8 px-4">
                            <h3 className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em]">Macro Distribution</h3>
                            <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-3 py-1 rounded-full uppercase">Goal: {dailyGoals.calories} kcal</span>
                        </div>
                        <div className="flex justify-around flex-wrap gap-8">
                            <GoalRing percentage={getPercentage(nutritionTotals.protein, dailyGoals.protein)} label="Protein" sublabel={`${nutritionTotals.protein}g / ${dailyGoals.protein}g`} color="#10b981" />
                            <GoalRing percentage={getPercentage(nutritionTotals.carbs, dailyGoals.carbs)} label="Carbs" sublabel={`${nutritionTotals.carbs}g / ${dailyGoals.carbs}g`} color="#34d399" />
                            <GoalRing percentage={getPercentage(nutritionTotals.fats, dailyGoals.fats)} label="Fats" sublabel={`${nutritionTotals.fats}g / ${dailyGoals.fats}g`} color="#059669" />
                        </div>
                    </div>

                    {/* CHARTS GRID */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* CHART 1: WEEKLY FUEL */}
                        <div className="bg-slate-900/40 border border-slate-800 p-8 rounded-[2.5rem] backdrop-blur-sm">
                            <h3 className="text-lg font-black italic flex items-center gap-3 mb-8 uppercase tracking-tight">
                                <BarChart3 className="text-emerald-500" size={20} /> Weekly <span className="text-emerald-500">Fuel</span>
                            </h3>
                            <div className="h-64 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={fuelChartData}>
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#475569', fontSize: 11, fontWeight: 700 }} dy={10} />
                                        <Tooltip cursor={{ fill: 'rgba(255,255,255,0.01)' }} contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '16px', fontSize: '12px' }} />
                                        <Bar dataKey="calories" radius={[6, 6, 6, 6]} barSize={32}>
                                            {fuelChartData.map((entry, index) => <Cell key={`fuel-${index}`} fill={index === 6 ? '#10b981' : '#1e293b'} />)}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* CHART 2: WEEKLY STRENGTH VOLUME */}
                        <div className="bg-slate-900/40 border border-slate-800 p-8 rounded-[2.5rem] backdrop-blur-sm">
                            <h3 className="text-lg font-black italic flex items-center gap-3 mb-8 uppercase tracking-tight">
                                <Activity className="text-blue-500" size={20} /> Weekly <span className="text-blue-500">Volume</span>
                            </h3>
                            <div className="h-64 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={weeklyVolumeData}>
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#475569', fontSize: 11, fontWeight: 700 }} dy={10} />
                                        <Tooltip cursor={{ fill: 'rgba(59, 130, 246, 0.05)' }} contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '16px', fontSize: '12px' }} />
                                        <Bar dataKey="volume" radius={[6, 6, 6, 6]} barSize={32}>
                                            {weeklyVolumeData.map((entry, index) => <Cell key={`vol-${index}`} fill={entry.volume > 0 ? '#3b82f6' : '#1e293b'} />)}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>
                </div>

                {/* RIGHT SIDEBAR */}
                <div className="space-y-6">
                    {/* BIOMETRICS SECTION (updated Edit button logic) */}
                    < div className="bg-slate-900 border border-slate-800 p-6 rounded-[2.5rem]">
                        <div className="flex justify-between items-center mb-6 border-b border-slate-800 pb-4">
                            <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">Biometrics</h3>
                            <button
                                onClick={() => {
                                    // Sync current user data to the edit state before opening
                                    setEditProfile({
                                        age: user?.healthProfile?.age || 25,
                                        gender: user?.healthProfile?.gender || 'Male',
                                        height: user?.healthProfile?.height || 175,
                                        weight: user?.healthProfile?.weight || 70,
                                        targetGoal: user?.healthProfile?.targetGoal || 'Maintenance'
                                    });
                                    setIsBiometricModalOpen(true);
                                }}
                                className="text-emerald-500 text-[10px] font-black uppercase hover:text-white transition-colors"
                            >
                                Edit
                            </button>
                        </div>
                        <BiometricRow icon={<Scale size={18} />} label="Weight" value={user?.healthProfile?.weight} unit="kg" color="text-blue-400" />
                        <BiometricRow icon={<UserIcon size={18} />} label="Height" value={user?.healthProfile?.height} unit="cm" color="text-sky-400" />
                        <BiometricRow icon={<UserIcon size={18} />} label="BMI" value={user?.healthProfile?.bmi} unit="" color="text-purple-400" />
                    </div>

                    {/* FULL-SCREEN DETAILED MODAL */}
                    {isBiometricModalOpen && (
                        <div className="fixed inset-0 bg-slate-950 z-100 flex items-center justify-center p-4 md:p-10 font-sans">
                            <div className="bg-[#090e19] w-full max-w-6xl rounded-[3rem] border border-slate-800 overflow-hidden flex flex-col md:flex-row min-h-150 shadow-2xl">

                                {/* LEFT SIDE: INPUTS */}
                                <div className="flex-1 p-8 md:p-16">
                                    <p className="text-emerald-500 text-xs font-black uppercase tracking-widest mb-2">Health Profile</p>
                                    <h2 className="text-4xl font-black text-white mb-10 italic">Update Your <span className="text-emerald-500">Profile</span></h2>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Age</label>
                                            <input type="number" value={editProfile.age} onChange={(e) => setEditProfile({ ...editProfile, age: e.target.value })} className="w-full bg-slate-900/50 border border-slate-800 p-5 rounded-2xl text-white font-bold outline-none focus:border-emerald-500/50 transition-all" />
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Gender</label>
                                            <select className="w-full h-12 bg-slate-800 border border-slate-700 rounded-xl px-4 text-white outline-none focus:border-emerald-500 transition-colors appearance-none"
                                                value={editProfile.gender} onChange={(e) => setEditProfile({ ...editProfile, gender: e.target.value })}>
                                                <option value="male">Male</option>
                                                <option value="female">Female</option>
                                                <option value="other">Other</option>
                                            </select>
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Height (cm)</label>
                                            <input type="number" value={editProfile.height} onChange={(e) => setEditProfile({ ...editProfile, height: e.target.value })} className="w-full bg-slate-900/50 border border-slate-800 p-5 rounded-2xl text-white font-bold outline-none focus:border-emerald-500/50 transition-all" />
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Weight (kg)</label>
                                            <input type="number" value={editProfile.weight} onChange={(e) => setEditProfile({ ...editProfile, weight: e.target.value })} className="w-full bg-slate-900/50 border border-slate-800 p-5 rounded-2xl text-white font-bold outline-none focus:border-emerald-500/50 transition-all" />
                                        </div>
                                    </div>

                                    <div className="mb-12">
                                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 mb-4 block">Primary Goal</label>
                                        <div className="flex gap-3">
                                            {['Weight Loss', 'Maintenance', 'Muscle Gain'].map((goal) => (
                                                <button key={goal} onClick={() => setEditProfile({ ...editProfile, targetGoal: goal })} className={`flex-1 py-4 rounded-xl font-bold text-xs transition-all border ${editProfile.targetGoal === goal ? 'bg-emerald-500 text-slate-950 border-emerald-500' : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'}`}>
                                                    {goal}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="flex gap-4">
                                        <button onClick={() => setIsBiometricModalOpen(false)} className="flex-1 py-6 rounded-2xl bg-slate-900 text-white font-black uppercase text-xs tracking-widest border border-slate-800 hover:bg-slate-800 transition-all">Cancel</button>
                                        <button onClick={handleSaveBiometrics} className="flex-2 py-6 rounded-2xl bg-emerald-500 text-slate-950 font-black uppercase text-sm tracking-widest shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 transition-all flex items-center justify-center gap-3">
                                            Finalize Profile <ChevronRight size={20} />
                                        </button>
                                    </div>
                                </div>

                                {/* RIGHT SIDE: ANALYTICS (Matches image 2) */}
                                <div className="hidden md:flex flex-1 bg-slate-900/30 border-l border-slate-800 p-16 flex-col items-center justify-center text-center">
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-12">Current Analytics</p>
                                    <div className="relative mb-12">
                                        <span className="text-5xl font-black italic">{calculatedBmi}</span>
                                    </div>
                                    <p className="text-emerald-500 font-black uppercase text-sm tracking-widest mb-16">BMI: Normal</p>

                                    <div className="grid grid-cols-2 gap-4 w-full">
                                        <div className="bg-slate-900/50 p-6 rounded-3xl border border-slate-800 text-left">
                                            <p className="text-[8px] font-black text-slate-500 uppercase mb-2">Daily BMR</p>
                                            <p className="font-bold text-xl"> {calculatedBmi} <small className="text-[10px] text-slate-600">kcal</small></p>
                                        </div>
                                        <div className="bg-slate-900/50 p-6 rounded-3xl border border-slate-800 text-left">
                                            <p className="text-[8px] font-black text-slate-500 uppercase mb-2">Target</p>
                                            <p className="font-bold text-sm text-emerald-400">{editProfile.targetGoal}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {showSuccess && (
                        <div className="fixed inset-0 bg-slate-950/80 flex items-center justify-center z-200">
                            <div className="bg-slate-900 p-8 rounded-2xl border border-emerald-500 text-center">
                                <h3 className="text-xl font-bold text-white mb-4">Biometrics Updated!</h3>
                                <button
                                    onClick={() => navigate('/dashboard')}
                                    className="bg-emerald-500 px-6 py-2 rounded-lg font-bold"
                                >
                                    Go to Dashboard
                                </button>
                            </div>
                        </div>
                    )}

                    <div className="bg-slate-900 border border-slate-800 p-6 rounded-[2.5rem]">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">Recent Activity</h3>
                            <button onClick={() => navigate('/workout-logs')} className="text-emerald-500"><ChevronRight size={18} /></button>
                        </div>
                        <div className="space-y-4">
                            {recentWorkouts.length > 0 ? recentWorkouts.map((workout) => (
                                <div key={workout._id} className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex items-center justify-between group hover:border-emerald-500/30 transition-all">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-emerald-500/10 text-emerald-500 rounded-lg"><Dumbbell size={16} /></div>
                                        <div>
                                            <p className="text-xs font-bold text-slate-200">{workout.name || 'Session'}</p>
                                            <p className="text-[10px] text-slate-500">{workout.sets?.length || 0} Sets • {new Date(workout.createdAt || workout.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
                                        </div>
                                    </div>
                                </div>
                            )) : (
                                <div className="text-center py-4 border border-dashed border-slate-800 rounded-2xl">
                                    <p className="text-slate-600 text-[10px] font-black uppercase">No logs yet</p>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="space-y-3">
                        <button onClick={() => navigate('/workout-logs')} className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black py-4 rounded-2xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/10 uppercase text-xs tracking-tighter">
                            New Workout <Plus size={18} />
                        </button>
                        <button onClick={() => navigate('/nutrition')} className="w-full bg-slate-900 border border-slate-800 hover:border-slate-700 text-white font-black py-4 rounded-2xl transition-all flex items-center justify-center gap-2 uppercase text-xs tracking-tighter">
                            Log Meal <Zap size={18} className="text-emerald-500" />
                        </button>
                    </div>
                </div>
            </div>
        </div >
    );
};

export default Dashboard;