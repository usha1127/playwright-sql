const express = require('express');
const mysql = require('mysql2/promise');
require('dotenv').config();

const app = express();

app.use(express.json());
app.use(express.static('backend/public'));

// MySQL connection pool
const pool = mysql.createPool({
host: 'localhost',
port: 3306,
user: 'root',
password: process.env.DB_PASSWORD,
database: 'practicedb',
allowPublicKeyRetrieval: true
});
// POST API - Create Employee
app.post('/api/employees', async (req, res) => {
try {
const { empId, empName, salary, department } = req.body;

if (!empId || !empName || salary == null || !department) {
return res.status(400).json({
message: 'All employee details are required'
});
}

// Insert into your actual Employee table columns
const sql = `
INSERT INTO Employee
(emp_id, emp_name, salary, department)
VALUES (?, ?, ?, ?)
`;

await pool.execute(sql, [
empId,
empName,
salary,
department
]);

res.status(201).json({
message: 'Employee created successfully',
empId,
empName,
salary,
department
});

} catch (error) {
console.error('Database Error:', error);

if (error.code === 'ER_DUP_ENTRY') {
return res.status(409).json({
message: 'Employee ID already exists'
});
}

res.status(500).json({
message: 'Internal server error'
});
}
});

app.listen(3000, () => {
console.log('Employee application running at http://localhost:3000');
});