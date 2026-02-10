
$(document).ready(function(){
  $(".student_signup").click(function(){
    $(".choose_signup_section").hide();
    $(".select_studentreg").show();
  });

  $(".instructor_signup").click(function(){
    $(".choose_signup_section").hide();
    $(".select_instructorreg").show();
  });

  $(".bckbtn_stureg_btn").click(function(){
    $(".select_studentreg").hide();
    $(".choose_signup_section").show();
  });

  $(".bckbtn_instrureg").click(function(){
    $(".select_instructorreg").hide();
    $(".choose_signup_section").show();
  });

  $(".forgotpass_btn").click(function(){
    $(".loginscreen").hide();
    $(".forgotpass_screen").show();
  });

  $(".getotp_btn").click(function(){
    $(".forgotpass_screen").hide();
    $(".otp_screen").show();
  });

  $(".submit_otp_btn").click(function(){
    $(".otp_screen").hide();
    $(".resetpassword_screen").show();
  });


 
});

function resetpas_submit() {  
  location.href = "index.html";  
} 

function gotoprofile_fromeditpro() {  
  location.href = "my-profile.html";  
} 

$(document).ready(function(){
  $(".ec-event-available").click(function(){
  $(".book_lesson_popup_maindiv").show();
});

});

$(document).ready(function(){
  $(".showchatbox_ui").click(function(){
    $(".dash_forchatdiv").show();
  });
  $(".crossicon").click(function(){
    $(".dash_forchatdiv").hide();
  });
 
 
  // $(".booklesson_btn").click(function(){
  //   if($(".mdlboklesson_innerpopup").find("show")){
  //     $(".invite_teach_popup_maindiv").hide();
  //   };
   

  // })


  $(".addnewcard_credit").click(function(){
    $(".addcardform_div").show();
    $(".addnewcard_credit").hide();
  });

 

  
});



$(function() {
  $("input[name='revision_pricing']").click(function() {
    if ($("#foryescheck_pricing").is(":checked")) {
      $(".recordclass_divinput").show();
    } else {
      $(".recordclass_divinput").hide();
    }
  });
});

function purchase_billingbtn() {  
  location.href = "billing_info.html";  
} 


document.querySelectorAll(".accordion-item").forEach((item) => {
  item.querySelector(".accordion-item-header").addEventListener("click", () => {
    item.classList.toggle("open");
  });
});



// ---------------- chat box ----------

     
window.addEventListener("DOMContentLoaded", (e) => {
  var header_chat = document.querySelector(".header_chat");
  var chatRoom = document.querySelector(".chat-room");
  var typeArea = document.querySelector(".type-area");
  var btnAdd = document.querySelector(".button-add");
  var others = document.querySelector(".others");
  var emojiBox = document.querySelector(".emoji-button .emoji-box");
  var emojiButton = document.querySelector(".others .emoji-button");
  var emojis = document.querySelectorAll(".emoji-box span");
  var inputText = document.querySelector("#inputText");
  var btnSend = document.querySelector(".button-send");
  var messageArea = document.querySelector(".message.message-right");
  //Header onclick event
  header_chat.addEventListener("click", (e) => {
    if (typeArea.classList.contains("d-none")) {
        header_chat.style.borderRadius = "20px 20px 0 0";
    } else {
        header_chat.style.borderRadius = "20px 20px 0px 0px";
    }
    typeArea.classList.toggle("d-none");
    chatRoom.classList.toggle("d-none");
  });
  //Button Add onclick event
  btnAdd.addEventListener("click", (e) => {
    others.classList.add("others-show");
  });
  //Emoji onclick event
  emojiButton.addEventListener("click", (e) => {
    emojiBox.classList.add("emoji-show");
  });
  //Button Send onclick event
  btnSend.addEventListener("click", (e) => {
    var mess = inputText.value;
    var bubble = document.createElement("div");
    bubble.className += " bubble bubble-dark";
    bubble.textContent = mess;
    messageArea.appendChild(bubble);
    inputText.value = "";
  });
  for (var emoji of emojis) {
    emoji.addEventListener("click", (e) => {
      e.stopPropagation();
      emojiBox.classList.remove("emoji-show");
      others.classList.remove("others-show");
      inputText.value += e.target.textContent;
    });
  }
});

// --------------- range slider ---------


       
function rangeSlider(value) {
  document.getElementById('rangeValue').innerHTML = value;
}

/* range2 */
const inputLeft = document.getElementById("input-left");
const inputRight = document.getElementById("input-right");

const thumbLeft = document.querySelector(".slider > .thumb.left");
const thumbRight = document.querySelector(".slider > .thumb.right");
const range = document.querySelector(".slider > .range");

const setLeftValue = () => {
  const _this = inputLeft;
  const [min, max] = [parseInt(_this.min), parseInt(_this.max)];

  _this.value = Math.min(parseInt(_this.value), parseInt(inputRight.value) - 1);

  const percent = ((_this.value - min) / (max - min)) * 100;
  thumbLeft.style.left = percent + "%";
  range.style.left = percent + "%";
};

const setRightValue = () => {
  const _this = inputRight;
  const [min, max] = [parseInt(_this.min), parseInt(_this.max)];

  _this.value = Math.max(parseInt(_this.value), parseInt(inputLeft.value) + 1);

  const percent = ((_this.value - min) / (max - min)) * 100;
  thumbRight.style.right = 100 - percent + "%";
  range.style.right = 100 - percent + "%";
};

inputLeft.addEventListener("input", setLeftValue);
inputRight.addEventListener("input", setRightValue);

function rangeLeftSlider(value) {
     document.getElementById('range2LeftValue').innerHTML = value;
  }
function rangeRightSlider(value) {
     document.getElementById('range2RightValue').innerHTML = value;
  }
                    