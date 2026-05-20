# Inventory Management System

A full-stack Inventory Management System with a **Spring Boot** backend and a **React** frontend.

---

## Project Structure

```
Inventory management system/
├── backend/                          # Spring Boot application
│   ├── pom.xml
│   └── src/
│       ├── main/
│       │   ├── java/com/examly/springapp/
│       │   │   ├── SpringappApplication.java
│       │   │   ├── controller/
│       │   │   │   ├── ProductController.java
│       │   │   │   └── GlobalExceptionHandler.java
│       │   │   ├── model/
│       │   │   │   └── Product.java
│       │   │   └── repository/
│       │   │       └── ProductRepository.java
│       │   └── resources/
│       │       └── application.properties
│       └── test/
│           └── java/com/examly/springapp/controller/
│               └── ProductControllerTest.java
│
└── frontend/                         # React + Vite application
    ├── package.json
    ├── babel.config.json
    ├── jest.setup.js
    └── src/
        ├── App.jsx
        ├── App.css
        ├── config.js
        ├── components/
        │   ├── AddProductForm.jsx
        │   ├── ProductList.jsx
        │   ├── common/
        │   │   ├── AlertMessage.jsx
        │   │   ├── LoadingSpinner.jsx
        │   │   ├── Common.css
        │   │   └── Improvedstyles.css
        │   ├── Inventory/
        │   │   ├── Inventory.css
        │   │   ├── InventoryList.jsx
        │   │   ├── EditInventoryForm.jsx
        │   │   ├── StockAdjustmentForm.jsx
        │   │   ├── StockHistoryDisplay.jsx
        │   │   └── StockMovementHistory.jsx
        │   ├── Dashboard/
        │   │   ├── ReportingDashboard.jsx
        │   │   └── ReportingDashboard.css
        │   └── Orders/
        │       ├── CreateOrderForm.jsx
        │       └── Orders.css
        └── tests/
            └── main.test.js
```

---

## Tech Stack

| Layer     | Technology                                |
|-----------|-------------------------------------------|
| Frontend  | React 19, Vite, React Router DOM          |
| Styling   | Vanilla CSS (custom design system)        |
| Testing   | Jest, React Testing Library               |
| Backend   | Spring Boot 3.x, Java 17                 |
| Database  | H2 (in-memory, auto-configured for tests) |
| Build     | Maven                                     |

---

## Getting Started

### Backend

> **Requirements:** Java 17, Maven 3.8+

```bash
cd backend
mvn spring-boot:run
```

The server starts on `http://localhost:8080`.

#### Run Backend Tests
```bash
cd backend
mvn test
```

### Frontend

> **Requirements:** Node.js 18+

```bash
cd frontend
npm install
npm run dev
```

The app opens at `http://localhost:5173`.

#### Run Frontend Tests
```bash
cd frontend
npm test
```

---

## API Endpoints

| Method | Endpoint                       | Description                     |
|--------|--------------------------------|---------------------------------|
| POST   | `/products`                    | Add a new product               |
| GET    | `/products`                    | Get all products                |
| PUT    | `/products/{id}/quantity`      | Update product quantity         |

### Validation Rules (Product)

| Field       | Rules                                        |
|-------------|----------------------------------------------|
| name        | Required, max 50 characters                  |
| description | Optional, max 200 characters                 |
| quantity    | Required, must be ≥ 0                        |

---

## Frontend Modules

| Tab            | Component               | Description                          |
|----------------|-------------------------|--------------------------------------|
| 📦 Products    | AddProductForm, ProductList | Add and view products              |
| 🏷️ Inventory  | InventoryList           | View/edit inventory with stock levels |
| 📋 Stock History | StockHistoryDisplay   | View adjustment history              |
| 🔄 Movements  | StockMovementHistory    | Filter stock IN/OUT/ADJUSTMENT/TRANSFER |
| 🛒 Orders     | CreateOrderForm         | Create Sales and Purchase orders     |
| 📊 Dashboard  | ReportingDashboard      | Analytics, charts, and CSV export    |

---

## Role-Based Access

| Role              | Permissions                                    |
|-------------------|------------------------------------------------|
| ADMIN             | Full access (edit inventory, view dashboard)   |
| INVENTORY_MANAGER | Adjust stock, view dashboard                   |
| Other             | View only                                      |

Roles are stored in `localStorage` under the key `userRole`.

---

## Test Results

### Frontend (Jest + React Testing Library)
```
PASS src/tests/main.test.js

  Product Management Components Tests
    ✓ AddProductForm renders all form fields correctly
    ✓ AddProductForm accepts user input in all fields
    ✓ AddProductForm successfully submits form with valid data
    ✓ AddProductForm shows loading state during submission
    ✓ AddProductForm displays error message on API failure
    ✓ AddProductForm clears form after successful submission
    ✓ ProductList shows loading state initially
    ✓ ProductList displays products when loaded successfully
    ✓ ProductList shows empty state when no products available
    ✓ ProductList shows error message when API fails
    ✓ ProductList allows updating product quantity

Tests: 11 passed, 11 total ✅
```

### Backend (JUnit 5 + MockMvc)
12 test cases covering:
- Add product (success, validation failures)
- Get all products (empty, populated)
- Update quantity (success, not found, negative quantity, missing field)
