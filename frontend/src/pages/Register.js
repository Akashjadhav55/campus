import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '', email: '', password: '', confirmPassword: '', role: 'STUDENT',
        branch: '', graduationYear: '', companyName: ''
    });
    const [errors, setErrors] = useState({});
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    const validateField = (name, value) => {
        if (name === 'name' && (!value.trim() || value.trim().length < 2)) return 'Name must be at least 2 characters';
        if (name === 'email' && (!value || !validateEmail(value))) return 'Invalid email';
        if (name === 'password' && (!value || value.length < 6)) return 'Password must be at least 6 characters';
        if (name === 'confirmPassword' && value !== formData.password) return 'Passwords do not match';
        if (name === 'branch' && formData.role === 'STUDENT' && !value.trim()) return 'Branch is required';
        if (name === 'graduationYear' && formData.role === 'STUDENT' && !value) return 'Graduation year is required';
        if (name === 'companyName' && formData.role === 'RECRUITER' && !value.trim()) return 'Company name is required';
        return '';
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        setErrors(prev => ({ ...prev, [name]: validateField(name, value) }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const fieldsToValidate = ['name', 'email', 'password', 'confirmPassword'];
        if (formData.role === 'STUDENT') fieldsToValidate.push('branch', 'graduationYear');
        if (formData.role === 'RECRUITER') fieldsToValidate.push('companyName');
        
        const newErrors = {};
        fieldsToValidate.forEach(field => {
            const error = validateField(field, formData[field]);
            if (error) newErrors[field] = error;
        });
        
        setErrors(newErrors);
        if (Object.keys(newErrors).length > 0) return;

        setLoading(true);
        try {
            const data = {
                name: formData.name.trim(),
                email: formData.email,
                password: formData.password,
                role: formData.role,
                branch: formData.role === 'STUDENT' ? formData.branch.trim() : null,
                graduationYear: formData.role === 'STUDENT' ? parseInt(formData.graduationYear) : null,
                companyName: formData.role === 'RECRUITER' ? formData.companyName.trim() : null
            };

            const result = await authAPI.register(data);
            const { token, userId, role, name } = result;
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
                : err.response?.data?.message || err.message || 'Registration failed';
            setErrors({ submit: errorMsg });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 flex items-center justify-center p-5">
            <div className="bg-white rounded-2xl shadow-2xl p-10 w-full max-w-lg">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-pink-600 rounded-2xl flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4">🎓</div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">Create Account</h2>
                    <p className="text-gray-600">Join our campus placement system</p>
                </div>
                
                {errors.submit && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6">{errors.submit}</div>}
                
                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                        <input type="text" name="name" value={formData.name} onChange={handleChange} disabled={loading} className={`w-full px-4 py-3 border-2 rounded-xl outline-none transition ${errors.name ? 'border-red-400' : 'border-gray-200 focus:border-purple-500'}`} placeholder="John Doe" />
                        {errors.name && <span className="text-red-500 text-sm mt-1 block">{errors.name}</span>}
                    </div>

                    <div className="mb-4">
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
                        <input type="email" name="email" value={formData.email} onChange={handleChange} disabled={loading} className={`w-full px-4 py-3 border-2 rounded-xl outline-none transition ${errors.email ? 'border-red-400' : 'border-gray-200 focus:border-purple-500'}`} placeholder="you@example.com" />
                        {errors.email && <span className="text-red-500 text-sm mt-1 block">{errors.email}</span>}
                    </div>

                    <div className="mb-4">
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
                        <div className="relative">
                            <input type={showPassword ? 'text' : 'password'} name="password" value={formData.password} onChange={handleChange} disabled={loading} className={`w-full px-4 py-3 border-2 rounded-xl outline-none transition ${errors.password ? 'border-red-400' : 'border-gray-200 focus:border-purple-500'}`} placeholder="At least 6 characters" />
                            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xl" disabled={loading}>{showPassword ? '👁️' : '👁️🗨️'}</button>
                        </div>
                        {errors.password && <span className="text-red-500 text-sm mt-1 block">{errors.password}</span>}
                    </div>

                    <div className="mb-4">
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Confirm Password</label>
                        <input type={showPassword ? 'text' : 'password'} name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} disabled={loading} className={`w-full px-4 py-3 border-2 rounded-xl outline-none transition ${errors.confirmPassword ? 'border-red-400' : 'border-gray-200 focus:border-purple-500'}`} placeholder="Re-enter password" />
                        {errors.confirmPassword && <span className="text-red-500 text-sm mt-1 block">{errors.confirmPassword}</span>}
                    </div>

                    <div className="mb-4">
                        <label className="block text-sm font-semibold text-gray-700 mb-2">I am a</label>
                        <select name="role" value={formData.role} onChange={handleChange} disabled={loading} className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-purple-500">
                            <option value="STUDENT">Student</option>
                            <option value="RECRUITER">Recruiter</option>
                        </select>
                    </div>

                    {formData.role === 'STUDENT' && (
                        <>
                            <div className="mb-4">
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Branch/Department</label>
                                <input type="text" name="branch" value={formData.branch} onChange={handleChange} disabled={loading} className={`w-full px-4 py-3 border-2 rounded-xl outline-none transition ${errors.branch ? 'border-red-400' : 'border-gray-200 focus:border-purple-500'}`} placeholder="e.g., Computer Science" />
                                {errors.branch && <span className="text-red-500 text-sm mt-1 block">{errors.branch}</span>}
                            </div>
                            <div className="mb-4">
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Graduation Year</label>
                                <input type="number" name="graduationYear" value={formData.graduationYear} onChange={handleChange} disabled={loading} className={`w-full px-4 py-3 border-2 rounded-xl outline-none transition ${errors.graduationYear ? 'border-red-400' : 'border-gray-200 focus:border-purple-500'}`} placeholder={new Date().getFullYear().toString()} />
                                {errors.graduationYear && <span className="text-red-500 text-sm mt-1 block">{errors.graduationYear}</span>}
                            </div>
                        </>
                    )}

                    {formData.role === 'RECRUITER' && (
                        <div className="mb-4">
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Company Name</label>
                            <input type="text" name="companyName" value={formData.companyName} onChange={handleChange} disabled={loading} className={`w-full px-4 py-3 border-2 rounded-xl outline-none transition ${errors.companyName ? 'border-red-400' : 'border-gray-200 focus:border-purple-500'}`} placeholder="Your company name" />
                            {errors.companyName && <span className="text-red-500 text-sm mt-1 block">{errors.companyName}</span>}
                        </div>
                    )}

                    <button type="submit" disabled={loading} className={`w-full py-3 rounded-xl font-semibold text-white transition shadow-lg ${loading ? 'bg-purple-300 cursor-not-allowed' : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700'}`}>
                        {loading ? '🔄 Creating Account...' : 'Create Account'}
                    </button>
                </form>
                
                <p className="text-center mt-6 text-gray-600">
                    Already have an account? <Link to="/login" className="text-purple-600 font-semibold hover:text-purple-700">Sign in</Link>
                </p>
            </div>
        </div>
    );
};

export default Register;
