import React, { useState, useEffect } from 'react';
import { Button, Card, Badge } from '../common';
import toast from 'react-hot-toast';

const FormInput = ({ label, name, type = 'text', required = false, placeholder, helperText, icon, value, onChange, error, step, min, max }) => (
    <div className="space-y-2">
        <label className="block text-sm font-semibold text-gray-700">
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
        </label>
        <div className="relative">
            {icon && (
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    {icon}
                </div>
            )}
            <input
                type={type}
                name={name}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                step={step}
                min={min}
                max={max}
                className={`w-full ${icon ? 'pl-10' : 'pl-4'} pr-4 py-3 border-2 rounded-xl transition-all duration-200 focus:outline-none ${
                    error 
                        ? 'border-red-300 bg-red-50 focus:border-red-500 focus:ring-4 focus:ring-red-100' 
                        : 'border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100'
                }`}
            />
        </div>
        {error && (
            <div className="flex items-center gap-2 text-red-600 text-sm animate-fade-in">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                {error}
            </div>
        )}
        {!error && helperText && (
            <p className="text-sm text-gray-500">{helperText}</p>
        )}
    </div>
);

const ProfileSection = ({ profile, onUpdate }) => {
    const [editMode, setEditMode] = useState(false);
    const [errors, setErrors] = useState({});
    const [formData, setFormData] = useState({
        cgpa: '',
        skills: '',
        branch: '',
        graduationYear: '',
        github: '',
        linkedin: '',
        portfolio: '',
        phone: '',
        resume: null
    });

    useEffect(() => {
        if (profile && !editMode) {
            setFormData({
                cgpa: profile.cgpa || '',
                skills: profile.skills || '',
                branch: profile.branch || '',
                graduationYear: profile.graduationYear || '',
                github: profile.github || '',
                linkedin: profile.linkedin || '',
                portfolio: profile.portfolio || '',
                phone: profile.phone || ''
            });
        }
    }, [profile, editMode]);

    const validateField = (name, value) => {
        const val = String(value || '').trim();
        
        switch (name) {
            case 'cgpa':
                if (!val) return 'CGPA is required';
                // Allow numbers with optional decimal point
                if (!/^\d+(\.\d{0,2})?$/.test(val)) return 'Invalid CGPA format';
                const cgpa = parseFloat(val);
                if (isNaN(cgpa) || cgpa < 0 || cgpa > 10) return 'CGPA must be between 0.0 and 10.0';
                return '';
            case 'branch':
                if (!val) return 'Branch is required';
                return '';
            case 'graduationYear':
                if (!val) return 'Graduation year is required';
                if (!/^\d{4}$/.test(val)) return 'Invalid year format';
                const year = parseInt(val);
                if (isNaN(year) || year < 2020 || year > 2030) return 'Year must be between 2020 and 2030';
                return '';
            case 'phone':
                if (val && val.length > 0 && !/^[0-9]{10}$/.test(val)) return 'Phone must be exactly 10 digits';
                return '';
            case 'github':
            case 'linkedin':
            case 'portfolio':
                if (val && !val.startsWith('http')) return 'Must be a valid URL';
                return '';
            case 'skills':
                return '';
            default:
                return '';
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        console.log('Input changed:', name, '=', value);
        setFormData(prev => ({ ...prev, [name]: value }));
        
        // Clear error when user starts typing
        if (errors[name]) {
            const error = validateField(name, value);
            setErrors(prev => ({ ...prev, [name]: error }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        console.log('Form submitted with data:', formData);
        
        // Validate required fields
        const newErrors = {};
        
        if (!formData.cgpa || formData.cgpa === '') {
            newErrors.cgpa = 'CGPA is required';
        } else {
            const cgpa = parseFloat(formData.cgpa);
            console.log('CGPA input value:', formData.cgpa, 'Parsed:', cgpa);
            if (isNaN(cgpa) || cgpa < 0 || cgpa > 10) {
                newErrors.cgpa = 'CGPA must be between 0.0 and 10.0';
            }
        }
        
        if (!formData.branch || formData.branch.trim() === '') {
            newErrors.branch = 'Branch is required';
        }
        
        if (!formData.graduationYear || formData.graduationYear === '') {
            newErrors.graduationYear = 'Graduation year is required';
        } else {
            const year = parseInt(formData.graduationYear);
            if (isNaN(year) || year < 2020 || year > 2030) {
                newErrors.graduationYear = 'Year must be between 2020 and 2030';
            }
        }
        
        // Validate phone if provided
        if (formData.phone && formData.phone.trim() !== '') {
            if (!/^[0-9]{10}$/.test(formData.phone.trim())) {
                newErrors.phone = 'Phone must be exactly 10 digits';
            }
        }

        if (Object.keys(newErrors).length > 0) {
            console.log('Validation errors:', newErrors);
            setErrors(newErrors);
            toast.error('Please fix all errors before submitting');
            return;
        }

        try {
            // Prepare phone - must be null or exactly 10 digits (not empty string)
            let phoneValue = null;
            if (formData.phone && formData.phone.trim() !== '') {
                phoneValue = formData.phone.trim();
                // Ensure it's exactly 10 digits
                if (phoneValue.length !== 10 || !/^[0-9]+$/.test(phoneValue)) {
                    toast.error('Phone must be exactly 10 digits');
                    return;
                }
            }
            
            const updateData = {
                name: profile.name,
                email: profile.email,
                cgpa: parseFloat(formData.cgpa),
                branch: formData.branch.trim(),
                graduationYear: parseInt(formData.graduationYear),
                skills: formData.skills.trim() || null,
                phone: phoneValue,
                github: formData.github.trim() || null,
                linkedin: formData.linkedin.trim() || null,
                portfolio: formData.portfolio.trim() || null
            };
            
            console.log('Sending update data:', updateData);
            await onUpdate(updateData);
            setEditMode(false);
            setErrors({});
            toast.success('Profile updated successfully!');
        } catch (err) {
            console.error('Update error:', err);
            const errorMessage = err?.response?.data?.message || err?.message || 'Failed to update profile';
            toast.error(errorMessage);
        }
    };

    const skillsArray = profile?.skills?.split(',').map(s => s.trim()).filter(Boolean) || [];

    return (
        <div className="space-y-6">
            <Card className="relative overflow-hidden border border-gray-200">
                <div className="h-32 bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-600" />
                
                <div className="px-8 pb-8">
                    <div className="flex items-end -mt-16 mb-6">
                        <div className="relative">
                            <div className="w-32 h-32 rounded-full bg-white p-2 shadow-xl">
                                <div className="w-full h-full rounded-full bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center text-white text-4xl font-bold">
                                    {profile?.name?.charAt(0).toUpperCase()}
                                </div>
                            </div>
                            <div className="absolute bottom-2 right-2 w-6 h-6 bg-green-500 rounded-full border-4 border-white" />
                        </div>
                        
                        <div className="ml-6 flex-1 pb-2">
                            <h1 className="text-3xl font-bold text-gray-900">{profile?.name}</h1>
                            <p className="text-lg text-gray-600">{profile?.branch} • Class of {profile?.graduationYear}</p>
                        </div>

                        {!editMode && (
                            <Button onClick={() => setEditMode(true)} variant="outline">
                                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                </svg>
                                Edit Profile
                            </Button>
                        )}
                    </div>

                    <div className="grid grid-cols-4 gap-4 py-6 border-y border-gray-200">
                        <div className="text-center">
                            <div className="text-2xl font-bold text-gray-900">{profile?.cgpa || 'N/A'}</div>
                            <div className="text-sm text-gray-500">CGPA</div>
                        </div>
                        <div className="text-center">
                            <div className="text-2xl font-bold text-gray-900">{skillsArray.length}</div>
                            <div className="text-sm text-gray-500">Skills</div>
                        </div>
                        <div className="text-center">
                            <div className="text-2xl font-bold text-gray-900">0</div>
                            <div className="text-sm text-gray-500">Applications</div>
                        </div>
                        <div className="text-center">
                            <div className="text-2xl font-bold text-gray-900">0</div>
                            <div className="text-sm text-gray-500">Interviews</div>
                        </div>
                    </div>

                    {editMode ? (
                        <form onSubmit={handleSubmit} className="mt-8 space-y-8">
                            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-100">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center">
                                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path d="M12 14l9-5-9-5-9 5 9 5z" />
                                            <path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                                        </svg>
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-900">Academic Information</h3>
                                </div>
                                <div className="grid grid-cols-2 gap-6">
                                    <FormInput 
                                        label="CGPA" 
                                        name="cgpa"
                                        type="text"
                                        required
                                        placeholder="8.5"
                                        helperText="Scale of 0.0 to 10.0"
                                        icon={<span className="text-lg">📊</span>}
                                        value={formData.cgpa}
                                        onChange={handleChange}
                                        error={errors.cgpa}
                                    />
                                    <FormInput 
                                        label="Branch"
                                        name="branch"
                                        required
                                        placeholder="Computer Science"
                                        icon={<span className="text-lg">🎓</span>}
                                        value={formData.branch}
                                        onChange={handleChange}
                                        error={errors.branch}
                                    />
                                    <FormInput 
                                        label="Graduation Year"
                                        name="graduationYear"
                                        type="number"
                                        required
                                        placeholder="2024"
                                        helperText="Between 2020 and 2030"
                                        icon={<span className="text-lg">📅</span>}
                                        value={formData.graduationYear}
                                        onChange={handleChange}
                                        error={errors.graduationYear}
                                    />
                                    <FormInput 
                                        label="Phone Number"
                                        name="phone"
                                        type="tel"
                                        placeholder="9876543210"
                                        helperText="10 digits only"
                                        icon={<span className="text-lg">📱</span>}
                                        value={formData.phone}
                                        onChange={handleChange}
                                        error={errors.phone}
                                    />
                                </div>
                            </div>

                            <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl p-6 border border-amber-100">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-600 to-orange-600 flex items-center justify-center">
                                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-900">Resume</h3>
                                </div>
                                <div className="space-y-4">
                                    <label className="block">
                                        <div className="border-2 border-dashed border-amber-300 rounded-xl p-6 text-center hover:border-amber-500 hover:bg-amber-50 transition cursor-pointer">
                                            <input
                                                type="file"
                                                accept=".pdf,.doc,.docx"
                                                onChange={(e) => {
                                                    const file = e.target.files[0];
                                                    if (file) {
                                                        if (file.size > 5 * 1024 * 1024) {
                                                            toast.error('File size must be less than 5MB');
                                                            return;
                                                        }
                                                        setFormData(prev => ({ ...prev, resume: file }));
                                                        toast.success('Resume selected');
                                                    }
                                                }}
                                                className="hidden"
                                            />
                                            <div className="text-4xl mb-2">📄</div>
                                            <div className="font-semibold text-gray-900">Upload Resume</div>
                                            <div className="text-sm text-gray-500 mt-1">PDF, DOC, DOCX (Max 5MB)</div>
                                            {formData.resume && (
                                                <div className="mt-3 text-sm font-medium text-amber-600">✓ {formData.resume.name}</div>
                                            )}
                                            {profile?.resume && !formData.resume && (
                                                <div className="mt-3 text-sm font-medium text-green-600">✓ Resume uploaded</div>
                                            )}
                                        </div>
                                    </label>
                                    <p className="text-xs text-gray-500">Required for job applications</p>
                                </div>
                            </div>

                            <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-6 border border-green-100">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-600 to-emerald-600 flex items-center justify-center">
                                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                                        </svg>
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-900">Skills & Expertise</h3>
                                </div>
                                <FormInput 
                                    label="Skills"
                                    name="skills"
                                    placeholder="Java, React, Python, SQL, AWS"
                                    helperText="Separate multiple skills with commas"
                                    icon={<span className="text-lg">💡</span>}
                                    value={formData.skills}
                                    onChange={handleChange}
                                    error={errors.skills}
                                />
                            </div>

                            <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-6 border border-purple-100">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center">
                                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                                        </svg>
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-900">Social Links</h3>
                                </div>
                                <div className="space-y-6">
                                    <FormInput 
                                        label="GitHub Profile"
                                        name="github"
                                        placeholder="https://github.com/username"
                                        icon={<span className="text-lg">🐙</span>}
                                        value={formData.github}
                                        onChange={handleChange}
                                        error={errors.github}
                                    />
                                    <FormInput 
                                        label="LinkedIn Profile"
                                        name="linkedin"
                                        placeholder="https://linkedin.com/in/username"
                                        icon={<span className="text-lg">💼</span>}
                                        value={formData.linkedin}
                                        onChange={handleChange}
                                        error={errors.linkedin}
                                    />
                                    <FormInput 
                                        label="Portfolio Website"
                                        name="portfolio"
                                        placeholder="https://yourportfolio.com"
                                        icon={<span className="text-lg">🌐</span>}
                                        value={formData.portfolio}
                                        onChange={handleChange}
                                        error={errors.portfolio}
                                    />
                                </div>
                            </div>

                            <div className="flex gap-4 pt-4">
                                <Button type="submit" variant="primary" size="lg" className="flex-1">
                                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                    </svg>
                                    Save Changes
                                </Button>
                                <Button type="button" variant="secondary" size="lg" onClick={() => {
                                    setEditMode(false);
                                    setErrors({});
                                }}>
                                    Cancel
                                </Button>
                            </div>
                        </form>
                    ) : (
                        <div className="mt-6 space-y-6">
                            <div>
                                <h3 className="text-lg font-semibold mb-4 flex items-center">
                                    <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                    </svg>
                                    Contact Information
                                </h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                        </svg>
                                        <div>
                                            <div className="text-xs text-gray-500">Email</div>
                                            <div className="text-sm font-medium">{profile?.email}</div>
                                        </div>
                                    </div>
                                    {profile?.phone && (
                                        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                                            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                            </svg>
                                            <div>
                                                <div className="text-xs text-gray-500">Phone</div>
                                                <div className="text-sm font-medium">{profile?.phone}</div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {skillsArray.length > 0 && (
                                <div>
                                    <h3 className="text-lg font-semibold mb-4 flex items-center">
                                        <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                                        </svg>
                                        Skills & Expertise
                                    </h3>
                                    <div className="flex flex-wrap gap-2">
                                        {skillsArray.map((skill, idx) => (
                                            <Badge key={idx} variant="primary" className="px-4 py-2 text-sm">
                                                {skill}
                                            </Badge>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {(profile?.github || profile?.linkedin || profile?.portfolio) && (
                                <div>
                                    <h3 className="text-lg font-semibold mb-4 flex items-center">
                                        <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                                        </svg>
                                        Connect With Me
                                    </h3>
                                    <div className="flex gap-3">
                                        {profile?.github && (
                                            <a href={profile.github.startsWith('http') ? profile.github : `https://${profile.github}`} target="_blank" rel="noopener noreferrer" 
                                               className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition">
                                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                                    <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
                                                </svg>
                                                GitHub
                                            </a>
                                        )}
                                        {profile?.linkedin && (
                                            <a href={profile.linkedin.startsWith('http') ? profile.linkedin : `https://${profile.linkedin}`} target="_blank" rel="noopener noreferrer"
                                               className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                                                </svg>
                                                LinkedIn
                                            </a>
                                        )}
                                        {profile?.portfolio && (
                                            <a href={profile.portfolio.startsWith('http') ? profile.portfolio : `https://${profile.portfolio}`} target="_blank" rel="noopener noreferrer"
                                               className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition">
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                                                </svg>
                                                Portfolio
                                            </a>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </Card>
        </div>
    );
};

export default ProfileSection;
