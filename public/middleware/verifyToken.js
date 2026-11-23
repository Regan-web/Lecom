const jwt = require('jsonwebtoken');
const dotenv = require('dotenv').config();

const verfiyToken = (req,res,next) => {

    try{

    const authHeader = req.headers.authorization;

//checking whether the header is missing
    if(!authHeader) {
        return res.status(401).json({
            success:false,
            message:'Authorization header missing'
        });
    }

    //checking the format of the header
    if(!authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            success:false,
            message: 'Invalid authorization header format'
        });
    
    }

    //extracting the access token from the authorization header
    const accessToken = authHeader.split(' ')[1];

    //check whether the access token exists
    if(!accessToken){
        return res.status(401).json({
            success:false,
            message:'Access token is missing'
        });
    }

    //verify the access token
    const decoded = jwt.verify(accessToken,process.env.ACCESS_TOKEN_SECRET);


    //attaching the authenticated users info into the site
    req.user = decoded;
    next();


}catch(error) {
    console.log(error)
    //delete any refresh token if any exists , for if the verification of the access token failed
    //then the any refresh token that exists is invalid and the user has to log in again
        res.clearCookie('refreshToken',{
        httpOnly:true,
        sameSite:'lax', // 'strict' in local development
        secure:false, //true in deployment 
        path: '/'
        })
    }
    return res.status(401).json({
        success:false,
        message:'Unexpected error occured'
    });
};

module.exports = verfiyToken;