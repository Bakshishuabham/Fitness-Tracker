import React from 'react';

export const Input = ({ label, error, icon: Icon, ...props }) => {
    return (
        <div className="space-y-1.5 w-full">
            {label && (
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">
                    {label}
                </label>
            )}
            <div className="relative group">
                {Icon && (
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-500 transition-colors">
                        <Icon size={18} />
                    </div>
                )}
                <input
                    className={`
            w-full bg-slate-800 border rounded-lg py-2.5 transition-all outline-none text-slate-100
            ${Icon ? 'pl-10 pr-4' : 'px-4'}
            ${error ? 'border-rose-500 focus:border-rose-500' : 'border-slate-700 focus:border-emerald-500'}
            placeholder:text-slate-600
          `}
                    {...props}
                />
            </div>
            {error && <p className="text-xs text-rose-500 font-medium ml-1">{error}</p>}
        </div>
    );
};

export default Input;