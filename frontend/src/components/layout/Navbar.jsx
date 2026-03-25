import React from 'react';
import { Bell, Search, User } from 'lucide-react';
import { useSelector } from 'react-redux';

const Navbar = () => {
    const { user } = useSelector((state) => state.auth);

    return (
        <nav className="h-16 border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-40 px-8 flex items-center justify-between">
            {/* Search Bar - Hidden on small mobile */}
            <div className="hidden md:flex items-center bg-slate-800 rounded-full px-4 py-1.5 w-96 border border-slate-700 focus-within:border-emerald-500 transition-colors">
                <Search size={18} className="text-slate-500" />
                <input
                    type="text"
                    placeholder="Search metrics or exercises..."
                    className="bg-transparent border-none focus:ring-0 text-sm ml-2 w-full text-slate-200 outline-none"
                />
            </div>

            {/* Brand - Visible only on mobile (Sidebar handles it on desktop) */}
            <div className="md:hidden font-bold text-xl text-emerald-500 tracking-tighter">
                FP
            </div>

            {/* Actions */}
            <div className="flex items-center space-x-5">
                <button className="relative text-slate-400 hover:text-emerald-500 transition-colors">
                    <Bell size={22} />
                    <span className="absolute top-0 right-0 h-2 w-2 bg-emerald-500 rounded-full border-2 border-slate-900"></span>
                </button>

                <div className="flex items-center space-x-3 pl-4 border-l border-slate-700">
                    <div className="text-right hidden sm:block">
                        <p className="text-sm font-semibold text-white leading-none">{user?.name || 'Guest'}</p>
                        <p className="text-xs text-slate-500 mt-1 uppercase tracking-widest font-bold">Pro Member</p>
                    </div>
                    <div className="h-10 w-10 rounded-full bg-linear-to-tr from-emerald-500 to-teal-400 p-0.5">
                        <div className="h-full w-full rounded-full bg-slate-900 flex items-center justify-center overflow-hidden">
                            {user?.avatar ? (
                                <img src={user.avatar} alt="Profile" className="h-full w-full object-cover" />
                            ) : (
                                <User size={20} className="text-emerald-500" />
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;