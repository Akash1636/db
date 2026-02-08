const API_URL = 'http://localhost:5001/api';
let authToken = localStorage.getItem('authToken');
let useBackend = true;

async function apiRequest(endpoint, options = {}) {
    const headers = { 'Content-Type': 'application/json', ...options.headers };
    if (authToken) headers['Authorization'] = authToken;
    
    try {
        const response = await fetch(`${API_URL}${endpoint}`, { ...options, headers, timeout: 2000 });
        const data = await response.json();
        
        if (!response.ok) throw new Error(data.message || 'Request failed');
        return data;
    } catch (error) {
        useBackend = false;
        throw error;
    }
}

async function login(username, password) {
    try {
        const data = await apiRequest('/login', {
            method: 'POST',
            body: JSON.stringify({ username, password })
        });
        authToken = data.token;
        localStorage.setItem('authToken', data.token);
        localStorage.setItem('userRole', data.role);
        localStorage.setItem('username', data.username);
        return data;
    } catch (error) {
        // Fallback to localStorage
        if (username === 'admin' && password === 'admin123') {
            return { role: 'admin', username: 'admin' };
        }
        const studentAccounts = JSON.parse(localStorage.getItem('studentAccounts') || '[]');
        const student = studentAccounts.find(s => s.username === username && s.password === password);
        if (student) {
            return { role: 'student', username: username };
        }
        throw new Error('Invalid credentials');
    }
}

async function register(username, email, password, role = 'student') {
    try {
        return await apiRequest('/register', {
            method: 'POST',
            body: JSON.stringify({ username, email, password, role })
        });
    } catch (error) {
        // Fallback to localStorage
        const studentAccounts = JSON.parse(localStorage.getItem('studentAccounts') || '[]');
        if (studentAccounts.find(s => s.username === username)) {
            throw new Error('Username already exists');
        }
        studentAccounts.push({ username, password });
        localStorage.setItem('studentAccounts', JSON.stringify(studentAccounts));
        return { message: 'User created successfully' };
    }
}

async function getCourses() {
    try {
        const courses = await apiRequest('/courses');
        if (courses.length === 0) {
            // Return default courses if database is empty
            return [
                {id: 1, name: 'Python Programming', category: 'Technical', instructor: 'Dr. Smith', 
                 description: 'Learn Python from basics to advanced', limit: 100, duration_hours: 2, duration_minutes: 30},
                {id: 2, name: 'Communication Skills', category: 'Non-Technical', instructor: 'Ms. Davis', 
                 description: 'Improve your communication', limit: 80, duration_hours: 1, duration_minutes: 45}
            ];
        }
        return courses;
    } catch (error) {
        // Fallback to localStorage or default courses
        const saved = JSON.parse(localStorage.getItem('savedCourses') || '[]');
        if (saved.length > 0) return saved;
        return [
            {id: 1, name: 'Python Programming', category: 'Technical', instructor: 'Dr. Smith', 
             description: 'Learn Python from basics to advanced', limit: 100, duration_hours: 2, duration_minutes: 30},
            {id: 2, name: 'Communication Skills', category: 'Non-Technical', instructor: 'Ms. Davis', 
             description: 'Improve your communication', limit: 80, duration_hours: 1, duration_minutes: 45}
        ];
    }
}

async function createCourse(courseData) {
    try {
        return await apiRequest('/courses', {
            method: 'POST',
            body: JSON.stringify(courseData)
        });
    } catch (error) {
        const courses = JSON.parse(localStorage.getItem('savedCourses') || '[]');
        courses.push({ ...courseData, id: Date.now() });
        localStorage.setItem('savedCourses', JSON.stringify(courses));
        return { message: 'Course created successfully' };
    }
}

async function updateCourse(courseId, courseData) {
    return await apiRequest(`/courses/${courseId}`, {
        method: 'PUT',
        body: JSON.stringify(courseData)
    });
}

async function deleteCourse(courseId) {
    return await apiRequest(`/courses/${courseId}`, { method: 'DELETE' });
}

async function enrollInCourse(courseId, department, batch) {
    return await apiRequest('/enroll', {
        method: 'POST',
        body: JSON.stringify({ course_id: courseId, department, batch })
    });
}

async function getEnrollments(username) {
    return await apiRequest(`/enrollments/${username}`);
}

async function getStats() {
    return await apiRequest('/stats');
}

async function getUserProfile() {
    return await apiRequest('/user/profile');
}
