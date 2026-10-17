const receivedCount = document.getElementById('received-count');
const pendingCount = document.getElementById('pending-count');
const solvedCount = document.getElementById('solved-count');
const airtimeList = document.getElementById('airtime-list');
const networkList = document.getElementById('network-list');


//CHECKING NO. OF RECEIVED COMPLAINS WHEN THE PAGE LOADS
const checkReceivedCounts = async () => {
 try{
    const response = await fetch ('/lecom/complaints/received');
    const data = await response.json();
    receivedCount.innerHTML = data.total;

 } catch (error) {
     console.log(error);
 }
}
checkReceivedCounts();


//CHECKING NO OF PENDING COMPLAINTS WHEN THE PAGE LOADS
const checkPendingCounts = async () => {
    try {
    const response = await fetch('/lecom/complaints/pending');
    const data = await response.json();
    pendingCount.innerHTML = data.total;
    } catch(error) {
        console.log(error)
    }
}

checkPendingCounts();

//CHECK NO OF SOLVED ISSUES WHEN PAGE LOADS
const checkSolvedCounts = async () => {
    try {
     const response = await fetch('/lecom/complaints/solved');
     const data = await response.json();
     solvedCount.innerHTML = data.total;

    } catch(error) {
        console.log(error);
    }
}
checkSolvedCounts();

const updateComplaints = async () => {
    try{
    const response = await fetch('/lecoms/complaints/list');
    const complaints = await response.json();
    complaints.forEach((complaint) => {
       if(complaint.category === 'Airtime') {
         const listHTML=  `
             <li class="complaint" data-id="a1" data-category="airtime">
          <div>
            <h3 class="complaint-title">${complaint.type}</h3>
            <p class="complaint-details">${ complaint.details }</p>
          </div>
          <button class="status-btn" type="button" data-status="pending">${complaint.status}</button>
        </li>`

        airtimeList.innerHTML += listHTML;
       } else if (complaint.category === 'Network') {
        const listHTML = `<li class="complaint" data-id="n1" data-category="network">
          <div>
            <h3 class="complaint-title">${complaint.type}</h3>
            <p class="complaint-details">${ complaint.details }</p>
          </div>
          <button class="status-btn" type="button" data-status="pending">${complaint.status}</button>
        </li>
        `
        
        networkList.innerHTML += listHTML;
       } 
    })} catch(error) {
       console,log(error);
    };
       }

updateComplaints();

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