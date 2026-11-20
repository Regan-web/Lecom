const jwt = require('jsonwebtoken');
const dotenv = require('dotenv').config();

const generateToken = ({id,role}) => {
    const user= {id,role} ;

    const accessToken = jwt.sign(user, process.env.ACCESS_TOKEN_SECRET, {expiresIn : '20s'});
    const refreshToken = jwt.sign(user,process.env.REFRESH_TOKEN_SECRET,{expiresIn: '10days'});
    //node -e "console.log(require('crypto').randomBytes(64).toString('hex'))" to generate the access token secret keys

    return {accessToken,refreshToken};
}

module.exports = generateToken;