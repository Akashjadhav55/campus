import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Login = () => {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [errors, setErrors] = useState({});
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    const validateField = (name, value) => {
        if (name === 'email') {
            if (!value) return 'Email is required';
            if (!validateEmail(value)) return 'Invalid email format';
        }
        if (name === 'password') {
            if (!value) return 'Password is required';
            if (value.length < 6) return 'Password must be at least 6 characters';
        }
        return '';
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        setErrors(prev => ({ ...prev, [name]: validateField(name, value) }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const newErrors = {
            email: validateField('email', formData.email),
            password: validateField('password', formData.password)
        };
        setErrors(newErrors);
        if (Object.values(newErrors).some(err => err)) return;

        setLoading(true);
        try {
            const data = await authAPI.login(formData);
            const { token, userId, role, name } = data;
            login(token, { userId, email: formData.email, role, name });
            switch (role) {
                case 'STUDENT': navigate('/student'); break;
                case 'RECRUITER': navigate('/recruiter'); break;
                case 'ADMIN': navigate('/admin'); break;
                default: navigate('/');
            }
        } catch (err) {
            const errorMsg = err.response?.data?.data 
                ? Object.values(err.response.data.data).join(', ')
                : err.response?.data?.message || err.message || 'Invalid email or password';
            setErrors({ submit: errorMsg });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 flex items-center justify-center p-5">
            <div className="bg-white rounded-2xl shadow-2xl p-10 w-full max-w-md">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-pink-600 rounded-2xl flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4">🎓</div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome Back</h2>
                    <p className="text-gray-600">Sign in to your account</p>
                </div>
                
                {errors.submit && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6">{errors.submit}</div>}
                
                <form onSubmit={handleSubmit}>
                    <div className="mb-5">
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            disabled={loading}
                            className={`w-full px-4 py-3 border-2 rounded-xl outline-none transition ${errors.email ? 'border-red-400' : 'border-gray-200 focus:border-purple-500'} ${loading ? 'bg-gray-50 cursor-not-allowed' : ''}`}
                            placeholder="you@example.com"
                        />
                        {errors.email && <span className="text-red-500 text-sm mt-1 block">{errors.email}</span>}
                    </div>

                    <div className="mb-6">
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
                        <div className="relative">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                disabled={loading}
                                className={`w-full px-4 py-3 border-2 rounded-xl outline-none transition ${errors.password ? 'border-red-400' : 'border-gray-200 focus:border-purple-500'} ${loading ? 'bg-gray-50 cursor-not-allowed' : ''}`}
                                placeholder="Enter your password"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-xl"
                                disabled={loading}
                            >
                                {showPassword ? '👁️' : '👁️🗨️'}
                            </button>
                        </div>
                        {errors.password && <span className="text-red-500 text-sm mt-1 block">{errors.password}</span>}
                    </div>

                    <button 
                        type="submit" 
                        disabled={loading} 
                        className={`w-full py-3 rounded-xl font-semibold text-white transition shadow-lg ${loading ? 'bg-purple-300 cursor-not-allowed' : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700'}`}
                    >
                        {loading ? '🔄 Signing in...' : 'Sign In'}
                    </button>
                </form>
                
                <p className="text-center mt-6 text-gray-600">
                    Don't have an account? <Link to="/register" className="text-purple-600 font-semibold hover:text-purple-700">Create one</Link>
                </p>
            </div>
        </div>
    );
};

export default Login;
