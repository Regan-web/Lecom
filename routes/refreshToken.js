const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const generateToken = require('../jwt');

//refreshing access token and refresh token after access token expires

router.post('/', (req,res) => {
    try{
//receiving the refresh token 
const refreshToken = req.cookies.refreshToken;

//checking whether the token exists
if(!refreshToken){
    return res.status(401).json({
        success:false,
        message:'Null token'
    });
}

//verifying the refreshToken 
const decoded = jwt.verify(refreshToken,process.env.REFRESH_TOKEN_SECRET); 

//create new tokens 
const tokens = generateToken(decoded);

//sending the refresh token to the browser via a cookie
res.cookie('refreshToken',tokens.refreshToken, {
        httpOnly:true,
        sameSite:'lax', // 'strict' in local development
        secure:false, //true in deployment 
        path: '/'
    });


//sending the access token to the front end 
return res.status(200).json({
    success:true,
    accessToken: tokens.accessToken
});


    } catch(error) {
//handling the error that occurs when verifying the refresh token fails
console.log(error);

//clear the existing cookie
res.clearCookie('refreshToken',{
        httpOnly:true,
        sameSite:'lax', // 'strict' in local development
        secure:false, //true in deployment 
        maxAge:7 * 24 * 60 * 60 * 1000,
        path: '/'
    });

return res.status(401).json({
    success:false,
    message:'Invalid or expired token'
})
    }
});

module.exports = router;