// src/App.jsx
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import AddProductForm from "./components/AddProductForm";
import ProductList from "./components/ProductList";
import Dashboard from "./components/Dashboard";

// User Management
import RegisterForm from "./components/UserForm/RegisterForm";
import LoginForm from "./components/UserForm/LoginForm";
import UserList from "./components/UserForm/UserList";
import RoleAssignmentForm from "./components/UserForm/RoleAssignmentForm";

// Inventory Management
import InventoryList from "./components/Inventory/InventoryList";
import StockMovementHistory from "./components/Inventory/StockMovementHistory";
import StockAdjustmentForm from "./components/Inventory/StockAdjustmentForm";
import StockHistoryDisplay from "./components/Inventory/StockHistoryDisplay";

// Order Management
import OrderList from "./components/Orders/OrderList";
import CreateOrderForm from "./components/Orders/CreateOrderForm";

// Supplier Management
import SupplierList from "./components/Suppliers/SupplierList";

// Warehouse Management
import WarehouseList from "./components/Warehouses/WarehouseList";

// Reports
import Reports from "./components/Reports/Reports";
import ReportingDashboard from "./components/Dashboard/ReportingDashboard";

// Command Palette
import CommandPalette from "./components/CommandPalette";

// Auth
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

// Import CSS
import "./App.css";
import "./components/common/Common.css";
import "./components/common/ImprovedStyles.css";

// Wrapper for non-dashboard pages so they stay constrained
const PageWrapper = ({ children }) => (
    <div style={{ padding: "0 20px", maxWidth: "960px", margin: "0 auto 50px auto" }}>
        {children}
    </div>
);

const App = () => {
    return (
        <AuthProvider>
            <Router>
                <CommandPalette />
                <Navbar />
                <Routes>
                    {/* Dashboard — full-width (has its own layout) */}
                    <Route path="/" element={<Dashboard />} />

                    {/* Public Routes */}
                    <Route path="/register" element={<PageWrapper><RegisterForm onSuccess={() => alert("User registered!")} /></PageWrapper>} />
                    <Route path="/login" element={<PageWrapper><LoginForm /></PageWrapper>} />

                    {/* Protected Routes */}
                    <Route path="/products" element={
                        <PageWrapper>
                            <ProtectedRoute roles={["ADMIN", "INVENTORY_MANAGER", "STAFF"]}>
                                <ProductList />
                            </ProtectedRoute>
                        </PageWrapper>
                    } />
                    <Route path="/add" element={
                        <PageWrapper>
                            <ProtectedRoute roles={["ADMIN", "MANAGER", "INVENTORY_MANAGER"]}>
                                <AddProductForm />
                            </ProtectedRoute>
                        </PageWrapper>
                    } />
                    <Route path="/users" element={
                        <PageWrapper>
                            <ProtectedRoute roles={["ADMIN"]}>
                                <UserList />
                            </ProtectedRoute>
                        </PageWrapper>
                    } />
                    <Route path="/role-assignment" element={
                        <PageWrapper>
                            <ProtectedRoute roles={["ADMIN"]}>
                                <RoleAssignmentForm />
                            </ProtectedRoute>
                        </PageWrapper>
                    } />
                    <Route path="/inventory" element={
                        <PageWrapper>
                            <ProtectedRoute roles={["ADMIN", "INVENTORY_MANAGER", "STAFF"]}>
                                <InventoryList />
                            </ProtectedRoute>
                        </PageWrapper>
                    } />
                    <Route path="/stock-movements" element={
                        <PageWrapper>
                            <ProtectedRoute roles={["ADMIN", "INVENTORY_MANAGER", "STAFF"]}>
                                <StockMovementHistory />
                            </ProtectedRoute>
                        </PageWrapper>
                    } />
                    <Route path="/stock-adjustment" element={
                        <PageWrapper>
                            <ProtectedRoute roles={["ADMIN", "INVENTORY_MANAGER"]}>
                                <StockAdjustmentForm />
                            </ProtectedRoute>
                        </PageWrapper>
                    } />
                    <Route path="/stock-history" element={
                        <PageWrapper>
                            <ProtectedRoute roles={["ADMIN", "INVENTORY_MANAGER", "STAFF"]}>
                                <StockHistoryDisplay />
                            </ProtectedRoute>
                        </PageWrapper>
                    } />
                    <Route path="/orders" element={
                        <PageWrapper>
                            <ProtectedRoute roles={["ADMIN", "INVENTORY_MANAGER", "STAFF"]}>
                                <OrderList />
                            </ProtectedRoute>
                        </PageWrapper>
                    } />
                    <Route path="/orders/create" element={
                        <PageWrapper>
                            <ProtectedRoute roles={["ADMIN"]}>
                                <CreateOrderForm />
                            </ProtectedRoute>
                        </PageWrapper>
                    } />
                    <Route path="/suppliers" element={
                        <PageWrapper>
                            <ProtectedRoute roles={["ADMIN", "MANAGER", "INVENTORY_MANAGER"]}>
                                <SupplierList />
                            </ProtectedRoute>
                        </PageWrapper>
                    } />
                    <Route path="/warehouses" element={
                        <PageWrapper>
                            <ProtectedRoute roles={["ADMIN", "INVENTORY_MANAGER", "STAFF"]}>
                                <WarehouseList />
                            </ProtectedRoute>
                        </PageWrapper>
                    } />
                    <Route path="/reports" element={
                        <PageWrapper>
                            <ProtectedRoute roles={["ADMIN", "INVENTORY_MANAGER", "STAFF"]}>
                                <Reports />
                            </ProtectedRoute>
                        </PageWrapper>
                    } />
                    <Route path="/reporting-dashboard" element={
                        <PageWrapper>
                            <ProtectedRoute roles={["ADMIN", "INVENTORY_MANAGER"]}>
                                <ReportingDashboard />
                            </ProtectedRoute>
                        </PageWrapper>
                    } />
                </Routes>
            </Router>
        </AuthProvider>
    );
};

export default App;
