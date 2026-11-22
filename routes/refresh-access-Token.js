const express = require('express');
const router = express.Router();
const generateToken = require('../jwt');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv').config();

//refresh access token 
router.post('/', async (req,res) => {
    try {
     const refreshToken = req.cookies.refreshToken;

     //check if the refreshToken exists 
     if(!refreshToken) {
       throw new Error('Null token');
       
     }
    
  //verifying the token if it exists , this will return the users decoded payload details
  const decoded = jwt.verify(refreshToken,process.env.REFRESH_TOKEN_SECRET);

  //create new access and refresh tokens
    const tokens = generateToken(decoded);

    //send the new tokens
    res.cookie('refreshToken',tokens.refreshToken, {
        httpOnly:true,
        sameSite:'lax', // 'strict' in local development
        secure:false, //true in deployment 
        maxAge:7 * 24 * 60 * 60 * 1000,
        path: '/'
    });

    return res.status(200).json({
        success:true,
        accessToken:tokens.accessToken
    });


    } catch(error) {
        console.log(error.stack);
       return res.status(401).json({
        success:false,
        error: 'Null refresh token'
        
       })
    }
});


module.exports = router;