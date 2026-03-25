export const MetricCard = ({ label, value, unit, icon: Icon, trend }) => (
    <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl hover:border-slate-700 transition-colors group">
        <div className="flex justify-between items-start mb-4">
            <div className="p-2.5 bg-slate-800 rounded-xl group-hover:bg-emerald-500/10 transition-colors">
                <Icon className="text-slate-400 group-hover:text-emerald-500" size={22} />
            </div>
            {trend && <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-full">+{trend}%</span>}
        </div>
        <p className="text-slate-400 text-sm font-medium">{label}</p>
        <h3 className="text-2xl font-bold text-white mt-1">
            {value} <span className="text-sm font-normal text-slate-500 ml-1">{unit}</span>
        </h3>
    </div>
);

export default MetricCard;