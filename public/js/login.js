window.onload = pageLoad;

function pageLoad() {
    const queryString = window.location.search;
    const urlParams = new URLSearchParams(queryString);
    
    // ตรวจสอบว่ามี error=1 ใน URL หรือไม่
    if (urlParams.get("error") == 1) {
      document.getElementById('errordisplay').innerHTML = "Username or password does not match.";
    }
  }
  
  
  
// script.js
const signUpButton = document.getElementById('signUp');
const signInButton = document.getElementById('signIn');
const container = document.getElementById('container');

// Add event listeners to buttons
signUpButton.addEventListener('click', () => {
  container.classList.add('right-panel-active');
});

signInButton.addEventListener('click', () => {
  container.classList.remove('right-panel-active');
});


const snowContainer = document.getElementById("snow");

function createSnowflake() {
  const snowflake = document.createElement("div");
  snowflake.classList.add("snowflake");
  snowflake.textContent = "❄";

  // ตั้งค่าแบบสุ่ม
  snowflake.style.left = Math.random() * 100 + "vw"; // ความกว้างหน้าจอ
  snowflake.style.animationDuration = Math.random() * 5 + 3 + "s"; // ความเร็วตก
  snowflake.style.fontSize = Math.random() * 10 + 10 + "px"; // ขนาดสุ่ม
  snowflake.style.opacity = Math.random(); // ความโปร่งแสง

  // เพิ่มหิมะใน container
  snowContainer.appendChild(snowflake);

  // ลบหิมะที่ตกพ้นจอ
  setTimeout(() => {
    snowflake.remove();
  }, 8000); // ระยะเวลาที่ตรงกับความเร็วแอนิเมชัน
}

// สร้างหิมะใหม่ทุก 300ms
setInterval(createSnowflake, 300);
