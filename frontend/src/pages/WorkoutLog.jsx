import React, { useState, useEffect } from 'react';
import {
    Plus, Trash2, Flame, Loader2, Dumbbell,
    History, X, Activity, Zap, ChevronRight,
    Trophy, Calendar, CheckCircle2
} from 'lucide-react';
import { Navigate } from 'react-router-dom';
import { useNavigate } from 'react-router-dom'; // Ensure this is imported at the top
import { ArrowLeft } from 'lucide-react'; // Add ArrowLeft to your imports

const WorkoutLog = ({ isAuthenticated }) => {
    if (!isAuthenticated) return <Navigate to="/login" replace />;

    const [exercises, setExercises] = useState([]);
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [deletingId, setDeletingId] = useState(null);
    const [showToast, setShowToast] = useState(false);

    const [currentExercise, setCurrentExercise] = useState('');
    const [sets, setSets] = useState([{ weight: '', reps: '' }]);
    const navigate = useNavigate();

    const fetchWorkouts = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('http://localhost:5000/api/workout-data', {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` // Send the token here
                }, credentials: 'include'
            });
            const data = await res.json();
            if (data.success) setExercises(data.workouts);
        } catch (err) {
            console.error("Fetch failed:", err);
        } finally {
            setFetching(false);
        }
    };

    useEffect(() => { fetchWorkouts(); }, []);

    const addSetRow = () => setSets([...sets, { weight: '', reps: '' }]);
    const removeSetRow = (idx) => {
        if (sets.length > 1) setSets(sets.filter((_, i) => i !== idx));
    };

    const handleInputChange = (idx, field, val) => {
        const newSets = [...sets];
        newSets[idx][field] = val;
        setSets(newSets);
    };

    const triggerToast = () => {
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
    };

    const handleLogWorkout = async (e) => {
        e.preventDefault();
        if (!currentExercise.trim() || sets.some(s => !s.weight || !s.reps)) return;

        setLoading(true);
        const token = localStorage.getItem('token'); // Grab the token
        try {
            const payload = {
                name: currentExercise,
                sets: sets.map((s, i) => ({
                    setNumber: i + 1,
                    weight: Number(s.weight),
                    reps: Number(s.reps)
                }))
            };

            const res = await fetch('http://localhost:5000/api/workouts', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` // Send the token here
                },
                body: JSON.stringify(payload),
                credentials: 'include'
            });

            console.log(res);


            const data = await res.json();
            if (data.success) {
                setExercises(prev => [data.workout, ...prev]);
                setCurrentExercise('');
                setSets([{ weight: '', reps: '' }]);
                triggerToast();
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        setDeletingId(id);

        // 1. Retrieve the token
        const token = localStorage.getItem('token');

        try {
            // 2. Add the Authorization header
            const res = await fetch(`http://localhost:5000/api/workouts/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`, // Pass the JWT
                    'Content-Type': 'application/json'
                }
            });

            const data = await res.json();

            // 3. Ensure your backend returns { success: true }
            if (res.ok && data.success) {
                setExercises(prev => prev.filter(ex => ex._id !== id));
                console.log("Workout deleted successfully");
            } else {
                alert(data.message || "Failed to delete workout");
            }
        } catch (err) {
            console.error("Delete Error:", err);
            alert("Failed to reach the server.");
        } finally {
            setDeletingId(null);
        }
    };

    const totalVolume = exercises.reduce((acc, ex) =>
        acc + (ex.sets || []).reduce((sum, s) => sum + (Number(s.weight) * Number(s.reps)), 0), 0
    );

    return (
        <div className="min-h-screen bg-[#020408] text-slate-100 p-4 lg:p-10 font-sans tracking-tight">

            {/* --- NAVIGATION BAR --- */}
            <nav className="max-w-6xl mx-auto mb-6 flex items-center justify-between">
                <button
                    onClick={() => navigate(-1)}
                    className="group flex items-center gap-2 bg-slate-900/50 hover:bg-slate-800 border border-slate-800 px-4 py-2 rounded-xl transition-all"
                >
                    <ArrowLeft size={16} className="text-emerald-500 group-hover:-translate-x-1 transition-transform" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 group-hover:text-white">Back</span>
                </button>

                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Live Session</span>
                </div>
            </nav>

            {/* --- YOUR EXISTING HEADER CARD --- */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4"></div>

            {/* --- SUCCESS TOAST --- */}
            <div className={`fixed bottom-8 right-8 z-50 flex items-center gap-3 bg-emerald-500 text-slate-950 px-6 py-4 rounded-2xl font-black shadow-2xl shadow-emerald-500/20 transition-all duration-500 transform ${showToast ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
                <CheckCircle2 size={20} />
                <span>WORKOUT RECORDED</span>
            </div>

            <div className="max-w-6xl mx-auto space-y-6">
                {/* --- HEADER --- */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-2 bg-slate-900/40 border border-slate-800 p-6 rounded-3xl flex flex-col md:flex-row justify-between items-center">
                        <div className="space-y-1">
                            <h1 className="text-4xl font-black italic uppercase tracking-tighter">
                                IRON <span className="text-emerald-500">LOG</span>
                            </h1>
                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
                                <Calendar size={12} className="text-emerald-500" />
                                {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric' }).toUpperCase()} SESSION
                            </p>
                        </div>
                        <div className="flex gap-3 mt-4 md:mt-0">
                            <div className="bg-black/40 border border-slate-800 px-5 py-3 rounded-2xl text-center min-w-25">
                                <p className="text-[9px] font-black text-slate-500 uppercase">Moves</p>
                                <p className="text-xl font-black text-white">{exercises.length}</p>
                            </div>
                            <div className="bg-emerald-500/5 border border-emerald-500/20 px-5 py-3 rounded-2xl text-center min-w-25">
                                <p className="text-[9px] font-black text-emerald-500 uppercase">Volume</p>
                                <p className="text-xl font-black text-emerald-400">{totalVolume.toLocaleString()}<span className="text-[10px] ml-0.5 font-normal">KG</span></p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-emerald-600 p-6 rounded-3xl flex flex-col justify-between items-start text-slate-950">
                        <Trophy size={24} className="opacity-40" />
                        <div>
                            <h3 className="font-black uppercase italic text-lg leading-none">Elite Performance</h3>
                            <p className="text-[10px] font-bold opacity-80 mt-1 uppercase">Consistency is the only secret.</p>
                        </div>
                    </div>
                </div>

                {/* --- MAIN CONTENT --- */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                    {/* LEFT FORM */}
                    <div className="lg:col-span-5">
                        <div className="bg-slate-900/40 border border-slate-800 p-8 rounded-[2.5rem] sticky top-6">
                            <h2 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 mb-8 flex items-center gap-2">
                                <Plus size={14} className="text-emerald-500" /> New Movement
                            </h2>

                            <form onSubmit={handleLogWorkout} className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[9px] font-black text-slate-500 uppercase ml-1">Exercise Name</label>
                                    <input
                                        className="w-full bg-black/40 border border-slate-800 rounded-2xl p-4 text-sm font-bold focus:border-emerald-500 outline-none transition-all placeholder:text-slate-800"
                                        placeholder="e.g. Bench Press"
                                        value={currentExercise}
                                        onChange={(e) => setCurrentExercise(e.target.value)}
                                    />
                                </div>

                                <div className="space-y-4">
                                    <div className="grid grid-cols-[32px_1fr_1fr_32px] gap-4 px-1 text-[9px] font-black text-slate-600 uppercase">
                                        <div>#</div>
                                        <div className="text-center">Weight (kg)</div>
                                        <div className="text-center">Reps</div>
                                        <div></div>
                                    </div>

                                    {sets.map((set, i) => (
                                        <div key={i} className="grid grid-cols-[32px_1fr_1fr_32px] gap-3 items-center group animate-in slide-in-from-left-2">
                                            <div className="h-12 flex items-center justify-center rounded-xl bg-slate-800/40 border border-slate-700/50 text-[10px] font-black text-slate-500">{i + 1}</div>
                                            <input
                                                type="number"
                                                className="bg-black border border-slate-800 p-3 h-12 rounded-xl text-center font-black text-emerald-400 focus:border-emerald-500 outline-none w-full"
                                                value={set.weight}
                                                onChange={(e) => handleInputChange(i, 'weight', e.target.value)}
                                            />
                                            <input
                                                type="number"
                                                className="bg-black border border-slate-800 p-3 h-12 rounded-xl text-center font-black text-emerald-400 focus:border-emerald-500 outline-none w-full"
                                                value={set.reps}
                                                onChange={(e) => handleInputChange(i, 'reps', e.target.value)}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => removeSetRow(i)}
                                                className="h-12 w-full flex items-center justify-center text-slate-700 hover:text-red-500 transition-colors"
                                            >
                                                <X size={16} />
                                            </button>
                                        </div>
                                    ))}
                                </div>

                                <button
                                    type="button"
                                    onClick={addSetRow}
                                    className="w-full py-4 bg-slate-800/20 hover:bg-slate-800/40 border border-slate-800 border-dashed rounded-2xl text-[10px] font-black text-slate-500 hover:text-slate-300 transition-all uppercase tracking-widest"
                                >
                                    + Add Set
                                </button>

                                <button
                                    disabled={loading || !currentExercise}
                                    type='submit'
                                    className="w-full py-5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-30 text-slate-950 font-black rounded-2xl text-[11px] uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 shadow-xl shadow-emerald-500/10"
                                >
                                    {loading ? <Loader2 className="animate-spin" size={16} /> : <>Record Workout <ChevronRight size={14} /></>}
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* RIGHT HISTORY */}
                    <div className="lg:col-span-7 space-y-4">
                        <h2 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-500 mb-4 flex items-center gap-2">
                            <History size={14} className="text-emerald-500" /> Recent Activity
                        </h2>

                        {fetching ? (
                            <div className="flex flex-col items-center justify-center py-20">
                                <Loader2 className="animate-spin text-emerald-500" size={24} />
                            </div>
                        ) : exercises.length === 0 ? (
                            <div className="py-24 text-center border-2 border-dashed border-slate-900/50 rounded-[2.5rem]">
                                <Dumbbell className="mx-auto text-slate-800 mb-4" size={40} />
                                <p className="text-slate-600 font-black uppercase text-[10px] tracking-widest leading-relaxed">No movements logged<br />for this session yet</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {exercises.map((ex) => (
                                    <div key={ex._id} className="group bg-slate-900/30 border border-slate-800/50 rounded-3xl p-6 hover:border-emerald-500/30 transition-all">
                                        <div className="flex justify-between items-start mb-5">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-black border border-slate-800 rounded-2xl flex items-center justify-center text-emerald-500 group-hover:scale-110 transition-transform">
                                                    <Flame size={20} fill={ex.sets.length > 3 ? "currentColor" : "none"} />
                                                </div>
                                                <div>
                                                    <h3 className="text-lg font-black uppercase italic text-white leading-tight">{ex.name}</h3>
                                                    <p className="text-[9px] text-slate-500 font-bold uppercase mt-1 tracking-tighter">{ex.sets.length} SETS COMPLETED</p>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => handleDelete(ex._id)}
                                                className="p-3 text-slate-700 hover:text-white hover:bg-red-500 rounded-xl transition-all md:opacity-0 group-hover:opacity-100"
                                            >
                                                {deletingId === ex._id ? <Loader2 className="animate-spin" size={14} /> : <Trash2 size={14} />}
                                            </button>
                                        </div>

                                        <div className="flex flex-wrap gap-2">
                                            {ex.sets.map((s, i) => (
                                                <div key={i} className="bg-black/60 border border-slate-800 px-4 py-2 rounded-xl">
                                                    <p className="text-[10px] font-black text-slate-200">
                                                        {s.weight}kg <span className="text-emerald-500 font-normal">×</span> {s.reps}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default WorkoutLog;