const receivedCount = document.getElementById('received-count');
const pendingCount = document.getElementById('pending-count');
const solvedCount = document.getElementById('solved-count');
const airtimeList = document.getElementById('airtime-list');
const networkList = document.getElementById('network-list');
const logoutLink = document.querySelector('.nav-link');


let receivedComplaints = [];
let pendingComplaints = [];
let solvedComplaints = [];

//to obtain a new refresh token after the user logs in
let accessToken = null;

const refreshAccessToken = async () => {
    try{
    const response = await fetch('/lecom/refreshAccessToken', {
       method: 'POST',
       credentials: 'include'
    });

   
    const data = await response.json();

    if(!data.success ){
     window.location.href = '/';
        throw new Error(`Null token`);//sending the error message to catch
    }
    accessToken = data.accessToken;

    return accessToken;
} catch (error) {
    throw error;
}
}

refreshAccessToken();

//function to refresh the access token as the user sends the request 
async function refreshToken() {
        
        let tokenExpired = false;

        //when the token is not null but has expired
        if(accessToken) {

        const currentTime = Math.floor(Date.now() / 1000);
        const payload = JSON.parse(atob(accessToken.split('.')[1]));


        if( currentTime >= payload.exp ) {
            tokenExpired = true;
        }
    }
        
        //code to send for a new access token when the old one  so we can use it to delete a complaint
        //the code only runs if the access token is null or has expired
        if(!accessToken || tokenExpired) {
            const response = await fetch('/lecom/refreshToken',{
                method:'POST',
                credentials:'include'
            });

            const data = await response.json();

            if(!data.success){
           window.location.href = '/';//redirects the user to login again if obtaining a new access token failed to succeed
           return;
            } 

            accessToken = data.accessToken; // storing a new access token after the old one expires
        }

        return accessToken;
    }


const updateAirtimeComplaints = async () => {
    try{
    const response = await fetch('/complaints/airtimecomplaints', {
        method: 'GET',
        headers: {
            authorization: `Bearer ${accessToken}`
        }
    });
    const complaints = await response.json();

     //CHECKING NO. OF RECEIVED COMPLAINS WHEN THE PAGE LOADS
    receivedComplaints.push(...complaints)
    receivedCount.innerHTML = receivedComplaints.length;

    //CHECKING NO OF PENDING COMPLAINTS WHEN THE PAGE LOADS
    pendingComplaints.push(...complaints);
    pendingCount.innerHTML = pendingComplaints.length;


    //CHECK NO OF SOLVED ISSUES WHEN PAGE LOADS
     solvedCount.innerHTML = solvedComplaints.length;
    complaints.forEach((complaint) => {
       
         const listHTML=  `
             <li class="complaint" data-id="${ complaint.id }" data-category="airtime">
          <div>
            <h3 class="complaint-title">Type: ${complaint.type}</h3>
            <p class="complaint-details">Id: ${ complaint.id }</p>
            <p class="complaint-details">Category: ${ complaint.category }</p>
            <p class="complaint-details">PhoneNo: ${ complaint.phone }</p>
            <p class="complaint-details">Date: ${ complaint.created_at }</p>
            <p class="complaint-details">Details: ${ complaint.details }</p>
          </div>
             <div class="complaint-btns">
          <button class="solve-btn" type="button">Solve</button>
          <button class="delete-btn" type="button" data-del-id=${ complaint.id }>Delete</button
          </div>
        </li>`

        airtimeList.innerHTML += listHTML;
      
    })} catch(error) {
       console.log(error);
    };
       }

updateAirtimeComplaints();

const updateNetworkComplaints = async () => {
    try{
    const response = await fetch('/complaints/networkcomplaints',{
        method:'GET',
        headers:{
            authorization: `Bearer ${accessToken}`
        }
    });
    const complaints = await response.json();

    //CHECKING NO. OF RECEIVED COMPLAINS WHEN THE PAGE LOADS
    receivedComplaints.push(...complaints)
    receivedCount.innerHTML = receivedComplaints.length;

    //CHECKING NO OF PENDING COMPLAINTS WHEN THE PAGE LOADS
    pendingComplaints.push(...complaints);
    pendingCount.innerHTML = pendingComplaints.length;


    //CHECK NO OF SOLVED ISSUES WHEN PAGE LOADS
     solvedCount.innerHTML = solvedComplaints.length;


//UPDATE AND SHOW ALL THE COMPLAINTS IN THE UI
    complaints.forEach((complaint) => {
       
         const listHTML=  `
             <li class="complaint" data-id="${ complaint.id }" data-category="network">
          <div>
            <h3 class="complaint-title">Type: ${complaint.type}</h3>
            <p class="complaint-details">Id: ${ complaint.id }</p>
            <p class="complaint-details">Category: ${ complaint.category }</p>
            <p class="complaint-details">PhoneNo: ${ complaint.phone }</p>
            <p class="complaint-details">Date: ${ complaint.created_at }</p>
            <p class="complaint-details">Details: ${ complaint.details }</p>
          </div>

          <div class="complaint-btns">
          <button class="solve-btn" type="button">Solve</button>
          <button class="delete-btn" type="button" data-del-id=${ complaint.id }>Delete</button>
          </div>
        </li>`

        networkList.innerHTML += listHTML;
      
    })} catch(error) {
       console.log(error);
    };
       }

updateNetworkComplaints();

//loging out the user 
logoutLink.addEventListener('click', async(e) => {
 e.preventDefault();

 const response = await fetch('/lecom/logout',{
    method: 'POST',
    credentials:'include'
 });

 const data = await response.json();

    
    accessToken = null;//deleting the access token
    window.location.href = '/'//logging out the user


});

airtimeList.addEventListener('click',async (event) => {
    if (event.target.classList.contains('delete-btn')) {
        const deleteButtonId = event.target.dataset.delId;
        const complaintItem = event.target.closest('li');
        const complaintId = complaintItem.dataset.id;
        
//to obtain a new access token if the old one expires
   accessToken = await refreshToken();


            const response = await fetch(`/airtimecomplaints/delete/${complaintId}`,{
                method: 'DELETE',
                headers: {
                    authorization: `Bearer ${accessToken}`
            }
            });

            const data = await response.json();

            //checking whether the access token was verified
            if(!data.success) {
                console.log(`${data.message}`);
                window.location.href = '/';
                return;
            }
            
            console.log(`${data.message}`);


           complaintItem.remove();

            receivedComplaints = receivedComplaints.filter((complaint) => {
              return complaint.id !== complaintId;
            });

         receivedCount.innerHTML = receivedComplaints.length;

         pendingComplaints = pendingComplaints.filter((complaint) => {
            return complaint.id !== complaintId;
         });
        pendingCount.innerHTML = pendingComplaints.length;

        /*
    if (event.target.classList.contains('remove-btn')) {
        pendingCount.innerHTML = Number(pendingCount.innerHTML) - 1;
        receivedCount.innerHTML = Number(receivedCount.innerHTML) - 1;
        solvedCount.innerHTML = Number(solvedCount.innerHTML) - 1;
        event.target.parentElement.remove();
    } */

        
        

    }

});



networkList.addEventListener('click',async (event) => {

 if (event.target.classList.contains('delete-btn')) {
        const deleteButtonId = event.target.dataset.delId;
        const complaintItem = event.target.closest('li');
        const complaintId = complaintItem.dataset.id;

//to obtain a new access token if the old one expires
   accessToken = await refreshToken();
       

            const response = await fetch(`/networkcomplaints/delete/${complaintId}`,{
                method: 'DELETE',
                headers: {
                authorization: `Bearer ${accessToken}`
                }
            });
            const data = await response.json();

            //checking whether the access token sent was valid 
            if(!data.success){
                console.log(`${data.message}`);
                window.location.href='/';
                return;
            }

              
            complaintItem.remove();

            receivedComplaints = receivedComplaints.filter((complaint) => {
              return complaint.id !== complaintId;
            });

         receivedCount.innerHTML = receivedComplaints.length;

         pendingComplaints = pendingComplaints.filter((complaint) => {
            return complaint.id !== complaintId;
         });

        pendingCount.innerHTML = pendingComplaints.length;


        
        

    }

    /*
    if (event.target.classList.contains('status-btn')) {
      solvedCount.innerHTML = Number(solvedCount.innerHTML) + 1;
    
    }

    if (event.target.classList.contains('remove-btn')) {
        pendingCount.innerHTML = Number(pendingCount.innerHTML) - 1;
        receivedCount.innerHTML = Number(receivedCount.innerHTML) - 1;
        solvedCount.innerHTML = Number(solvedCount.innerHTML) - 1;

        event.target.parentElement.remove();


    }*/
});