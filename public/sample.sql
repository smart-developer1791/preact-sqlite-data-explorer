CREATE TABLE employees (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    department TEXT NOT NULL,
    salary INTEGER NOT NULL,
    hire_date DATE
);

INSERT INTO employees (name, role, department, salary, hire_date) VALUES 
('Alice Johnson', 'Senior Engineer', 'Engineering', 120000, '2022-03-15'),
('Bob Smith', 'Product Manager', 'Product', 110000, '2023-01-10'),
('Charlie Davis', 'UX Designer', 'Design', 95000, '2023-06-22'),
('Diana Evans', 'Data Scientist', 'Engineering', 115000, '2021-11-05'),
('Evan Wright', 'Marketing Lead', 'Marketing', 105000, '2024-02-01'),
('Fiona Clarke', 'Software Engineer', 'Engineering', 90000, '2024-05-18'),
('George Miller', 'VP of Product', 'Product', 150000, '2020-08-30');

CREATE TABLE departments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    location TEXT NOT NULL,
    budget INTEGER
);

INSERT INTO departments (name, location, budget) VALUES 
('Engineering', 'Building A', 5000000),
('Product', 'Building B', 2000000),
('Design', 'Building C', 1000000),
('Marketing', 'Building D', 1500000);

-- A sample view to demonstrate joins
CREATE VIEW employee_details AS
SELECT e.name, e.role, d.name AS dept_name, d.location
FROM employees e
JOIN departments d ON e.department = d.name;
