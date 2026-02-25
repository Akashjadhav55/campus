import React from 'react';

const DebugPage = () => {
    return (
        <div style={{ padding: '20px', fontFamily: 'Arial' }}>
            <h1>🔍 Debug Information</h1>
            
            <div style={{ background: '#f0f0f0', padding: '15px', marginTop: '20px', borderRadius: '8px' }}>
                <h2>✅ This page loaded successfully!</h2>
                <p>If you can see this, React is working.</p>
            </div>

            <div style={{ background: '#e3f2fd', padding: '15px', marginTop: '20px', borderRadius: '8px' }}>
                <h3>Tailwind CSS Test:</h3>
                <div className="bg-blue-500 text-white p-4 rounded-lg">
                    If this box is BLUE with white text, Tailwind is working! ✅
                </div>
                <div className="mt-4 p-4 bg-green-100 border-l-4 border-green-500">
                    If this box is GREEN, Tailwind is definitely working! ✅
                </div>
            </div>

            <div style={{ background: '#fff3cd', padding: '15px', marginTop: '20px', borderRadius: '8px' }}>
                <h3>Component Import Test:</h3>
                <p>Checking if components can be imported...</p>
                <pre style={{ background: '#000', color: '#0f0', padding: '10px', borderRadius: '4px' }}>
                    {`import { Button, Card } from '../components/common';`}
                </pre>
            </div>

            <div style={{ background: '#d4edda', padding: '15px', marginTop: '20px', borderRadius: '8px' }}>
                <h3>Instructions:</h3>
                <ol>
                    <li><strong>Stop the dev server</strong> (Ctrl+C in terminal)</li>
                    <li><strong>Run:</strong> <code>npm start</code></li>
                    <li><strong>Hard refresh browser:</strong> Ctrl+Shift+R</li>
                    <li><strong>Visit:</strong> http://localhost:3000/student</li>
                </ol>
            </div>

            <div style={{ background: '#f8d7da', padding: '15px', marginTop: '20px', borderRadius: '8px' }}>
                <h3>If you still see old UI:</h3>
                <ul>
                    <li>Clear browser cache completely</li>
                    <li>Try incognito/private window</li>
                    <li>Check browser console for errors (F12)</li>
                </ul>
            </div>
        </div>
    );
};

export default DebugPage;
