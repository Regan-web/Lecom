const express = require('express');
const router = express.Router();
const pool = require('../database/db');
const bcrypt = require('bcrypt');
const generateToken = require('../jwt');


//route to login a user 
router.post('/', async(req,res) => {

    try{

  const {email,password} = req.body;

  const validEmail = email.trim().toLowerCase();

//pattern a valid email should have
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

//checking whtether the email is valid
  if(!emailRegex.test(validEmail)){
    return res.status(401).send({
        success:false,
        message:'Invalid email or password'
    });
  }


  const result = await pool.query('SELECT * FROM users WHERE email=$1', [validEmail]);

  //to check whether the email(user) exists in the database
  if(result.rows.length === 0) {
    return res.status(401).json({
        success:false,
        message:'Error ,email does not exist'
    })};


//if email already exists , form validatin passed
const hashedPassword = result.rows[0].password;
const isMatch = await bcrypt.compare(password,hashedPassword);

//checking if the password is correct 
if(!isMatch){
  return res.status(401).json({
    success:false,
    message:'Invalid email or password'
  });
}

//create a jwt
const id = result.rows[0].id;
const role = result.rows[0].role;

const user = {
  id,
  role
}

const token = generateToken(user);
const {accessToken,refreshToken} = token;



//sending the refreshToken to the browser
res.cookie('refreshToken',refreshToken,{
  httpOnly:true,
  sameSite:'lax', // 'strict' in deployment
  secure:false, //true in deployment 
  maxAge:7 * 24 * 60 * 60 * 1000,
  path: '/'
});

//sending the accessToken to the frontend
res.status(200).json({
  success:true,
  accessToken
});


} catch (error) {
    console.log(error.message);
    return res.status(400).json({
        success:false,
        message:'Unexpected error occured'
    });
}
});

module.exports = router;