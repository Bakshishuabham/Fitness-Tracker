import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { authSuccess } from '../store/slices/authSlice';
import { Input } from '../components/shared/Input.jsx';
import { Button } from '../components/shared/Button.jsx';

const Login = ({ setIsAuthenticated, setUser }) => {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleManualLogin = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await fetch('http://localhost:5000/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();

            if (response.ok) {
                // 1. Save token for persistence
                localStorage.setItem('token', data.token);

                // 2. Sync Redux Store
                dispatch(authSuccess({ user: data.user, token: data.token }));

                // 3. Sync Local App State
                setIsAuthenticated(true);
                setUser(data.user);

                navigate('/dashboard', { replace: true });
            } else {
                alert(data.message || "Login failed");
            }
        } catch (err) {
            console.error("Login Error:", err);
            alert("Connection to server failed.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6">
            <div className="mb-8 text-center">
                <h1 className="text-4xl font-black text-white tracking-tighter uppercase">
                    FIT<span className="text-emerald-500">PULSE</span>
                </h1>
                <p className="text-slate-500 mt-2 font-medium">Professional Health Tracking</p>
            </div>

            <div className="w-full max-w-md bg-slate-900 border border-slate-800 p-8 rounded-3xl shadow-2xl">
                <form className="space-y-4" onSubmit={handleManualLogin}>
                    <Input
                        label="Email Address"
                        type="email"
                        placeholder="name@company.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                    <Input
                        label="Password"
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                    <div className="pt-2">
                        <Button variant="primary" className="w-full py-4" type="submit" disabled={loading}>
                            {loading ? "Verifying Credentials..." : "Sign In"}
                        </Button>
                    </div>
                </form>

                <div className="mt-6 text-center">
                    <p className="text-slate-500 text-sm">
                        Don't have an account?{' '}
                        <span
                            onClick={() => navigate('/register')}
                            className="text-emerald-500 font-bold cursor-pointer hover:text-emerald-400 transition-colors"
                        >
                            Create one now
                        </span>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;