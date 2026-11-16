const express = require('express');
const route = express.Router();
const pool = require('../database/db');
const bcrypt = require('bcrypt');

//signing in a new user 
route.post('/lecom/register', async(req,res) => {
    const {name,email,password,password2} = req.body;

    if(!email || !name || !password || !password2) {
        res.status(403).json({message: 'All fields must be filled!'});
    }


    if(password !== password2) {
        res.status(500).json({message:`Error, passwords do not match`});
    }
    
    if(password < 6 || password2 < 6 ) {
        res.status(500).json({message:'Password should not be less than 6 characters'});

    }
    

     const result = await pool.query('SELECT * FROM users WHERE email=$1',[email]);
    if(result) {
        res.status(500).json({message : `Error this email has already been signed-up`});
    }

    //after all conditions have been met now we can sign in the user 
    const hashedPassword = await bcrypt.hash(password,10);
    console.log(hashedPassword);
    
    const newUser = await pool.query('INSERT INTO users(name,email,password) VALUES($1, $2, $3) RETURNING *', [name,email,hashedPassword]);
    console.log(newUser);

    res.redirect('/lecom/login');



});
