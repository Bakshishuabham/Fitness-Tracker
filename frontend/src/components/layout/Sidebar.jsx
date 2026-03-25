import { LayoutDashboard, Dumbbell, Utensils, User, Settings, LogOut } from 'lucide-react';

const Sidebar = () => {
    const navItems = [
        { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
        { name: 'Workouts', icon: Dumbbell, path: '/workouts' },
        { name: 'Nutrition', icon: Utensils, path: '/nutrition' },
        { name: 'Profile', icon: User, path: '/profile' },
    ];

    return (
        <aside className="w-64 h-screen bg-slate-900 border-r border-slate-800 flex flex-col fixed left-0 top-0">
            <div className="p-8">
                <h2 className="text-2xl font-bold text-emerald-500 tracking-tight">FitPulse</h2>
            </div>

            <nav className="flex-1 px-4 space-y-2">
                {navItems.map((item) => (
                    <a key={item.name} href={item.path} className="flex items-center space-x-3 p-3 rounded-lg text-slate-400 hover:bg-emerald-500/10 hover:text-emerald-500 transition-all duration-200 group">
                        <item.icon size={20} className="group-hover:scale-110 transition-transform" />
                        <span className="font-medium">{item.name}</span>
                    </a>
                ))}
            </nav>

            <div className="p-4 border-t border-slate-800">
                <button className="flex items-center space-x-3 p-3 w-full text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors">
                    <LogOut size={20} />
                    <span className="font-medium">Logout</span>
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;