

function updateName(event) {
  if (event.key === 'Enter') {
    const nameInput = document.getElementById('name-input');
    const nameField = document.getElementById('profile-name');
    const newName = nameInput.value.trim();
    if (newName) {
      nameField.textContent = newName;
    }
    nameField.style.display = 'block';
    nameInput.style.display = 'none';
  }
}


function navigateTo(page) {
  if (page === 'event') {
    location.href = 'event.html';
  } else if (page === 'post') {
    location.href = 'post.html';
  } else if (page === 'profile') {
    location.href = 'profile.html';
  }
}



// Trigger file input for changing profile picture
function triggerFileInput() {
  document.getElementById('upload-pic').click();
}

function updateProfilePic(event) {
  const file = event.target.files[0];
  const formData = new FormData();
  formData.append('avatar', file);

  // ส่งข้อมูลรูปภาพไปที่เซิร์ฟเวอร์
  fetch('/update-avatar', {
      method: 'POST',
      body: formData
  })
  .then(response => response.json())
  .then(data => {
      if (data.avatar) {
          document.getElementById('profile-pic').src = data.avatar;
          alert('Profile picture updated successfully!');
      } else {
          alert('Failed to update profile picture.');
      }
  })
  .catch(error => {
      console.error('Error:', error);
      alert('Error updating profile picture');
  });
}


// Load profile picture from LocalStorage when the page is loaded
document.addEventListener('DOMContentLoaded', function () {
  const savedProfilePic = localStorage.getItem('profilePic');
  if (savedProfilePic) {
    document.getElementById('navbar-profile-pic').src = savedProfilePic;
    document.getElementById('profile-pic').src = savedProfilePic;
  }
});

// Enable name editing by showing the input field
function enableNameEditing() {
  const nameField = document.getElementById('profile-name');
  const nameInput = document.getElementById('name-input');
  nameInput.value = nameField.textContent;
  nameField.style.display = 'none';
  nameInput.style.display = 'block';
  nameInput.focus();
}

// Scroll to the selected section
function scrollToSection(sectionId) {
  document.getElementById(sectionId).scrollIntoView({ behavior: 'smooth' });
}
  
document.getElementById('fileInput').addEventListener('change', function(event) {
  const file = event.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = function(e) {
      const previewImage = document.getElementById('previewImage');
      previewImage.src = e.target.result;
      previewImage.style.display = 'block';  // แสดงภาพตัวอย่าง
    };
    reader.readAsDataURL(file);  // อ่านไฟล์เป็น Base64
  }
});

document.addEventListener('DOMContentLoaded', function () {
  // ฟังค์ชั่นสำหรับโพสต์กิจกรรม
  document.getElementById('postButton').addEventListener('click', function(event) {
    event.preventDefault();  // ป้องกันการรีเฟรชหน้า
  
    const topic = document.getElementById('topic').value;
    const university = document.getElementById('university').value;
    const faculty = document.getElementById('faculty').value;
    const details = document.getElementById('details').value;
    const fileInput = document.getElementById('fileInput');
    const file = fileInput.files[0];  // ไฟล์ที่เลือก
    const username = sessionStorage.getItem('username'); // รับชื่อผู้ใช้จาก sessionStorage หรือ cookies
  
    const formData = new FormData();
    formData.append('topic', topic);
    formData.append('university', university);
    formData.append('faculty', faculty);
    formData.append('details', details);
    formData.append('file', file);
    formData.append('postedBy', username);  // ส่งข้อมูลผู้โพสต์
  
    fetch('/post-event', {
      method: 'POST',
      body: formData
    })
    .then(response => response.json())
    .then(data => {
      if (data.message) {
        window.location.href = '/event.html'; // เปลี่ยนหน้าไปยังหน้า event เมื่อโพสต์สำเร็จ
      }
    })
    .catch(error => {
      console.error('Error posting event:', error);
      alert('Failed to post event');
    });
  });  
});

fetch('/profile/posted-events', {
  method: 'GET',
  headers: {
    'Content-Type': 'application/json'
  }
})
.then(response => {
  console.log('Response status:', response.status);  // ดูสถานะการตอบกลับ
  if (!response.ok) {
    console.error('Error loading posted events:', response.status);
    throw new Error('Failed to load posted events');
  }
  return response.json();
})
.then(data => {
  console.log('Posted events data:', data);  // ตรวจสอบข้อมูลโพสต์ที่ได้รับ
  const postedList = document.getElementById('posted-list');
  
  // หากไม่มีโพสต์
  if (data.length === 0) {
    postedList.innerHTML = '<p>No events posted yet.</p>';
    return;
  }

  // ลบข้อมูลเก่าก่อนแสดงข้อมูลใหม่
  postedList.innerHTML = '';

  // เพิ่มโพสต์ใหม่ที่ดึงมา
  data.forEach(event => {
    const eventElement = document.createElement('div');
    eventElement.classList.add('event-item');
    eventElement.innerHTML = `
      <h4>${event.topic}</h4>
      <p>${event.details}</p>
      <p>University: ${event.university}, Faculty: ${event.faculty}</p>
      ${event.filePath ? `<img src="/uploads/${event.filePath}" alt="${event.topic}" class="event-image" />` : ''}
    `;
    postedList.appendChild(eventElement);
  });
})
.catch(error => {
  console.error('Error fetching posted events:', error);
  alert('Failed to load posted events');
});
document.addEventListener('DOMContentLoaded', function () {
  // ดึงข้อมูลโพสต์ของผู้ใช้จาก API
  fetch('/profile/posted-events')
      .then(response => {
          if (!response.ok) {
              console.error('Failed to load posted events', response.status);
              throw new Error('Failed to load posted events');
          }
          return response.json();
      })
      .then(data => {
          const postedList = document.getElementById('posted-list');
          if (data.length === 0) {
              postedList.innerHTML = '<p>No events posted yet.</p>';
              return;
          }

          postedList.innerHTML = ''; // ล้างโพสต์เก่า

          // เพิ่มโพสต์ใหม่ที่ดึงมา
          data.forEach(event => {
              const eventElement = document.createElement('div');
              eventElement.classList.add('event-item');
              eventElement.innerHTML = `
                  <h4>${event.topic}</h4>
                  <p>${event.details}</p>
                  <p>University: ${event.university}, Faculty: ${event.faculty}</p>
                  ${event.filePath ? `<img src="/uploads/${event.filePath}" alt="${event.topic}" class="event-image" />` : ''}
              `;
              postedList.appendChild(eventElement);
          });
      })
      .catch(error => {
          console.error('Error fetching posted events:', error);
          alert('Failed to load posted events');
      });
});


function logout() {
  // แค่ redirect ไปยังหน้าล็อกอินโดยไม่ลบ localStorage
  window.location.href = "/login.html";
}


