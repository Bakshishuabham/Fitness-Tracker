import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Dumbbell, Utensils, User } from 'lucide-react';

const MobileHeader = () => {
    const navLinks = [
        { icon: LayoutDashboard, path: '/', label: 'Home' },
        { icon: Dumbbell, path: '/workouts', label: 'Workouts' },
        { icon: Utensils, path: '/nutrition', label: 'Eat' },
        { icon: User, path: '/profile', label: 'Me' },
    ];

    return (
        <div className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-900/90 backdrop-blur-lg border-t border-slate-800 px-6 py-3 z-50">
            <div className="flex justify-between items-center">
                {navLinks.map((link) => (
                    <NavLink
                        key={link.path}
                        to={link.path}
                        className={({ isActive }) =>
                            `flex flex-col items-center transition-colors ${isActive ? 'text-emerald-500' : 'text-slate-500'
                            }`
                        }
                    >
                        <link.icon size={24} />
                        <span className="text-[10px] mt-1 font-medium">{link.label}</span>
                    </NavLink>
                ))}
            </div>
        </div>
    );
};

export default MobileHeader;