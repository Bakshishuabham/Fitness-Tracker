import React from 'react';

export const Button = ({ children, variant = 'primary', isLoading, className = '', ...props }) => {
    const baseStyles = "px-6 py-2.5 rounded-lg font-bold transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2";

    const variants = {
        primary: "bg-emerald-500 text-slate-900 hover:bg-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.3)]",
        outline: "border-2 border-slate-700 text-slate-300 hover:border-emerald-500 hover:text-emerald-500",
        ghost: "text-slate-400 hover:bg-slate-800 hover:text-white"
    };

    return (
        <button
            className={`${baseStyles} ${variants[variant]} ${className}`}
            disabled={isLoading}
            {...props}
        >
            {isLoading ? (
                <div className="h-5 w-5 border-2 border-slate-900 border-t-transparent animate-spin rounded-full" />
            ) : children}
        </button>
    );
};

export default Button;