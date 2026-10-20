const receivedCount = document.getElementById('received-count');
const pendingCount = document.getElementById('pending-count');
const solvedCount = document.getElementById('solved-count');
const airtimeList = document.getElementById('airtime-list');
const networkList = document.getElementById('network-list');



const updateAirtimeComplaints = async () => {
    try{
    const response = await fetch('/complaints/airtimecomplaints');
    const complaints = await response.json();
    complaints.forEach((complaint) => {
       
         const listHTML=  `
             <li class="complaint" data-id="a1" data-category="airtime">
          <div>
            <h3 class="complaint-title">${complaint.type}</h3>
            <p class="complaint-details">${ complaint.details }</p>
          </div>
          <button class="status-btn" type="button" data-status="pending">${complaint.status}</button>
        </li>`

        airtimeList.innerHTML += listHTML;
      
    })} catch(error) {
       console,log(error);
    };
       }

updateAirtimeComplaints(); 

const updateNetworkComplaints = async () => {
    try{
    const response = await fetch('/complaints/networkcomplaints');
    const complaints = await response.json();

    //CHECKING NO. OF RECEIVED COMPLAINS WHEN THE PAGE LOADS
    receivedCount.innerHTML = complaints.length;

    //CHECKING NO OF PENDING COMPLAINTS WHEN THE PAGE LOADS
    pendingCount.innerHTML = complaints.length;


    //CHECK NO OF SOLVED ISSUES WHEN PAGE LOADS
     solvedCount.innerHTML = complaints.length;


//UPDATE AND SHOW ALL THE COMPLAINTS IN THE UI
    complaints.forEach((complaint) => {
       
         const listHTML=  `
             <li class="complaint" data-id="a1" data-category="network">
          <div>
            <h3 class="complaint-title">${complaint.type}</h3>
            <p class="complaint-details">${ complaint.details }</p>
          </div>
          <button class="status-btn" type="button" data-status="pending">${complaint.status}</button>
        </li>`

        networkList.innerHTML += listHTML;
      
    })} catch(error) {
       console,log(error);
    };
       }

updateNetworkComplaints();

airtimeList.addEventListener('click', (event) => {
    if (event.target.classList.contains('status-btn')) {
      solvedCount.innerHTML = Number(solvedCount.innerHTML) + 1;
        event.target.innerHTML = 'Status: Solved';
        event.target.classList.add('solved');
        event.target.dataset.status = 'solved';
        
        const removeButton = document.createElement('button');
        removeButton.innerHTML = 'REMOVE';
        removeButton.classList.add('remove-btn');

        event.target.parentElement.appendChild(removeButton);
    }

    if (event.target.classList.contains('remove-btn')) {
        pendingCount.innerHTML = Number(pendingCount.innerHTML) - 1;
        receivedCount.innerHTML = Number(receivedCount.innerHTML) - 1;
        solvedCount.innerHTML = Number(solvedCount.innerHTML) - 1;
        event.target.parentElement.remove();
    }
});

networkList.addEventListener('click', (event) => {
    if (event.target.classList.contains('status-btn')) {
      solvedCount.innerHTML = Number(solvedCount.innerHTML) + 1;
        event.target.innerHTML = 'Status: Solved';
        event.target.classList.add('solved');
        event.target.dataset.status = 'solved';


        const removeButton = document.createElement('button');
        removeButton.innerHTML = 'REMOVE';
        removeButton.classList.add('remove-btn');

        event.target.parentElement.appendChild(removeButton);

     
    }

    if (event.target.classList.contains('remove-btn')) {
        pendingCount.innerHTML = Number(pendingCount.innerHTML) - 1;
        receivedCount.innerHTML = Number(receivedCount.innerHTML) - 1;
        solvedCount.innerHTML = Number(solvedCount.innerHTML) - 1;

        event.target.parentElement.remove();


    }
});