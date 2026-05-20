import React, { useState } from "react";
import { AppBar, Toolbar, Button, Typography, Box, Menu, MenuItem, IconButton } from "@mui/material";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import { 
  Dashboard as DashboardIcon,
  ListAlt as ListAltIcon,
  AddCircleOutlined as AddCircleOutlineIcon,
  PersonAdd as PersonAddIcon,
  Login as LoginIcon,
  People as PeopleIcon,
  Inventory as InventoryIcon,
  ShoppingCart as ShoppingCartIcon,
  Business as BusinessIcon,
  Warehouse as WarehouseIcon,
  Assessment as AssessmentIcon,
  MoreVert as MoreVertIcon,
  History as HistoryIcon,
  AddBox as AddBoxIcon
} from "@mui/icons-material";


export default function Navbar() { 
const location = useLocation();
const { user, logout } = useAuth();
const [anchorEl, setAnchorEl] = useState(null);

const handleMenuClick = (event) => setAnchorEl(event.currentTarget);
const handleMenuClose = () => setAnchorEl(null);

// Always visible
const mainNavItems = [
{ label: "Dashboard", path: "/", icon: <DashboardIcon /> },
];

// Items with role restrictions
const authNavItems = [
{ label: "Products", path: "/products", icon: <ListAltIcon />, roles: ["ADMIN", "INVENTORY_MANAGER", "STAFF"] },
{ label: "Inventory", path: "/inventory", icon: <InventoryIcon />, roles: ["ADMIN", "INVENTORY_MANAGER", "STAFF"] },
{ label: "Stock History", path: "/stock-history", icon: <HistoryIcon />, roles: ["ADMIN", "INVENTORY_MANAGER", "STAFF"] },
// { label: "Orders", path: "/orders", icon: <ShoppingCartIcon />, roles: ["ADMIN", "INVENTORY_MANAGER", "STAFF"] },
{ label: "Suppliers", path: "/suppliers", icon: <BusinessIcon />, roles: ["ADMIN", "INVENTORY_MANAGER"] },
{ label: "Warehouses", path: "/warehouses", icon: <WarehouseIcon />, roles: ["ADMIN", "INVENTORY_MANAGER", "STAFF"] },
{ label: "Reports", path: "/reports", icon: <AssessmentIcon />, roles: ["ADMIN", "INVENTORY_MANAGER", "STAFF"] },
];

// Filter main navigation items based on user role
const userRole = localStorage.getItem('userRole') || (user ? user.role : null);
const visibleAuthItems = userRole
? authNavItems.filter(item => item.roles.includes(userRole.toUpperCase()))
: [];

// Secondary menu items filtered by role
const secondaryNavItems = user
? [
// "Add Product" visible only to ADMIN and MANAGER
...(userRole === "ADMIN" || userRole === "MANAGER" || userRole === "INVENTORY_MANAGER"
? [{ label: "Add Product", path: "/add", icon: <AddCircleOutlineIcon /> }]
: []),
// "Stock Adjustment" visible only to ADMIN and INVENTORY_MANAGER
...(userRole === "ADMIN" || userRole === "INVENTORY_MANAGER"
? [{ label: "Record Stock Adjustment", path: "/stock-history-form", icon: <AddBoxIcon /> }]
: []),
// "Reporting Dashboard" visible only to ADMIN and INVENTORY_MANAGER
...(userRole === "ADMIN" || userRole === "INVENTORY_MANAGER"
? [{ label: "Reporting Dashboard", path: "/reporting-dashboard", icon: <AssessmentIcon /> }]
: []),
// "User List" and "Role Assignment" visible only to ADMIN
...(userRole === "ADMIN"
? [
{ label: "User List", path: "/users", icon: <PeopleIcon /> },
{ label: "Role Assignment", path: "/role-assignment", icon: <PeopleIcon /> }
]
: []),
// Logout visible to all logged-in users
{ label: "Logout", path: "/", icon: <LoginIcon />, action: logout },
]
: [
{ label: "Register", path: "/register", icon: <PersonAddIcon /> },
{ label: "Login", path: "/login", icon: <LoginIcon /> },
];

return (
<>
<AppBar
position="fixed"
sx={{
background: "rgba(255,255,255,0.15)",
backdropFilter: "blur(14px)",
boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
color: "#111",
borderBottom: "1px solid rgba(255,255,255,0.2)"
}}
>
<Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
<Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
<img src="https://fastcat-ims.com/assets/vendors/images/inventory.gif" alt="Inventory Logo" style={{ height: 40 }} />
<Typography variant="h6" sx={{ fontWeight: "bold", color: "#000" }}>Invenza</Typography>
</Box>
<Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center' }}>
{/* Ctrl+K command palette trigger */}
<Box
    onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }))}
    sx={{
        display: 'flex', alignItems: 'center', gap: 0.6,
        border: '1px solid rgba(0,0,0,0.18)', borderRadius: '6px',
        px: 1.2, py: 0.5, cursor: 'pointer', mr: 1,
        fontSize: '0.75rem', color: '#555',
        '&:hover': { background: 'rgba(79,172,254,0.12)', borderColor: '#4facfe' },
        transition: 'all 0.2s'
    }}
>
    <span style={{ fontFamily: 'monospace', fontSize: '0.78rem' }}>Ctrl</span>
    <span style={{ fontSize: '0.65rem' }}>+K</span>
</Box>
    
{[...mainNavItems, ...visibleAuthItems].map(item => (
<Button
key={item.path}
component={Link}
to={item.path}
startIcon={item.icon}
sx={{
color: location.pathname === item.path ? "#4facfe" : "inherit",
fontWeight: location.pathname === item.path ? "bold" : "normal",
textTransform: "none",
mx: 1,
"&:hover": { backgroundColor: "rgba(79, 172, 254, 0.1)", borderRadius: "8px" }
}}
>
{item.label}
</Button>
))}
<IconButton onClick={handleMenuClick} sx={{ color: 'inherit', ml: 1, '&:hover': { backgroundColor: 'rgba(79, 172, 254, 0.1)' } }}>
    
<MoreVertIcon />
</IconButton>

<Menu
anchorEl={anchorEl}
open={Boolean(anchorEl)}
onClose={handleMenuClose}
sx={{ "& .MuiPaper-root": { borderRadius: "8px", boxShadow: "0 4px 20px rgba(0,0,0,0.1)" } }}
>
{secondaryNavItems.map(item => (
<MenuItem
key={item.path}
component={Link}
to={item.path}
onClick={() => { handleMenuClose(); if (item.action) item.action(); }}
sx={{
color: location.pathname === item.path ? "#4facfe" : "inherit",
fontWeight: location.pathname === item.path ? "bold" : "normal",
"&:hover": { backgroundColor: "rgba(79, 172, 254, 0.1)" }
}}
>
{item.icon}<span style={{ marginLeft: "8px" }}>{item.label}</span>
</MenuItem>
))}
</Menu>
</Box>
</Toolbar>
</AppBar>
{/* Spacer to push content below fixed AppBar */}
<Toolbar />
</>
);
}
