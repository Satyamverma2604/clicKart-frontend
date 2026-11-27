# clicKart – Full Stack E-Commerce Platform

**clicKart** is a modern, responsive e-commerce web application built with React.js. It provides customers with a seamless online shopping experience and administrators with a dedicated dashboard to manage products, categories, orders, customers, and inventory.

The frontend communicates with a Spring Boot REST API backend and integrates Razorpay for online payments.

## Live Demo

[Visit clicKart](https://clic-kart-frontend.vercel.app/)

## Features

### Customer Features
- **User Authentication:** Secure registration, login, and JWT-based authentication.
- **Product Browsing:** Explore products and browse by category.
- **Product Search & Sorting:** Search products and sort by price or name.
- **Product Details:** View product descriptions, pricing, availability, and other details.
- **Shopping Cart:** Add products, update quantities, and manage cart items.
- **Address Management:** Add, update, and manage delivery addresses.
- **Order Management:** Place orders and view order history.
- **Online Payments:** Integrated Razorpay payment gateway.
- **User Profile:** View and update account information.
- **Password Management:** Change account password.
- **Responsive Design:** Optimized shopping experience across different screen sizes.
- **Theme Support:** Light and dark theme.

### Admin Features
- **Dashboard:** View important store statistics and order summaries.
- **Product Management:** Create, update, delete, and manage product availability.
- **Category Management:** Manage product categories.
- **Order Management:** View orders and update order and payment statuses.
- **Inventory Management:** Monitor stock levels, low-stock products, and out-of-stock products.
- **Customer Management:** View customers and manage account status and roles.
- **Admin Settings:** Manage admin profile and application preferences.

## Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend library |
| JavaScript (ES6+) | Application logic |
| React Router DOM | Client-side routing |
| Context API | Global state management |
| Axios | REST API communication |
| HTML5 | Application structure |
| CSS3 | Styling and responsive design |
| Vite | Development server and build tool |
| Razorpay | Online payment integration |

## Project Architecture

The frontend follows a component-based architecture to maintain reusable UI components and organized application logic.

```text
src/
├── admin/
│   ├── components/
│   └── pages/
│
├── api/
│   ├── axiosInstance.js
│   ├── productApi.js
│   ├── cartApi.js
│   ├── orderApi.js
│   ├── paymentApi.js
│   └── ...
│
├── assets/
│
├── components/
│   ├── common/
│   ├── product/
│   └── ...
│
├── context/
│   ├── AuthContext.jsx
│   ├── AuthProvider.jsx
│   └── ...
│
├── pages/
│
├── App.jsx
└── main.jsx
```

## Installation and Setup

### Prerequisites

Make sure you have the following installed:

- Node.js (LTS recommended)
- npm
- Git
- clicKart Spring Boot backend

### 1. Clone the Repository

```bash
git clone <[YOUR_GITHUB_REPOSITORY_URL](https://github.com/Satyamverma2604/clicKart-frontend)>
```

### 2. Navigate to the Project Directory

```bash
cd clicKart-frontend
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Backend Connection

Make sure your Spring Boot backend is running.

The frontend Axios configuration should point to your backend API:

```text
http://localhost:8080/api
```

If you deploy the application, configure the production backend URL in your Axios configuration.

### 5. Start the Development Server

```bash
npm run dev
```

The application will be available at:

```text
http://localhost:5173
```

### 6. Build for Production

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## Backend Integration

The frontend communicates with the Spring Boot backend through RESTful APIs.

Backend technologies include:

- Java
- Spring Boot
- Spring MVC
- Spring Security
- JWT Authentication
- Spring Data JPA
- Hibernate
- MySQL

The backend handles authentication, authorization, business logic, database operations, order processing, and payment verification.

## Payment Integration

clicKart uses the Razorpay payment gateway for online payments.

The payment workflow includes:

1. Customer places an order.
2. Backend creates a Razorpay order.
3. Frontend opens the Razorpay checkout interface.
4. Customer completes the payment.
5. Payment details are sent to the backend for verification.
6. Backend verifies the payment and updates the order status.

## Deployment

The frontend is deployed on **Vercel**.

Live Application: [https://clic-kart-frontend.vercel.app/](https://clic-kart-frontend.vercel.app/)

## Future Enhancements

- AI-powered shopping assistant.
- Product recommendations.
- Advanced product filtering.
- Wishlist functionality.
- Enhanced analytics dashboard.

## Author

**Parth Verma**

Full Stack Developer | Java | Spring Boot | React.js

---

If you find this project useful, consider giving the repository a star!
