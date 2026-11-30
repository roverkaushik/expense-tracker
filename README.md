# Expense Tracker API

A RESTful Expense Tracker application built with Spring Boot that helps users manage personal expenses, track spending, and organize financial records securely.

## ✨ Features

- User registration and authentication
- JWT-based security
- Expense CRUD operations
- Category-based expense management
- Secure password encryption using BCrypt
- MySQL database integration
- RESTful API design
- Exception handling and validation

## 🛠️ Technology Stack

| Component | Technology |
|-----------|------------|
| **Programming Language** | Java 17 |
| **Backend Framework** | Spring Boot 4.2.0 |
| **Build Tool** | Maven |
| **Database** | MySQL |
| **ORM** | Spring Data JPA / Hibernate |
| **Authentication** | Spring Security + JWT |
| **Password Encryption** | BCrypt |
| **API Testing** | Postman |
| **Development Environment** | VS Code |
| **Version Control** | Git & GitHub |
| **Containerization** | Docker *(Planned)* |
| **Frontend** | React *(Planned)* |

## 🔒 Security

This application implements industry-standard security practices to protect user data and ensure secure access.

- JWT (JSON Web Token) based authentication and authorization
- Spring Security integration for API protection
- BCrypt password hashing for secure password storage
- Stateless session management
- Protected endpoints with role-based access control (planned)
- Input validation and exception handling
- Secure user registration and login workflows

# 🏗️ Architecture

The Expense Tracker application follows a layered architecture to ensure clean separation of concerns, maintainability, scalability, and security. Each layer has a specific responsibility and interacts only with the adjacent layers.

## Architecture Layers

| Layer | Responsibility |
|---------|---------------|
| **Presentation Layer** | Exposes REST APIs and handles incoming HTTP requests and responses. |
| **Security Layer** | Performs authentication and authorization using JWT and Spring Security. |
| **Service Layer** | Contains business logic and application workflows. |
| **Repository Layer** | Handles database operations using Spring Data JPA. |
| **Database Layer** | Stores user and expense-related data in MySQL. |

---

## Component Responsibilities

| Component | Responsibility |
|------------|---------------|
| **AuthController** | Handles user authentication and login requests. |
| **UserController** | Manages user registration and user-related operations. |
| **ExpenseController** | Provides CRUD operations for expenses. |
| **AuthService** | Contains authentication-related business logic. |
| **UserService** | Handles user management operations. |
| **ExpenseService** | Manages expense-related business rules and operations. |
| **JwtService** | Generates, validates, and extracts information from JWT tokens. |
| **JwtAuthenticationFilter** | Intercepts requests and validates JWT tokens before processing. |
| **CustomUserDetailsService** | Loads user details required by Spring Security. |
| **SecurityConfig** | Configures authentication, authorization, and security filters. |
| **Repositories** | Performs database operations using Spring Data JPA. |
| **DTOs** | Transfers request and response data between layers. |

---

# 👤 User Registration Flow

When a new user registers, the application validates the request, encrypts the password using BCrypt, and stores the user information securely in the database.

```mermaid
flowchart TD
    A[Client]
    B[POST /api/v1/users]
    C[UserController]
    D[UserService]
    E[BCrypt PasswordEncoder]
    F[UserRepository]
    G[(MySQL Database)]
    H[User Response]

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
```

### Registration Steps

1. Client sends a registration request.
2. UserController receives the request.
3. UserService validates and processes the data.
4. Password is encrypted using BCrypt PasswordEncoder.
5. UserRepository saves the user entity.
6. User details are stored in MySQL.
7. Success response is returned to the client.

---

# 🔐 User Login Flow

During login, user credentials are verified and a JWT access token is generated for authenticated access to protected APIs.

```mermaid
flowchart TD
    A[Client]
    B[POST /api/v1/auth/login]
    C[AuthController]
    D[AuthenticationManager]
    E[CustomUserDetailsService]
    F[UserRepository]
    G[Password Verification]
    H[JwtService]
    I[JWT Access Token]

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
    H --> I
```

### Login Steps

1. Client submits email and password.
2. AuthController receives the login request.
3. AuthenticationManager verifies the credentials.
4. CustomUserDetailsService loads the user from the database.
5. Password is verified using BCrypt.
6. JwtService generates a JWT token.
7. Token is returned to the client.

### JWT Token

The generated JWT token contains:

- User email as subject
- Issue timestamp
- Expiration timestamp
- Digital signature for validation

---

# 🛡️ Protected API Request Flow

Every protected endpoint requires a valid JWT token. The token is verified before the request reaches the controller.

```mermaid
flowchart TD
    A[Client Request with Bearer Token]
    B[JwtAuthenticationFilter]
    C[Extract JWT Token]
    D[JwtService Validation]
    E[Load Authenticated User]
    F[SecurityContextHolder]
    G[Authorization Check]
    H[REST Controller]
    I[Service Layer]
    J[(Database)]

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
    H --> I
    I --> J
```

### Request Processing Steps

1. Client sends request with Bearer token.
2. JwtAuthenticationFilter intercepts the request.
3. JWT token is extracted from the Authorization header.
4. JwtService validates the token.
5. User details are loaded from the database.
6. Authentication details are stored in SecurityContextHolder.
7. Spring Security performs authorization checks.
8. Request reaches the controller.
9. Business logic is executed in the service layer.
10. Data is fetched or updated in the database.
11. Response is returned to the client.

---

# 🔒 Security Overview

The application implements modern security practices to protect user accounts and APIs.

### Security Features

- JWT-based stateless authentication
- Spring Security integration
- BCrypt password encryption
- Protected REST endpoints
- Authentication and authorization filters
- User details loaded from database
- Secure password storage
- Stateless session management

### Security Workflow

```mermaid
sequenceDiagram
    participant Client
    participant Filter as JwtAuthenticationFilter
    participant JWT as JwtService
    participant UserService as CustomUserDetailsService
    participant Controller
    participant DB as Database

    Client->>Filter: Request with JWT Token
    Filter->>JWT: Validate Token
    JWT-->>Filter: Token Valid

    Filter->>UserService: Load User Details
    UserService->>DB: Fetch User
    DB-->>UserService: User Data

    UserService-->>Filter: User Details
    Filter->>Controller: Authenticated Request

    Controller->>DB: Business Operation
    DB-->>Controller: Response
```
# 📡 API Reference

All secured endpoints require a valid JWT token in the `Authorization` header.

```http
Authorization: Bearer <JWT_TOKEN>
```

## Authentication APIs

| Method | Endpoint | Description | Authentication |
|----------|------------|-------------|----------------|
| POST | `/api/v1/users` | Register a new user | ❌ No |
| POST | `/api/v1/auth/login` | Authenticate user and generate JWT token | ❌ No |

---

## Expense APIs

| Method | Endpoint | Description | Authentication |
|----------|------------|-------------|----------------|
| POST | `/api/v1/expenses` | Create a new expense | ✅ Yes |
| GET | `/api/v1/expenses` | Retrieve all expenses for the authenticated user | ✅ Yes |
| GET | `/api/v1/expenses/{id}` | Retrieve a specific expense by ID | ✅ Yes |
| PUT | `/api/v1/expenses/{id}` | Update an existing expense | ✅ Yes |
| DELETE | `/api/v1/expenses/{id}` | Delete an expense | ✅ Yes |

---

## Planned APIs

These endpoints are currently planned for future releases.

| Method | Endpoint | Description | Status |
|----------|------------|-------------|----------|
| GET | `/api/v1/expenses/summary` | Monthly spending summary | 🚧 Planned |
| GET | `/api/v1/expenses/categories` | Expense breakdown by category | 🚧 Planned |

---

## Sample Requests

### User Registration

```http
POST /api/v1/users
Content-Type: application/json

{
  "username": "kaushik",
  "email": "kaushik@example.com",
  "password": "password123"
}
```

### User Login

```http
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "kaushik@example.com",
  "password": "password123"
}
```

### Login Response

```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9..."
}
```

---

### Create Expense

```http
POST /api/v1/expenses
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

{
  "title": "Lunch",
  "amount": 250.00,
  "category": "Food",
  "expenseDate": "2026-11-30"
}
```

---

### Get All Expenses

```http
GET /api/v1/expenses
Authorization: Bearer <JWT_TOKEN>
```

---

### Update Expense

```http
PUT /api/v1/expenses/1
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

{
  "title": "Dinner",
  "amount": 500.00,
  "category": "Food"
}
```

---

### Delete Expense

```http
DELETE /api/v1/expenses/1
Authorization: Bearer <JWT_TOKEN>
```

## 🚀 Future Enhancements

Planned features and improvements for upcoming releases:

- ✅ React-based frontend application
- ✅ Docker containerization and deployment support
- ✅ Expense categorization and tagging
- ✅ Monthly budget management
- ✅ Expense analytics and reporting dashboard
- ✅ Search and filter expenses
- ✅ Export expenses to Excel/PDF
- ✅ Email notifications and reminders
- ✅ Role-based access control (RBAC)
- ✅ CI/CD pipeline with GitHub Actions
- ✅ Cloud deployment (AWS)
- ✅ Swagger/OpenAPI documentation

## 🚀 Getting Started

### Prerequisites
- Java 17+
- Maven 3.9+
- MySQL 8+
- Git

### Installation

```bash
git clone https://github.com/your-username/expense-tracker.git
cd expense-tracker

mvn clean install

mvn spring-boot:run
```

### 👨‍💻 Author

**Kaushik N**

Software Engineer with a passion for backend development, Spring Boot, and building scalable applications.

- GitHub: https://github.com/roverkaushik
- LinkedIn: https://www.linkedin.com/in/kaushik-n-b9b436104/

Feel free to connect, provide feedback, or contribute to this project.
