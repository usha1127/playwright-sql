// import { RowDataPacket } from 'mysql2';
// import { getConnection } from '../dbConnection';
// import { test, expect } from '@playwright/test';
// import { Connection } from 'mysql2/promise';

// let connection: Connection;
// test.beforeEach(async() => {
//   connection = await getConnection();
// });
// test.afterEach(async() => {
//   await connection.end();
// });

// test('Validate employee in MySQL', async () => {
//   const [rows] = await connection.execute<RowDataPacket[]>(
//       'SELECT * FROM Employee'

//     );
//     expect(rows.length).toBe(7);
//     expect(rows[2].emp_name).toBe('Priya');
// });
// test('Validate employee name in MySQL', async () => {
//   const [rows] = await connection.execute<RowDataPacket[]>(
//       'SELECT * FROM Employee WHERE emp_name = ?', ['John']

//     );
//     expect(rows.length).toBe(2);
//     expect(rows[0].emp_id).toBe(1);
//     expect(rows[1].emp_id).toBe(10);
// });