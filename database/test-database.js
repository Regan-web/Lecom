const pool = require('./db.js');

pool.query('SELECT * FROM network_complaints').then((result) => {
    console.log(result.rows);
}).catch((err) => {
    console.log(err.message);
}).finally(() => {
    pool.end();
});