import React, { useState, useEffect } from 'react'; // Added useEffect
import { GoalRing } from '../components/dashboard/GoalRing.jsx';
import { Button } from '../components/shared/Button.jsx';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, X, Utensils } from 'lucide-react';

const Nutrition = ({ isAuthenticated, user }) => {
    const navigate = useNavigate();

    const TARGETS = {
        calories: 2000,
        protein: 150,
        carbs: 250,
        fats: 70
    };

    const [meals, setMeals] = useState({
        Breakfast: [],
        Lunch: [],
        Dinner: []
    });

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newEntry, setNewEntry] = useState({
        name: '',
        calories: '',
        protein: '',
        carbs: '',
        fats: '',
        type: 'Breakfast'
    });

    // --- 1. FETCH SAVED DATA ON LOAD ---
    useEffect(() => {
        const fetchSavedLogs = async () => {
            // 1. Get the token from localStorage
            const token = localStorage.getItem('token');
            if (!token) return;

            try {
                // 2. Call the new simplified endpoint
                const res = await fetch(`http://localhost:5000/api/nutrition/logs`, {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`, // Pass JWT here
                        'Content-Type': 'application/json'
                    }
                });

                const data = await res.json();

                if (res.ok && data.logs) {
                    // 3. Organize the flat array from DB back into categories
                    const organized = { Breakfast: [], Lunch: [], Dinner: [] };

                    data.logs.forEach(log => {
                        // Check if the log type exists in our organized object
                        if (organized[log.type]) {
                            organized[log.type].push(log);
                        }
                    });

                    setMeals(organized);
                } else if (res.status === 401) {
                    console.warn("Session expired or unauthorized");
                    // Optional: handle logout logic here
                }
            } catch (err) {
                console.error("Failed to load nutrition data:", err);
            }
        };

        fetchSavedLogs();
    }, []);

    // 2. Calculation Logic
    const allItems = Object.values(meals).flat();
    const totals = {
        calories: allItems.reduce((sum, item) => sum + Number(item.calories || 0), 0),
        protein: allItems.reduce((sum, item) => sum + Number(item.protein || 0), 0),
        carbs: allItems.reduce((sum, item) => sum + Number(item.carbs || 0), 0),
        fats: allItems.reduce((sum, item) => sum + Number(item.fats || 0), 0),
    };

    const getPercentage = (current, target) => Math.min(Math.round((current / target) * 100), 100);

    // --- 3. SAVE DATA TO BACKEND ---
    const handleAddFood = async (e) => {
        e.preventDefault();

        if (!newEntry.name || !newEntry.calories) {
            alert("Please fill in the Item Name and Calories.");
            return;
        }

        const logItem = {
            ...newEntry,
            calories: Number(newEntry.calories),
            protein: Number(newEntry.protein || 0),
            carbs: Number(newEntry.carbs || 0),
            fats: Number(newEntry.fats || 0),
            type: newEntry.type // Ensure 'type' is passed to the backend
        };

        // 1. Get the token
        const token = localStorage.getItem('token');

        try {
            const response = await fetch('http://localhost:5000/api/nutrition/log-food', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` // 2. Send the token here
                },
                // 3. Remove userId - the backend uses req.user.id from the token
                body: JSON.stringify({ entry: logItem })
            });

            const data = await response.json();

            if (response.ok) {
                // 4. Update UI using the logs returned from the server
                // It's safer to use data.logs from the server than the local logItem
                setMeals(prev => ({
                    ...prev,
                    [newEntry.type]: [...prev[newEntry.type], data.logs[data.logs.length - 1]]
                }));

                setNewEntry({ name: '', calories: '', protein: '', carbs: '', fats: '', type: 'Breakfast' });
                setIsModalOpen(false);
            } else {
                alert(`Error: ${data.message || 'Failed to save food'}`);
            }
        } catch (err) {
            console.error("Network Error:", err);
            alert("Could not connect to the server.");
        }
    };

    const deleteItem = async (mealType, logId) => {
        // 1. Get the token from localStorage
        const token = localStorage.getItem('token');

        if (!token) {
            alert("Your session has expired. Please log in again.");
            return;
        }

        try {
            // 2. Use the simplified URL (no user._id needed)
            const response = await fetch(`http://localhost:5000/api/nutrition/${logId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`, // Send the JWT here
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                // 3. Update the UI state
                setMeals(prev => ({
                    ...prev,
                    [mealType]: prev[mealType].filter(item =>
                        item._id !== logId && item.id !== logId
                    )
                }));
                console.log("Item deleted successfully");
            } else {
                const errorData = await response.json();
                // If the server says unauthorized, the token might be bad
                if (response.status === 401) {
                    alert("Session invalid. Please log in again.");
                } else {
                    alert(`Delete failed: ${errorData.message}`);
                }
            }
        } catch (err) {
            console.error("Failed to delete:", err);
            alert("Check your connection. Could not reach the server.");
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 p-4 md:p-8 text-white font-sans">
            <div className="max-w-6xl mx-auto space-y-10">

                {/* HEADER */}
                <div className="flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <button onClick={() => navigate('/dashboard')} className="p-2 bg-slate-900 hover:bg-slate-800 rounded-xl border border-slate-800 transition-all">
                            <ArrowLeft size={20} className="text-emerald-500" />
                        </button>
                        <h1 className="text-3xl font-bold text-white">Fuel <span className="text-emerald-500">Intake</span></h1>
                    </div>
                    <Button variant="primary" onClick={() => setIsModalOpen(true)}>+ Log Food</Button>
                </div>

                {/* DYNAMIC MACRO RINGS */}
                <div className="bg-slate-900/50 border border-slate-800 p-8 rounded-[2.5rem] backdrop-blur-md">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                        <div className="flex flex-col items-center justify-center border-r border-slate-800/50">
                            <p className="text-slate-500 text-xs font-black uppercase tracking-widest mb-2">Total Energy</p>
                            <p className="text-4xl font-black text-white">{totals.calories}</p>
                            <p className="text-slate-500 text-xs mt-1">of {TARGETS.calories} kcal</p>
                        </div>
                        <div className="flex justify-around md:col-span-3">
                            <GoalRing percentage={getPercentage(totals.protein, TARGETS.protein)} label="Protein" color="#10b981" />
                            <GoalRing percentage={getPercentage(totals.carbs, TARGETS.carbs)} label="Carbs" color="#34d399" />
                            <GoalRing percentage={getPercentage(totals.fats, TARGETS.fats)} label="Fats" color="#059669" />
                        </div>
                    </div>
                </div>

                {/* MEAL LISTS */}
                <div className="grid gap-6">
                    {Object.keys(meals).map((mealType) => (
                        <div key={mealType} className="bg-slate-900/40 border border-slate-800 rounded-3xl overflow-hidden hover:border-slate-700 transition-colors">
                            <div className="bg-slate-800/30 px-6 py-4 border-b border-slate-800/50 flex justify-between items-center">
                                <div className="flex items-center gap-3">
                                    <Utensils size={18} className="text-emerald-500" />
                                    <span className="font-bold text-slate-200 text-lg">{mealType}</span>
                                </div>
                                <span className="text-emerald-500 font-mono text-sm bg-emerald-500/10 px-3 py-1 rounded-full">
                                    {meals[mealType].reduce((s, i) => s + Number(i.calories), 0)} kcal
                                </span>
                            </div>

                            <div className="p-4 space-y-2">
                                {meals[mealType].length > 0 ? (
                                    meals[mealType].map(item => (
                                        <div key={item._id || item.id} className="group flex justify-between items-center bg-slate-800/20 p-4 rounded-2xl border border-slate-800/50 hover:bg-slate-800/40 transition-all">
                                            <div>
                                                <p className="text-slate-200 font-bold">{item.name}</p>
                                                <p className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">
                                                    P: {item.protein}g | C: {item.carbs}g | F: {item.fats}g
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <span className="text-emerald-500 font-mono font-bold">{item.calories} kcal</span>
                                                <button onClick={() => deleteItem(mealType, item._id || item.id)} className="text-slate-600 hover:text-rose-500 transition-colors">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-slate-600 text-center text-sm py-6">No {mealType} logged yet.</p>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* MODAL (unchanged but integrated with new handleAddFood) */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 z-50">
                    <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-[2.5rem] p-8 shadow-2xl">
                        <div className="flex justify-between items-center mb-8">
                            <h2 className="text-2xl font-black italic">LOG <span className="text-emerald-500">FOOD</span></h2>
                            <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-800 rounded-full transition-colors">
                                <X size={24} className="text-slate-500" />
                            </button>
                        </div>

                        <form onSubmit={handleAddFood} className="grid grid-cols-2 gap-4">
                            <div className="col-span-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2 block">Meal Category</label>
                                <select
                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:border-emerald-500 outline-none transition-colors"
                                    value={newEntry.type}
                                    onChange={(e) => setNewEntry({ ...newEntry, type: e.target.value })}
                                >
                                    <option>Breakfast</option>
                                    <option>Lunch</option>
                                    <option>Dinner</option>
                                </select>
                            </div>
                            <div className="col-span-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2 block">Item Name</label>
                                <input
                                    type="text" required placeholder="e.g. Grilled Chicken Salad"
                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:border-emerald-500 outline-none"
                                    value={newEntry.name}
                                    onChange={(e) => setNewEntry({ ...newEntry, name: e.target.value })}
                                />
                            </div>
                            <div className="col-span-2 md:col-span-1">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2 block">Calories (kcal)</label>
                                <input
                                    type="number" required placeholder="0"
                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:border-emerald-500 outline-none"
                                    value={newEntry.calories}
                                    onChange={(e) => setNewEntry({ ...newEntry, calories: e.target.value })}
                                />
                            </div>
                            <div className="col-span-1">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 block">Protein (g)</label>
                                <input type="number" placeholder="0" className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white outline-none"
                                    value={newEntry.protein} onChange={(e) => setNewEntry({ ...newEntry, protein: e.target.value })} />
                            </div>
                            <div className="col-span-1">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 block">Carbs (g)</label>
                                <input type="number" placeholder="0" className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white outline-none"
                                    value={newEntry.carbs} onChange={(e) => setNewEntry({ ...newEntry, carbs: e.target.value })} />
                            </div>
                            <div className="col-span-1">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 block">Fats (g)</label>
                                <input type="number" placeholder="0" className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white outline-none"
                                    value={newEntry.fats} onChange={(e) => setNewEntry({ ...newEntry, fats: e.target.value })} />
                            </div>
                            <Button variant="primary" className="col-span-2 mt-4 py-4 rounded-2xl" type="submit">Complete Log</Button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Nutrition;