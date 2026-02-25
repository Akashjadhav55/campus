import React from 'react';
import Card, { CardContent, CardFooter } from '../common/Card';
import Button from '../common/Button';
import Badge, { StatusBadge } from '../common/Badge';

const JobCard = ({ job, onApply, onView, showApplyButton = true, applied = false }) => {
    const isExpired = new Date(job.applicationDeadline) < new Date();
    
    return (
        <Card hover className="h-full flex flex-col">
            <CardContent className="flex-1">
                <div className="flex justify-between items-start mb-3">
                    <h3 className="text-lg font-semibold text-gray-900 line-clamp-2">
                        {job.title}
                    </h3>
                    {job.isActive !== undefined && (
                        <StatusBadge status={job.isActive ? 'ACTIVE' : 'INACTIVE'} />
                    )}
                </div>
                
                <div className="space-y-2 mb-4">
                    <div className="flex items-center text-gray-600">
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                        <span className="text-sm font-medium">{job.companyName}</span>
                    </div>
                    
                    <div className="flex items-center text-gray-600">
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <span className="text-sm">{job.location}</span>
                    </div>
                    
                    <div className="flex items-center text-gray-600">
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className="text-sm font-semibold">₹{job.salary?.toLocaleString()}/year</span>
                    </div>
                </div>
                
                <div className="flex flex-wrap gap-2 mb-3">
                    <Badge variant="primary">{job.jobType?.replace('_', ' ')}</Badge>
                    <Badge variant="info">{job.experienceLevel}</Badge>
                    <Badge>CGPA: {job.cgpaRequired}+</Badge>
                </div>
                
                <p className="text-sm text-gray-600 line-clamp-3 mb-3">
                    {job.description}
                </p>
                
                <div className="text-xs text-gray-500">
                    Deadline: {new Date(job.applicationDeadline).toLocaleDateString()}
                    {isExpired && <span className="text-red-500 ml-2">(Expired)</span>}
                </div>
            </CardContent>
            
            <CardFooter className="flex gap-2">
                <Button 
                    variant="outline" 
                    size="sm" 
                    fullWidth
                    onClick={() => onView(job.id)}
                >
                    View Details
                </Button>
                {showApplyButton && (
                    <Button 
                        variant={applied ? "secondary" : "primary"}
                        size="sm" 
                        fullWidth
                        onClick={() => onApply(job.id)}
                        disabled={applied || isExpired || !job.isActive}
                    >
                        {applied ? 'Applied' : 'Apply Now'}
                    </Button>
                )}
            </CardFooter>
        </Card>
    );
};

export default JobCard;
