const btn = document.getElementById("noticeBtn");

const isLoggedIn = localStorage.getItem("loggedIn");

if(isLoggedIn === "true"){

btn.textContent = "View Notices";

btn.onclick = function(){

window.location.href = "notices.html";

}

}
else{

btn.textContent = "Login to View Notices";

btn.onclick = function(){

window.location.href = "login.html";

}

}