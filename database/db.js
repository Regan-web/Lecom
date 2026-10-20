const dotenv = require('dotenv');
dotenv.config({path : '../.env'}); 
const {Pool} = require('pg');

console.log('Password loaded:', Boolean(process.env.DB_PASSWORD));
console.log('Environment file:', require('path').resolve(__dirname, '..', '.env'));

const pool = new Pool({
user:'postgres',
host:'localhost',
database: 'lecom',
password: process.env.DB_PASSWORD,
port: 5432
});

module.exports = pool;
