import React, { useState } from 'react';
import { updateProfile } from '../apicalls/users';

function ProfileDebugger({ user }) {
    const [testData, setTestData] = useState({
        name: user?.name || "Test User",
        email: user?.email || "test@example.com",
        phone: "",
        bio: "",
        gender: "Prefer not to say"
    });

    const [result, setResult] = useState(null);

    const handleTest = async () => {
        console.log("🧪 Testing with data:", testData);
        setResult("Testing...");
        
        try {
            const response = await updateProfile(testData);
            console.log("✅ Test result:", response);
            setResult(JSON.stringify(response, null, 2));
        } catch (error) {
            console.error("❌ Test error:", error);
            setResult(`Error: ${error.message}`);
        }
    };

    return (
        <div style={{ 
            position: 'fixed', 
            top: '10px', 
            right: '10px', 
            background: 'white', 
            border: '2px solid red', 
            padding: '20px', 
            borderRadius: '8px',
            zIndex: 9999,
            maxWidth: '400px',
            maxHeight: '80vh',
            overflow: 'auto'
        }}>
            <h3>🔧 Profile Debugger</h3>
            
            <div style={{ marginBottom: '10px' }}>
                <label>Name:</label>
                <input 
                    type="text" 
                    value={testData.name}
                    onChange={(e) => setTestData({...testData, name: e.target.value})}
                    style={{ width: '100%', marginBottom: '5px' }}
                />
            </div>
            
            <div style={{ marginBottom: '10px' }}>
                <label>Email:</label>
                <input 
                    type="email" 
                    value={testData.email}
                    onChange={(e) => setTestData({...testData, email: e.target.value})}
                    style={{ width: '100%', marginBottom: '5px' }}
                />
            </div>
            
            <div style={{ marginBottom: '10px' }}>
                <label>Phone:</label>
                <input 
                    type="text" 
                    value={testData.phone}
                    onChange={(e) => setTestData({...testData, phone: e.target.value})}
                    style={{ width: '100%', marginBottom: '5px' }}
                />
            </div>
            
            <div style={{ marginBottom: '10px' }}>
                <label>Bio:</label>
                <textarea 
                    value={testData.bio}
                    onChange={(e) => setTestData({...testData, bio: e.target.value})}
                    style={{ width: '100%', marginBottom: '5px' }}
                />
            </div>
            
            <button 
                onClick={handleTest}
                style={{ 
                    background: 'red', 
                    color: 'white', 
                    padding: '10px', 
                    border: 'none', 
                    borderRadius: '4px',
                    cursor: 'pointer',
                    marginBottom: '10px'
                }}
            >
                Test Profile Update
            </button>
            
            {result && (
                <div style={{ 
                    background: '#f5f5f5', 
                    padding: '10px', 
                    borderRadius: '4px',
                    fontSize: '12px',
                    whiteSpace: 'pre-wrap',
                    maxHeight: '200px',
                    overflow: 'auto'
                }}>
                    {result}
                </div>
            )}
        </div>
    );
}

export default ProfileDebugger;
