import mysql from 'mysql2/promise';
export async function getConnection() {
    try {
        const connection = await mysql.createConnection({
            host: 'localhost',
            //host: 'host.docker.internal',
            user: 'root',
            //password: process.env.DB_PASSWORD,
            password:'Ganapathy1127#',
            database: 'PracticeDB'
        });
        console.log('MySQL Database Connected Successfully!');
        return connection;

    }
    catch (error: any) {
        console.log('MySQL Database Connection Failed!');
        console.log('Error Details:', error.message);

        throw error;
    }
}
