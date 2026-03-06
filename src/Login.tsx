import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Mail, Lock, ArrowRight, Zap, Sparkles } from 'lucide-react';
import { supabase } from './lib/supabase';

export function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            setMousePosition({
                x: e.clientX,
                y: e.clientY,
            });
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
        };
    }, []);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setLoading(true);
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        setLoading(false);
        if (error) {
            setError(error.message);
            return;
        }
    };

    // Floating particles
    const particles = Array.from({ length: 20 }).map((_, i) => ({
        id: i,
        size: Math.random() * 4 + 2,
        x: Math.random() * 100,
        y: Math.random() * 100,
        duration: Math.random() * 20 + 10,
        color: i % 2 === 0 ? '#ffffff' : '#a1a1aa'
    }));

    return (
        <div className="login-page">
            {/* Dynamic Background */}
            <div className="login-bg-base">
                <motion.div
                    className="cursor-glow"
                    animate={{
                        x: mousePosition.x - 400,
                        y: mousePosition.y - 400,
                    }}
                    transition={{ type: 'tween', ease: 'backOut', duration: 1 }}
                />
            </div>

            <div className="login-bg-grid" />
            <div className="login-bg-noise" />

            {/* Floating Particles */}
            <div className="particles-container">
                {particles.map(p => (
                    <motion.div
                        key={p.id}
                        className="particle"
                        style={{
                            width: p.size,
                            height: p.size,
                            backgroundColor: p.color,
                            top: `${p.y}%`,
                            left: `${p.x}%`,
                        }}
                        animate={{
                            y: ['-50vh', '50vh'],
                            opacity: [0, 0.8, 0],
                            scale: [0, 1.5, 0],
                        }}
                        transition={{
                            duration: p.duration,
                            repeat: Infinity,
                            ease: 'linear',
                            delay: Math.random() * 10,
                        }}
                    />
                ))}
            </div>

            <div className="login-content-wrapper">
                <motion.div
                    className="login-brand"
                    initial={{ opacity: 0, x: -50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                >

                    <h1 className="login-brand-title">
                        Tata Steel
                        <motion.span
                            className="login-brand-sparkle"
                            animate={{ opacity: [0.5, 1, 0.5], rotate: [0, 15, 0] }}
                            transition={{ duration: 3, repeat: Infinity }}
                        >
                            <Sparkles className="w-6 h-6" />
                        </motion.span>
                    </h1>
                    <p className="login-brand-subtitle">Digital Product Passport System</p>

                    <div className="login-features">
                        <motion.div className="feature-item" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                            <div className="feature-icon"><Lock className="w-4 h-4" /></div>
                            <span>End-to-End Encryption</span>
                        </motion.div>
                        <motion.div className="feature-item" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                            <div className="feature-icon"><Zap className="w-4 h-4" /></div>
                            <span>Real-time Data Sync</span>
                        </motion.div>
                        <motion.div className="feature-item" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
                            <div className="feature-icon"><Shield className="w-4 h-4" /></div>
                            <span>Enterprise Grade Security</span>
                        </motion.div>
                    </div>
                </motion.div>

                <motion.div
                    className="login-card-container"
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: 'spring', damping: 30, stiffness: 200, delay: 0.2 }}
                >
                    <div className="login-card">
                        <div className="login-card-shine" />
                        <div className="login-card-border" />

                        <div className="login-card-header">
                            <h2>Welcome back</h2>
                            <p>Sign in to access your dashboard</p>
                        </div>

                        <form onSubmit={handleLogin} className="login-form">
                            <motion.div
                                className="login-input-group"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.4 }}
                            >
                                <label>Email Address</label>
                                <div className="login-input-wrap">
                                    <Mail className="login-input-icon" />
                                    <input
                                        type="email"
                                        className="login-input"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="Enter your email"
                                        required
                                        autoComplete="email"
                                    />
                                    <div className="login-input-glow" />
                                </div>
                            </motion.div>

                            <motion.div
                                className="login-input-group"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.5 }}
                            >
                                <label>Password</label>
                                <div className="login-input-wrap">
                                    <Lock className="login-input-icon" />
                                    <input
                                        type="password"
                                        className="login-input"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="Enter your password"
                                        required
                                        autoComplete="current-password"
                                    />
                                    <div className="login-input-glow" />
                                </div>
                            </motion.div>

                            <AnimatePresence>
                                {error && (
                                    <motion.div
                                        className="login-error"
                                        initial={{ opacity: 0, height: 0, y: -10 }}
                                        animate={{ opacity: 1, height: 'auto', y: 0 }}
                                        exit={{ opacity: 0, height: 0, y: -10 }}
                                        transition={{ duration: 0.3 }}
                                    >
                                        {error}
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <motion.button
                                type="submit"
                                className="login-btn btn-premium"
                                disabled={loading}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.6 }}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                            >
                                <span className="btn-glow-overlay" />
                                {loading ? (
                                    <span className="login-btn-spinner" />
                                ) : (
                                    <>
                                        <span>Authenticate</span>
                                        <ArrowRight className="w-5 h-5 login-btn-arrow" />
                                    </>
                                )}
                            </motion.button>
                        </form>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
