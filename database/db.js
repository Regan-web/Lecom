const dotenv = require('dotenv');
dotenv.config({path : '../.env'}); 
const {Pool} = require('pg');

console.log(typeof process.env.DB_PASSWORD);

const pool = new Pool({
user:'postgres',
host:'localhost',
database: 'lecom',
password: process.env.DB_PASSWORD,
port: 5432
});

module.exports = pool;
