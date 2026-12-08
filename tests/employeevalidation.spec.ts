import { test, expect } from '@playwright/test';

const { getConnection } = require('../dbConnection');

test('Verify employee data from UI, API and MySQL', async ({ page }) => {

    // Generate a unique employee ID for every test run
    const empId = Math.floor(100000 + Math.random() * 900000);
    //const empId = 661291;

    const employeeName = 'John Smith';
    const employeeSalary = 45000;

    const department = 'Testing';


    // STEP 1: Open employee registration UI
    await page.goto('http://localhost:3000');

    // STEP 2: Enter employee details
    await page.locator('#empId').fill(String(empId));
    await page.locator('#empName').fill(employeeName);
    await page.locator('#salary').fill(String(employeeSalary));
    await page.locator('#department').fill(department);

    // STEP 3: Capture the API response when UI submits the form
    const apiResponsePromise = page.waitForResponse(response =>
        response.url().includes('/api/employees') &&
        response.request().method() === 'POST'
    );

    await page.getByRole('button', {
        name: 'Create Employee'
    }).click();

    const apiResponse = await apiResponsePromise;

    // STEP 4: Validate API response
    expect(apiResponse.status()).toBe(201);

    const responseBody = await apiResponse.json();

    console.log('API Response:', responseBody);

    expect(responseBody.empId).toBe(empId);
    expect(responseBody.empName).toBe(employeeName);
    expect(Number(responseBody.salary)).toBe(employeeSalary);

    // STEP 5: Validate UI success message
    await expect(page.locator('#result'))
        .toHaveText('Employee created successfully');

    // STEP 6: Connect to MySQL database
    const connection = await getConnection();

    try {

        // STEP 7: Retrieve employee from database
        const [rows] = await connection.execute(
            'SELECT * FROM Employee WHERE emp_id = ?',
            [empId]
        );

        console.log('Database Result:', rows);

        // STEP 8: Validate database record
        expect(rows.length).toBe(1);

        expect(rows[0].emp_id).toBe(empId);

        expect(rows[0].emp_name).toBe(employeeName);

        expect(Number(rows[0].salary)).toBe(employeeSalary);

        expect(rows[0].department).toBe(department);

        console.log('UI, API and Database values matched!');

    } finally {
        // Close database connection
        await connection.end();
    }
});
