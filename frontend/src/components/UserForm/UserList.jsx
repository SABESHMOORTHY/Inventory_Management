import React, { useEffect, useState, useContext } from "react";
import config from "../../config";
import "./UserManagement.css";

const UserList = () => { 
const [users, setUsers] = useState([]);
const [error, setError] = useState("");
const [loading, setLoading] = useState(false);
const [currentUser, setCurrentUser] = useState(null);

// Pagination state
const [currentPage, setCurrentPage] = useState(0);
const [pageSize, setPageSize] = useState(10);
const [totalPages, setTotalPages] = useState(0);
const [totalElements, setTotalElements] = useState(0);

// Sorting state
const [sortBy, setSortBy] = useState("createdAt");
const [sortDirection, setSortDirection] = useState("desc");

// Filtering state
const [filters, setFilters] = useState({
username: "",
email: "",
role: "",
enabled: ""
});
const [showFilters, setShowFilters] = useState(false);

// Statistics
const [statistics, setStatistics] = useState(null);

// Get current user from localStorage or context
useEffect(() => {
const user = JSON.parse(localStorage.getItem('user') || '{}');
setCurrentUser(user);
}, []);

// Fetch users with pagination and filtering
const fetchUsers = async () => {
if (!currentUser?.userId) return;

setLoading(true);
setError("");

try {
const params = new URLSearchParams({
page: currentPage.toString(),
size: pageSize.toString(),
sortBy: sortBy,
sortDirection: sortDirection,
currentUserId: currentUser.userId.toString()
});

// Add filters if they exist
Object.entries(filters).forEach(([key, value]) => {
if (value && value.trim() !== "") {
params.append(key, value.trim());
}
});

const endpoint = Object.values(filters).some(v => v && v.trim() !== "") 
? '/users/search' 
: '/users/paginated';

const response = await fetch(`${config.API_BASE_URL}${endpoint}?${params}`);

if (!response.ok) {
const errorData = await response.json();
throw new Error(errorData.error || "Failed to fetch users");
}

const data = await response.json();
setUsers(data.content || []);
setTotalPages(data.totalPages || 0);
setTotalElements(data.totalElements || 0);
} catch (err) {
setError(err.message);
setUsers([]);
} finally {
setLoading(false);
}
};

// Fetch statistics
const fetchStatistics = async () => {
if (!currentUser?.userId) return;

try {
const response = await fetch(
`${config.API_BASE_URL}/users/statistics?currentUserId=${currentUser.userId}`
);

if (response.ok) {
const stats = await response.json();
setStatistics(stats);
}
} catch (err) {
console.error("Failed to fetch statistics:", err);
}
};

useEffect(() => {
if (currentUser?.userId) {
fetchUsers();
fetchStatistics();
}
}, [currentUser, currentPage, pageSize, sortBy, sortDirection]);

// Handle filter changes
const handleFilterChange = (field, value) => {
setFilters(prev => ({
...prev,
[field]: value
}));
};

// Apply filters
const applyFilters = () => {
setCurrentPage(0);
fetchUsers();
};

// Clear filters
const clearFilters = () => {
setFilters({
username: "",
email: "",
role: "",
enabled: ""
});
setCurrentPage(0);
setTimeout(fetchUsers, 100);
};

// Handle sorting
const handleSort = (field) => {
if (sortBy === field) {
setSortDirection(prev => prev === "asc" ? "desc" : "asc");
} else {
setSortBy(field);
setSortDirection("asc");
}
setCurrentPage(0);
};

// Delete user
const handleDeleteUser = async (userId) => {
if (!window.confirm("Are you sure you want to delete this user?")) return;

try {
const response = await fetch(
`${config.API_BASE_URL}/users/${userId}?currentUserId=${currentUser.userId}`,
{ method: 'DELETE' }
);

if (!response.ok) {
const errorData = await response.json();
throw new Error(errorData.error || "Failed to delete user");
}

fetchUsers();
} catch (err) {
setError(err.message);
}
};

// Toggle user status
const handleToggleStatus = async (userId) => {
try {
const response = await fetch(
`${config.API_BASE_URL}/users/${userId}/toggle-status?currentUserId=${currentUser.userId}`,
{ method: 'PUT' }
);

if (!response.ok) {
const errorData = await response.json();
throw new Error(errorData.error || "Failed to update user status");
}

fetchUsers();
} catch (err) {
setError(err.message);
}
};

// Check if current user is admin
const isAdmin = currentUser?.role === "ADMIN";

if (!currentUser?.userId) {
return <div className="user-list-container">
<p className="error-text">Please log in to view users</p>
</div>;
}

if (!isAdmin) {
return <div className="user-list-container">
<p className="error-text">Access denied. Only administrators can view user list.</p>
</div>;
}

return (
<div className="user-list-container">
<div className="user-list-header">
<h2>User Management</h2>
<button 
className="toggle-filters-btn"
onClick={() => setShowFilters(!showFilters)}
>
{showFilters ? "Hide Filters" : "Show Filters"}
</button>
</div>

{/* Statistics */}
{statistics && (
<div className="user-statistics">
<div className="stat-item">
<span className="stat-label">Total Users:</span>
<span className="stat-value">{statistics.totalUsers}</span>
</div>
<div className="stat-item">
<span className="stat-label">Active:</span>
<span className="stat-value">{statistics.enabledUsers}</span>
</div>
<div className="stat-item">
<span className="stat-label">Inactive:</span>
<span className="stat-value">{statistics.disabledUsers}</span>
</div>
</div>
)}

{/* Filters */}
{showFilters && (
<div className="filters-container">
<div className="filter-row">
<input
type="text"
placeholder="Search by username..."
value={filters.username}
onChange={(e) => handleFilterChange("username", e.target.value)}
/>
<input
type="text"
placeholder="Search by email..."
value={filters.email}
onChange={(e) => handleFilterChange("email", e.target.value)}
/>
<select
value={filters.role}
onChange={(e) => handleFilterChange("role", e.target.value)}
>
<option value="">All Roles</option>
<option value="ADMIN">Admin</option>
<option value="INVENTORY_MANAGER">Inventory Manager</option>
<option value="WAREHOUSE_STAFF">Warehouse Staff</option>
<option value="SALES_STAFF">Sales Staff</option>
</select>
<select
value={filters.enabled}
onChange={(e) => handleFilterChange("enabled", e.target.value)}
>
<option value="">All Status</option>
<option value="true">Active</option>
<option value="false">Inactive</option>
</select>
</div>
<div className="filter-actions">
<button onClick={applyFilters} className="apply-filters-btn">
Apply Filters
</button>
<button onClick={clearFilters} className="clear-filters-btn">
Clear Filters
</button>
</div>
</div>
)}

{error && <p className="error-text">{error}</p>}

{loading ? (
<div className="loading">Loading users...</div>
) : (
<>
{/* Users Table */}
<div className="table-container">
<table className="users-table">
<thead>
<tr>
<th onClick={() => handleSort("userId")} className="sortable">
ID {sortBy === "userId" && (sortDirection === "asc" ? "↑" : "↓")}
</th>
<th onClick={() => handleSort("username")} className="sortable">
Username {sortBy === "username" && (sortDirection === "asc" ? "↑" : "↓")}
</th>
<th onClick={() => handleSort("email")} className="sortable">
Email {sortBy === "email" && (sortDirection === "asc" ? "↑" : "↓")}
</th>
<th onClick={() => handleSort("role")} className="sortable">
Role {sortBy === "role" && (sortDirection === "asc" ? "↑" : "↓")}
</th>
<th onClick={() => handleSort("enabled")} className="sortable">
Status {sortBy === "enabled" && (sortDirection === "asc" ? "↑" : "↓")}
</th>
<th onClick={() => handleSort("createdAt")} className="sortable">
Created {sortBy === "createdAt" && (sortDirection === "asc" ? "↑" : "↓")}
</th>
<th>Actions</th>
</tr>
</thead>
<tbody>
{users.map((user) => (
<tr key={user.userId}>
<td>{user.userId}</td>
<td>{user.username}</td>
<td>{user.email}</td>
<td>
<span className={`role-badge role-${user.role?.toLowerCase()}`}>
{user.role}
</span>
</td>
<td>
<span className={`status-badge ${user.enabled ? 'active' : 'inactive'}`}>
{user.enabled ? 'Active' : 'Inactive'}
</span>
</td>
<td>
{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
</td>
<td className="actions-cell">
{user.userId !== currentUser.userId && (
<>
<button
onClick={() => handleToggleStatus(user.userId)}
className={`action-btn ${user.enabled ? 'disable-btn' : 'enable-btn'}`}
title={user.enabled ? 'Disable User' : 'Enable User'}
>
{user.enabled ? 'Disable' : 'Enable'}
</button>
<button
onClick={() => handleDeleteUser(user.userId)}
className="action-btn delete-btn"
title="Delete User"
>
Delete
</button>
</>
)}
</td>
</tr>
))}
</tbody>
</table>
</div>

{/* Pagination */}
<div className="pagination-container">
<div className="pagination-info">
Showing {users.length} of {totalElements} users
</div>

<div className="pagination-controls">
<select
value={pageSize}
onChange={(e) => {
setPageSize(Number(e.target.value));
setCurrentPage(0);
}}
className="page-size-select"
>
<option value={5}>5 per page</option>
<option value={10}>10 per page</option>
<option value={20}>20 per page</option>
<option value={50}>50 per page</option>
</select>

<div className="pagination-buttons">
<button
onClick={() => setCurrentPage(0)}
disabled={currentPage === 0}
className="pagination-btn"
>
First
</button>
<button
onClick={() => setCurrentPage(prev => Math.max(0, prev - 1))}
disabled={currentPage === 0}
className="pagination-btn"
>
Previous
</button>

<span className="page-info">
Page {currentPage + 1} of {totalPages}
</span>

<button
onClick={() => setCurrentPage(prev => Math.min(totalPages - 1, prev + 1))}
disabled={currentPage >= totalPages - 1}
className="pagination-btn"
>
Next
</button>
<button
onClick={() => setCurrentPage(totalPages - 1)}
disabled={currentPage >= totalPages - 1}
className="pagination-btn"
>
Last
</button>
</div>
</div>
</div>
</>
)}
</div>
);
};

export default UserList;
