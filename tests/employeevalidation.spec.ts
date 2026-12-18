import { test, expect } from '@playwright/test';

const { getConnection } = require('../dbConnection');

test.only('Verify employee data from UI, API and MySQL', async ({ page }) => {

    // Generate a unique employee ID for every test run
    const empId = Math.floor(100000 + Math.random() * 900000);

    const employeeName = 'John Smith';
    const employeeSalary = 45000;

    const department = 'Testing';


    // STEP 1: Open employee registration UI
    //await page.goto('http://localhost:3000');
    await page.goto('http://host.docker.internal:3000/');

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
test('Verify duplicate employee entry returns 409 from UI, API and MySQL', async ({ page }) => {

    // Provide duplicate employee ID in the input
    const empId = 661291;

    const employeeName = 'John Smith';
    const employeeSalary = 45000;

    const department = 'Testing';


    // STEP 1: Open employee registration UI
    //await page.goto('http://localhost:3000');
    await page.goto('http://host.docker.internal:3000/');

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

    // STEP 4: Validate API response - has the error message
    expect(apiResponse.status()).toBe(409);

    const responseBody = await apiResponse.json();

    console.log('API Response for duplicate employee:', responseBody);

    await expect(responseBody.message).toBe('Employee ID already exists');

    // STEP 5: Validate UI Error message
    await expect(page.locator('#result'))
        .toHaveText('Employee already exists');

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
// Missing fields validation is purely an API test as it cannot be mimiced in the UI
test('POST employee with a missing field returns 400', async ({ request }) => {

    // Randomnly generate a new employee ID in the input
    const empId = Math.floor(100000 + Math.random() * 900000);
    const employeeName = 'John Smith';
    const employeeSalary = 45000;
    // const response = await request.post('http://localhost:3000/api/employees', {
    //     data: {
    //         empId: empId,
    //         empName: employeeName,
    //         salary: employeeSalary
    //         // department left out on purpose — that is what triggers 400
    //     }
    // });
    const response = await request.post('http://host.docker.internal:3000/api/employees', {
        data: {
            empId: empId,
            empName: employeeName,
            salary: employeeSalary
            // department left out on purpose — that is what triggers 400
        }
    });

    expect(response.status()).toBe(400);

    const body = await response.json();

    console.log('API Response for missing employee details:', body);
    expect(body.message).toBe('All employee details are required');

    // and nothing should have been saved
    const connection = await getConnection();
    try {
        const [rows] = await connection.execute(
            'SELECT * FROM Employee WHERE emp_id = ?',
            [empId]
        );
        expect(rows.length).toBe(0);
    } finally {
        await connection.end();
    }
});
// 500 error check is also a pure API test
test('Verify long employee name returns 500 from UI, API and MySQL', async ({ page }) => {

    // Generate a unique employee ID for every test run
    const empId = Math.floor(100000 + Math.random() * 900000);

    const employeeName = 'A'.repeat(60); //emp_name column is varchar(50)
    const employeeSalary = 45000;

    const department = 'Testing';


    // STEP 1: Open employee registration UI
    //await page.goto('http://localhost:3000');
    await page.goto('http://host.docker.internal:3000/');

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
    expect(apiResponse.status()).toBe(500);

    const responseBody = await apiResponse.json();

    console.log('API Response:', responseBody);

    expect(responseBody.message).toBe('Internal server error');
    
    // STEP 5: Validate UI success message
    await expect(page.locator('#result'))
        .toHaveText('Internal server error');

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
        expect(rows.length).toBe(0);
        
    } finally {
        // Close database connection
        await connection.end();
    }
});
