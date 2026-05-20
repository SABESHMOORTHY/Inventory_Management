import React, { useState, useEffect } from 'react';
import './UserManagement.css';
import config from '../../config';

const RoleAssignmentForm = () => {
    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState('');
    const [newRole, setNewRole] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [adminUserId, setAdminUserId] = useState('');

    useEffect(() => {
        // Get admin user ID from localStorage
        const userId = localStorage.getItem('userId') || '1';
        console.log('Setting admin user ID:', userId);
        setAdminUserId(userId);

        // Check if current user is admin
        const userRole = localStorage.getItem('userRole');
        console.log('Current user role:', userRole);

        if (userRole !== 'ADMIN') {
            setMessage('Error: Only administrators can assign roles');
            return;
        }

        console.log('Fetching users for admin ID:', userId);
        fetchUsers(userId);
    }, []);

    const fetchUsers = async (adminId) => {
        try {
            console.log('Fetching users with admin ID:', adminId);
            const response = await fetch(`${config.API_BASE_URL}/users/all?adminUserId=${adminId}`);
            console.log('Response status:', response.status);

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                console.error('Error response:', errorData);
                throw new Error(errorData.error || `Failed to load users: ${response.status}`);
            }

            const data = await response.json();
            console.log('Users data received:', data);
            setUsers(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Error fetching users:', error);
            setMessage(`Error: ${error.message}`);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        if (!selectedUser || !newRole) {
            setMessage('Error: Please select a user and role');
            setLoading(false);
            return;
        }

        try {
            const roleData = {
                adminUserId: parseInt(adminUserId, 10),
                targetUserId: parseInt(selectedUser, 10),
                newRole: newRole
            };

            console.log('Role assignment data:', roleData);

            const response = await fetch(`${config.API_BASE_URL}/users/assign-role`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(roleData)
            });

            if (response.ok) {
                const result = await response.json();
                setMessage(`Success: ${result.message}`);
                setSelectedUser('');
                setNewRole('');
                // Refresh users list
                fetchUsers(adminUserId);
            } else {
                const errorData = await response.json().catch(() => ({}));
                setMessage(`Error: ${errorData.error || 'Failed to assign role'}`);
            }
        } catch (error) {
            setMessage(`Error: ${error.message}`);
            console.error('Error assigning role:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateRole = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        if (!selectedUser || !newRole) {
            setMessage('Error: Please select a user and role');
            setLoading(false);
            return;
        }

        try {
            const roleData = {
                adminUserId: parseInt(adminUserId, 10),
                targetUserId: parseInt(selectedUser, 10),
                newRole: newRole
            };

            console.log('Role update data:', roleData);

            const response = await fetch(`${config.API_BASE_URL}/users/update-role`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(roleData)
            });

            if (response.ok) {
                const result = await response.json();
                setMessage(`Success: ${result.message}`);
                setSelectedUser('');
                setNewRole('');
                // Refresh users list
                fetchUsers(adminUserId);
            } else {
                const errorData = await response.json().catch(() => ({}));
                setMessage(`Error: ${errorData.error || 'Failed to update role'}`);
            }
        } catch (error) {
            setMessage(`Error: ${error.message}`);
            console.error('Error updating role:', error);
        } finally {
            setLoading(false);
        }
    };

    const getCurrentUserRole = (userId) => {
        const user = users.find(u => u.userId === parseInt(userId, 10));
        return user ? user.role : 'Unknown';
    };

    if (localStorage.getItem('userRole') !== 'ADMIN') {
        return (
            <div className="role-assignment-container">
                <div className="access-denied">
                    <h2>Access Denied</h2>
                    <p>Only administrators can assign roles to users.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="role-assignment-container">
            <div className="role-assignment-header">
                <h2>Role Assignment</h2>
                <p>Assign or update roles for users in the system</p>
            </div>

            {message && (
                <div className={`message ${message.includes('Error') ? 'error' : 'success'}`}>
                    {message}
                </div>
            )}

            <div className="role-assignment-forms">
                {/* Assign New Role Form */}
                <div className="form-section">
                    <h3>Assign New Role</h3>
                    <form onSubmit={handleSubmit} className="role-form">
                        <div className="form-group">
                            <label htmlFor="user">Select User:</label>
                            <select
                                id="user"
                                value={selectedUser}
                                onChange={(e) => setSelectedUser(e.target.value)}
                                required
                                className="form-control"
                            >
                                <option value="">Choose a user...</option>
                                {users.map(user => (
                                    <option key={user.userId} value={user.userId}>
                                        {user.username} ({user.email}) - Current Role: {user.role}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="role">New Role:</label>
                            <select
                                id="role"
                                value={newRole}
                                onChange={(e) => setNewRole(e.target.value)}
                                required
                                className="form-control"
                            >
                                <option value="">Choose a role...</option>
                                <option value="ADMIN">Administrator</option>
                                <option value="INVENTORY_MANAGER">Inventory Manager</option>
                                <option value="STAFF">Staff (Read-only)</option>
                            </select>
                        </div>

                        <div className="form-actions">
                            <button
                                type="submit"
                                disabled={loading}
                                className="btn-submit"
                            >
                                {loading ? 'Assigning...' : 'Assign Role'}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Update Role Form */}
                <div className="form-section">
                    <h3>Update Existing Role</h3>
                    <form onSubmit={handleUpdateRole} className="role-form">
                        <div className="form-group">
                            <label htmlFor="userUpdate">Select User:</label>
                            <select
                                id="userUpdate"
                                value={selectedUser}
                                onChange={(e) => setSelectedUser(e.target.value)}
                                required
                                className="form-control"
                            >
                                <option value="">Choose a user...</option>
                                {users.map(user => (
                                    <option key={user.userId} value={user.userId}>
                                        {user.username} ({user.email}) - Current Role: {user.role}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="roleUpdate">New Role:</label>
                            <select
                                id="roleUpdate"
                                value={newRole}
                                onChange={(e) => setNewRole(e.target.value)}
                                required
                                className="form-control"
                            >
                                <option value="">Choose a role...</option>
                                <option value="ADMIN">Administrator</option>
                                <option value="INVENTORY_MANAGER">Inventory Manager</option>
                                <option value="STAFF">Staff (Read-only)</option>
                            </select>
                        </div>

                        <div className="form-actions">
                            <button
                                type="submit"
                                disabled={loading}
                                className="btn-submit"
                            >
                                {loading ? 'Updating...' : 'Update Role'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            {/* Users List */}
            <div className="users-list-section">
                <h3>Current Users</h3>
                <div className="users-table-container">
                    <table className="users-table">
                        <thead>
                            <tr>
                                <th>User ID</th>
                                <th>Username</th>
                                <th>Email</th>
                                <th>Current Role</th>
                                <th>Status</th>
                                <th>Created</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map(user => (
                                <tr key={user.userId}>
                                    <td>{user.userId}</td>
                                    <td>{user.username}</td>
                                    <td>{user.email}</td>
                                    <td>
                                        <span className={`role-badge ${user.role.toLowerCase()}`}>
                                            {user.role}
                                        </span>
                                    </td>
                                    <td>
                                        <span className={`status-badge ${user.enabled ? 'enabled' : 'disabled'}`}>
                                            {user.enabled ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td>{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default RoleAssignmentForm;
