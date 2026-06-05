// แสดงข้อมูลกิจกรรมที่เคยเข้าร่วม
document.addEventListener('DOMContentLoaded', function () {
  const joinedContainer = document.querySelector('.joined-events');

  // ดึงข้อมูลกิจกรรมที่เข้าร่วมจาก localStorage
  const joinedEvents = JSON.parse(localStorage.getItem('joinedEvents')) || [];

  if (joinedEvents.length === 0) {
    joinedContainer.innerHTML = '<p>No events joined yet.</p>';
  } else {
    joinedEvents.forEach(eventName => {
      const eventCard = document.createElement('div');
      eventCard.classList.add('event-card');
      eventCard.textContent = eventName; // ชื่อกิจกรรม
      joinedContainer.appendChild(eventCard);
    });
  }
});

  
  // Scroll ไปยังส่วน Joined หรือ Posted
  document.getElementById('joined-button').addEventListener('click', () => {
    document.getElementById('joined-section').scrollIntoView({ behavior: 'smooth' });
  });
  
  document.getElementById('posted-button').addEventListener('click', () => {
    document.getElementById('posted-section').scrollIntoView({ behavior: 'smooth' });
  });
  

  async function fetchAndDisplayEvents() {
    try {
        // ดึงข้อมูลกิจกรรมที่เข้าร่วม
        const joinedResponse = await fetch('/profile/joined-events');
        const joinedEvents = await joinedResponse.json();
        displayEvents('joined-events', joinedEvents);

        // ดึงข้อมูลกิจกรรมที่โพสต์
        const postedResponse = await fetch('/profile/posted-events');
        const postedEvents = await postedResponse.json();
        displayEvents('posted-events', postedEvents);  // แสดงผลกิจกรรมที่โพสต์
    } catch (err) {
        console.error('Error fetching events:', err);
    }
}

function displayEvents(containerId, events) {
    const container = document.getElementById(containerId);
    container.innerHTML = ''; // เคลียร์ข้อมูลเก่าก่อน
    if (events.length === 0) {
        container.innerHTML = '<p>No events found.</p>';
        return;
    }

    events.forEach(event => {
        const eventCard = document.createElement('div');
        eventCard.className = 'event-card';
        eventCard.innerHTML = `
            <h3>${event.topic}</h3>
            <p>${event.details}</p>
            <small>${event.university} - ${event.faculty}</small>
        `;
        container.appendChild(eventCard);
    });
}


  // Scroll to specific section
  function scrollToSection(sectionId) {
    document.getElementById(sectionId).scrollIntoView({ behavior: 'smooth' });
  }
  
  // ดึงข้อมูลเมื่อโหลดหน้า
  document.addEventListener('DOMContentLoaded', fetchAndDisplayEvents);
  
  function triggerFileInput() {
    document.getElementById('upload-pic').click();
  }
  
  function changeProfilePicture(event) {
    const file = event.target.files[0];
    const reader = new FileReader();
    
    reader.onload = function() {
      document.getElementById('profile-pic').src = reader.result;
    };
    
    if (file) {
      reader.readAsDataURL(file);
    }
  }
  
  function editName() {
    document.getElementById('profile-name').style.display = 'none';
    const nameInput = document.getElementById('name-input');
    nameInput.style.display = 'block';
    nameInput.value = document.getElementById('profile-name').innerText;
    nameInput.focus();
  }
  
  function changeName(event) {
    if (event.key === 'Enter') {
      const newName = document.getElementById('name-input').value;
      document.getElementById('profile-name').innerText = newName;
      document.getElementById('profile-name').style.display = 'block';
      document.getElementById('name-input').style.display = 'none';
    }
  }
  
  
  function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    section.scrollIntoView({ behavior: 'smooth' });
  }
  
  function navigateTo(page) {
    if (page === 'event') {
      window.location.href = 'event.html'; // เปลี่ยนไปหน้ากิจกรรม
    } else if (page === 'post') {
      window.location.href = 'post.html'; // เปลี่ยนไปหน้าการโพสต์
    } else if (page === 'profile') {
      window.location.href = 'profile.html'; // เปลี่ยนไปหน้าโปรไฟล์
    }
  }
  
  document.addEventListener('DOMContentLoaded', function () {
    // ดึงข้อมูลกิจกรรมที่ผู้ใช้เข้าร่วมจาก localStorage
    const joinedEvents = JSON.parse(localStorage.getItem('joinedEvents')) || [];
    
    const joinedContainer = document.getElementById('joined-events-container');
    
    if (joinedEvents.length === 0) {
        joinedContainer.innerHTML = '<p>No events joined yet.</p>';
    } else {
        joinedEvents.forEach(eventName => {
            const eventCard = document.createElement('div');
            eventCard.classList.add('event-card');
            eventCard.textContent = eventName; // ชื่อกิจกรรม
            joinedContainer.appendChild(eventCard);
        });
    }
});
document.addEventListener('DOMContentLoaded', async () => {
    // ตรวจสอบว่า user login หรือไม่
    const response = await fetch('/profile/get-avatar'); // Endpoint ที่จะดึงข้อมูลโปรไฟล์

    if (response.ok) {
        const data = await response.json();
        const profilePic = document.getElementById('profile-pic');
        
        // ถ้ามีภาพโปรไฟล์ให้แสดง หากไม่มีก็ใช้ default
        profilePic.src = data.avatar || 'default-profile.png';
    } else {
        console.error('User not logged in or failed to fetch profile picture');
    }
});

