let courses = [];

async function loadCourses() {
    try {
        courses = await getCourses();
        displayCourses();
    } catch (error) {
        console.error('Error loading courses:', error);
    }
}

function displayCourses() {
    const allCoursesDiv = document.getElementById('all-courses');
    const technicalDiv = document.getElementById('technical-courses');
    const nonTechnicalDiv = document.getElementById('non-technical-courses');
    
    allCoursesDiv.innerHTML = '';
    technicalDiv.innerHTML = '';
    nonTechnicalDiv.innerHTML = '';
    
    const loginType = localStorage.getItem('loginType');
    
    courses.forEach(course => {
        const courseHTML = createCourseHTML(course, loginType);
        allCoursesDiv.insertAdjacentHTML('beforeend', courseHTML);
        
        if (course.category === 'Technical') {
            technicalDiv.insertAdjacentHTML('beforeend', courseHTML);
        } else {
            nonTechnicalDiv.insertAdjacentHTML('beforeend', courseHTML);
        }
    });
}

function createCourseHTML(course, loginType) {
    const isAdmin = loginType === 'admin';
    return `
        <div class="course-item" data-course-id="${course.id}">
            <h3>${course.name}</h3>
            <p><strong>Category:</strong> ${course.category}</p>
            <p><strong>Instructor:</strong> ${course.instructor}</p>
            <p>${course.description}</p>
            ${isAdmin ? `
                <div class="admin-course-controls">
                    <button class="admin-btn" onclick="editCourseDB(${course.id})">Edit</button>
                    <button class="admin-btn delete" onclick="deleteCourseDB(${course.id})">Delete</button>
                </div>
            ` : `
                <button class="enroll-btn" onclick="enrollCourseDB(${course.id}, '${course.name}')">Enroll</button>
            `}
        </div>
    `;
}

async function enrollCourseDB(courseId, courseName) {
    const department = prompt('Enter your department:');
    if (!department) return;
    
    const batch = prompt('Enter your batch (e.g., 2021-2024):');
    if (!batch) return;
    
    try {
        await enrollInCourse(courseId, department, batch);
        alert(`Successfully enrolled in ${courseName}!`);
    } catch (error) {
        alert(error.message);
    }
}

async function addCourseDB() {
    const name = document.getElementById('courseName').value;
    const category = document.getElementById('courseCategory').value;
    const instructor = document.getElementById('instructorName').value;
    const description = document.getElementById('courseDescription').value;
    const limit = parseInt(document.getElementById('studentLimit').value) || 0;
    const duration_hours = parseInt(document.getElementById('courseDuration').value) || 0;
    const duration_minutes = parseInt(document.getElementById('courseDurationMinutes').value) || 0;
    const prerequisites = document.getElementById('coursePrerequisites').value;
    
    try {
        await createCourse({ name, category, instructor, description, limit, duration_hours, duration_minutes, prerequisites });
        alert('Course created successfully!');
        await loadCourses();
        showSection('courses');
    } catch (error) {
        alert(error.message);
    }
}

async function editCourseDB(courseId) {
    const course = courses.find(c => c.id === courseId);
    if (!course) return;
    
    document.getElementById('editCourseName').value = course.name;
    document.getElementById('editCourseCategory').value = course.category;
    document.getElementById('editInstructorName').value = course.instructor;
    document.getElementById('editCourseDescription').value = course.description;
    document.getElementById('editStudentLimit').value = course.limit || 0;
    document.getElementById('editCourseDuration').value = course.duration_hours || 0;
    document.getElementById('editCourseDurationMinutes').value = course.duration_minutes || 0;
    document.getElementById('editCoursePrerequisites').value = course.prerequisites || '';
    
    localStorage.setItem('editingCourseId', courseId);
    showSection('editCourse');
}

async function updateCourseDB() {
    const courseId = localStorage.getItem('editingCourseId');
    const courseData = {
        name: document.getElementById('editCourseName').value,
        category: document.getElementById('editCourseCategory').value,
        instructor: document.getElementById('editInstructorName').value,
        description: document.getElementById('editCourseDescription').value,
        limit: parseInt(document.getElementById('editStudentLimit').value) || 0,
        duration_hours: parseInt(document.getElementById('editCourseDuration').value) || 0,
        duration_minutes: parseInt(document.getElementById('editCourseDurationMinutes').value) || 0,
        prerequisites: document.getElementById('editCoursePrerequisites').value
    };
    
    try {
        await updateCourse(courseId, courseData);
        alert('Course updated successfully!');
        await loadCourses();
        showSection('courses');
    } catch (error) {
        alert(error.message);
    }
}

async function deleteCourseDB(courseId) {
    // Prevent deletion of default courses (ID 1 and 2)
    if (courseId === 1 || courseId === 2) {
        alert('Unable to delete default courses.\n\nYou can rename this course using the Edit button instead.');
        return;
    }
    
    if (!confirm('Are you sure you want to delete this course?')) return;
    
    try {
        await deleteCourse(courseId);
        alert('Course deleted successfully!');
        await loadCourses();
    } catch (error) {
        alert(error.message);
    }
}

async function loadStudentEnrollments() {
    const username = localStorage.getItem('username');
    try {
        const enrollments = await getEnrollments(username);
        displayStudentEnrollments(enrollments);
    } catch (error) {
        console.error('Error loading enrollments:', error);
    }
}

function displayStudentEnrollments(enrollments) {
    const ongoingDiv = document.getElementById('ongoingCourses');
    const completedDiv = document.getElementById('completedCourses');
    
    const ongoing = enrollments.filter(e => e.status === 'ongoing');
    const completed = enrollments.filter(e => e.status === 'completed');
    
    ongoingDiv.innerHTML = ongoing.length > 0 ? ongoing.map(e => `
        <div class="course-status-item ongoing">
            <h4>${e.course}</h4>
            <p><strong>Department:</strong> ${e.department}</p>
            <p><strong>Batch:</strong> ${e.batch}</p>
            <p><strong>Status:</strong> <span style="color: #ffc107;">Ongoing</span></p>
        </div>
    `).join('') : '<p>No ongoing courses.</p>';
    
    completedDiv.innerHTML = completed.length > 0 ? completed.map(e => `
        <div class="course-status-item completed">
            <h4>${e.course}</h4>
            <p><strong>Department:</strong> ${e.department}</p>
            <p><strong>Batch:</strong> ${e.batch}</p>
            <p><strong>Status:</strong> <span style="color: #28a745;">Completed</span></p>
        </div>
    `).join('') : '<p>No completed courses.</p>';
}

document.addEventListener('DOMContentLoaded', async function() {
    const loginType = localStorage.getItem('loginType');
    const authToken = localStorage.getItem('authToken');
    
    if (!loginType || !authToken) {
        window.location.replace('index.html');
        return;
    }
    
    await loadCourses();
    
    if (loginType === 'student') {
        await loadStudentEnrollments();
    }
    
    const addCourseForm = document.getElementById('addCourseForm');
    if (addCourseForm) {
        addCourseForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            await addCourseDB();
        });
    }
    
    const editCourseForm = document.getElementById('editCourseForm');
    if (editCourseForm) {
        editCourseForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            await updateCourseDB();
        });
    }
});
