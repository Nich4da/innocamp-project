async function joinEvent() {
    const { eventId } = getQueryParams(); // ดึง eventId จาก URL params

    console.log("Event ID:", eventId); // ตรวจสอบว่า eventId ได้รับค่าถูกต้องหรือไม่

    const response = await fetch('/api/join-event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventId })
    });

    const data = await response.json();
    
    if (response.ok) {
        alert(data.message);
        window.location.href = '/profile.html';
    } else {
        alert('Error: ' + data.message);
    }
}
