function navigateTo(page) {
  window.location.href = `/${page}`; // ชี้ไปที่ route เช่น /post หรือ /event
}

  // ฟังก์ชั่นสำหรับการเข้าร่วมกิจกรรม
  function joinEvent(eventName) {
    alert(`You joined ${eventName}!`); // แสดงข้อความแจ้งเตือน
  
    // บันทึกข้อมูลกิจกรรมที่ผู้ใช้เข้าร่วม
    let joinedEvents = JSON.parse(localStorage.getItem('joinedEvents')) || [];
    if (!joinedEvents.includes(eventName)) {
      joinedEvents.push(eventName);
      localStorage.setItem('joinedEvents', JSON.stringify(joinedEvents));
    }
  }
  
  // เพิ่ม Event Listener สำหรับปุ่ม Join ในหน้า Event
  document.querySelectorAll('.join-button').forEach(button => {
    button.addEventListener('click', function() {
      const eventName = this.getAttribute('data-event-name'); // ดึงชื่อกิจกรรมจากปุ่ม
      joinEvent(eventName); // เรียกใช้ฟังก์ชั่น joinEvent
    });
  });

  document.addEventListener('DOMContentLoaded', function () {
    const savedProfilePic = localStorage.getItem('profilePic');
    if (savedProfilePic) {
      document.getElementById('navbar-profile-pic').src = savedProfilePic;
    }
  });
  