import React, { useState } from 'react';
import { 
    Button, 
    Card, 
    CardHeader, 
    CardTitle, 
    CardContent,
    Input, 
    TextArea,
    Select,
    Badge, 
    StatusBadge,
    LoadingSpinner,
    EmptyState,
    Modal,
    Table
} from '../components/common';

const ComponentShowcase = () => {
    const [showModal, setShowModal] = useState(false);
    const [loading, setLoading] = useState(false);

    const tableData = [
        { id: 1, name: 'John Doe', email: 'john@example.com', status: 'ACTIVE' },
        { id: 2, name: 'Jane Smith', email: 'jane@example.com', status: 'PENDING' }
    ];

    const tableColumns = [
        { header: 'Name', accessor: 'name' },
        { header: 'Email', accessor: 'email' },
        { 
            header: 'Status', 
            render: (row) => <StatusBadge status={row.status} />
        }
    ];

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-7xl mx-auto space-y-8">
                
                {/* Header */}
                <div className="text-center">
                    <h1 className="text-4xl font-bold text-gray-900 mb-2">
                        Component Showcase
                    </h1>
                    <p className="text-gray-600">
                        All new components are working! ✅
                    </p>
                </div>

                {/* Buttons */}
                <Card>
                    <CardHeader>
                        <CardTitle>Buttons</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-wrap gap-3">
                            <Button variant="primary">Primary</Button>
                            <Button variant="secondary">Secondary</Button>
                            <Button variant="success">Success</Button>
                            <Button variant="danger">Danger</Button>
                            <Button variant="outline">Outline</Button>
                            <Button variant="ghost">Ghost</Button>
                            <Button variant="primary" loading>Loading</Button>
                            <Button variant="primary" disabled>Disabled</Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Badges */}
                <Card>
                    <CardHeader>
                        <CardTitle>Badges</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-wrap gap-3">
                            <Badge variant="default">Default</Badge>
                            <Badge variant="primary">Primary</Badge>
                            <Badge variant="success">Success</Badge>
                            <Badge variant="warning">Warning</Badge>
                            <Badge variant="danger">Danger</Badge>
                            <Badge variant="info">Info</Badge>
                            <StatusBadge status="PENDING" />
                            <StatusBadge status="ACTIVE" />
                            <StatusBadge status="REJECTED" />
                        </div>
                    </CardContent>
                </Card>

                {/* Form Inputs */}
                <Card>
                    <CardHeader>
                        <CardTitle>Form Inputs</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Input 
                            label="Email" 
                            type="email" 
                            placeholder="Enter your email"
                            required
                        />
                        <Input 
                            label="Password" 
                            type="password" 
                            error="Password is required"
                        />
                        <TextArea 
                            label="Description" 
                            placeholder="Enter description"
                            helperText="Maximum 500 characters"
                        />
                        <Select 
                            label="Role"
                            options={[
                                { value: '', label: 'Select role' },
                                { value: 'student', label: 'Student' },
                                { value: 'recruiter', label: 'Recruiter' }
                            ]}
                        />
                    </CardContent>
                </Card>

                {/* Loading States */}
                <Card>
                    <CardHeader>
                        <CardTitle>Loading States</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-8">
                            <div>
                                <p className="text-sm text-gray-600 mb-2">Small</p>
                                <LoadingSpinner size="sm" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600 mb-2">Medium</p>
                                <LoadingSpinner size="md" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600 mb-2">Large</p>
                                <LoadingSpinner size="lg" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Empty State */}
                <Card>
                    <CardContent>
                        <EmptyState 
                            title="No data found"
                            description="Try adjusting your filters or create a new item"
                            action={<Button variant="primary">Create New</Button>}
                        />
                    </CardContent>
                </Card>

                {/* Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Table</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table 
                            columns={tableColumns}
                            data={tableData}
                        />
                    </CardContent>
                </Card>

                {/* Modal */}
                <Card>
                    <CardHeader>
                        <CardTitle>Modal</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Button onClick={() => setShowModal(true)}>
                            Open Modal
                        </Button>
                    </CardContent>
                </Card>

                <Modal
                    isOpen={showModal}
                    onClose={() => setShowModal(false)}
                    title="Example Modal"
                    footer={
                        <>
                            <Button variant="secondary" onClick={() => setShowModal(false)}>
                                Cancel
                            </Button>
                            <Button variant="primary">
                                Confirm
                            </Button>
                        </>
                    }
                >
                    <p className="text-gray-600">
                        This is a modal dialog. All components are working perfectly!
                    </p>
                </Modal>

            </div>
        </div>
    );
};

export default ComponentShowcase;
