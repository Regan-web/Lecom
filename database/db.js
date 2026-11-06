const dotenv = require('dotenv');
dotenv.config({path : '../.env'}); 
const {Pool} = require('pg');

console.log('Password loaded:', Boolean(process.env.DB_PASSWORD));
console.log('Environment file:', require('path').resolve(__dirname, '..', '.env'));

let pool;

if(process.env.NODE_ENV === 'production') {
    pool = new Pool({
        connectionString:process.env.RENDER_DATABASE_URL
    });
} else{
pool = new Pool({
user:'postgres',
host:'localhost',
database: 'lecom',
password: process.env.DB_PASSWORD,
port: 5432
});
}
 

module.exports = pool;
