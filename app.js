const dotenv = require('dotenv');
dotenv.config({
    path: require('path').resolve(__dirname, '.env')
});
const express = require('express');
const app = express();
const signUpRouter = require('./routes/sign-up.js');
const loginRouter = require('./routes/auth.js');
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.set("view engine","ejs");
const {complaints} = require('./data');
const pool = require('./database/db.js');
const cookieParser= require('cookie-parser');
app.use(cookieParser());
const refreshAccessToken = require('./routes/refresh-access-Token');
const verifyToken = require('./public/middleware/verifyToken.js')
const refreshToken = require('./routes/refreshToken.js');

app.get('/',(req,res) => {
   res.render('login');
});

//To load the register page when the user clicks the sign-up link in the login page
app.get('/lecom/register', (req,res) => {
    res.render('register');
});


app.use('/lecom/register',signUpRouter);
app.use('/lecom/login',loginRouter);
app.use('/lecom/refreshAccessToken',refreshAccessToken);//to create a new access token after the user logs in
app.use('/lecom/refreshToken',refreshToken);


//To load the login page when the user clicks the login link in the sign-up page
app.get('/lecom/login', (req,res) => {
    res.render('login');
}); 

app.use(express.static('./public'));






//READING COMPLAINTS FROM THE DATABASE 
//1 READING AIRTIME COMPLAINTS FROM THE DATABASE
app.get('/complaints/airtimecomplaints', async (req,res) => {
  try {
    const result = await pool.query('SELECT * FROM airtime_complaints');
    res.status(200).json(result.rows);
    //result is the object containing the array with all the rows from the table
    //rows is an array containing all the rows from the table , each is stored in an object
  } catch (error) {

    res.status(500).send({error : 'Something went wrong , we are working on it'});
    console.log(error,error.message);

  }
});

//2READING NETWORK COMPLAINTS FROM THE DATABASE
app.get('/complaints/networkcomplaints', async(req,res) => {
    try {
      const result = await pool.query('SELECT * FROM network_complaints');
      res.status(200).json(result.rows);
      //result is the object containing the array with all the rows from the table
    //rows is an array containing all the rows from the table , each is stored in an object
    } catch(error) {
     res.status(500).send({error : 'Something went wrong,we are working on it'});
     console.log(error,error.message);
    }
});

//DELETING AIRTIME COMPLAINTS AT THE DATABASE 
app.delete('/airtimecomplaints/delete/:complaintId',verifyToken, async(req,res) => {

   const id = req.params.complaintId;

    try{
     
   const result = await pool.query('DELETE FROM airtime_complaints WHERE id=$1 RETURNING *',[id]);

    if(result.rows.length === 0) {
    res.status(401).json({message: `complaint ${id} does not exist`});
   }
  res.status(200).json({message: `complaint with id ${result.rows[0].id} has been successfully deleted`});
    } catch(error) {
       console.log(`Delete of complaint ${id} failed due to ${error.message}`);
    }
});


//DELETING NETWORK COMPLAINTS
app.delete('/networkcomplaints/delete/:complaintId',verifyToken, async(req,res) => {
   const id = req.params.complaintId;

    try{
     
   const result = await pool.query('DELETE FROM network_complaints WHERE id=$1 RETURNING *',[id]);
   if(result.rows.length === 0) {
    res.status(401).json({message: `complaint ${id} does not exist`});
   }
  res.status(200).json({message: `complaint with id ${result.rows[0].id} has been successfully deleted`});
    } catch(error) {
       console.log(`Delete of complaint ${id} failed due to ${error.message}`);
    }
});


/*UPDATING COMPLAINTS AT THE FRONT END WHEN ADMIN'S DASHBOARD LOADS

//FOR TOTAL RECEIVED COMPLAINTS
app.get('/lecom/complaints/received',(req,res) => {
    res.status(200).json({
        total: complaints.length
    })
})

//FOR TOTAL PENDING COMPLAINTS
app.get('/lecom/complaints/pending',(req,res) => {
    const pendingComplaints = complaints.filter((complaint) => {
       return complaint.status === 'Pending' 
    });
    res.status(200).json({
        total: pendingComplaints.length
    })
} )

//FOR TOTAL SOLVED COMPLAINTS
app.get('/lecom/complaints/solved',(req,res) => {
    const solvedComplaints = complaints.filter((complaint) => {
       return complaint.status === 'Solved'
    });

    res.status(200).json({
        total: solvedComplaints.length
    })
})

//UPDATING THE LIST OF COMPLAINTS
app.get('/lecoms/complaints/list',(req,res) => {
    res.status(200).json(complaints);
});
*/
//receiving the post request from Africa's talking to post it
app.post('/ussd', (req,res) => {
    const {text} = req.body;
    let response = '';

    if (text === '') {
     response += `
    CON Welcome to Lecom
    1.Data/Airtime problem
    2.Network problem
    3.Check complaint progress`

    res.status(200).send(response);
    } 
    //for data/airtime problem 
    else if(text === '1') {
        response += `
        CON What went wrong
        1.Bought airtime not received
        2.Bought data bundle not received
        3.Charged twice
        4.Other`

        res.status(200).send(response);

    }  
    //response for bought airtime not received
    else if(text ==='1*1') {
        response += `
        CON Enter details:
        e.g KSH 100,transaction code XY234 `

        res.status(200).send(response);
    }
    //response for entering details
    else if(text.startsWith('1*1*')) {
        const details = text.split('*').slice(2).join('*');
        const complaint = {
            category:'Airtime', 
            phone:req.body.phoneNumber,
            type:'Airtime not received',
            details: details,
        } 

      

        //push the details into the Airtime_complaints table in the database
pool.query('INSERT INTO airtime_complaints (category,phone,type,details) VALUES ($1 , $2 , $3, $4)', [
    complaint.category,
    complaint.phone,
    complaint.type,
    complaint.details
]);

    
        response += `
        END Your complaint #${complaint.id} has been received.An SMS update will be sent to you shortly `;

        res.status(200).send(response);
    }
    //response for bought data bundle not received
    else if(text === '1*2') {
        response += `
        CON Enter details 
        e.g 1GB , Ksh 20, valid 1 hour, transaction code XTYL23`;

        res.status(200).send(response);

    } 
    //details for data bundle complaint
    else if(text.startsWith('1*2*')) {
        const details = text.split('*').slice(2).join('*');
        const complaint = {
            category:'Airtime', 
            phone:req.body.phoneNumber,
            type:'Data bundle not received',
            details: details,
            
        };
        
         //push the details into the Airtime_complaints table in the database
    pool.query('INSERT INTO airtime_complaints (category,phone,type,details) VALUES ($1 , $2 , $3, $4)', [
    complaint.category,
    complaint.phone,
    complaint.type,
    complaint.details
]);

           response += `
        END Your complaint #${complaint.id} has been received.An SMS update will be sent to you shortly `;

        res.status(200).send(response);
    }

    //Response for charged twice
    else if(text === '1*3') {
        response += `
        CON Enter details
        e.g Ksh 50 charged twice, transaction code XRTYE22
        `
        res.status(200).send(response); 
    } 
    //Details for charged twice
    else if (text.startsWith('1*3*')) {
        const details = text.split('*').slice(2).join('*');
        const complaint = {
            category:'Airtime', 
            phone:req.body.phoneNumber,
            type:'Charged twice',
            details: details,
        
        };
        
     //push the details into the Airtime_complaints table in the database
    pool.query('INSERT INTO airtime_complaints (category,phone,type,details) VALUES ($1 , $2 , $3, $4)', [
    complaint.category,
    complaint.phone,
    complaint.type,
    complaint.details
]);

           response += `
        END Your complaint #${complaint.id} has been received.An SMS update will be sent to you shortly `;

        res.status(200).send(response);
    } 
    //Response for other 
    else if (text === '1*4') {
        response += `
        Please describe your problem
        `
        res.status(200).send(response);
    } 
    //details for others
    else if (text.startsWith('1*4*')) {
        const details = text.split('*').slice(2).join('*');
        const complaint = {
            category:'Airtime', 
            phone:req.body.phoneNumber,
            type:'Other',
            details: details,
         
        };
        
    //push the details into the Airtime_complaints table in the database
    pool.query('INSERT INTO airtime_complaints (category,phone,type,details) VALUES ($1 , $2 , $3 , $4)', [
     complaint.category,   
    complaint.phone,
    complaint.type,
    complaint.details
]);

           response += `
        END Your complaint #${complaint.id} has been received.An SMS update will be sent to you shortly `;

        res.status(200).send(response);
    }

    else if(text === '2') {
        response += `
        CON What are you experiencing?
        1.No network signal
        2.Mobile Data not working
        3.Slow internet
        4.Calls failing
        5.SMS not sending 
        6.Other
        `

        res.status(200).send(response);

    } 
    //1.No network signal 
    else if(text === '2*1') {
        response += `
        CON Please enter your location and describe the problem
        e.g Kisauni, no network signal for 30 minutes`

        res.status(200).send(response);
    }
    //details for no network signal
    else if (text.startsWith('2*1*')) {
        const details = text.split('*').slice(2).join('*');
        const complaint = {
            category: 'Network',
            phone:req.body.phoneNumber,
            type:'No network signal',
            details: details,
           
        };
        
//push the details into the Airtime_complaints table in the database
    pool.query('INSERT INTO network_complaints (category,phone,type,details) VALUES ($1 , $2 , $3, $4)', [
    complaint.category,    
    complaint.phone,
    complaint.type,
    complaint.details
]);

           response += `
        END Your complaint #${complaint.id} has been received.An SMS update will be sent to you shortly `;

        res.status(200).send(response);
    }
    //2.2 For Mobile Data not working 
    else if(text === '2*2') {
        response += `
         CON Please enter your location and describe the problem
         e.g Kisauni, mobile data not working
        `
        res.status(200).send(response);
    } 
    //response for mobile data not working 
    else if (text.startsWith('2*2*')) {
           const details = text.split('*').slice(2).join('*');
        const complaint = {
            category: 'Network',
            phone:req.body.phoneNumber,
            type:'Mobile data not working',
            details: details,
            
        };
        
//push the details into the Airtime_complaints table in the database
    pool.query('INSERT INTO network_complaints (category,phone,type,details) VALUES ($1 , $2 , $3, $4)', [
    complaint.category,
    complaint.phone,
    complaint.type,
    complaint.details
]);

           response += `
        END Your complaint #${complaint.id} has been received.An SMS update will be sent to you shortly`;

        res.status(200).send(response);
    }  
    //2.3 FOR SLOW INTERNET
    else if (text === '2*3') {
        response += `
         CON Please enter your location and describe the problem
         e.g Kisauni, slow internet since 8pm`
        res.status(200).send(response);
    } 
    //DETAILS FOR SLOW  INTERNET
    else if (text.startsWith('2*3*')) {
         const details = text.split('*').slice(2).join('*');
        const complaint = {
            category: 'Network',
            phone:req.body.phoneNumber,
            type:'Slow intenet',
            details: details,
           
        };
        
        //push the details into the Airtime_complaints table in the database
    pool.query('INSERT INTO network_complaints (category,phone,type,details) VALUES ($1 , $2 , $3, $4)', [
    complaint.category,
    complaint.phone,
    complaint.type,
    complaint.details
]);

           response += `
        END Your complaint #${complaint.id} has been received.An SMS update will be sent to you shortly`;

        res.status(200).send(response);
    } 
    //2.4 FOR CALLS FAILING 
    else if (text === '2*4') {
         response += `
         CON Please enter details
         e.g Kisauni, calls failing to and from all numbers since 8pm`
        res.status(200).send(response);
    } 
    //2.4.1 RESPONSE FOR CALLS FAILING
    else if (text.startsWith('2*4*')) {
         const details = text.split('*').slice(2).join('*');
        const complaint = {
            category: 'Network',
            phone:req.body.phoneNumber,
            type:'Calls Failing',
            details: details,
        
        };
        
//push the details into the Airtime_complaints table in the database
    pool.query('INSERT INTO network_complaints (category,phone,type,details) VALUES ($1 , $2 , $3 , $4)', [
    complaint.category,
    complaint.phone,
    complaint.type,
    complaint.details
]);

           response += `
        END Your complaint #${complaint.id} has been received.An SMS update will be sent to you shortly`;

        res.status(200).send(response);
    } 
    //2.5 SMS FAILING 
    else if (text === '2*5') {
        response += `
         CON Please enter details
         e.g Kisauni, cannot send or receive SMS `
        
         res.status(200).send(response);
    } 
    //2.5.1 RESPONSE FOR SMS FAILING 
    else if(text.startsWith('2*5*')) {
         const details = text.split('*').slice(2).join('*');
        const complaint = {
            category: 'Network',
            phone:req.body.phoneNumber,
            type:'SMS Failing',
            details: details,
          
        };
        
//push the details into the Airtime_complaints table in the database
    pool.query('INSERT INTO network_complaints (category,phone,type,details) VALUES ($1 , $2 , $3 ,$4)' [
     complaint.category,   
    complaint.phone,
    complaint.type,
    complaint.details
]);

           response += `
        END Your complaint #${complaint.id} has been received.An SMS update will be sent to you shortly`;

        res.status(200).send(response);
    } 
    //2.6 OTHERS 
     else if (text === '2*6') {
        response += `
        Please describe your problem
        `
        res.status(200).send(response);
    } 
    //2.6.1 DETAILS FOR OTHERS
    else if (text.startsWith('2*6*')) {
        const details = text.split('*').slice(2).join('*');
        const complaint = {
            category: 'Network',
            phone:req.body.phoneNumber,
            type:'Other',
            details: details,
           
        };
        
//push the details into the Airtime_complaints table in the database
    pool.query('INSERT INTO network_complaints (category,phone, type,details) VALUES ($1 , $2 , $3, $4)',[
    complaint.category,
    complaint.phone,
    complaint.type,
    complaint.details
]);

           response += `
        END Your complaint #${complaint.id} has been received.An SMS update will be sent to you shortly `;

        res.status(200).send(response);
    }

    //3 CHECK COMPLAINT PROGRESS
    else if(text === '3') {
        response += `
        CON Check complaint
        1.Check latest complaint
        2.View all complaints
        3.Contact customer support
        `

        res.status(200).send(response);
       
    } //3.1 CHECK LATEST COMPLAINT 
    else if(text === '3*1') {
        
        const customerComplaints = complaints.filter((complaint) => {
            return complaint.phoneNumber === req.body.phoneNumber;
        });   
        

        const latestComplaint = customerComplaints[customerComplaints.length -1]; 

        response += `
        END Complaint: #${latestComplaint.id}
        Type: ${latestComplaint.type}
        Status: ${latestComplaint.status}`

        res.status(200).send(response);
    }  
    //3.2 VIEW ALL COMPLAINTS 
    else if (text === '3*2') {
    const customerComplaints = complaints.filter((complaint) => {
        return complaint.phone === req.body.phoneNumber;
    });

    customerComplaints.forEach((complaint) => {
        response += complaint.id + '\n';
        response += complaint.type + '\n';
        response += complaint.status + '\n';
    });

    response = 'END ' + response;
    res.status(200).send(response);
} //3.3 CONTACT CUSTOMER SUPPORT
    else if (text === '3*3') {
        response += `
        END Please contact customer care using 100`

        response.status(200).send(response);
    } else  {
          response += `
          CON Error please select a valid option`
        res.status(400).send(response)
    
    }
     
    
    console.log('request received');
});

//logging out a user 
app.post('/lecom/logout' , async (req,res) => {

  //deleting the refreshToken
  //the accessToken will be deleted by the front-end
  res.clearCookie('refreshToken', {
    httpOnly:true,
    sameSite:'lax', // 'strict' in local development
    secure:false, //true in deployment 
    path: '/'

  });

  console.log('logout successful');

  return res.status(200).json({
    success: true,
  });
});

app.listen(5000,(req,res) => {
    console.log('Server is live on port 5000....');
});