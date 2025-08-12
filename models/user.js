import db from '../config/db.js';

export async function findUserByEmail(email) {
    return new Promise((resolve, reject) => {
        const query = 'SELECT * FROM users WHERE email = ?';
        db.query(query, [email], (error, results) => {
            if (error) {
                reject(error);
            } else {
                resolve(results[0]); // Return first user found
            }
        });
    });
}

export async function createUser(user) {
    return new Promise((resolve, reject) => {
        const query = 'INSERT INTO users (name, email, password) VALUES (?, ?, ?)';
        db.query(query, [user.name, user.email, user.password], (error, results) => {
            if (error) {
                reject(error);
            } else {
                resolve(results.insertId);
            }
        });
    });
}

export async function getUserProjects(userId) {
    return new Promise((resolve, reject) => {
        const query = 'SELECT * FROM projects WHERE user_id = ?';
        db.query(query, [userId], (error, results) => {
            if (error) {
                reject(error);
            }
            resolve(results); 
        })
    })
}